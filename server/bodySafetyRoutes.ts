// My Body, My Safety (girls' body safety awareness). Content is static code
// (src/data/bodySafety); Firestore keeps one small record per child:
//   bodySafetyProgress/{studentId}  lesson finished, quiz attempts and scores
// Nothing else is stored: no quiz answers, no body-region selections, no free
// text, and no log line carries a child's name or answers. The class comes
// from the child's own record, never from the request; the quiz is scored here.
import { Router, Response } from "express";
import { classNumOf, scoreQuiz } from "../src/data/bodySafety/index";
import { BodySafetyProgress, currentProgress, markLessonDone, recordQuiz } from "../src/data/bodySafety/progress";
import { getFirebaseAdmin } from "./firebaseAdmin";
import { AuthenticatedRequest, requireFirebaseUser, requireRole } from "./firebaseRoutes";
import { rateLimit } from "./security";
import { ownStudentId } from "./studentRoutes";

const router = Router();
const PROGRESS = "bodySafetyProgress";
const student = [requireFirebaseUser, requireRole(["student"]), rateLimit("body-safety", 30, 60_000)];

type Loaded = { error: string; status: number } | { id: string; classNum: number; data: Record<string, any> };

/** The signed-in child, if her profile is a girl's in Class 1-10. */
async function eligibleStudent(req: AuthenticatedRequest): Promise<Loaded> {
  const id = ownStudentId(req);
  if (!id) return { error: "Not a student account.", status: 403 };
  const snap = await getFirebaseAdmin().db.collection("students").doc(id).get();
  if (!snap.exists) return { error: "Student record not found.", status: 404 };
  const data = snap.data() || {};
  if (data.gender !== "girl") return { error: "This lesson is for girls' profiles. Ask your teacher to check your profile.", status: 403 };
  const classNum = classNumOf(data.grade);
  if (!classNum) return { error: "Your class is not set. Ask your teacher.", status: 400 };
  return { id, classNum, data };
}

const view = (p: BodySafetyProgress) => ({
  classNum: p.classNum,
  lessonDone: Boolean(p.lessonDoneAt),
  quizAttempts: p.quiz.attempts,
  lastScore: p.quiz.lastScore,
  bestScore: p.quiz.bestScore,
  quizCompleted: Boolean(p.quiz.completedAt),
});

/* GET /api/student/body-safety — the child's own progress for her class. */
router.get("/student/body-safety", ...student, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const who = await eligibleStudent(req);
    if ("error" in who) return res.status(who.status).json({ error: who.error });
    const snap = await getFirebaseAdmin().db.collection(PROGRESS).doc(who.id).get();
    return res.json({ progress: view(currentProgress(snap.exists ? (snap.data() as BodySafetyProgress) : null, who.classNum)) });
  } catch (error: any) {
    console.error("[BODY-SAFETY] load error:", error?.message || error);
    return res.status(500).json({ error: "Could not load your progress." });
  }
});

/* POST /api/student/body-safety/lesson — "I finished the lesson". */
router.post("/student/body-safety/lesson", ...student, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const who = await eligibleStudent(req);
    if ("error" in who) return res.status(who.status).json({ error: who.error });
    const { db } = getFirebaseAdmin();
    const ref = db.collection(PROGRESS).doc(who.id);
    const progress = await db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      const next = markLessonDone(currentProgress(snap.exists ? (snap.data() as BodySafetyProgress) : null, who.classNum));
      tx.set(ref, { ...next, studentId: who.id, schoolId: who.data.schoolId || null, grade: String(who.data.grade || "") });
      return next;
    });
    return res.json({ progress: view(progress) });
  } catch (error: any) {
    console.error("[BODY-SAFETY] lesson error:", error?.message || error);
    return res.status(500).json({ error: "Could not save right now." });
  }
});

/* POST /api/student/body-safety/quiz {answers: {questionId: optionIndex}} — scored here; answers are not stored. */
router.post("/student/body-safety/quiz", ...student, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const who = await eligibleStudent(req);
    if ("error" in who) return res.status(who.status).json({ error: who.error });
    const score = scoreQuiz(who.classNum, req.body?.answers);
    if (score.results.some((r) => r.chosen === null)) return res.status(400).json({ error: "Answer every question first." });
    const { db } = getFirebaseAdmin();
    const ref = db.collection(PROGRESS).doc(who.id);
    const studentRef = db.collection("students").doc(who.id);
    const result = await db.runTransaction(async (tx) => {
      const [snap, studentSnap] = await Promise.all([tx.get(ref), tx.get(studentRef)]);
      const { progress, starsAdded } = recordQuiz(currentProgress(snap.exists ? (snap.data() as BodySafetyProgress) : null, who.classNum), score.correct);
      tx.set(ref, { ...progress, studentId: who.id, schoolId: who.data.schoolId || null, grade: String(who.data.grade || "") });
      const stars = (studentSnap.get("stars") || 0) + starsAdded;
      if (starsAdded) tx.update(studentRef, { stars, updatedAt: new Date().toISOString() });
      return { progress, starsAdded, stars };
    });
    return res.json({
      score: { total: score.total, correct: score.correct, results: score.results },
      progress: view(result.progress),
      starsAdded: result.starsAdded,
      stars: result.stars,
    });
  } catch (error: any) {
    console.error("[BODY-SAFETY] quiz error:", error?.message || error);
    return res.status(500).json({ error: "Could not save your result right now." });
  }
});

export default router;
