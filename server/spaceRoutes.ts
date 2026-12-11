// Space & Universe Explorer.
//   spaceProgress/{studentId}           lessons done, recently viewed, quiz records, daily challenge
//   spaceCurriculum/{schoolId}_{grade}  the class's recommended topics and assigned lessons
// The student id and class always come from the signed-in account, never from the body.
// Lesson checks and quizzes are scored here (quizzes are rebuilt from topic/class/attempt).
import { Router, Response } from "express";
import { cleanConfig, lessonById, planFor } from "../src/data/space/curriculum";
import { addRecent, completeLesson, currentProgress, indiaDay, recordQuiz, summary, type SpaceProgress } from "../src/data/space/progress";
import { QUIZ_TOPICS, scoreQuiz, type QuizTopic } from "../src/data/space/quiz";
import { bandOf, classNumOf, TOPIC_IDS } from "../src/data/space/types";
import { getFirebaseAdmin } from "./firebaseAdmin";
import { AuthenticatedRequest, requireFirebaseUser, requireRole } from "./firebaseRoutes";
import { rateLimit } from "./security";
import { gradesForUser, resolveSchool } from "./schoolRoutes";
import { ownStudentId } from "./studentRoutes";

const router = Router();
const PROGRESS = "spaceProgress";
const CURRICULUM = "spaceCurriculum";
const student = [requireFirebaseUser, requireRole(["student"]), rateLimit("space", 90, 60_000)];
const staff = [requireFirebaseUser, requireRole(["faculty", "admin", "superadmin"]), rateLimit("space-staff", 60, 60_000)];

type Loaded = { error: string; status: number } | { id: string; classNum: number; data: Record<string, any> };

async function signedInStudent(req: AuthenticatedRequest): Promise<Loaded> {
  const id = ownStudentId(req);
  if (!id) return { error: "Not a student account.", status: 403 };
  const snap = await getFirebaseAdmin().db.collection("students").doc(id).get();
  if (!snap.exists) return { error: "Student record not found.", status: 404 };
  const data = snap.data() || {};
  const classNum = classNumOf(data.grade);
  if (!classNum) return { error: "Your class is not set. Ask your teacher.", status: 400 };
  return { id, classNum, data };
}

const stamp = (p: SpaceProgress, who: { id: string; data: Record<string, any> }) => ({
  ...p, updatedAt: new Date().toISOString(), studentId: who.id, schoolId: who.data.schoolId || null, grade: String(who.data.grade || ""),
});
const configId = (schoolId: string, grade: string) => `${schoolId}_${grade.replace(/[^A-Za-z0-9 ]/g, "").replace(/\s+/g, "_")}`;

async function classConfig(schoolId: string | null, grade: string, classNum: number) {
  const band = bandOf(classNum);
  if (!schoolId) return cleanConfig(null, band);
  const snap = await getFirebaseAdmin().db.collection(CURRICULUM).doc(configId(schoolId, grade)).get();
  return cleanConfig(snap.exists ? snap.data() : null, band);
}

router.get("/student/space", ...student, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const who = await signedInStudent(req);
    if ("error" in who) return res.status(who.status).json({ error: who.error });
    const { db } = getFirebaseAdmin();
    const [snap, config] = await Promise.all([db.collection(PROGRESS).doc(who.id).get(), classConfig(who.data.schoolId || null, String(who.data.grade || ""), who.classNum)]);
    return res.json({ classNum: who.classNum, progress: currentProgress(snap.exists ? snap.data() : null, who.classNum), config, today: indiaDay() });
  } catch (error: any) {
    console.error("[SPACE] load error:", error?.message || error);
    return res.status(500).json({ error: "Could not load your progress." });
  }
});

/* POST /api/student/space/viewed {ids: ["planet:mars", ...]} — recently viewed only, no stars */
router.post("/student/space/viewed", ...student, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const ids = Array.isArray(req.body?.ids) ? req.body.ids.slice(0, 10) : [];
    if (!ids.length) return res.status(400).json({ error: "Nothing to save." });
    const who = await signedInStudent(req);
    if ("error" in who) return res.status(who.status).json({ error: who.error });
    const { db } = getFirebaseAdmin();
    const ref = db.collection(PROGRESS).doc(who.id);
    const progress = await db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      const next = addRecent(currentProgress(snap.exists ? snap.data() : null, who.classNum), ids);
      tx.set(ref, stamp(next, who));
      return next;
    });
    return res.json({ progress });
  } catch (error: any) {
    console.error("[SPACE] viewed error:", error?.message || error);
    return res.status(500).json({ error: "Could not save right now." });
  }
});

/* POST /api/student/space/lesson {lessonId, answer} */
router.post("/student/space/lesson", ...student, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const lessonId = String(req.body?.lessonId || "");
    const answer = Number(req.body?.answer);
    if (!lessonId || !Number.isInteger(answer)) return res.status(400).json({ error: "Lesson and answer are required." });
    if (!lessonById(lessonId)) return res.status(404).json({ error: "Lesson not found." });
    const who = await signedInStudent(req);
    if ("error" in who) return res.status(who.status).json({ error: who.error });
    const { db } = getFirebaseAdmin();
    const ref = db.collection(PROGRESS).doc(who.id);
    const studentRef = db.collection("students").doc(who.id);
    const result = await db.runTransaction(async (tx) => {
      const [snap, studentSnap] = await Promise.all([tx.get(ref), tx.get(studentRef)]);
      const r = completeLesson(currentProgress(snap.exists ? snap.data() : null, who.classNum), lessonId, answer, indiaDay());
      if (r.correct) tx.set(ref, stamp(r.progress, who));
      const stars = (studentSnap.get("stars") || 0) + r.starsAdded;
      if (r.starsAdded) tx.update(studentRef, { stars, updatedAt: new Date().toISOString() });
      return { correct: r.correct, starsAdded: r.starsAdded, stars, progress: r.progress };
    });
    return res.json(result);
  } catch (error: any) {
    console.error("[SPACE] lesson error:", error?.message || error);
    return res.status(500).json({ error: "Could not save right now." });
  }
});

