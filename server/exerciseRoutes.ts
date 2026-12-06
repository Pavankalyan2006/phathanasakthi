// Exercises (Yoga and Karate): the child's own progress, the teacher's class
// view / verification / level suitability, the headmaster's school report and
// the superadmin's content editor. The catalogue itself is static code
// (src/data/exercises); Firestore holds only what changes:
//   exerciseProgress/{studentId}_{episodeId}  one record per child per episode
//   students/{id}.exerciseInstructor / exerciseSuitability / exerciseDays
//   exerciseContent/{episodeId}               a superadmin's edit (draft/published/archived)
//   exerciseContentAudit/{auto}               every content change and review action
//   exerciseReviews/{episodeId}               curriculum review + publication (review.ts):
//                                             children only get approved AND published episodes
// Identity always comes from the signed-in profile, never from the request.
import { Router, Response } from "express";
import { FieldValue, Query } from "firebase-admin/firestore";
import { episodeById, episodesFor } from "../src/data/exercises/catalogue";
import { ContentOverride, applyOverride, checkOverride } from "../src/data/exercises/content";
import { earnedBadges } from "../src/data/exercises/progress";
import { EpisodeReview, ReviewRequest, applyReviewAction, reviewCounts, reviewOf, visibleToStudents } from "../src/data/exercises/review";
import { EXERCISE_LEVELS, EXERCISE_MODULES, isExerciseModule } from "../src/data/exercises/types";
import { gradeNum } from "../src/data/grades";
import { getFirebaseAdmin } from "./firebaseAdmin";
import { AuthenticatedRequest, requireFirebaseUser, requireRole } from "./firebaseRoutes";
import { rateLimit } from "./security";
import { gradesForUser, loadTeachers, resolveSchool } from "./schoolRoutes";
import { VALID_GRADES, clientDay, nextStreak, ownStudentId } from "./studentRoutes";
import {
  StoredProgress,
  applyChildUpdate,
  applyVerification,
  buildSchoolExerciseReport,
  classExerciseView,
  cleanRange,
  cleanSuitability,
  progressDocId,
  studentExerciseDetail,
  withoutUndefined,
} from "./exerciseReports";

const router = Router();
const PROGRESS = "exerciseProgress";
const CONTENT = "exerciseContent";
const AUDIT = "exerciseContentAudit";
const REVIEWS = "exerciseReviews";

const student = [requireFirebaseUser, requireRole(["student"])];
const staff = [requireFirebaseUser, requireRole(["faculty", "admin", "superadmin"]), rateLimit("exercises-staff", 60, 60_000)];
const admins = [requireFirebaseUser, requireRole(["admin", "superadmin"]), rateLimit("exercises-admin", 30, 60_000)];
const superadmin = [requireFirebaseUser, requireRole(["superadmin"]), rateLimit("exercises-content", 60, 60_000)];

const schoolScope = (req: AuthenticatedRequest) => (req.appUser?.role === "superadmin" ? null : req.appUser?.schoolId || null);

/* ---------------- published content edits (cached a minute) ---------------- */

let publishedCache: { at: number; byId: Map<string, ContentOverride> } | null = null;
async function publishedOverrides(): Promise<Map<string, ContentOverride>> {
  if (publishedCache && Date.now() - publishedCache.at < 60_000) return publishedCache.byId;
  const snap = await getFirebaseAdmin().db.collection(CONTENT).where("status", "==", "published").get();
  const byId = new Map(snap.docs.map((d) => [d.id, d.data() as ContentOverride]));
  publishedCache = { at: Date.now(), byId };
  return byId;
}

/** The published edits that apply to a class (sent to the child with their progress). */
async function overridesForClass(classNum: number): Promise<ContentOverride[]> {
  try {
    const all = await publishedOverrides();
    const ids = new Set(EXERCISE_MODULES.flatMap((m) => episodesFor(m, classNum).map((e) => e.id)));
    return [...all.values()].filter((o) => ids.has(o.episodeId));
  } catch (error: any) {
    // The built-in text is always safe to show; an edit failing to load never blocks a child.
    console.warn("[EXERCISES] content overrides unavailable:", error?.message || error);
    return [];
  }
}

