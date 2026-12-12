// Creative Studio.
//   creativeProjects/{id}                     a child's own project (editable JSON doc + small JPEG thumbnail)
//   creativeChallenges/{id}                   a teacher's challenge for one class (school + grade, optional section)
//   creativeSubmissions/{challengeId}_{student}  a COPY of the project the child chose to submit, + teacher feedback
//   creativeRewards/{studentId}               which finish/challenge stars were already given
// Privacy: a project is private to its owner. Staff never read creativeProjects except those the
// child explicitly shared (sharedWithTeacher) in their own class, and submissions to their own challenges.
// The owner always comes from the signed-in account. An id that is not yours answers 404, like a missing one.
import { Router, Response } from "express";
import { randomUUID } from "node:crypto";
import { achievements, builtInChallenges, CHALLENGE_STARS, cleanChallenge, FINISH_STARS, isLate, meaningful, validateDoc } from "../src/data/creative/projects";
import { byteLength, classNumOf, cleanTitle, isThumb, LIMITS, PROJECT_KINDS, type ProjectKind, type ProjectSummary } from "../src/data/creative/types";
import { indiaDay } from "../src/data/space/progress";
import { getFirebaseAdmin } from "./firebaseAdmin";
import { AuthenticatedRequest, requireFirebaseUser, requireRole } from "./firebaseRoutes";
import { rateLimit } from "./security";
import { gradesForUser, resolveSchool } from "./schoolRoutes";
import { ownStudentId } from "./studentRoutes";

type Generate = (prompt: string, options?: { temperature?: number; format?: unknown; timeoutMs?: number; interactive?: boolean }) => Promise<{ text: string; model: string }>;

const PROJECTS = "creativeProjects";
const CHALLENGES = "creativeChallenges";
const SUBMISSIONS = "creativeSubmissions";
const REWARDS = "creativeRewards";
const student = [requireFirebaseUser, requireRole(["student"]), rateLimit("creative", 120, 60_000)];
const staff = [requireFirebaseUser, requireRole(["faculty", "admin", "superadmin"]), rateLimit("creative-staff", 90, 60_000)];
const ID_RE = /^[A-Za-z0-9_-]{6,60}$/;
export const FINISH_PER_DAY = 3;

type Child = { id: string; grade: string; section: string; schoolId: string | null; classNum: number; name: string };
async function signedInStudent(req: AuthenticatedRequest): Promise<{ error: string; status: number } | Child> {
  const id = ownStudentId(req);
  if (!id) return { error: "Not a student account.", status: 403 };
  const snap = await getFirebaseAdmin().db.collection("students").doc(id).get();
  if (!snap.exists) return { error: "Student record not found.", status: 404 };
  const d = snap.data() || {};
  return { id, grade: String(d.grade || ""), section: String(d.section || "A").toUpperCase(), schoolId: d.schoolId || null, classNum: classNumOf(d.grade) || 1, name: String(d.name || "") };
}

async function staffClass(req: AuthenticatedRequest, grade: string): Promise<{ error: string; status: number } | { schoolId: string }> {
  if (!classNumOf(grade)) return { error: "Unknown class.", status: 400 };
  const school = await resolveSchool(req);
  if (!school) return { error: "No school on this account.", status: 403 };
  if (req.appUser?.role === "faculty" && !(await gradesForUser(req)).includes(grade)) return { error: "You are not assigned to this class.", status: 403 };
  return { schoolId: school.id };
}

export function summaryOf(id: string, d: Record<string, any>): ProjectSummary {
  return {
    id, kind: d.kind, title: d.title || "", category: d.category || "", status: d.status === "finished" ? "finished" : "draft",
    sharedWithTeacher: d.sharedWithTeacher === true, thumb: d.thumb || null, challengeId: d.challengeId || null,
    createdAt: d.createdAt || "", updatedAt: d.updatedAt || "", size: Number(d.size) || 0,
  };
}

/** Checks a create/update body. Returns the fields to store or an error. */
export function cleanProjectBody(body: any, kindFixed?: ProjectKind): { error: string } | { kind: ProjectKind; title: string; category: string; docJson: string; thumb: string | null; status?: "draft" | "finished"; size: number } {
  const kind = (kindFixed || String(body?.kind || "")) as ProjectKind;
  if (!PROJECT_KINDS.includes(kind)) return { error: "Unknown project type." };
  if (kindFixed && body?.kind && body.kind !== kindFixed) return { error: "A project's type cannot change." };
  const docError = validateDoc(kind, body?.doc);
  if (docError) return { error: docError };
  const docJson = JSON.stringify(body.doc);
  const size = byteLength(docJson);
  if (size > LIMITS.docBytes) return { error: "This project is too big to save. Try removing some parts." };
  let thumb: string | null = null;
  if (body?.thumb != null) {
    if (!isThumb(body.thumb)) return { error: "The preview picture is not valid." };
    thumb = body.thumb;
  }
  const status = body?.status === "finished" ? "finished" : body?.status === "draft" ? "draft" : undefined;
  return { kind, title: cleanTitle(body?.title), category: String(body?.category || "").slice(0, 40).replace(/[^a-z0-9_-]/gi, ""), docJson, thumb, status, size };
}