/* POST /api/student/space/quiz {topic, attempt, answers[]} — rebuilt and scored here */
router.post("/student/space/quiz", ...student, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const topic = String(req.body?.topic || "") as QuizTopic;
    if (!QUIZ_TOPICS.includes(topic)) return res.status(400).json({ error: "Unknown quiz." });
    const answers = Array.isArray(req.body?.answers) ? req.body.answers.slice(0, 10) : null;
    if (!answers) return res.status(400).json({ error: "Answers are required." });
    const day = indiaDay();
    // The daily challenge is always today's set; topic attempts are 1-1000.
    const attempt = topic === "daily" ? day : Math.max(1, Math.min(1000, Math.round(Number(req.body?.attempt) || 1)));
    const who = await signedInStudent(req);
    if ("error" in who) return res.status(who.status).json({ error: who.error });
    const { score, total, correct } = scoreQuiz(topic, who.classNum, attempt, answers);
    const { db } = getFirebaseAdmin();
    const ref = db.collection(PROGRESS).doc(who.id);
    const studentRef = db.collection("students").doc(who.id);
    const result = await db.runTransaction(async (tx) => {
      const [snap, studentSnap] = await Promise.all([tx.get(ref), tx.get(studentRef)]);
      const r = recordQuiz(currentProgress(snap.exists ? snap.data() : null, who.classNum), topic, score, total, day, new Date().toISOString());
      tx.set(ref, stamp(r.progress, who));
      const stars = (studentSnap.get("stars") || 0) + r.starsAdded;
      if (r.starsAdded) tx.update(studentRef, { stars, updatedAt: new Date().toISOString() });
      return { score, total, correct, passed: r.passed, starsAdded: r.starsAdded, stars, progress: r.progress };
    });
    return res.json(result);
  } catch (error: any) {
    console.error("[SPACE] quiz error:", error?.message || error);
    return res.status(500).json({ error: "Could not save your result right now." });
  }
});

async function staffClass(req: AuthenticatedRequest, grade: string): Promise<{ error: string; status: number } | { schoolId: string; classNum: number }> {
  const classNum = classNumOf(grade);
  if (!classNum) return { error: "Unknown class.", status: 400 };
  const school = await resolveSchool(req);
  if (!school) return { error: "No school on this account.", status: 403 };
  if (req.appUser?.role === "faculty") {
    const allowed = await gradesForUser(req);
    if (!allowed.includes(grade)) return { error: "You are not assigned to this class.", status: 403 };
  }
  return { schoolId: school.id, classNum };
}

/* GET /api/class/:grade/space — class summary for its teachers (own school) */
router.get("/class/:grade/space", ...staff, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const grade = String(req.params.grade || "");
    const ok = await staffClass(req, grade);
    if ("error" in ok) return res.status(ok.status).json({ error: ok.error });
    const { db } = getFirebaseAdmin();
    const studentsSnap = await db.collection("students").where("schoolId", "==", ok.schoolId).where("grade", "==", grade).get();
    const kids = studentsSnap.docs.filter((d) => d.get("active") !== false);
    const refs = kids.map((d) => db.collection(PROGRESS).doc(d.id));
    const progSnaps = refs.length ? await db.getAll(...refs) : [];
    const rows = kids.map((d, i) => {
      const p = currentProgress(progSnaps[i]?.exists ? progSnaps[i].data() : null, ok.classNum);
      const s = summary(p);
      return {
        studentId: d.id, name: String(d.get("name") || "Student"), rollNumber: String(d.get("rollNumber") || ""),
        lessonsDone: s.lessonsDoneForClass, lessonsForClass: s.lessonsForClass, percent: s.percent, quizzesPassed: s.quizzesPassed,
        quizBest: Object.fromEntries(TOPIC_IDS.map((t) => [t, p.quizzes[t]?.best ?? null])),
        lastActive: p.activeDays[0] || null,
      };
    }).sort((a, b) => a.name.localeCompare(b.name));
    const config = await classConfig(ok.schoolId, grade, ok.classNum);
    return res.json({ grade, plan: planFor(bandOf(ok.classNum)), config, students: rows });
  } catch (error: any) {
    console.error("[SPACE] class error:", error?.message || error);
    return res.status(500).json({ error: "Could not load the class." });
  }
});

/* PUT /api/class/:grade/space/config {topics, assigned} */
router.put("/class/:grade/space/config", ...staff, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const grade = String(req.params.grade || "");
    const ok = await staffClass(req, grade);
    if ("error" in ok) return res.status(ok.status).json({ error: ok.error });
    const config = cleanConfig(req.body, bandOf(ok.classNum));
    await getFirebaseAdmin().db.collection(CURRICULUM).doc(configId(ok.schoolId, grade)).set({
      ...config, schoolId: ok.schoolId, grade, updatedBy: req.firebaseUser?.uid || null, updatedAt: new Date().toISOString(),
    });
    return res.json({ config });
  } catch (error: any) {
    console.error("[SPACE] config error:", error?.message || error);
    return res.status(500).json({ error: "Could not save." });
  }
});

export default router;