/* ---------------- review / publication (cached a minute) ---------------- */

let reviewCache: { at: number; byId: Map<string, EpisodeReview> } | null = null;
async function allReviews(): Promise<Map<string, EpisodeReview>> {
  if (reviewCache && Date.now() - reviewCache.at < 60_000) return reviewCache.byId;
  const snap = await getFirebaseAdmin().db.collection(REVIEWS).get();
  const byId = new Map(snap.docs.map((d) => [d.id, d.data() as EpisodeReview]));
  reviewCache = { at: Date.now(), byId };
  return byId;
}

/** Ids of a class's episodes children may use. Fails closed: nothing is open when reviews can't be read. */
async function publishedIdsForClass(classNum: number): Promise<string[]> {
  try {
    const reviews = await allReviews();
    return EXERCISE_MODULES.flatMap((m) => episodesFor(m, classNum).map((e) => e.id)).filter((id) => visibleToStudents(reviews.get(id)));
  } catch (error: any) {
    console.warn("[EXERCISES] reviews unavailable:", error?.message || error);
    return [];
  }
}

/**
 * Example (test) students made by scripts/seedStudents.ts carry
 * `testAccount: true`, set only by that script (no route writes it). They get
 * every episode of their class so the module can be tried before any review;
 * their screens say the lessons are not reviewed yet. Real children stay
 * behind the review gate.
 */
const isTestStudent = (s: Record<string, any> | undefined) => s?.testAccount === true;
const allIdsForClass = (classNum: number) => EXERCISE_MODULES.flatMap((m) => episodesFor(m, classNum).map((e) => e.id));

async function publicationForClass(classNum: number) {
  const reviews = await allReviews();
  return Object.fromEntries(EXERCISE_MODULES.map((m) => [m, reviewCounts(episodesFor(m, classNum).map((e) => e.id), reviews)]));
}

const recordList = (docs: FirebaseFirestore.QueryDocumentSnapshot[]) => docs.map((d) => d.data() as StoredProgress);
const byEpisode = (records: StoredProgress[]) => Object.fromEntries(records.map((r) => [r.episodeId, r]));

/** What the child's screens need (their progress records stripped of internal fields). */
const childRecord = (r: StoredProgress) => ({
  episodeId: r.episodeId,
  module: r.module,
  level: r.level,
  status: r.status,
  step: r.step,
  totalSteps: r.totalSteps,
  startedAt: r.startedAt || null,
  viewedAt: r.viewedAt || null,
  practicedAt: r.practicedAt || null,
  verifiedAt: r.verifiedAt || null,
  updatedAt: r.updatedAt || null,
});

/* ---------------------------------------------------------------
   GET /api/student/exercises
   The child's own progress for their class, their guide, the levels their
   teacher opened, the days they practised, badges and published text edits.
---------------------------------------------------------------- */
router.get("/student/exercises", ...student, rateLimit("student-exercises", 60, 60_000), async (req: AuthenticatedRequest, res: Response) => {
  const id = ownStudentId(req);
  if (!id) return res.status(403).json({ error: "Not a student account." });
  try {
    const { db } = getFirebaseAdmin();
    const [studentSnap, progressSnap] = await Promise.all([
      db.collection("students").doc(id).get(),
      db.collection(PROGRESS).where("studentId", "==", id).get(),
    ]);
    if (!studentSnap.exists) return res.status(404).json({ error: "Student record not found." });
    const s = studentSnap.data() || {};
    const grade = String(s.grade || req.appUser?.grade || "");
    const classNum = gradeNum(grade);
    const records = recordList(progressSnap.docs).filter((r) => episodeById(r.episodeId)?.classNum === classNum);
    const days: string[] = Array.isArray(s.exerciseDays) ? s.exerciseDays : [];
    return res.json({
      grade,
      classNum,
      instructor: typeof s.exerciseInstructor === "string" ? s.exerciseInstructor : null,
      suitability: cleanSuitability(s.exerciseSuitability),
      progress: records.map(childRecord),
      days,
      badges: earnedBadges(records, days),
      content: await overridesForClass(classNum),
      published: isTestStudent(s) ? allIdsForClass(classNum) : await publishedIdsForClass(classNum),
      testAccount: isTestStudent(s),
      stars: s.stars || 0,
    });
  } catch (error: any) {
    console.error("[EXERCISES] load error:", error?.message || error);
    return res.status(500).json({ error: "Could not load your exercises right now." });
  }
});