async function ownProject(childId: string, id: string) {
  if (!ID_RE.test(id)) return null;
  const ref = getFirebaseAdmin().db.collection(PROJECTS).doc(id);
  const snap = await ref.get();
  if (!snap.exists || snap.get("ownerId") !== childId || snap.get("deleted") === true) return null;
  return { ref, data: snap.data() as Record<string, any> };
}

/** Stars once per project for finishing something real (FINISH_STARS); in the same transaction. */
async function addStars(tx: FirebaseFirestore.Transaction, childId: string, key: string, n: number): Promise<{ added: number; total: number | null }> {
  const { db } = getFirebaseAdmin();
  const rRef = db.collection(REWARDS).doc(childId);
  const sRef = db.collection("students").doc(childId);
  const [rSnap, sSnap] = await Promise.all([tx.get(rRef), tx.get(sRef)]);
  const given: string[] = (rSnap.exists && Array.isArray(rSnap.get("given")) ? rSnap.get("given") : []).slice(-500);
  const current = Number(sSnap.get("stars")) || 0;
  if (given.includes(key)) return { added: 0, total: current };
  // finishing gives stars for at most FINISH_PER_DAY projects a day (templates make a "finished" poster easy)
  const today = indiaDay();
  const daily = rSnap.exists && rSnap.get("day") === today ? Number(rSnap.get("finishedToday")) || 0 : 0;
  const isFinish = key.startsWith("finish:");
  if (isFinish && daily >= FINISH_PER_DAY) return { added: 0, total: current };
  tx.set(rRef, { given: [...given, key], updatedAt: new Date().toISOString(), day: today, finishedToday: daily + (isFinish ? 1 : 0) });
  tx.update(sRef, { stars: current + n });
  return { added: n, total: current + n };
}

const fail = (tag: string) => (error: any, res: Response) => {
  console.error(`[CREATIVE] ${tag} error:`, error?.message || error);
  return res.status(500).json({ error: "Something went wrong. Your work is still on this device; try again." });
};

