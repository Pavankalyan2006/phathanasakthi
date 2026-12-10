// Human Body Explorer backend routes (Classes 1–10).
// Kept strictly separate from Body Safety & Awareness (bodySafetyProgress).
// Collections:
//   humanBodyProgress/{studentId}  — student progress, studied items, quiz summaries & attempt history
//   humanBodyContent/{sectionId}   — admin review status & publication overrides
//   humanBodyContentAudit/{auto}   — audit log of content review / publication actions
// Security:
// - Student identity and class always come from the authenticated student record in Firestore.
// - Quizzes are scored server-side from src/data/humanBody/quizzes.ts.
// - Teachers can only view students in their assigned grades and school.
// - Admin content updates require admin/superadmin role and write an audit log entry.

import { Router, Response } from "express";
import {
  DEFAULT_CONTENT_GOVERNANCE,
  SECTION_IDS,
  classNumOf,
  type ContentGovernanceRecord,
  type HumanBodyProgress,
  type ReviewStatus,
  type SectionId,
} from "../src/data/humanBody/index";
import { buildQuizFor, scoreHumanBodyQuiz } from "../src/data/humanBody/quizzes";
import {
  mergeProgress,
  overallSummary,
  recordActivityCompleted,
  recordQuizResult,
  recordSectionLessonComplete,
  recordSectionVisited,
  recordStudyItem,
} from "../src/data/humanBody/progress";
import { getFirebaseAdmin } from "./firebaseAdmin";
import { AuthenticatedRequest, requireFirebaseUser, requireRole } from "./firebaseRoutes";
import { rateLimit } from "./security";
import { gradesForUser } from "./schoolRoutes";
import { ownStudentId } from "./studentRoutes";

const router = Router();
const PROGRESS = "humanBodyProgress";
const CONTENT = "humanBodyContent";
const AUDIT = "humanBodyContentAudit";

const studentGuard = [requireFirebaseUser, requireRole(["student"]), rateLimit("human-body-student", 60, 60_000)];
const staffGuard = [
  requireFirebaseUser,
  requireRole(["faculty", "admin", "superadmin"]),
  rateLimit("human-body-staff", 60, 60_000),
];
const adminGuard = [
  requireFirebaseUser,
  requireRole(["admin", "superadmin"]),
  rateLimit("human-body-admin", 30, 60_000),
];

const VALID_SECTIONS = new Set<string>(SECTION_IDS);
const VALID_REVIEW_STATUS = new Set<string>(["approved", "needs_review", "draft", "retired"]);

type LoadedStudent =
  | { error: string; status: number }
  | { id: string; classNum: number; data: Record<string, any> };

async function signedInStudent(req: AuthenticatedRequest): Promise<LoadedStudent> {
  const id = ownStudentId(req);
  if (!id) return { error: "Not a student account.", status: 403 };
  const snap = await getFirebaseAdmin().db.collection("students").doc(id).get();
  if (!snap.exists) return { error: "Student record not found.", status: 404 };
  const data = snap.data() || {};
  const classNum = classNumOf(data.grade) ?? 1;
  return { id, classNum, data };
}

function stampProgress(p: HumanBodyProgress, who: { id: string; data: Record<string, any> }) {
  return {
    ...p,
    studentId: who.id,
    schoolId: who.data.schoolId || null,
    grade: String(who.data.grade || ""),
    updatedAt: new Date().toISOString(),
  };
}

/* GET /api/student/human-body — student's own Human Body progress */
router.get("/student/human-body", ...studentGuard, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const who = await signedInStudent(req);
    if ("error" in who) return res.status(who.status).json({ error: who.error });
    const snap = await getFirebaseAdmin().db.collection(PROGRESS).doc(who.id).get();
    const progress = mergeProgress(snap.exists ? (snap.data() as Partial<HumanBodyProgress>) : null, who.classNum);
    return res.json({ progress });
  } catch (error: any) {
    console.error("[HUMAN-BODY] load error:", error?.message || error);
    return res.status(500).json({ error: "Could not load Human Body Explorer progress." });
  }
});