/* ---------------------------------------------------------------
   POST /api/student/exercises/:episodeId/progress
   { status: in_progress | viewed | practice_completed, step, seconds, confirmed, day }
   Only the child's own class; locked levels are refused; status only moves
   forward; stars once, the first time an episode is practised. Replaying the
   same request changes nothing.
---------------------------------------------------------------- */
router.post(
  "/student/exercises/:episodeId/progress",
  ...student,
  rateLimit("student-exercise-progress", 60, 60_000),
  async (req: AuthenticatedRequest, res: Response) => {
    const id = ownStudentId(req);
    if (!id) return res.status(403).json({ error: "Not a student account." });
    const episodeId = String(req.params.episodeId || "");
    const episode = episodeById(episodeId);
    if (!episode) return res.status(404).json({ error: "Unknown episode." });
    const testStudent = isTestStudent((await getFirebaseAdmin().db.collection("students").doc(id).get()).data());
    if (!testStudent && !(await publishedIdsForClass(episode.classNum)).includes(episode.id)) {
      return res.status(403).json({ error: "This lesson is not open yet: it is still being checked by an instructor." });
    }
    const { db } = getFirebaseAdmin();
    const studentRef = db.collection("students").doc(id);
    const progressRef = db.collection(PROGRESS).doc(progressDocId(id, episode.id));
    const now = new Date();
    const day = clientDay(req.body?.day, now);
    try {
      const result = await db.runTransaction(async (tx) => {
        const [studentSnap, existingSnap, allSnap] = await Promise.all([
          tx.get(studentRef),
          tx.get(progressRef),
          tx.get(db.collection(PROGRESS).where("studentId", "==", id)),
        ]);
        if (!studentSnap.exists) return { error: "Student record not found.", status: 404 } as const;
        const s = studentSnap.data() || {};
        const all = recordList(allSnap.docs);
        const update = applyChildUpdate({
          studentId: id,
          schoolId: s.schoolId || req.appUser?.schoolId || null,
          grade: String(s.grade || ""),
          episodeId: episode.id,
          body: req.body,
          existing: existingSnap.exists ? (existingSnap.data() as StoredProgress) : null,
          allProgress: byEpisode(all),
          suitability: cleanSuitability(s.exerciseSuitability),
          now,
        });
        if ("error" in update) return update;
        const before = earnedBadges(all, s.exerciseDays || []);
        tx.set(progressRef, withoutUndefined(update.record));
        const studentUpdate: Record<string, unknown> = { updatedAt: now.toISOString() };
        if (update.starsAdded) studentUpdate.stars = (s.stars || 0) + update.starsAdded;
        let days: string[] = Array.isArray(s.exerciseDays) ? s.exerciseDays : [];
        if (update.record.status !== "in_progress" && update.changed) {
          studentUpdate[`dailyActivity.${day}`] = FieldValue.arrayUnion(`ex_${episode.id}`);
          studentUpdate.lastActiveDate = day;
          studentUpdate.streakDays = nextStreak(s, day, now);
        }
        if (update.newlyPractised && !days.includes(day)) {
          studentUpdate.exerciseDays = FieldValue.arrayUnion(day);
          days = [...days, day];
        }
        if (Object.keys(studentUpdate).length > 1) tx.update(studentRef, studentUpdate);
        const after = earnedBadges([...all.filter((r) => r.episodeId !== episode.id), update.record], days);
        return {
          progress: childRecord(update.record),
          starsAdded: update.starsAdded,
          stars: (s.stars || 0) + update.starsAdded,
          badges: after,
          newBadges: after.filter((b) => !before.includes(b)),
        };
      });
      if ("error" in result) return res.status(result.status).json({ error: result.error });
      return res.json(result);
    } catch (error: any) {
      console.error("[EXERCISES] progress error:", error?.message || error);
      return res.status(500).json({ error: "Could not save your progress. Please try again." });
    }
  }
);

