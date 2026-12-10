// Explore the World (geography): one small record per child, for every student.
//   geographyProgress/{studentId}  ids of places explored, lessons read, quiz scores
// No answers, search text or location are stored. The class comes from the
// child's own record. Quiz questions are made in the browser from the map files,
// so the score is reported by the browser (clamped 0-10); the 5 stars a map's
// quiz can give are added at most once per class, so a wrong report gains little.
import { Router, Response } from "express";
import { addExplored, currentProgress, ExploreKind, GeoProgress, recordQuiz } from "../src/data/geography/progress";
import { classNumOf, MapKind } from "../src/data/geography/types";
import { getFirebaseAdmin } from "./firebaseAdmin";
import { AuthenticatedRequest, requireFirebaseUser, requireRole } from "./firebaseRoutes";
import { rateLimit } from "./security";
import { ownStudentId } from "./studentRoutes";

const router = Router();
const PROGRESS = "geographyProgress";
const student = [requireFirebaseUser, requireRole(["student"]), rateLimit("geography", 60, 60_000)];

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

/** A class change starts the quiz stars afresh (new class, new questions); places explored stay. */
function load(stored: any, classNum: number): GeoProgress {
  const p = currentProgress(stored, classNum);
  if (stored && stored.classNum && stored.classNum !== classNum) {
    p.quiz = currentProgress(null, classNum).quiz;
  }
  return p;
}

const stamp = (p: GeoProgress, who: { id: string; data: Record<string, any> }) => ({
  ...p,
  updatedAt: new Date().toISOString(),
  studentId: who.id,
  schoolId: who.data.schoolId || null,
  grade: String(who.data.grade || ""),
});

router.get("/student/geography", ...student, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const who = await signedInStudent(req);
    if ("error" in who) return res.status(who.status).json({ error: who.error });
    const snap = await getFirebaseAdmin().db.collection(PROGRESS).doc(who.id).get();
    return res.json({ progress: load(snap.exists ? snap.data() : null, who.classNum) });
  } catch (error: any) {
    console.error("[GEOGRAPHY] load error:", error?.message || error);
    return res.status(500).json({ error: "Could not load your progress." });
  }
});

/* POST /api/student/geography/explore {items: [{kind, id}]} */
router.post("/student/geography/explore", ...student, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const items = Array.isArray(req.body?.items) ? req.body.items : [];
    if (!items.length) return res.status(400).json({ error: "Nothing to save." });
    const who = await signedInStudent(req);
    if ("error" in who) return res.status(who.status).json({ error: who.error });
    const { db } = getFirebaseAdmin();
    const ref = db.collection(PROGRESS).doc(who.id);
    const progress = await db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      const { progress: next, changed } = addExplored(load(snap.exists ? snap.data() : null, who.classNum), items.map((x: any) => ({ kind: String(x?.kind) as ExploreKind, id: String(x?.id ?? "") })));
      if (changed || !snap.exists) tx.set(ref, stamp(next, who));
      return next;
    });
    return res.json({ progress });
  } catch (error: any) {
    console.error("[GEOGRAPHY] explore error:", error?.message || error);
    return res.status(500).json({ error: "Could not save right now." });
  }
});

/* POST /api/student/geography/quiz {map: world|india, score: 0-10} */
router.post("/student/geography/quiz", ...student, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const map = req.body?.map as MapKind;
    const score = Number(req.body?.score);
    if (map !== "world" && map !== "india") return res.status(400).json({ error: "Unknown quiz." });
    if (!Number.isFinite(score)) return res.status(400).json({ error: "Score missing." });
    const who = await signedInStudent(req);
    if ("error" in who) return res.status(who.status).json({ error: who.error });
    const { db } = getFirebaseAdmin();
    const ref = db.collection(PROGRESS).doc(who.id);
    const studentRef = db.collection("students").doc(who.id);
    const result = await db.runTransaction(async (tx) => {
      const [snap, studentSnap] = await Promise.all([tx.get(ref), tx.get(studentRef)]);
      const { progress, starsAdded } = recordQuiz(load(snap.exists ? snap.data() : null, who.classNum), map, score);
      tx.set(ref, stamp(progress, who));
      const stars = (studentSnap.get("stars") || 0) + starsAdded;
      if (starsAdded) tx.update(studentRef, { stars, updatedAt: new Date().toISOString() });
      return { progress, starsAdded, stars };
    });
    return res.json(result);
  } catch (error: any) {
    console.error("[GEOGRAPHY] quiz error:", error?.message || error);
    return res.status(500).json({ error: "Could not save your result right now." });
  }
});

export default router;