/* POST /api/student/human-body/progress — save visited section, studied item, activity, or lesson completion */
router.post("/student/human-body/progress", ...studentGuard, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const who = await signedInStudent(req);
    if ("error" in who) return res.status(who.status).json({ error: who.error });

    const section = typeof req.body?.section === "string" && VALID_SECTIONS.has(req.body.section)
      ? (req.body.section as SectionId)
      : undefined;
    const studyItemId =
      typeof req.body?.studyItemId === "string" ? req.body.studyItemId.slice(0, 64).trim() : undefined;
    const activityId =
      typeof req.body?.activityId === "string" ? req.body.activityId.slice(0, 80).trim() : undefined;
    const completeLessonSection =
      typeof req.body?.completeLessonSection === "string" && VALID_SECTIONS.has(req.body.completeLessonSection)
        ? (req.body.completeLessonSection as SectionId)
        : undefined;

    if (!section && !activityId && !completeLessonSection) {
      return res.status(400).json({ error: "No valid progress action provided." });
    }

    const { db } = getFirebaseAdmin();
    const ref = db.collection(PROGRESS).doc(who.id);
    const studentRef = db.collection("students").doc(who.id);

    const result = await db.runTransaction(async (tx) => {
      const [snap, studentSnap] = await Promise.all([tx.get(ref), tx.get(studentRef)]);
      let next = mergeProgress(snap.exists ? (snap.data() as Partial<HumanBodyProgress>) : null, who.classNum);
      let starsAdded = 0;

      if (section && studyItemId) {
        next = recordStudyItem(next, section, studyItemId);
      } else if (section) {
        next = recordSectionVisited(next, section);
      }
      if (activityId) {
        next = recordActivityCompleted(next, activityId);
      }
      if (completeLessonSection) {
        const done = recordSectionLessonComplete(next, completeLessonSection);
        next = done.progress;
        starsAdded = done.starsAwarded;
      }

      tx.set(ref, stampProgress(next, who));
      const stars = (Number(studentSnap.get("stars")) || 0) + starsAdded;
      if (starsAdded > 0) {
        tx.update(studentRef, { stars, updatedAt: new Date().toISOString() });
      }
      return { progress: next, starsAdded, stars };
    });

    return res.json(result);
  } catch (error: any) {
    console.error("[HUMAN-BODY] progress save error:", error?.message || error);
    return res.status(500).json({ error: "Could not save progress right now." });
  }
});

/* POST /api/student/human-body/quiz — server-scored 10-question quiz submission */
router.post("/student/human-body/quiz", ...studentGuard, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const who = await signedInStudent(req);
    if ("error" in who) return res.status(who.status).json({ error: who.error });

    const category = String(req.body?.category || "");
    if (!VALID_SECTIONS.has(category)) {
      return res.status(400).json({ error: "Invalid quiz category." });
    }
    const answers = req.body?.answers && typeof req.body.answers === "object" ? req.body.answers : {};

    // Rebuild the same class-band quiz the browser showed (the attempt number picks the questions)
    // and score it here; the class comes from the signed-in student, never from the request.
    const attemptRaw = Number(req.body?.attempt);
    const attempt = Number.isInteger(attemptRaw) && attemptRaw >= 0 && attemptRaw < 1_000_000 ? attemptRaw : 0;
    const questions = buildQuizFor(category as SectionId, who.classNum, attempt);
    const cleanAnswers: Record<string, number> = {};
    for (const q of questions) {
      const val = Number((answers as Record<string, unknown>)[q.id]);
      if (Number.isInteger(val) && val >= 0 && val < q.options.length) {
        cleanAnswers[q.id] = val;
      }
    }
    const scored = scoreHumanBodyQuiz(questions, cleanAnswers);

    const { db } = getFirebaseAdmin();
    const ref = db.collection(PROGRESS).doc(who.id);
    const studentRef = db.collection("students").doc(who.id);

    const result = await db.runTransaction(async (tx) => {
      const [snap, studentSnap] = await Promise.all([tx.get(ref), tx.get(studentRef)]);
      const current = mergeProgress(snap.exists ? (snap.data() as Partial<HumanBodyProgress>) : null, who.classNum);
      const recorded = recordQuizResult(current, {
        category: category as SectionId,
        classNum: who.classNum,
        score: scored.score,
        total: scored.total,
        questionIds: questions.map((q) => q.id),
      });
      tx.set(ref, stampProgress(recorded.progress, who));
      const stars = (Number(studentSnap.get("stars")) || 0) + recorded.starsAwarded;
      if (recorded.starsAwarded > 0) {
        tx.update(studentRef, { stars, updatedAt: new Date().toISOString() });
      }
      return {
        progress: recorded.progress,
        starsAdded: recorded.starsAwarded,
        stars,
        score: {
          score: scored.score,
          total: scored.total,
          percentage: scored.percentage,
          passed: scored.passed,
        },
      };
    });

    return res.json(result);
  } catch (error: any) {
    console.error("[HUMAN-BODY] quiz submit error:", error?.message || error);
    return res.status(500).json({ error: "Could not submit quiz right now." });
  }
});