/* ---------------- teacher: their own classes only ---------------- */

/** The class, if this staff member may see it (a teacher: only the classes they teach). */
async function allowedGrade(req: AuthenticatedRequest, res: Response): Promise<string | null> {
  const grade = String(req.params.grade || "");
  if (!VALID_GRADES.includes(grade)) {
    res.status(400).json({ error: "Unknown class." });
    return null;
  }
  if (!(await gradesForUser(req)).includes(grade)) {
    res.status(403).json({ error: "You can only see the classes you teach." });
    return null;
  }
  return grade;
}

async function classStudentsOf(req: AuthenticatedRequest, grade: string) {
  const { db } = getFirebaseAdmin();
  const school = schoolScope(req);
  let q: Query = db.collection("students").where("grade", "==", grade);
  if (school) q = q.where("schoolId", "==", school);
  return (await q.get()).docs.filter((d) => d.get("active") !== false);
}

async function classRecords(req: AuthenticatedRequest, grade: string) {
  const { db } = getFirebaseAdmin();
  const school = schoolScope(req);
  let q: Query = db.collection(PROGRESS).where("grade", "==", grade);
  if (school) q = q.where("schoolId", "==", school);
  return recordList((await q.limit(20000).get()).docs);
}

/* GET /api/class/:grade/exercises?page=  — every child's Yoga/Karate summary and the review queue (50 a page). */
router.get("/class/:grade/exercises", ...staff, async (req: AuthenticatedRequest, res: Response) => {
  const grade = await allowedGrade(req, res);
  if (!grade) return;
  try {
    const [docs, records] = await Promise.all([classStudentsOf(req, grade), classRecords(req, grade)]);
    const students = docs
      .map((d) => ({
        id: d.id,
        name: String(d.get("name") || ""),
        rollNumber: String(d.get("rollNumber") ?? ""),
        avatar: d.get("avatar") || "🧒",
        exerciseSuitability: d.get("exerciseSuitability"),
      }))
      .sort((a, b) => Number(a.rollNumber) - Number(b.rollNumber));
    const view = classExerciseView(grade, students, records);
    const page = Math.max(1, Math.floor(Number(req.query.page) || 1));
    const PAGE = 50;
    return res.json({
      ...view,
      publication: await publicationForClass(gradeNum(grade)),
      review: view.review.slice((page - 1) * PAGE, page * PAGE),
      reviewTotal: view.review.length,
      page,
      pages: Math.max(1, Math.ceil(view.review.length / PAGE)),
    });
  } catch (error: any) {
    console.error("[EXERCISES] class view error:", error?.message || error);
    return res.status(500).json({ error: "Could not load the class's exercises." });
  }
});

/* GET /api/class/:grade/exercises/students/:id — one child, episode by episode. */
router.get("/class/:grade/exercises/students/:id", ...staff, async (req: AuthenticatedRequest, res: Response) => {
  const grade = await allowedGrade(req, res);
  if (!grade) return;
  try {
    const kid = (await classStudentsOf(req, grade)).find((d) => d.id === String(req.params.id));
    if (!kid) return res.status(404).json({ error: "That child is not in this class." });
    const { db } = getFirebaseAdmin();
    const records = recordList((await db.collection(PROGRESS).where("studentId", "==", kid.id).get()).docs);
    return res.json({
      student: { id: kid.id, name: kid.get("name") || "", rollNumber: String(kid.get("rollNumber") ?? ""), avatar: kid.get("avatar") || "🧒" },
      suitability: cleanSuitability(kid.get("exerciseSuitability")),
      episodes: studentExerciseDetail(grade, records),
    });
  } catch (error: any) {
    console.error("[EXERCISES] student detail error:", error?.message || error);
    return res.status(500).json({ error: "Could not load this child's exercises." });
  }
});

/*
 * POST /api/class/:grade/exercises/verify { studentId, episodeIds[≤50], undo? }
 * The teacher saw the child do it. Stars once (if the child had not been given
 * them already); undo puts the earlier status back.
 */