export function createCreativeRouter(generate?: Generate) {
  const router = Router();

  /* GET /api/student/creative/projects?kind=&status=&q=&limit=&before= — own projects, newest first */
  router.get("/student/creative/projects", ...student, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const who = await signedInStudent(req);
      if ("error" in who) return res.status(who.status).json({ error: who.error });
      const snap = await getFirebaseAdmin().db.collection(PROJECTS).where("ownerId", "==", who.id)
        .select("kind", "title", "category", "status", "sharedWithTeacher", "thumb", "challengeId", "createdAt", "updatedAt", "size", "deleted").get();
      const kind = String(req.query.kind || ""), status = String(req.query.status || ""), q = String(req.query.q || "").toLowerCase().trim();
      const from = String(req.query.from || ""), to = String(req.query.to || "");
      let all = snap.docs.filter((d) => d.get("deleted") !== true).map((d) => summaryOf(d.id, d.data()));
      const totals = { count: all.length };
      if (PROJECT_KINDS.includes(kind as ProjectKind)) all = all.filter((p) => p.kind === kind);
      if (status === "draft" || status === "finished") all = all.filter((p) => p.status === status);
      if (req.query.shared === "1") all = all.filter((p) => p.sharedWithTeacher);
      if (q) all = all.filter((p) => p.title.toLowerCase().includes(q));
      if (/^\d{4}-\d{2}-\d{2}$/.test(from)) all = all.filter((p) => p.updatedAt.slice(0, 10) >= from);
      if (/^\d{4}-\d{2}-\d{2}$/.test(to)) all = all.filter((p) => p.updatedAt.slice(0, 10) <= to);
      all.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      const limit = Math.min(48, Math.max(1, Number(req.query.limit) || 24));
      const offset = Math.max(0, Number(req.query.offset) || 0);
      return res.json({ projects: all.slice(offset, offset + limit), total: all.length, ...totals, more: offset + limit < all.length });
    } catch (e) { return fail("list")(e, res); }
  });

  /* GET /api/student/creative/projects/:id — full project (own only) */
  router.get("/student/creative/projects/:id", ...student, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const who = await signedInStudent(req);
      if ("error" in who) return res.status(who.status).json({ error: who.error });
      const p = await ownProject(who.id, String(req.params.id));
      if (!p) return res.status(404).json({ error: "Project not found." });
      return res.json({ project: { ...summaryOf(p.ref.id, p.data), doc: JSON.parse(p.data.docJson || "null"), version: p.data.version || 1 } });
    } catch (e) { return fail("get")(e, res); }
  });

  /* POST /api/student/creative/projects {kind, title, category, doc, thumb, status, challengeId} */
  router.post("/student/creative/projects", ...student, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const who = await signedInStudent(req);
      if ("error" in who) return res.status(who.status).json({ error: who.error });
      const clean = cleanProjectBody(req.body);
      if ("error" in clean) return res.status(400).json({ error: clean.error });
      const { db } = getFirebaseAdmin();
      const count = await db.collection(PROJECTS).where("ownerId", "==", who.id).count().get();
      if (count.data().count >= LIMITS.projectsPerStudent) return res.status(400).json({ error: "You have too many projects. Delete some old ones first." });
      const now = new Date().toISOString();
      const ref = db.collection(PROJECTS).doc(randomUUID());
      const status = clean.status === "finished" && meaningful(clean.kind, req.body.doc) ? "finished" : "draft";
      const challengeId = typeof req.body?.challengeId === "string" && /^[A-Za-z0-9_-]{1,80}$/.test(req.body.challengeId) ? req.body.challengeId : null;
      const data = {
        ownerId: who.id, schoolId: who.schoolId, grade: who.grade, section: who.section, kind: clean.kind,
        title: clean.title, category: clean.category, docJson: clean.docJson, thumb: clean.thumb, size: clean.size,
        status, sharedWithTeacher: false, challengeId, createdAt: now, updatedAt: now, version: 1,
      };
      const stars = await db.runTransaction(async (tx) => {
        const r = status === "finished" ? await addStars(tx, who.id, `finish:${ref.id}`, FINISH_STARS) : { added: 0, total: null };
        tx.set(ref, data);
        return r;
      });
      return res.json({ project: summaryOf(ref.id, data), version: 1, stars: stars.added, totalStars: stars.total, notMeaningful: clean.status === "finished" && status !== "finished" });
    } catch (e) { return fail("create")(e, res); }
  });

  /* PUT /api/student/creative/projects/:id {doc, title, category, thumb, status, baseVersion} — version-checked */
  router.put("/student/creative/projects/:id", ...student, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const who = await signedInStudent(req);
      if ("error" in who) return res.status(who.status).json({ error: who.error });
      const id = String(req.params.id);
      if (!ID_RE.test(id)) return res.status(404).json({ error: "Project not found." });
      const { db } = getFirebaseAdmin();
      const ref = db.collection(PROJECTS).doc(id);
      const out = await db.runTransaction(async (tx) => {
        const snap = await tx.get(ref);
        if (!snap.exists || snap.get("ownerId") !== who.id || snap.get("deleted") === true) return { status: 404, error: "Project not found." } as const;
        const cur = snap.data() as Record<string, any>;
        const clean = cleanProjectBody({ ...req.body, doc: req.body?.doc ?? JSON.parse(cur.docJson || "null") }, cur.kind);
        if ("error" in clean) return { status: 400, error: clean.error } as const;
        const base = Number(req.body?.baseVersion);
        if (Number.isFinite(base) && base > 0 && base !== (cur.version || 1)) return { status: 409, error: "This project was changed on another device. Reload it to see the newest version.", version: cur.version || 1 } as const;
        const wantFinished = clean.status === "finished" || (clean.status === undefined && cur.status === "finished");
        const status = wantFinished && meaningful(cur.kind, JSON.parse(clean.docJson)) ? "finished" : "draft";
        const next = {
          ...cur, title: req.body?.title !== undefined ? clean.title : cur.title, category: req.body?.category !== undefined ? clean.category : cur.category,
          docJson: clean.docJson, size: clean.size, thumb: req.body?.thumb !== undefined ? clean.thumb : cur.thumb, status,
          updatedAt: new Date().toISOString(), version: (cur.version || 1) + 1,
        };
        const r = status === "finished" ? await addStars(tx, who.id, `finish:${id}`, FINISH_STARS) : { added: 0, total: null };
        tx.set(ref, next);
        return { project: summaryOf(id, next), version: next.version, stars: r.added, totalStars: r.total, notMeaningful: clean.status === "finished" && status !== "finished" };
      });
      if ("error" in out) return res.status(out.status).json(out);
      return res.json(out);
    } catch (e) { return fail("update")(e, res); }
  });

  /* PATCH /api/student/creative/projects/:id {title?, sharedWithTeacher?} — rename / share / stop sharing */
  router.patch("/student/creative/projects/:id", ...student, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const who = await signedInStudent(req);
      if ("error" in who) return res.status(who.status).json({ error: who.error });
      const p = await ownProject(who.id, String(req.params.id));
      if (!p) return res.status(404).json({ error: "Project not found." });
      const update: Record<string, any> = { updatedAt: new Date().toISOString() };
      if (req.body?.title !== undefined) {
        const t = cleanTitle(req.body.title);
        if (!t) return res.status(400).json({ error: "Give it a name." });
        update.title = t;
      }
      if (typeof req.body?.sharedWithTeacher === "boolean") {
        update.sharedWithTeacher = req.body.sharedWithTeacher;
        update.sharedAt = req.body.sharedWithTeacher ? update.updatedAt : null;
      }
      await p.ref.update(update);
      return res.json({ project: summaryOf(p.ref.id, { ...p.data, ...update }) });
    } catch (e) { return fail("patch")(e, res); }
  });

  /* POST /api/student/creative/projects/:id/duplicate */
  router.post("/student/creative/projects/:id/duplicate", ...student, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const who = await signedInStudent(req);
      if ("error" in who) return res.status(who.status).json({ error: who.error });
      const p = await ownProject(who.id, String(req.params.id));
      if (!p) return res.status(404).json({ error: "Project not found." });
      const { db } = getFirebaseAdmin();
      const count = await db.collection(PROJECTS).where("ownerId", "==", who.id).count().get();
      if (count.data().count >= LIMITS.projectsPerStudent) return res.status(400).json({ error: "You have too many projects. Delete some old ones first." });
      const now = new Date().toISOString();
      const ref = db.collection(PROJECTS).doc(randomUUID());
      const data = { ...p.data, title: cleanTitle(`${p.data.title || ""} (copy)`), status: "draft", sharedWithTeacher: false, sharedAt: null, challengeId: null, createdAt: now, updatedAt: now, version: 1 };
      await ref.set(data);
      return res.json({ project: summaryOf(ref.id, data) });
    } catch (e) { return fail("duplicate")(e, res); }
  });

  /* DELETE /api/student/creative/projects/:id — removes the project; submitted copies stay with the teacher */
  router.delete("/student/creative/projects/:id", ...student, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const who = await signedInStudent(req);
      if ("error" in who) return res.status(who.status).json({ error: who.error });
      const p = await ownProject(who.id, String(req.params.id));
      if (!p) return res.status(404).json({ error: "Project not found." });
      await p.ref.delete();
      return res.json({ deleted: true });
    } catch (e) { return fail("delete")(e, res); }
  });

  /* GET /api/student/creative/challenges — built-in + own class's teacher challenges + own submissions */
  router.get("/student/creative/challenges", ...student, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const who = await signedInStudent(req);
      if ("error" in who) return res.status(who.status).json({ error: who.error });
      const { db } = getFirebaseAdmin();
      const today = indiaDay();
      const [chSnap, subSnap] = await Promise.all([
        who.schoolId ? db.collection(CHALLENGES).where("schoolId", "==", who.schoolId).where("grade", "==", who.grade).get() : null,
        db.collection(SUBMISSIONS).where("studentId", "==", who.id).select("challengeId", "projectTitle", "kind", "submittedAt", "late", "reviewed", "feedback", "reviewedAt").get(),
      ]);
      const classChallenges = (chSnap?.docs || [])
        .map((d) => ({ id: d.id, ...(d.data() as any) }))
        .filter((c) => c.deleted !== true && (c.section === "all" || c.section === who.section))
        .map((c) => ({ id: c.id, title: c.title, description: c.description, kind: c.kind, deadline: c.deadline, reference: c.reference, status: c.status, teacherName: c.teacherName || "", createdAt: c.createdAt }))
        .sort((a, b) => a.deadline.localeCompare(b.deadline));
      const submissions = subSnap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
      return res.json({ today, builtIn: builtInChallenges(today), classChallenges, submissions });
    } catch (e) { return fail("challenges")(e, res); }
  });

  /* POST /api/student/creative/challenges/:cid/submit {projectId} — copies the project for the teacher */
  router.post("/student/creative/challenges/:cid/submit", ...student, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const who = await signedInStudent(req);
      if ("error" in who) return res.status(who.status).json({ error: who.error });
      const cid = String(req.params.cid);
      if (!ID_RE.test(cid)) return res.status(404).json({ error: "Challenge not found." });
      const { db } = getFirebaseAdmin();
      const chSnap = await db.collection(CHALLENGES).doc(cid).get();
      const ch = chSnap.data() as any;
      if (!chSnap.exists || ch.deleted === true || ch.schoolId !== who.schoolId || ch.grade !== who.grade || !(ch.section === "all" || ch.section === who.section)) return res.status(404).json({ error: "Challenge not found." });
      if (ch.status === "closed") return res.status(400).json({ error: "This challenge is closed." });
      const p = await ownProject(who.id, String(req.body?.projectId || ""));
      if (!p) return res.status(404).json({ error: "Project not found." });
      if (p.data.kind !== ch.kind) return res.status(400).json({ error: "This challenge asks for a different kind of project." });
      if (!meaningful(p.data.kind, JSON.parse(p.data.docJson || "null"))) return res.status(400).json({ error: "Add a little more to your project before you submit it." });
      const today = indiaDay();
      const ref = db.collection(SUBMISSIONS).doc(`${cid}_${who.id}`);
      const result = await db.runTransaction(async (tx) => {
        const prev = await tx.get(ref);
        const r = await addStars(tx, who.id, `challenge:${cid}`, CHALLENGE_STARS);
        const data = {
          challengeId: cid, studentId: who.id, studentName: who.name, schoolId: who.schoolId, grade: who.grade, section: who.section,
          projectId: p.ref.id, projectTitle: p.data.title || "", kind: p.data.kind, docJson: p.data.docJson, thumb: p.data.thumb || null,
          submittedAt: new Date().toISOString(), late: isLate(ch.deadline, today), versions: (prev.exists ? Number(prev.get("versions")) || 1 : 0) + 1,
          reviewed: false, feedback: prev.exists ? prev.get("feedback") || "" : "", reviewedAt: null,
        };
        tx.set(ref, data);
        tx.update(p.ref, { challengeId: cid });
        return { stars: r.added, totalStars: r.total, late: data.late };
      });
      return res.json({ submitted: true, ...result });
    } catch (e) { return fail("submit")(e, res); }
  });

  /* GET /api/student/creative/summary — counts + achievements (no project content) */
  router.get("/student/creative/summary", ...student, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const who = await signedInStudent(req);
      if ("error" in who) return res.status(who.status).json({ error: who.error });
      const { db } = getFirebaseAdmin();
      const [pSnap, sSnap] = await Promise.all([
        db.collection(PROJECTS).where("ownerId", "==", who.id).select("kind", "status", "deleted").get(),
        db.collection(SUBMISSIONS).where("studentId", "==", who.id).count().get(),
      ]);
      const list = pSnap.docs.filter((d) => d.get("deleted") !== true).map((d) => summaryOf(d.id, d.data()));
      const byKind = Object.fromEntries(PROJECT_KINDS.map((k) => [k, list.filter((p) => p.kind === k).length]));
      return res.json({ total: list.length, finished: list.filter((p) => p.status === "finished").length, byKind, submissions: sSnap.data().count, achievements: achievements(list, sSnap.data().count) });
    } catch (e) { return fail("summary")(e, res); }
  });

  /* POST /api/student/creative/ideas {kind, topic, lang} — optional hints. Sends only the kind, topic words and class band. */
  router.post("/student/creative/ideas", ...student, rateLimit("creative-ideas", 8, 60_000), async (req: AuthenticatedRequest, res: Response) => {
    try {
      const who = await signedInStudent(req);
      if ("error" in who) return res.status(who.status).json({ error: who.error });
      const kind = String(req.body?.kind || "");
      if (!["story", "poem", "drawing", "painting", "poster"].includes(kind)) return res.status(400).json({ error: "Ideas are for stories, poems, drawings and posters." });
      const topic = String(req.body?.topic || "").replace(/[\u0000-\u001f<>]/g, " ").trim().slice(0, 60);
      const lang = ["English", "Telugu", "Hindi"].includes(req.body?.lang) ? req.body.lang : "English";
      const fallback = fallbackIdeas(kind, topic, lang);
      if (!generate || !topic) return res.json({ ideas: fallback, source: "text" });
      try {
        const prompt = `You help a Class ${who.classNum} child in India start their own ${kind}. Topic: "${topic}". ` +
          `Give 4 short starting HINTS in ${lang} (questions or ideas to think about, at most 15 words each). ` +
          `Never write the ${kind} itself, never a full sentence of a story or line of a poem the child could copy. ` +
          `Nothing scary, violent or about real people. Answer JSON {"ideas": ["...", "...", "...", "..."]}.`;
        const out = await generate(prompt, { temperature: 0.7, interactive: true, timeoutMs: 15_000, format: { type: "object", properties: { ideas: { type: "array", items: { type: "string" } } }, required: ["ideas"] } });
        const ideas = (JSON.parse(out.text).ideas || []).map((s: unknown) => String(s).trim().slice(0, 140)).filter((s: string) => s && s.split(/\s+/).length <= 22).slice(0, 4);
        console.log(`[CREATIVE] ideas ${kind} class ${who.classNum} -> ${ideas.length}`);
        return res.json(ideas.length >= 2 ? { ideas, source: "ai" } : { ideas: fallback, source: "text" });
      } catch {
        return res.json({ ideas: fallback, source: "text" });
      }
    } catch (e) { return fail("ideas")(e, res); }
  });

  /* ---------------- staff ---------------- */

  /* GET /api/class/:grade/creative — challenges, submission counts and shared-project count (no private work) */
  router.get("/class/:grade/creative", ...staff, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const grade = String(req.params.grade || "");
      const ok = await staffClass(req, grade);
      if ("error" in ok) return res.status(ok.status).json({ error: ok.error });
      const { db } = getFirebaseAdmin();
      const [chSnap, subSnap, shared, kids] = await Promise.all([
        db.collection(CHALLENGES).where("schoolId", "==", ok.schoolId).where("grade", "==", grade).get(),
        db.collection(SUBMISSIONS).where("schoolId", "==", ok.schoolId).where("grade", "==", grade).select("challengeId", "reviewed", "late").get(),
        db.collection(PROJECTS).where("schoolId", "==", ok.schoolId).where("grade", "==", grade).where("sharedWithTeacher", "==", true).count().get(),
        db.collection("students").where("schoolId", "==", ok.schoolId).where("grade", "==", grade).select("active").get(),
      ]);
      const subs = subSnap.docs.map((d) => d.data() as any);
      const challenges = chSnap.docs.filter((d) => d.get("deleted") !== true).map((d) => {
        const c = d.data() as any; const mine = subs.filter((s) => s.challengeId === d.id);
        return { id: d.id, title: c.title, description: c.description, kind: c.kind, deadline: c.deadline, section: c.section, reference: c.reference, status: c.status, teacherName: c.teacherName || "", createdAt: c.createdAt, submitted: mine.length, reviewed: mine.filter((s) => s.reviewed).length, late: mine.filter((s) => s.late).length };
      }).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      return res.json({ challenges, sharedProjects: shared.data().count, students: kids.docs.filter((d) => d.get("active") !== false).length });
    } catch (e) { return fail("class")(e, res); }
  });

  /* POST /api/class/:grade/creative/challenges — create; PUT …/:id — edit; DELETE …/:id */
  router.post("/class/:grade/creative/challenges", ...staff, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const grade = String(req.params.grade || "");
      const ok = await staffClass(req, grade);
      if ("error" in ok) return res.status(ok.status).json({ error: ok.error });
      const clean = cleanChallenge(req.body);
      if ("error" in clean) return res.status(400).json({ error: clean.error });
      const ref = getFirebaseAdmin().db.collection(CHALLENGES).doc(randomUUID());
      const data = { ...clean, section: clean.section.toUpperCase() === "ALL" ? "all" : clean.section.toUpperCase(), grade, schoolId: ok.schoolId, teacherId: req.firebaseUser!.uid, teacherName: String(req.appUser?.name || req.appUser?.displayName || ""), createdAt: new Date().toISOString() };
      await ref.set(data);
      return res.json({ challenge: { id: ref.id, ...data } });
    } catch (e) { return fail("challenge-create")(e, res); }
  });

  async function staffChallenge(req: AuthenticatedRequest) {
    const grade = String(req.params.grade || "");
    const ok = await staffClass(req, grade);
    if ("error" in ok) return ok;
    const id = String(req.params.id || "");
    if (!ID_RE.test(id)) return { error: "Challenge not found.", status: 404 };
    const ref = getFirebaseAdmin().db.collection(CHALLENGES).doc(id);
    const snap = await ref.get();
    if (!snap.exists || snap.get("schoolId") !== ok.schoolId || snap.get("grade") !== grade || snap.get("deleted") === true) return { error: "Challenge not found.", status: 404 };
    return { ref, data: snap.data() as any, schoolId: ok.schoolId, grade };
  }

  router.put("/class/:grade/creative/challenges/:id", ...staff, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const c = await staffChallenge(req);
      if ("error" in c) return res.status(c.status).json({ error: c.error });
      const clean = cleanChallenge({ ...c.data, ...req.body, kind: c.data.kind });
      if ("error" in clean) return res.status(400).json({ error: clean.error });
      const update = { ...clean, section: clean.section.toUpperCase() === "ALL" ? "all" : clean.section.toUpperCase(), kind: c.data.kind, updatedAt: new Date().toISOString() };
      await c.ref.update(update);
      return res.json({ challenge: { id: c.ref.id, ...c.data, ...update } });
    } catch (e) { return fail("challenge-edit")(e, res); }
  });

  router.delete("/class/:grade/creative/challenges/:id", ...staff, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const c = await staffChallenge(req);
      if ("error" in c) return res.status(c.status).json({ error: c.error });
      await c.ref.update({ deleted: true, status: "closed", updatedAt: new Date().toISOString() });
      return res.json({ deleted: true });
    } catch (e) { return fail("challenge-delete")(e, res); }
  });

  /* GET /api/class/:grade/creative/challenges/:id/submissions — submitted copies (with their content) */
  router.get("/class/:grade/creative/challenges/:id/submissions", ...staff, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const c = await staffChallenge(req);
      if ("error" in c) return res.status(c.status).json({ error: c.error });
      const snap = await getFirebaseAdmin().db.collection(SUBMISSIONS).where("challengeId", "==", c.ref.id).get();
      const submissions = snap.docs.map((d) => {
        const s = d.data() as any;
        if (s.schoolId !== c.schoolId) return null;
        return { id: d.id, studentId: s.studentId, studentName: s.studentName, section: s.section, projectTitle: s.projectTitle, kind: s.kind, thumb: s.thumb, doc: JSON.parse(s.docJson || "null"), submittedAt: s.submittedAt, late: s.late, versions: s.versions, reviewed: s.reviewed, feedback: s.feedback, reviewedAt: s.reviewedAt };
      }).filter(Boolean);
      return res.json({ challenge: { id: c.ref.id, ...c.data }, submissions });
    } catch (e) { return fail("submissions")(e, res); }
  });

  /* PATCH /api/class/:grade/creative/challenges/:id/submissions/:studentId {feedback, reviewed} */
  router.patch("/class/:grade/creative/challenges/:id/submissions/:studentId", ...staff, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const c = await staffChallenge(req);
      if ("error" in c) return res.status(c.status).json({ error: c.error });
      const sid = String(req.params.studentId || "");
      if (!/^[A-Za-z0-9_-]{1,60}$/.test(sid)) return res.status(404).json({ error: "Submission not found." });
      const ref = getFirebaseAdmin().db.collection(SUBMISSIONS).doc(`${c.ref.id}_${sid}`);
      const snap = await ref.get();
      if (!snap.exists || snap.get("schoolId") !== c.schoolId) return res.status(404).json({ error: "Submission not found." });
      const update: Record<string, any> = {};
      if (req.body?.feedback !== undefined) update.feedback = String(req.body.feedback).trim().slice(0, 1000);
      if (typeof req.body?.reviewed === "boolean") { update.reviewed = req.body.reviewed; update.reviewedAt = req.body.reviewed ? new Date().toISOString() : null; update.reviewedBy = req.firebaseUser!.uid; }
      if (!Object.keys(update).length) return res.status(400).json({ error: "Nothing to save." });
      await ref.update(update);
      return res.json({ saved: true, ...update });
    } catch (e) { return fail("review")(e, res); }
  });

  /* GET /api/class/:grade/creative/shared — projects children chose to share (own class only) */
  router.get("/class/:grade/creative/shared", ...staff, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const grade = String(req.params.grade || "");
      const ok = await staffClass(req, grade);
      if ("error" in ok) return res.status(ok.status).json({ error: ok.error });
      const { db } = getFirebaseAdmin();
      const snap = await db.collection(PROJECTS).where("schoolId", "==", ok.schoolId).where("grade", "==", grade).where("sharedWithTeacher", "==", true).get();
      const names = new Map<string, string>();
      const ids = [...new Set(snap.docs.map((d) => String(d.get("ownerId"))))];
      if (ids.length) (await db.getAll(...ids.map((i) => db.collection("students").doc(i)))).forEach((s) => names.set(s.id, String(s.get("name") || "")));
      const projects = snap.docs.map((d) => {
        const p = d.data() as any;
        return { ...summaryOf(d.id, p), studentId: p.ownerId, studentName: names.get(p.ownerId) || "", sharedAt: p.sharedAt || p.updatedAt, doc: JSON.parse(p.docJson || "null") };
      }).sort((a, b) => String(b.sharedAt).localeCompare(String(a.sharedAt))).slice(0, 100);
      return res.json({ projects });
    } catch (e) { return fail("shared")(e, res); }
  });

  return router;
}