/* GET /api/teacher/human-body/:grade — teacher / admin view of assigned students' Human Body progress */
router.get("/teacher/human-body/:grade", ...staffGuard, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const grade = String(req.params.grade || "").trim();
    if (!grade) return res.status(400).json({ error: "Grade is required." });

    const role = req.appUser?.role;
    if (role === "faculty") {
      const allowed = await gradesForUser(req.appUser!);
      if (!allowed.includes(grade)) {
        return res.status(403).json({ error: "You are not assigned to this class." });
      }
    }

    const { db } = getFirebaseAdmin();
    let studentsQuery: FirebaseFirestore.Query = db.collection("students").where("grade", "==", grade);
    if (role !== "superadmin" && req.appUser?.schoolId) {
      studentsQuery = studentsQuery.where("schoolId", "==", req.appUser.schoolId);
    }
    const studentsSnap = await studentsQuery.get();

    const rows = await Promise.all(
      studentsSnap.docs.map(async (doc) => {
        const s = doc.data() || {};
        const classNum = classNumOf(s.grade) ?? 1;
        const pSnap = await db.collection(PROGRESS).doc(doc.id).get();
        const prog = mergeProgress(pSnap.exists ? (pSnap.data() as Partial<HumanBodyProgress>) : null, classNum);
        const sum = overallSummary(prog);
        const quizBestByCategory = SECTION_IDS.reduce((acc, sec) => {
          acc[sec] = prog.quizzes[sec]?.bestScore ?? null;
          return acc;
        }, {} as Record<SectionId, number | null>);

        return {
          studentId: doc.id,
          studentName: String(s.name || "Student"),
          grade: String(s.grade || grade),
          overallPercent: sum.overallPercent,
          sectionsCompleted: sum.sectionsCompleted,
          partsStudiedCount: sum.partsStudiedCount,
          organsLearnedCount: sum.organsLearnedCount,
          systemsCompletedCount: sum.systemsCompletedCount,
          quizzesPassed: sum.quizzesPassed,
          averageQuizPercent: sum.averageQuizPercent,
          quizBestByCategory,
          updatedAt: pSnap.exists ? prog.updatedAt : null,
        };
      })
    );

    rows.sort((a, b) => a.studentName.localeCompare(b.studentName));
    return res.json({ grade, students: rows });
  } catch (error: any) {
    console.error("[HUMAN-BODY] teacher report error:", error?.message || error);
    return res.status(500).json({ error: "Could not load class Human Body report." });
  }
});

/* GET /api/admin/human-body/content — content review status, publication & 3D asset metadata */
router.get("/admin/human-body/content", ...adminGuard, async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const { db } = getFirebaseAdmin();
    const snap = await db.collection(CONTENT).get();
    const overrides = new Map<string, Partial<ContentGovernanceRecord>>(
      snap.docs.map((d) => [d.id, d.data() as Partial<ContentGovernanceRecord>])
    );
    const records: ContentGovernanceRecord[] = DEFAULT_CONTENT_GOVERNANCE.map((base) => {
      const ov = overrides.get(base.id);
      return ov
        ? {
            ...base,
            status: (ov.status && VALID_REVIEW_STATUS.has(ov.status) ? ov.status : base.status) as ReviewStatus,
            published: typeof ov.published === "boolean" ? ov.published : base.published,
            reviewer: ov.reviewer || base.reviewer,
            reviewDate: ov.reviewDate || base.reviewDate,
          }
        : base;
    });
    return res.json({ records });
  } catch (error: any) {
    console.error("[HUMAN-BODY] admin get content error:", error?.message || error);
    return res.status(500).json({ error: "Could not load content governance records." });
  }
});

/* POST /api/admin/human-body/content — update review status & publication with audit trail */
router.post("/admin/human-body/content", ...adminGuard, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = String(req.body?.id || "");
    const status = String(req.body?.status || "");
    const published = Boolean(req.body?.published);
    const reviewer = String(req.body?.reviewer || req.appUser?.displayName || req.appUser?.email || "Admin").slice(0, 120);
    const notes = String(req.body?.notes || "").slice(0, 300);

    if (!VALID_SECTIONS.has(id)) return res.status(400).json({ error: "Unknown Human Body section." });
    if (!VALID_REVIEW_STATUS.has(status)) return res.status(400).json({ error: "Invalid review status." });

    const { db } = getFirebaseAdmin();
    const now = new Date().toISOString();
    const reviewDate = now.slice(0, 10);

    await db.collection(CONTENT).doc(id).set(
      {
        id,
        status,
        published,
        reviewer,
        reviewDate,
        updatedAt: now,
        updatedBy: req.appUser?.uid || null,
      },
      { merge: true }
    );

    await db.collection(AUDIT).add({
      sectionId: id,
      status,
      published,
      reviewer,
      notes,
      actorUid: req.appUser?.uid || null,
      actorRole: req.appUser?.role || null,
      createdAt: now,
    });

    const snap = await db.collection(CONTENT).get();
    const overrides = new Map<string, Partial<ContentGovernanceRecord>>(
      snap.docs.map((d) => [d.id, d.data() as Partial<ContentGovernanceRecord>])
    );
    const records: ContentGovernanceRecord[] = DEFAULT_CONTENT_GOVERNANCE.map((base) => {
      const ov = overrides.get(base.id);
      return ov
        ? {
            ...base,
            status: (ov.status && VALID_REVIEW_STATUS.has(ov.status) ? ov.status : base.status) as ReviewStatus,
            published: typeof ov.published === "boolean" ? ov.published : base.published,
            reviewer: ov.reviewer || base.reviewer,
            reviewDate: ov.reviewDate || base.reviewDate,
          }
        : base;
    });

    return res.json({ records });
  } catch (error: any) {
    console.error("[HUMAN-BODY] admin update content error:", error?.message || error);
    return res.status(500).json({ error: "Could not save content governance update." });
  }
});

export default router;