router.post("/class/:grade/exercises/verify", ...staff, async (req: AuthenticatedRequest, res: Response) => {
  const grade = await allowedGrade(req, res);
  if (!grade) return;
  const studentId = String(req.body?.studentId || "");
  const episodeIds: string[] = Array.isArray(req.body?.episodeIds) ? req.body.episodeIds.map(String).slice(0, 50) : [];
  if (!episodeIds.length) return res.status(400).json({ error: "Choose at least one episode." });
  const undo = req.body?.undo === true;
  try {
    const kid = (await classStudentsOf(req, grade)).find((d) => d.id === studentId);
    if (!kid) return res.status(404).json({ error: "That child is not in this class." });
    const { db } = getFirebaseAdmin();
    const teacher = { uid: String(req.firebaseUser?.uid || req.appUser?.id || ""), name: String(req.appUser?.name || "Teacher").slice(0, 80) };
    const now = new Date();
    const result = await db.runTransaction(async (tx) => {
      const studentRef = db.collection("students").doc(studentId);
      const refs = episodeIds.map((e) => db.collection(PROGRESS).doc(progressDocId(studentId, e)));
      const [studentSnap, ...snaps] = await Promise.all([tx.get(studentRef), ...refs.map((r) => tx.get(r))]);
      const errors: string[] = [];
      let stars = 0;
      const done: string[] = [];
      snaps.forEach((snap, i) => {
        const out = applyVerification(
          snap.exists ? (snap.data() as StoredProgress) : null,
          { studentId, schoolId: kid.get("schoolId") || null, grade, episodeId: episodeIds[i] },
          teacher,
          undo,
          now
        );
        if ("error" in out) return void errors.push(out.error);
        tx.set(refs[i], withoutUndefined(out.record));
        stars += out.starsAdded;
        done.push(episodeIds[i]);
      });
      if (stars) tx.update(studentRef, { stars: (studentSnap.get("stars") || 0) + stars, updatedAt: now.toISOString() });
      return { done, errors, starsAdded: stars };
    });
    console.log(`[EXERCISES] ${req.appUser?.role} ${undo ? "un-verified" : "verified"} ${result.done.length} episode(s) in ${grade}.`);
    return res.json(result);
  } catch (error: any) {
    console.error("[EXERCISES] verify error:", error?.message || error);
    return res.status(500).json({ error: "Could not save the verification." });
  }
});

/*
 * PATCH /api/class/:grade/exercises/suitability { studentId, module, levels: ["intermediate","advanced"] }
 * The teacher's judgement that a child may do a level (Advanced is never
 * opened by watching alone). An empty list closes them again.
 */
router.patch("/class/:grade/exercises/suitability", ...staff, async (req: AuthenticatedRequest, res: Response) => {
  const grade = await allowedGrade(req, res);
  if (!grade) return;
  const module = String(req.body?.module || "");
  if (!isExerciseModule(module)) return res.status(400).json({ error: "Choose Yoga or Karate." });
  const levels = (Array.isArray(req.body?.levels) ? req.body.levels : []).filter((l: unknown) => l === "intermediate" || l === "advanced");
  const ids: string[] = Array.isArray(req.body?.studentIds) ? req.body.studentIds.map(String).slice(0, 80) : [String(req.body?.studentId || "")];
  try {
    const kids = new Map((await classStudentsOf(req, grade)).map((d) => [d.id, d]));
    const { db } = getFirebaseAdmin();
    const batch = db.batch();
    const updated: string[] = [];
    for (const id of ids) {
      if (!kids.has(id)) continue;
      batch.update(db.collection("students").doc(id), {
        [`exerciseSuitability.${module}`]: EXERCISE_LEVELS.filter((l) => levels.includes(l)),
        exerciseSuitabilityBy: { uid: req.firebaseUser?.uid || null, name: String(req.appUser?.name || "").slice(0, 80), at: new Date().toISOString() },
      });
      updated.push(id);
    }
    if (!updated.length) return res.status(404).json({ error: "Those children are not in this class." });
    await batch.commit();
    return res.json({ updated, module, levels });
  } catch (error: any) {
    console.error("[EXERCISES] suitability error:", error?.message || error);
    return res.status(500).json({ error: "Could not save that." });
  }
});