/** Ideas without AI: questions that help a child start, never a finished piece. */
export function fallbackIdeas(kind: string, topic: string, lang: string): string[] {
  const t = topic || (lang === "Telugu" ? "నీ అంశం" : lang === "Hindi" ? "तुम्हारा विषय" : "your topic");
  const sets: Record<string, Record<string, string[]>> = {
    English: {
      story: [`Who is the main character in a story about ${t}?`, "Where does it happen? Morning or night?", "What problem does the character meet?", "How is the problem solved at the end?"],
      poem: [`Which three words come to mind about ${t}?`, "What colours, sounds or smells go with it?", "Can two of your lines end with rhyming words?", "How does it make you feel?"],
      drawing: [`What is the biggest thing in a picture of ${t}?`, "What is in the background?", "Which three colours will you use?", "Add one small surprise detail."],
      painting: [`Is your painting of ${t} in the day or at night?`, "Start with the sky or the ground, then add the main thing.", "Which colours will you mix?", "Where does the light come from?"],
      poster: [`Write a short title about ${t} — five words or fewer.`, "Pick one big picture or sticker.", "What should people do after seeing it?", "Use two colours that stand out together."],
    },
    Telugu: {
      story: [`${t} గురించిన కథలో ముఖ్య పాత్ర ఎవరు?`, "ఇది ఎక్కడ జరుగుతుంది? ఉదయమా, రాత్రా?", "పాత్రకు ఏ సమస్య ఎదురవుతుంది?", "చివర్లో సమస్య ఎలా తీరుతుంది?"],
      poem: [`${t} అనగానే గుర్తొచ్చే మూడు పదాలు ఏవి?`, "దానికి ఏ రంగులు, శబ్దాలు సరిపోతాయి?", "రెండు పంక్తులు ప్రాస పదాలతో ముగించగలవా?", "అది నీకు ఎలా అనిపిస్తుంది?"],
      drawing: [`${t} బొమ్మలో అన్నిటికంటే పెద్దది ఏది?`, "వెనుక ఏముంది?", "ఏ మూడు రంగులు వాడతావు?", "ఒక చిన్న ఆశ్చర్యకరమైన వివరం జోడించు."],
      painting: [`${t} చిత్రం పగలా, రాత్రా?`, "ముందు ఆకాశం లేదా నేల వేయి, తర్వాత ముఖ్యమైనది.", "ఏ రంగులు కలుపుతావు?", "వెలుగు ఎక్కడి నుంచి వస్తుంది?"],
      poster: [`${t} గురించి చిన్న శీర్షిక రాయి — ఐదు పదాల లోపు.`, "ఒక పెద్ద బొమ్మ లేదా స్టిక్కర్ ఎంచుకో.", "చూసినవాళ్లు ఏమి చేయాలి?", "బాగా కనిపించే రెండు రంగులు వాడు."],
    },
    Hindi: {
      story: [`${t} की कहानी में मुख्य पात्र कौन है?`, "यह कहाँ होती है? सुबह या रात?", "पात्र के सामने क्या समस्या आती है?", "अंत में समस्या कैसे हल होती है?"],
      poem: [`${t} सुनते ही कौन से तीन शब्द याद आते हैं?`, "उसके साथ कौन से रंग, आवाज़ें या खुशबू जुड़ी हैं?", "क्या दो पंक्तियाँ तुकांत शब्दों पर ख़त्म हो सकती हैं?", "यह तुम्हें कैसा महसूस कराता है?"],
      drawing: [`${t} के चित्र में सबसे बड़ी चीज़ क्या है?`, "पीछे क्या है?", "कौन से तीन रंग लगाओगे?", "एक छोटी सी अनोखी चीज़ जोड़ो।"],
      painting: [`${t} का चित्र दिन का है या रात का?`, "पहले आसमान या ज़मीन, फिर मुख्य चीज़।", "कौन से रंग मिलाओगे?", "रोशनी कहाँ से आ रही है?"],
      poster: [`${t} पर छोटा शीर्षक लिखो — पाँच शब्दों से कम।`, "एक बड़ा चित्र या स्टिकर चुनो।", "देखने वाले क्या करें?", "दो ऐसे रंग लो जो साथ में उभरें।"],
    },
  };
  return (sets[lang] || sets.English)[kind] || sets.English.story;
}

export default createCreativeRouter;