/* ---------------------------------------------------------------
   GET /api/school/exercises?from=&to=&module=yoga|karate|all&schoolId=
   Headmaster (own school) and superadmin: class-wise, teacher-wise, level
   and weekly counts. Aggregates only.
---------------------------------------------------------------- */
router.get("/school/exercises", ...admins, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const school = await resolveSchool(req);
    if (!school) return res.status(404).json({ error: "Your account is not linked to a school." });
    const { from, to } = cleanRange(req.query.from, req.query.to);
    const module = isExerciseModule(req.query.module) ? req.query.module : "all";
    const { db } = getFirebaseAdmin();
    const [studentSnap, progressSnap, teachers] = await Promise.all([
      db.collection("students").where("schoolId", "==", school.id).get(),
      db.collection(PROGRESS).where("schoolId", "==", school.id).limit(50000).get(),
      loadTeachers(school.id),
    ]);
    const students = studentSnap.docs.filter((d) => d.get("active") !== false).map((d) => ({ id: d.id, grade: String(d.get("grade") || "") }));
    const report = buildSchoolExerciseReport({
      from,
      to,
      module,
      students: students.filter((s) => VALID_GRADES.includes(s.grade)),
      teachers: teachers.filter((t) => t.active).map((t) => ({ uid: t.uid, name: t.name, grades: t.grades })),
      records: recordList(progressSnap.docs),
    });
    const reviews = await allReviews();
    const publication = Object.fromEntries(
      EXERCISE_MODULES.map((m) => [m, reviewCounts(Array.from({ length: 10 }, (_, i) => episodesFor(m, i + 1).map((e) => e.id)).flat(), reviews)]),
    );
    return res.json({ school: { id: school.id, name: school.name }, ...report, publication, truncated: progressSnap.size >= 50000 });
  } catch (error: any) {
    console.error("[EXERCISES] school report error:", error?.message || error);
    return res.status(500).json({ error: "Could not load the school's exercise report." });
  }
});

/* ---------------------------------------------------------------
   Content editor. Headmasters may read; only the superadmin edits.
   GET  /api/exercises/content?module=&grade=     episodes with their edit status
   GET  /api/exercises/content/:id                built-in, edit, children's view, audit
   PUT  /api/exercises/content/:id                save a draft (validated)
   POST /api/exercises/content/:id/publish        { safetyReviewedBy }
   POST /api/exercises/content/:id/archive        retire the edit (built-in text returns)
---------------------------------------------------------------- */
router.get("/exercises/content", ...admins, async (req: AuthenticatedRequest, res: Response) => {
  const module = isExerciseModule(req.query.module) ? req.query.module : "yoga";
  const classNum = Math.min(10, Math.max(1, gradeNum(String(req.query.grade || "Class 1"))));
  try {
    const episodes = episodesFor(module, classNum);
    const [snaps, reviews] = await Promise.all([
      getFirebaseAdmin().db.getAll(...episodes.map((e) => getFirebaseAdmin().db.collection(CONTENT).doc(e.id))),
      allReviews(),
    ]);
    const edits = new Map(snaps.filter((s) => s.exists).map((s) => [s.id, s.data() as ContentOverride]));
    return res.json({
      module,
      classNum,
      publication: reviewCounts(episodes.map((e) => e.id), reviews),
      canEdit: req.appUser?.role === "superadmin",
      episodes: episodes.map((e) => {
        const o = edits.get(e.id);
        const r = reviewOf(reviews, e.id);
        return {
          kind: e.kind,
          review: { status: r.status, published: r.published, reviewedBy: r.reviewedBy || null, qualification: r.qualification || null, note: r.note || null, reviewedAt: r.reviewedAt || null },
          id: e.id,
          number: e.number,
          level: e.level,
          title: (o?.title?.English && o.status !== "archived" ? o.title.English : e.title.English),
          status: o?.status || "built_in",
          version: o?.version || 0,
          updatedAt: o?.updatedAt || null,
          updatedBy: o?.updatedBy || null,
          safetyReviewedBy: o?.safetyReviewedBy || null,
        };
      }),
    });
  } catch (error: any) {
    console.error("[EXERCISES] content list error:", error?.message || error);
    return res.status(500).json({ error: "Could not load the episodes." });
  }
});

router.get("/exercises/content/:id", ...admins, async (req: AuthenticatedRequest, res: Response) => {
  const episode = episodeById(String(req.params.id));
  if (!episode) return res.status(404).json({ error: "Unknown episode." });
  try {
    const { db } = getFirebaseAdmin();
    const [snap, auditSnap, reviewSnap] = await Promise.all([
      db.collection(CONTENT).doc(episode.id).get(),
      db.collection(AUDIT).where("episodeId", "==", episode.id).get(),
      db.collection(REVIEWS).doc(episode.id).get(),
    ]);
    const review = reviewOf(reviewSnap.exists ? { [episode.id]: reviewSnap.data() as EpisodeReview } : {}, episode.id);
    const override = snap.exists ? (snap.data() as ContentOverride) : null;
    const audit = auditSnap.docs
      .map((d) => d.data())
      .sort((a: any, b: any) => String(b.at).localeCompare(String(a.at)))
      .slice(0, 30);
    // What children would see if this edit were published.
    const preview = override ? applyOverride(episode, { ...override, status: "published" }) : episode;
    return res.json({ episode, override, preview, audit, review, canEdit: req.appUser?.role === "superadmin" });
  } catch (error: any) {
    console.error("[EXERCISES] content detail error:", error?.message || error);
    return res.status(500).json({ error: "Could not load this episode." });
  }
});

async function audit(req: AuthenticatedRequest, episodeId: string, action: string, version: number, details: Record<string, unknown> = {}) {
  await getFirebaseAdmin().db.collection(AUDIT).add({
    episodeId,
    action,
    version,
    by: req.firebaseUser?.uid || null,
    byName: String(req.appUser?.name || req.appUser?.email || "superadmin").slice(0, 80),
    at: new Date().toISOString(),
    ...details,
  });
}

router.put("/exercises/content/:id", ...superadmin, async (req: AuthenticatedRequest, res: Response) => {
  const checked = checkOverride({ ...(req.body || {}), episodeId: req.params.id }, false);
  if ("errors" in checked) return res.status(400).json({ errors: checked.errors });
  try {
    const { db } = getFirebaseAdmin();
    const ref = db.collection(CONTENT).doc(checked.override.episodeId);
    const prev = await ref.get();
    const version = (prev.get("version") || 0) + 1;
    const doc: ContentOverride = {
      ...checked.override,
      status: "draft",
      version,
      updatedAt: new Date().toISOString(),
      updatedBy: String(req.appUser?.name || req.appUser?.email || "superadmin").slice(0, 80),
    };
    await ref.set(withoutUndefined(doc));
    await audit(req, doc.episodeId, "save_draft", version, { previousStatus: prev.get("status") || null });
    publishedCache = null;
    return res.json({ override: doc });
  } catch (error: any) {
    console.error("[EXERCISES] content save error:", error?.message || error);
    return res.status(500).json({ error: "Could not save the draft." });
  }
});

router.post("/exercises/content/:id/publish", ...superadmin, async (req: AuthenticatedRequest, res: Response) => {
  const episode = episodeById(String(req.params.id));
  if (!episode) return res.status(404).json({ error: "Unknown episode." });
  try {
    const { db } = getFirebaseAdmin();
    const ref = db.collection(CONTENT).doc(episode.id);
    const snap = await ref.get();
    if (!snap.exists) return res.status(400).json({ errors: ["Save a draft first."] });
    const checked = checkOverride({ ...snap.data(), safetyReviewedBy: req.body?.safetyReviewedBy }, true);
    if ("errors" in checked) return res.status(400).json({ errors: checked.errors });
    const version = (snap.get("version") || 0) + 1;
    const doc: ContentOverride = {
      ...checked.override,
      status: "published",
      version,
      updatedAt: new Date().toISOString(),
      updatedBy: String(req.appUser?.name || req.appUser?.email || "superadmin").slice(0, 80),
    };
    await ref.set(withoutUndefined(doc));
    await audit(req, episode.id, "publish", version, { safetyReviewedBy: doc.safetyReviewedBy });
    publishedCache = null;
    return res.json({ override: doc });
  } catch (error: any) {
    console.error("[EXERCISES] content publish error:", error?.message || error);
    return res.status(500).json({ error: "Could not publish." });
  }
});

router.post("/exercises/content/:id/archive", ...superadmin, async (req: AuthenticatedRequest, res: Response) => {
  const episode = episodeById(String(req.params.id));
  if (!episode) return res.status(404).json({ error: "Unknown episode." });
  try {
    const { db } = getFirebaseAdmin();
    const ref = db.collection(CONTENT).doc(episode.id);
    const snap = await ref.get();
    if (!snap.exists) return res.status(404).json({ error: "This episode has no edit to archive." });
    const version = (snap.get("version") || 0) + 1;
    await ref.update({ status: "archived", version, updatedAt: new Date().toISOString(), updatedBy: String(req.appUser?.name || "superadmin").slice(0, 80) });
    await audit(req, episode.id, "archive", version, { previousStatus: snap.get("status") || null });
    publishedCache = null;
    return res.json({ ok: true });
  } catch (error: any) {
    console.error("[EXERCISES] content archive error:", error?.message || error);
    return res.status(500).json({ error: "Could not archive." });
  }
});

/* ---------------------------------------------------------------
   POST /api/exercises/review   (superadmin)
   { episodeIds[≤50], action: approve|request_changes|publish|unpublish|reset,
     reviewedBy, qualification, confirmSafety, note }
   Records a qualified instructor's review and publishes / hides episodes.
   Approval never publishes by itself, and nothing unreviewed can be published.
   Each episode is checked on its own; the answer lists what was done and what
   was refused.
---------------------------------------------------------------- */
router.post("/exercises/review", ...superadmin, async (req: AuthenticatedRequest, res: Response) => {
  const ids: string[] = Array.isArray(req.body?.episodeIds) ? Array.from(new Set(req.body.episodeIds.map(String))).slice(0, 50) as string[] : [];
  const episodes = ids.map((id) => episodeById(id)).filter(Boolean);
  if (!episodes.length) return res.status(400).json({ error: "Choose at least one episode." });
  const request: ReviewRequest = {
    action: req.body?.action,
    reviewedBy: req.body?.reviewedBy,
    qualification: req.body?.qualification,
    note: req.body?.note,
    confirmSafety: req.body?.confirmSafety,
  };
  const by = String(req.appUser?.name || req.appUser?.email || "superadmin").slice(0, 80);
  try {
    const { db } = getFirebaseAdmin();
    const at = new Date().toISOString();
    const done: string[] = [];
    const refused: { episodeId: string; errors: string[] }[] = [];
    await db.runTransaction(async (tx) => {
      const refs = episodes.map((e) => db.collection(REVIEWS).doc(e!.id));
      const snaps = await tx.getAll(...refs);
      done.length = 0;
      refused.length = 0;
      snaps.forEach((snap, i) => {
        const episodeId = episodes[i]!.id;
        const prev = reviewOf(snap.exists ? { [episodeId]: snap.data() as EpisodeReview } : {}, episodeId);
        const next = applyReviewAction(prev, request, at, by);
        if ("errors" in next) return refused.push({ episodeId, errors: next.errors });
        tx.set(refs[i], withoutUndefined({ ...next.review, episodeId }));
        tx.set(db.collection(AUDIT).doc(), withoutUndefined({
          episodeId,
          action: `review_${request.action}`,
          version: next.review.version,
          by: req.firebaseUser?.uid || null,
          byName: by,
          at,
          reviewedBy: next.review.reviewedBy,
          qualification: next.review.qualification,
          note: next.review.note,
          published: next.review.published,
        }));
        done.push(episodeId);
      });
    });
    reviewCache = null;
    if (!done.length) return res.status(400).json({ error: refused[0]?.errors[0] || "Nothing changed.", errors: refused[0]?.errors || [], refused });
    return res.json({ done, refused });
  } catch (error: any) {
    console.error("[EXERCISES] review error:", error?.message || error);
    return res.status(500).json({ error: "Could not save the review." });
  }
});

export default router;
