// Diary: School Diary (teacher → class/section) and the private Personal Learning Diary.
// Shared rules: src/data/diary (validation, task status, files, calendar).
//
// Collections:
//   diaryEntries/{id}                 school diary entries (draft/published/archived/cancelled)
//   diaryReceipts/{entryId}_{student} viewed / acknowledged / ticked done (one child, one entry)
//   diarySubmissions/{entryId}_{student} the child's work: current version, history, feedback
//   diaryFiles/{id} + chunks/{n}      attachment and submission files (bytes in ≤700 KB chunks)
//   personalDiary/{id}                a child's private journal entries
//   learningGoals/{id}                a child's private learning goals
//
// Security (every check is here, never in the browser):
// - A child's identity, school, class and section come from their students/{id} record.
// - A child sees only published (or cancelled) entries of their own school, class and section,
//   from the publish day; drafts and archived entries are invisible.
// - Staff are scoped to their school (requireRole fails closed without one); a teacher only to
//   the classes they teach (gradesForUser). Only the author or a headmaster edits an entry.
// - Personal diary entries and goals have no staff route at all: only the child who owns them
//   can list, read, change or delete them, and someone else's id answers 404, like a missing one.
// - Files are served only through GET /api/diary/files/:id after the same checks, never public.
import { Router, Response } from "express";
import { randomUUID } from "crypto";
import type { DocumentData, DocumentSnapshot, Query } from "firebase-admin/firestore";
import { getFirebaseAdmin } from "./firebaseAdmin";
import { AuthenticatedRequest, requireFirebaseUser, requireRole } from "./firebaseRoutes";
import { rateLimit } from "./security";
import { gradesForUser, resolveSchool } from "./schoolRoutes";
import { ownStudentId, VALID_GRADES } from "./studentRoutes";
import {
  ALL_PROMPT_IDS,
  AttachmentMeta,
  CalendarItem,
  EntryReceipt,
  EntryStatus,
  GOAL_STATUSES,
  GoalStatus,
  LIMITS,
  LearningGoal,
  MAX_FILE_BYTES,
  MAX_FILES,
  OPEN_TASK,
  PersonalEntry,
  SCHOOL_CATEGORIES,
  SchoolEntry,
  Submission,
  addDays,
  calendarItemForEntry,
  calendarItemForGoal,
  calendarItemForJournal,
  canEditEntry,
  canMoveEntry,
  canMoveGoal,
  cleanText,
  clampProgress,
  entryVisibleTo,
  goalOverdue,
  indiaDay,
  isDay,
  isLate,
  isTaskCategory,
  journalMatches,
  journalStreak,
  nextSubmission,
  safeFileName,
  sniffMime,
  sortCalendar,
  statusAfterProgress,
  submissionBlock,
  submissionContentError,
  taskStatus,
  validateGoal,
  validatePersonalEntry,
  validateSchoolEntry,
} from "../src/data/diary";

const router = Router();
const ENTRIES = "diaryEntries";
const RECEIPTS = "diaryReceipts";
const SUBMISSIONS = "diarySubmissions";
const FILES = "diaryFiles";
const JOURNAL = "personalDiary";
const GOALS = "learningGoals";
const CHUNK = 700 * 1024;

const studentGuard = [requireFirebaseUser, requireRole(["student"]), rateLimit("diary-student", 120, 60_000)];
const staffGuard = [requireFirebaseUser, requireRole(["faculty", "admin", "superadmin"]), rateLimit("diary-staff", 120, 60_000)];
const adminGuard = [requireFirebaseUser, requireRole(["admin", "superadmin"]), rateLimit("diary-admin", 30, 60_000)];
const uploadLimit = rateLimit("diary-upload", 20, 60_000);
const fileGuard = [requireFirebaseUser, requireRole(["student", "faculty", "admin", "superadmin"]), rateLimit("diary-files", 120, 60_000)];

const db = () => getFirebaseAdmin().db;
const nowIso = () => new Date().toISOString();
const isId = (v: unknown): v is string => typeof v === "string" && /^[A-Za-z0-9_-]{6,80}$/.test(v);

// Nothing in the Diary may be cached by a browser, proxy or shared device.
router.use(["/student/diary", "/teacher/diary", "/admin/diary", "/diary"], (_req, res, next) => {
  res.set("Cache-Control", "private, no-store");
  next();
});

function fail(res: Response, status: number, code: string, extra: Record<string, unknown> = {}) {
  return res.status(status).json({ error: code, ...extra });
}
function serverError(res: Response, where: string, error: any) {
  console.error(`[DIARY] ${where}:`, error?.message || error);
  return fail(res, 500, "errServer");
}

// ---------------- who is asking ----------------

type Child = { id: string; name: string; grade: string; section: string; schoolId: string | null };

async function signedInChild(req: AuthenticatedRequest): Promise<Child | null> {
  const id = ownStudentId(req);
  if (!id) return null;
  const snap = await db().collection("students").doc(id).get();
  if (!snap.exists || snap.get("active") === false) return null;
  const s = snap.data() || {};
  return {
    id,
    name: String(s.name || "Student"),
    grade: String(s.grade || ""),
    section: String(s.section || "A").toUpperCase(),
    schoolId: s.schoolId || null,
  };
}

type Staff = { uid: string; name: string; role: string; schoolId: string; grades: string[] };

async function signedInStaff(req: AuthenticatedRequest): Promise<Staff | null> {
  const school = await resolveSchool(req);
  if (!school) return null;
  return {
    uid: String(req.firebaseUser?.uid || ""),
    name: String(req.appUser?.name || req.firebaseUser?.name || "Teacher"),
    role: String(req.appUser?.role || ""),
    schoolId: school.id,
    grades: await gradesForUser(req),
  };
}
const isHead = (s: Staff) => s.role === "admin" || s.role === "superadmin";
const staffMaySee = (s: Staff, e: Pick<SchoolEntry, "schoolId" | "grade">) => e.schoolId === s.schoolId && s.grades.includes(e.grade);
const staffMayEdit = (s: Staff, e: Pick<SchoolEntry, "schoolId" | "grade" | "teacherUid">) => staffMaySee(s, e) && (isHead(s) || e.teacherUid === s.uid);

function asEntry(doc: DocumentSnapshot<DocumentData>): SchoolEntry {
  return { ...(doc.data() as SchoolEntry), id: doc.id };
}
/** What a child is shown of an entry (no teacher uid). */
function entryForChild(e: SchoolEntry) {
  const { teacherUid: _uid, ...rest } = e;
  return rest;
}

async function childEntries(child: Child): Promise<SchoolEntry[]> {
  if (!child.schoolId) return [];
  const snap = await db().collection(ENTRIES).where("schoolId", "==", child.schoolId).where("grade", "==", child.grade).limit(2000).get();
  const today = indiaDay();
  return snap.docs.map(asEntry).filter((e) => entryVisibleTo(e, child, today));
}
async function childReceipts(child: Child) {
  const snap = await db().collection(RECEIPTS).where("studentId", "==", child.id).limit(3000).get();
  return new Map(snap.docs.map((d) => [String(d.get("entryId")), d.data() as EntryReceipt & { feedbackSeenAt?: string }]));
}
async function childSubmissions(child: Child) {
  const snap = await db().collection(SUBMISSIONS).where("studentId", "==", child.id).limit(3000).get();
  return new Map(snap.docs.map((d) => [String(d.get("entryId")), d.data() as Submission]));
}
const byNewest = (a: SchoolEntry, b: SchoolEntry) => b.publishOn.localeCompare(a.publishOn) || b.createdAt.localeCompare(a.createdAt);

/** The list row a child sees. */
function childRow(e: SchoolEntry, receipt: any, sub: Submission | undefined, now: number) {
  return {
    ...entryForChild(e),
    description: e.description.slice(0, 280),
    descriptionCut: e.description.length > 280,
    taskStatus: taskStatus(e, receipt || null, sub || null, now),
    viewed: !!receipt?.viewedAt,
    acknowledged: !!receipt?.acknowledgedAt,
    newFeedback: !!sub?.feedback && (!receipt?.feedbackSeenAt || receipt.feedbackSeenAt < sub.feedback.at),
  };
}

// ---------------- files ----------------

type FileRecord = {
  kind: "entry" | "submission";
  entryId: string;
  schoolId: string;
  grade: string;
  ownerUid: string;
  studentId: string | null;
  name: string;
  mime: string;
  size: number;
  chunks: number;
  status: "pending" | "attached";
  createdAt: string;
};

/** Store a file sent as base64; checks size and real type. Returns its metadata or an error code. */
async function storeFile(raw: any, rec: Omit<FileRecord, "name" | "mime" | "size" | "chunks" | "createdAt">): Promise<AttachmentMeta | string> {
  let b64 = typeof raw?.data === "string" ? raw.data.trim() : "";
  const prefix = /^data:[^;,]+;base64,/.exec(b64);
  if (prefix) b64 = b64.slice(prefix[0].length);
  if (!b64 || !/^[A-Za-z0-9+/]+={0,2}$/.test(b64)) return "errFileType";
  if (b64.length > Math.ceil((MAX_FILE_BYTES * 4) / 3) + 4) return "errFileSize";
  const bytes = Buffer.from(b64, "base64");
  if (bytes.length === 0) return "errFileType";
  if (bytes.length > MAX_FILE_BYTES) return "errFileSize";
  const mime = sniffMime(bytes.subarray(0, 16));
  if (!mime) return "errFileType";
  const id = randomUUID().replace(/-/g, "");
  const name = safeFileName(raw?.name, mime);
  const ref = db().collection(FILES).doc(id);
  const chunks = Math.ceil(bytes.length / CHUNK);
  const batch = db().batch();
  for (let i = 0; i < chunks; i++) batch.set(ref.collection("chunks").doc(String(i)), { i, data: bytes.subarray(i * CHUNK, (i + 1) * CHUNK) });
  batch.set(ref, { ...rec, name, mime, size: bytes.length, chunks, createdAt: nowIso() } satisfies FileRecord);
  await batch.commit();
  return { id, name, mime, size: bytes.length };
}

async function deleteFile(id: string) {
  const ref = db().collection(FILES).doc(id);
  const chunks = await ref.collection("chunks").get();
  const batch = db().batch();
  chunks.docs.forEach((d) => batch.delete(d.ref));
  batch.delete(ref);
  await batch.commit();
}

/* GET /api/diary/files/:id — the file's bytes, for exactly the people allowed to see it. */
router.get("/diary/files/:id", ...fileGuard, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    if (!/^[a-f0-9]{32}$/.test(id)) return fail(res, 404, "errNotFound");
    const snap = await db().collection(FILES).doc(id).get();
    if (!snap.exists) return fail(res, 404, "errNotFound");
    const f = snap.data() as FileRecord;
    let allowed = false;
    if (req.appUser?.role === "student") {
      const child = await signedInChild(req);
      if (child) {
        if (f.kind === "submission") allowed = f.studentId === child.id;
        else {
          const entry = await db().collection(ENTRIES).doc(f.entryId).get();
          allowed = entry.exists && f.status === "attached" && entryVisibleTo(asEntry(entry), child, indiaDay());
        }
      }
    } else {
      const staff = await signedInStaff(req);
      allowed = !!staff && staffMaySee(staff, f) && (f.kind === "entry" || f.status === "attached");
    }
    // Same answer for "not yours" and "missing", so ids can't be probed.
    if (!allowed) return fail(res, 404, "errNotFound");
    const chunks = await snap.ref.collection("chunks").orderBy("i").get();
    const body = Buffer.concat(chunks.docs.map((d) => Buffer.from(d.get("data"))));
    res.set({
      "Content-Type": f.mime,
      "Content-Length": String(body.length),
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(f.name)}`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    });
    return res.end(body);
  } catch (error) {
    return serverError(res, "file", error);
  }
});

// =====================================================================
// STUDENT — School Diary
// =====================================================================

/* GET /api/student/diary/overview — counts for the Diary dashboard (real records only). */
router.get("/student/diary/overview", ...studentGuard, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const child = await signedInChild(req);
    if (!child) return fail(res, 403, "errSession");
    const today = indiaDay();
    const now = Date.now();
    const [entries, receipts, subs, journalSnap, goalSnap] = await Promise.all([
      childEntries(child),
      childReceipts(child),
      childSubmissions(child),
      db().collection(JOURNAL).where("studentId", "==", child.id).select("entryDate", "status").limit(5000).get(),
      db().collection(GOALS).where("studentId", "==", child.id).select("status", "targetOn").limit(2000).get(),
    ]);
    const live = entries.filter((e) => e.status === "published");
    const status = (e: SchoolEntry) => taskStatus(e, receipts.get(e.id) || null, subs.get(e.id) || null, now);
    const openTasks = live.filter((e) => OPEN_TASK.includes(status(e)));
    const week = addDays(today, 7);
    const upcomingDue = openTasks.filter((e) => e.dueOn && e.dueOn >= today && e.dueOn <= week);
    const ahead = (cat: string) => live.filter((e) => e.category === cat && e.eventDate && e.eventDate >= today);
    const savedDays = journalSnap.docs.filter((d) => d.get("status") !== "draft").map((d) => String(d.get("entryDate")));
    const goals = goalSnap.docs.map((d) => d.data() as Pick<LearningGoal, "status" | "targetOn">);
    return res.json({
      today,
      child: { name: child.name, grade: child.grade, section: child.section },
      todayUpdates: live.filter((e) => e.publishOn === today).length,
      pendingHomework: openTasks.length,
      dueThisWeek: upcomingDue.length,
      upcomingExams: ahead("exam").length,
      upcomingEvents: ahead("event").length + ahead("holiday").length,
      unseen: live.filter((e) => !receipts.get(e.id)?.viewedAt).length,
      ackNeeded: live.filter((e) => e.requiresAck && !receipts.get(e.id)?.acknowledgedAt).length,
      newFeedback: [...subs.values()].filter((s) => s.feedback && (!receipts.get(s.entryId)?.feedbackSeenAt || receipts.get(s.entryId)!.feedbackSeenAt! < s.feedback.at)).length,
      journalEntries: savedDays.length,
      wroteToday: savedDays.includes(today),
      streak: journalStreak(savedDays, today),
      activeGoals: goals.filter((g) => g.status === "not_started" || g.status === "in_progress").length,
      overdueGoals: goals.filter((g) => goalOverdue(g, today)).length,
      completedGoals: goals.filter((g) => g.status === "completed").length,
      upcoming: [...upcomingDue.map(calendarItemForEntry), ...[...ahead("exam"), ...ahead("event"), ...ahead("holiday")].map(calendarItemForEntry)]
        .filter((c) => c.date >= today)
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(0, 8),
    });
  } catch (error) {
    return serverError(res, "student overview", error);
  }
});

/* GET /api/student/diary/school — the child's feed, newest first, with filters. */
router.get("/student/diary/school", ...studentGuard, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const child = await signedInChild(req);
    if (!child) return fail(res, 403, "errSession");
    const category = String(req.query.category || "all");
    const from = isDay(req.query.from) ? String(req.query.from) : null;
    const to = isDay(req.query.to) ? String(req.query.to) : null;
    const q = String(req.query.q || "").trim().toLocaleLowerCase().slice(0, 80);
    const offset = Math.max(0, Math.min(5000, Number(req.query.offset) || 0));
    const limit = Math.max(1, Math.min(50, Number(req.query.limit) || 20));
    const [entries, receipts, subs] = await Promise.all([childEntries(child), childReceipts(child), childSubmissions(child)]);
    const now = Date.now();
    const rows = entries
      .filter((e) => category === "all" || category === "tasks" ? category !== "tasks" || isTaskCategory(e.category) : e.category === category)
      .filter((e) => (!from || e.publishOn >= from) && (!to || e.publishOn <= to))
      .filter((e) => !q || `${e.title}\n${e.description}\n${e.subject}`.toLocaleLowerCase().includes(q))
      .sort(byNewest);
    return res.json({
      total: rows.length,
      entries: rows.slice(offset, offset + limit).map((e) => childRow(e, receipts.get(e.id), subs.get(e.id), now)),
    });
  } catch (error) {
    return serverError(res, "student feed", error);
  }
});

async function visibleEntryFor(child: Child, id: string): Promise<SchoolEntry | null> {
  if (!isId(id)) return null;
  const snap = await db().collection(ENTRIES).doc(id).get();
  if (!snap.exists) return null;
  const e = asEntry(snap);
  return entryVisibleTo(e, child, indiaDay()) ? e : null;
}
/** The child's own submission without staff-only fields. */
function childSubmission(data: any) {
  if (!data) return null;
  const { teacherUid: _t, reviewedBy: _r, schoolId: _s, grade: _g, ...rest } = data;
  return rest;
}
const receiptRef = (entryId: string, studentId: string) => db().collection(RECEIPTS).doc(`${entryId}_${studentId}`);
const submissionRef = (entryId: string, studentId: string) => db().collection(SUBMISSIONS).doc(`${entryId}_${studentId}`);

/* GET /api/student/diary/school/:id — one entry with the child's receipt and own work; marks it viewed. */
router.get("/student/diary/school/:id", ...studentGuard, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const child = await signedInChild(req);
    if (!child) return fail(res, 403, "errSession");
    const e = await visibleEntryFor(child, String(req.params.id));
    if (!e) return fail(res, 404, "errNotFound");
    const [rSnap, sSnap, pendingSnap] = await Promise.all([
      receiptRef(e.id, child.id).get(),
      submissionRef(e.id, child.id).get(),
      db().collection(FILES).where("studentId", "==", child.id).where("entryId", "==", e.id).where("status", "==", "pending").get(),
    ]);
    const sub = sSnap.exists ? (childSubmission(sSnap.data()) as Submission) : null;
    const now = nowIso();
    const receipt = { viewedAt: now, acknowledgedAt: null, selfDoneAt: null, ...(rSnap.data() || {}) } as EntryReceipt & { feedbackSeenAt?: string };
    const update: Record<string, unknown> = { entryId: e.id, studentId: child.id, schoolId: child.schoolId, grade: child.grade, updatedAt: now };
    if (!rSnap.get("viewedAt")) update.viewedAt = now;
    if (sub?.feedback) update.feedbackSeenAt = now;
    await receiptRef(e.id, child.id).set(update, { merge: true });
    return res.json({
      entry: entryForChild(e),
      receipt,
      submission: sub,
      pendingFiles: pendingSnap.docs.map((d) => ({ id: d.id, name: d.get("name"), mime: d.get("mime"), size: d.get("size") })),
      taskStatus: taskStatus(e, receipt, sub, Date.now()),
      block: submissionBlock(e, sub, Date.now()),
      late: isLate(e, Date.now()),
    });
  } catch (error) {
    return serverError(res, "student entry", error);
  }
});

/* POST /api/student/diary/school/:id/ack — "I have read this" for a notice that asks for it. */
router.post("/student/diary/school/:id/ack", ...studentGuard, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const child = await signedInChild(req);
    if (!child) return fail(res, 403, "errSession");
    const e = await visibleEntryFor(child, String(req.params.id));
    if (!e || e.status !== "published") return fail(res, 404, "errNotFound");
    const ref = receiptRef(e.id, child.id);
    const at = nowIso();
    const acknowledgedAt = await db().runTransaction(async (tx) => {
      const cur = await tx.get(ref);
      const already = cur.get("acknowledgedAt");
      if (already) return already as string;
      tx.set(ref, { entryId: e.id, studentId: child.id, schoolId: child.schoolId, grade: child.grade, viewedAt: cur.get("viewedAt") || at, acknowledgedAt: at, updatedAt: at }, { merge: true });
      return at;
    });
    return res.json({ acknowledgedAt });
  } catch (error) {
    return serverError(res, "ack", error);
  }
});

/* POST /api/student/diary/school/:id/done {done} — tick a "self" task done (never a teacher check). */
router.post("/student/diary/school/:id/done", ...studentGuard, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const child = await signedInChild(req);
    if (!child) return fail(res, 403, "errSession");
    const e = await visibleEntryFor(child, String(req.params.id));
    if (!e || e.status !== "published") return fail(res, 404, "errNotFound");
    if (e.submission.mode !== "self") return fail(res, 400, "errNoSubmission");
    const at = nowIso();
    const selfDoneAt = req.body?.done === false ? null : at;
    await receiptRef(e.id, child.id).set({ entryId: e.id, studentId: child.id, schoolId: child.schoolId, grade: child.grade, selfDoneAt, updatedAt: at }, { merge: true });
    return res.json({ selfDoneAt });
  } catch (error) {
    return serverError(res, "self done", error);
  }
});

/* POST /api/student/diary/school/:id/files {name, data} — upload one file for the child's work (pending until sent). */
router.post("/student/diary/school/:id/files", ...studentGuard, uploadLimit, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const child = await signedInChild(req);
    if (!child || !child.schoolId) return fail(res, 403, "errSession");
    const e = await visibleEntryFor(child, String(req.params.id));
    if (!e) return fail(res, 404, "errNotFound");
    if (e.submission.mode !== "file" && e.submission.mode !== "text_or_file") return fail(res, 400, "errNoSubmission");
    const sub = await submissionRef(e.id, child.id).get();
    const block = submissionBlock(e, sub.exists ? (sub.data() as Submission) : null, Date.now());
    if (block) return fail(res, 409, block);
    const pending = await db().collection(FILES).where("studentId", "==", child.id).where("entryId", "==", e.id).where("status", "==", "pending").get();
    if (pending.size >= MAX_FILES) return fail(res, 400, "errTooManyFiles");
    const stored = await storeFile(req.body, { kind: "submission", entryId: e.id, schoolId: child.schoolId, grade: child.grade, ownerUid: child.id, studentId: child.id, status: "pending" });
    if (typeof stored === "string") return fail(res, 400, stored);
    return res.status(201).json({ file: stored });
  } catch (error) {
    return serverError(res, "student upload", error);
  }
});

/* DELETE /api/student/diary/school/:id/files/:fileId — remove a file not sent yet. */
router.delete("/student/diary/school/:id/files/:fileId", ...studentGuard, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const child = await signedInChild(req);
    if (!child) return fail(res, 403, "errSession");
    const snap = await db().collection(FILES).doc(String(req.params.fileId).slice(0, 40)).get();
    if (!snap.exists || snap.get("studentId") !== child.id || snap.get("entryId") !== String(req.params.id) || snap.get("status") !== "pending") return fail(res, 404, "errNotFound");
    await deleteFile(snap.id);
    return res.json({ ok: true });
  } catch (error) {
    return serverError(res, "student file delete", error);
  }
});

/* POST /api/student/diary/school/:id/submission {text, fileIds, draft} — save a draft or send work. */
router.post("/student/diary/school/:id/submission", ...studentGuard, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const child = await signedInChild(req);
    if (!child || !child.schoolId) return fail(res, 403, "errSession");
    const e = await visibleEntryFor(child, String(req.params.id));
    if (!e) return fail(res, 404, "errNotFound");
    const text = cleanText(req.body?.text, LIMITS.submissionText);
    const draft = req.body?.draft === true;
    const ref = submissionRef(e.id, child.id);
    const pendingSnap = await db().collection(FILES).where("studentId", "==", child.id).where("entryId", "==", e.id).where("status", "==", "pending").get();
    const wanted = new Set<string>(Array.isArray(req.body?.fileIds) ? req.body.fileIds.map(String).slice(0, MAX_FILES + 1) : []);
    const files: AttachmentMeta[] = pendingSnap.docs
      .filter((d) => wanted.has(d.id))
      .map((d) => ({ id: d.id, name: d.get("name"), mime: d.get("mime"), size: d.get("size") }));

    const result = await db().runTransaction(async (tx) => {
      const cur = await tx.get(ref);
      const current = cur.exists ? (cur.data() as Submission) : null;
      const block = submissionBlock(e, current, Date.now());
      if (block) return { error: block, status: 409 } as const;
      const at = nowIso();
      if (draft) {
        // A draft is only the child's own note on this device's account; not sent to the teacher.
        const base: Submission = current || { entryId: e.id, studentId: child.id, studentName: child.name, status: "draft", version: 0, text: "", files: [], submittedAt: null, isLate: false, history: [], feedback: null, feedbackHistory: [], updatedAt: at };
        const next = current && current.version > 0 ? { ...current, draftText: text, updatedAt: at } : { ...base, status: "draft" as const, text, updatedAt: at };
        tx.set(ref, { ...next, schoolId: child.schoolId, grade: child.grade });
        return { submission: next as Submission, sent: false } as const;
      }
      const contentError = submissionContentError(e.submission.mode, e.submission.mode === "file" ? "" : text, files.length);
      if (contentError) return { error: contentError, status: 400 } as const;
      const next = nextSubmission(current, { text: e.submission.mode === "file" ? "" : text, files, studentId: child.id, studentName: child.name, entryId: e.id }, isLate(e, Date.now()), at);
      tx.set(ref, { ...next, draftText: null, schoolId: child.schoolId, grade: child.grade, teacherUid: e.teacherUid });
      for (const f of files) tx.update(db().collection(FILES).doc(f.id), { status: "attached" });
      return { submission: next, sent: true } as const;
    });
    if ("error" in result) return fail(res, result.status, result.error as string);
    if (result.sent) {
      // Files the child uploaded but left out of this version are not kept.
      await Promise.all(pendingSnap.docs.filter((d) => !wanted.has(d.id)).map((d) => deleteFile(d.id)));
      console.log(`[DIARY] submission ${e.id} v${result.submission.version}${result.submission.isLate ? " late" : ""}`);
    }
    return res.json({ submission: childSubmission(result.submission), taskStatus: taskStatus(e, null, result.submission, Date.now()) });
  } catch (error) {
    return serverError(res, "submission", error);
  }
});

// =====================================================================
// STUDENT — Personal Learning Diary (private) and goals
// =====================================================================

const asJournal = (d: DocumentSnapshot<DocumentData>): PersonalEntry => {
  const { studentId: _s, ...rest } = d.data() as PersonalEntry & { studentId: string };
  return { ...rest, id: d.id } as PersonalEntry;
};
/** The child's own document or null — someone else's looks exactly like a missing one. */
async function ownDoc(collection: string, id: string, childId: string) {
  if (!isId(id)) return null;
  const snap = await db().collection(collection).doc(id).get();
  return snap.exists && snap.get("studentId") === childId ? snap : null;
}

/* GET /api/student/diary/journal?q&from&to&subject&offset&limit — own entries only. */
router.get("/student/diary/journal", ...studentGuard, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const child = await signedInChild(req);
    if (!child) return fail(res, 403, "errSession");
    const snap = await db().collection(JOURNAL).where("studentId", "==", child.id).limit(5000).get();
    const q = String(req.query.q || "").slice(0, 80);
    const from = isDay(req.query.from) ? String(req.query.from) : null;
    const to = isDay(req.query.to) ? String(req.query.to) : null;
    const subject = String(req.query.subject || "").slice(0, 60);
    const offset = Math.max(0, Number(req.query.offset) || 0);
    const limit = Math.max(1, Math.min(50, Number(req.query.limit) || 20));
    const all = snap.docs.map(asJournal);
    const rows = all
      .filter((e) => (!from || e.entryDate >= from) && (!to || e.entryDate <= to) && (!subject || e.subject === subject) && journalMatches(e, q))
      .sort((a, b) => b.entryDate.localeCompare(a.entryDate) || b.updatedAt.localeCompare(a.updatedAt));
    return res.json({
      total: rows.length,
      entries: rows.slice(offset, offset + limit),
      subjects: [...new Set(all.map((e) => e.subject).filter(Boolean))].sort(),
    });
  } catch (error) {
    return serverError(res, "journal list", error);
  }
});

function cleanPrompts(p: Record<string, string>) {
  return Object.fromEntries(Object.entries(p).filter(([k]) => ALL_PROMPT_IDS.has(k)));
}

/* POST /api/student/diary/journal — a new entry (a child may write more than one a day). */
router.post("/student/diary/journal", ...studentGuard, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const child = await signedInChild(req);
    if (!child) return fail(res, 403, "errSession");
    const { value, errors } = validatePersonalEntry(req.body, indiaDay());
    if (Object.keys(errors).length) return fail(res, 400, "errValidation", { fields: errors });
    const at = nowIso();
    const doc = { ...value, prompts: cleanPrompts(value.prompts), studentId: child.id, createdAt: at, updatedAt: at };
    const ref = db().collection(JOURNAL).doc();
    await ref.set(doc);
    return res.status(201).json({ entry: { ...value, prompts: doc.prompts, id: ref.id, createdAt: at, updatedAt: at } });
  } catch (error) {
    return serverError(res, "journal create", error);
  }
});

router.get("/student/diary/journal/:id", ...studentGuard, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const child = await signedInChild(req);
    if (!child) return fail(res, 403, "errSession");
    const snap = await ownDoc(JOURNAL, String(req.params.id), child.id);
    if (!snap) return fail(res, 404, "errNotFound");
    return res.json({ entry: asJournal(snap) });
  } catch (error) {
    return serverError(res, "journal read", error);
  }
});

router.put("/student/diary/journal/:id", ...studentGuard, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const child = await signedInChild(req);
    if (!child) return fail(res, 403, "errSession");
    const snap = await ownDoc(JOURNAL, String(req.params.id), child.id);
    if (!snap) return fail(res, 404, "errNotFound");
    const { value, errors } = validatePersonalEntry(req.body, indiaDay());
    if (Object.keys(errors).length) return fail(res, 400, "errValidation", { fields: errors });
    const at = nowIso();
    const next = { ...value, prompts: cleanPrompts(value.prompts), updatedAt: at };
    await snap.ref.update(next);
    return res.json({ entry: { ...next, id: snap.id, createdAt: snap.get("createdAt") } });
  } catch (error) {
    return serverError(res, "journal update", error);
  }
});

router.delete("/student/diary/journal/:id", ...studentGuard, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const child = await signedInChild(req);
    if (!child) return fail(res, 403, "errSession");
    const snap = await ownDoc(JOURNAL, String(req.params.id), child.id);
    if (!snap) return fail(res, 404, "errNotFound");
    await snap.ref.delete();
    return res.json({ ok: true });
  } catch (error) {
    return serverError(res, "journal delete", error);
  }
});

const asGoal = (d: DocumentSnapshot<DocumentData>): LearningGoal => {
  const { studentId: _s, ...rest } = d.data() as LearningGoal & { studentId: string };
  return { ...rest, id: d.id } as LearningGoal;
};

router.get("/student/diary/goals", ...studentGuard, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const child = await signedInChild(req);
    if (!child) return fail(res, 403, "errSession");
    const snap = await db().collection(GOALS).where("studentId", "==", child.id).limit(2000).get();
    const goals = snap.docs.map(asGoal).sort((a, b) => (a.targetOn || "9999").localeCompare(b.targetOn || "9999") || b.createdAt.localeCompare(a.createdAt));
    return res.json({ goals });
  } catch (error) {
    return serverError(res, "goals list", error);
  }
});

router.post("/student/diary/goals", ...studentGuard, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const child = await signedInChild(req);
    if (!child) return fail(res, 403, "errSession");
    const { value, errors } = validateGoal(req.body, indiaDay());
    if (Object.keys(errors).length) return fail(res, 400, "errValidation", { fields: errors });
    const count = await db().collection(GOALS).where("studentId", "==", child.id).count().get();
    if (count.data().count >= 500) return fail(res, 400, "errTooLong");
    const at = nowIso();
    const goal = { ...value, status: statusAfterProgress("not_started", value.progress), completedAt: null, createdAt: at, updatedAt: at };
    const ref = db().collection(GOALS).doc();
    await ref.set({ ...goal, studentId: child.id });
    return res.status(201).json({ goal: { ...goal, id: ref.id } });
  } catch (error) {
    return serverError(res, "goal create", error);
  }
});

/* PATCH /api/student/diary/goals/:id {fields?, progress?, status?} */
router.patch("/student/diary/goals/:id", ...studentGuard, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const child = await signedInChild(req);
    if (!child) return fail(res, 403, "errSession");
    const snap = await ownDoc(GOALS, String(req.params.id), child.id);
    if (!snap) return fail(res, 404, "errNotFound");
    const cur = asGoal(snap);
    let next: LearningGoal = { ...cur };
    if (req.body?.fields) {
      const { value, errors } = validateGoal({ ...cur, ...req.body.fields }, indiaDay());
      if (Object.keys(errors).length) return fail(res, 400, "errValidation", { fields: errors });
      next = { ...next, ...value };
    }
    if (req.body?.progress !== undefined) {
      next.progress = clampProgress(req.body.progress, next.targetValue);
      next.status = statusAfterProgress(next.status, next.progress);
    }
    if (req.body?.status !== undefined) {
      const to = String(req.body.status) as GoalStatus;
      if (!GOAL_STATUSES.includes(to)) return fail(res, 400, "errValidation");
      if (to !== cur.status) {
        if (!canMoveGoal(next.status, to) && !canMoveGoal(cur.status, to)) return fail(res, 409, "errValidation");
        next.status = to;
        next.completedAt = to === "completed" ? nowIso() : null;
      }
    }
    next.updatedAt = nowIso();
    const { id: _id, ...store } = next;
    await snap.ref.update(store);
    return res.json({ goal: next });
  } catch (error) {
    return serverError(res, "goal update", error);
  }
});

router.delete("/student/diary/goals/:id", ...studentGuard, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const child = await signedInChild(req);
    if (!child) return fail(res, 403, "errSession");
    const snap = await ownDoc(GOALS, String(req.params.id), child.id);
    if (!snap) return fail(res, 404, "errNotFound");
    await snap.ref.delete();
    return res.json({ ok: true });
  } catch (error) {
    return serverError(res, "goal delete", error);
  }
});

/* GET /api/student/diary/calendar?from&to — the child's school items plus their own private items. */
router.get("/student/diary/calendar", ...studentGuard, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const child = await signedInChild(req);
    if (!child) return fail(res, 403, "errSession");
    const today = indiaDay();
    const from = isDay(req.query.from) ? String(req.query.from) : addDays(today, -40);
    let to = isDay(req.query.to) ? String(req.query.to) : addDays(today, 60);
    if (to < from) return fail(res, 400, "errDate");
    if (to > addDays(from, 186)) to = addDays(from, 186);
    const [entries, journal, goals] = await Promise.all([
      childEntries(child),
      db().collection(JOURNAL).where("studentId", "==", child.id).select("entryDate", "subject", "learned", "status").limit(5000).get(),
      db().collection(GOALS).where("studentId", "==", child.id).select("title", "targetOn", "status").limit(2000).get(),
    ]);
    const items: CalendarItem[] = [
      ...entries.map(calendarItemForEntry),
      ...journal.docs.filter((d) => d.get("status") !== "draft").map((d) => calendarItemForJournal({ id: d.id, entryDate: d.get("entryDate"), subject: d.get("subject") || "", learned: d.get("learned") || "" })),
      ...goals.docs.filter((d) => d.get("status") !== "archived").map((d) => calendarItemForGoal({ id: d.id, title: d.get("title"), targetOn: d.get("targetOn") || null })).filter((x): x is CalendarItem => !!x),
    ].filter((i) => i.date >= from && i.date <= to);
    return res.json({ from, to, items: sortCalendar(items) });
  } catch (error) {
    return serverError(res, "calendar", error);
  }
});

// =====================================================================
// TEACHER — School Diary management
// =====================================================================

async function staffEntry(staff: Staff, id: string): Promise<SchoolEntry | null> {
  if (!isId(id)) return null;
  const snap = await db().collection(ENTRIES).doc(id).get();
  if (!snap.exists) return null;
  const e = asEntry(snap);
  return staffMaySee(staff, e) ? e : null;
}

async function classRoster(schoolId: string, grade: string) {
  const snap = await db().collection("students").where("schoolId", "==", schoolId).where("grade", "==", grade).get();
  return snap.docs
    .filter((d) => d.get("active") !== false)
    .map((d) => ({ id: d.id, name: String(d.get("name") || ""), rollNumber: String(d.get("rollNumber") || ""), section: String(d.get("section") || "A").toUpperCase(), avatar: d.get("avatar") || "🧒" }));
}

/* GET /api/teacher/diary/overview?grade — counts for the teacher's class (or every class they teach). */
router.get("/teacher/diary/overview", ...staffGuard, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const staff = await signedInStaff(req);
    if (!staff) return fail(res, 403, "errSession");
    const grade = String(req.query.grade || "");
    if (grade && !staff.grades.includes(grade)) return fail(res, 403, "errGrade");
    const grades = grade ? [grade] : staff.grades;
    const today = indiaDay();
    const [entrySnap, subSnap] = await Promise.all([
      db().collection(ENTRIES).where("schoolId", "==", staff.schoolId).limit(5000).get(),
      db().collection(SUBMISSIONS).where("schoolId", "==", staff.schoolId).select("grade", "status", "entryId", "isLate").limit(10000).get(),
    ]);
    const entries = entrySnap.docs.map(asEntry).filter((e) => grades.includes(e.grade));
    const subs = subSnap.docs.map((d) => d.data()).filter((s) => grades.includes(s.grade));
    const published = entries.filter((e) => e.status === "published");
    return res.json({
      published: published.length,
      drafts: entries.filter((e) => e.status === "draft" && (isHead(staff) || e.teacherUid === staff.uid)).length,
      activeHomework: published.filter((e) => isTaskCategory(e.category) && (!e.dueOn || e.dueOn >= today)).length,
      toReview: subs.filter((s) => s.status === "submitted" || s.status === "resubmitted").length,
      reviewed: subs.filter((s) => s.status === "reviewed").length,
      late: subs.filter((s) => s.isLate && s.status !== "draft").length,
      upcomingExams: published.filter((e) => e.category === "exam" && e.eventDate && e.eventDate >= today).length,
      recentAnnouncements: published.filter((e) => e.category === "announcement" || e.category === "notice").sort(byNewest).slice(0, 5).map((e) => ({ id: e.id, title: e.title, publishOn: e.publishOn, grade: e.grade })),
      grades: staff.grades,
    });
  } catch (error) {
    return serverError(res, "teacher overview", error);
  }
});

/* GET /api/teacher/diary/entries?grade&status&category — entries of the classes the teacher teaches. */
router.get("/teacher/diary/entries", ...staffGuard, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const staff = await signedInStaff(req);
    if (!staff) return fail(res, 403, "errSession");
    const grade = String(req.query.grade || "");
    if (grade && !staff.grades.includes(grade)) return fail(res, 403, "errGrade");
    const status = String(req.query.status || "");
    const category = String(req.query.category || "");
    let q: Query = db().collection(ENTRIES).where("schoolId", "==", staff.schoolId);
    if (grade) q = q.where("grade", "==", grade);
    const [snap, subSnap, rSnap] = await Promise.all([
      q.limit(3000).get(),
      db().collection(SUBMISSIONS).where("schoolId", "==", staff.schoolId).select("entryId", "status").limit(10000).get(),
      db().collection(RECEIPTS).where("schoolId", "==", staff.schoolId).select("entryId", "acknowledgedAt").limit(20000).get(),
    ]);
    const subCount = new Map<string, { sent: number; toReview: number }>();
    for (const d of subSnap.docs) {
      const c = subCount.get(d.get("entryId")) || { sent: 0, toReview: 0 };
      if (d.get("status") !== "draft") c.sent++;
      if (d.get("status") === "submitted" || d.get("status") === "resubmitted") c.toReview++;
      subCount.set(d.get("entryId"), c);
    }
    const acks = new Map<string, number>();
    for (const d of rSnap.docs) if (d.get("acknowledgedAt")) acks.set(d.get("entryId"), (acks.get(d.get("entryId")) || 0) + 1);
    const entries = snap.docs
      .map(asEntry)
      .filter((e) => staff.grades.includes(e.grade))
      // Someone else's draft is theirs until it is published.
      .filter((e) => e.status !== "draft" || isHead(staff) || e.teacherUid === staff.uid)
      .filter((e) => !status || e.status === status)
      .filter((e) => !category || (category === "tasks" ? isTaskCategory(e.category) : e.category === category))
      .sort(byNewest)
      .slice(0, 500)
      .map((e) => ({ ...e, mine: e.teacherUid === staff.uid, canEdit: staffMayEdit(staff, e), counts: { ...(subCount.get(e.id) || { sent: 0, toReview: 0 }), acknowledged: acks.get(e.id) || 0 } }));
    return res.json({ entries });
  } catch (error) {
    return serverError(res, "teacher list", error);
  }
});

/* POST /api/teacher/diary/entries {…entry, status: draft|published} */
router.post("/teacher/diary/entries", ...staffGuard, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const staff = await signedInStaff(req);
    if (!staff) return fail(res, 403, "errSession");
    const { value, errors } = validateSchoolEntry(req.body, indiaDay());
    if (!errors.grade && !staff.grades.includes(value.grade)) errors.grade = "errGradeNotYours";
    if (Object.keys(errors).length) return fail(res, 400, "errValidation", { fields: errors });
    const status: EntryStatus = req.body?.status === "published" ? "published" : "draft";
    const at = nowIso();
    const ref = db().collection(ENTRIES).doc();
    const entry: Omit<SchoolEntry, "id"> = {
      ...value,
      schoolId: staff.schoolId,
      teacherUid: staff.uid,
      teacherName: staff.name,
      status,
      attachments: [],
      createdAt: at,
      updatedAt: at,
      publishedAt: status === "published" ? at : null,
      editedAt: null,
    };
    await ref.set(entry);
    console.log(`[DIARY] entry ${ref.id} ${status} ${value.category} ${value.grade}`);
    return res.status(201).json({ entry: { ...entry, id: ref.id } });
  } catch (error) {
    return serverError(res, "entry create", error);
  }
});

router.get("/teacher/diary/entries/:id", ...staffGuard, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const staff = await signedInStaff(req);
    if (!staff) return fail(res, 403, "errSession");
    const e = await staffEntry(staff, String(req.params.id));
    if (!e || (e.status === "draft" && !staffMayEdit(staff, e))) return fail(res, 404, "errNotFound");
    return res.json({ entry: { ...e, canEdit: staffMayEdit(staff, e) } });
  } catch (error) {
    return serverError(res, "entry read", error);
  }
});

/* PUT /api/teacher/diary/entries/:id — edit a draft or published entry (author or headmaster). */
router.put("/teacher/diary/entries/:id", ...staffGuard, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const staff = await signedInStaff(req);
    if (!staff) return fail(res, 403, "errSession");
    const e = await staffEntry(staff, String(req.params.id));
    if (!e || !staffMayEdit(staff, e)) return fail(res, 404, "errNotFound");
    if (!canEditEntry(e.status)) return fail(res, 409, "errClosed");
    const { value, errors } = validateSchoolEntry({ ...req.body, publishOn: req.body?.publishOn ?? e.publishOn }, indiaDay());
    if (!errors.grade && !staff.grades.includes(value.grade)) errors.grade = "errGradeNotYours";
    // Once children may have answered, the class and the kind of work stay fixed.
    if (e.status === "published" && (value.grade !== e.grade || value.category !== e.category || value.submission.mode !== e.submission.mode)) errors.category = "errLockedAfterPublish";
    if (Object.keys(errors).length) return fail(res, 400, "errValidation", { fields: errors });
    const at = nowIso();
    const update = { ...value, updatedAt: at, ...(e.status === "published" ? { editedAt: at } : {}) };
    await db().collection(ENTRIES).doc(e.id).update(update);
    return res.json({ entry: { ...e, ...update } });
  } catch (error) {
    return serverError(res, "entry update", error);
  }
});

/* POST /api/teacher/diary/entries/:id/status {status} — publish, archive, restore, cancel. */
router.post("/teacher/diary/entries/:id/status", ...staffGuard, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const staff = await signedInStaff(req);
    if (!staff) return fail(res, 403, "errSession");
    const e = await staffEntry(staff, String(req.params.id));
    if (!e || !staffMayEdit(staff, e)) return fail(res, 404, "errNotFound");
    const to = String(req.body?.status) as EntryStatus;
    if (!canMoveEntry(e.status, to)) return fail(res, 409, "errTransition");
    const at = nowIso();
    const update: Record<string, unknown> = { status: to, updatedAt: at };
    if (to === "published" && !e.publishedAt) update.publishedAt = at;
    await db().collection(ENTRIES).doc(e.id).update(update);
    console.log(`[DIARY] entry ${e.id} ${e.status} -> ${to}`);
    return res.json({ entry: { ...e, ...update } });
  } catch (error) {
    return serverError(res, "entry status", error);
  }
});

/* POST /api/teacher/diary/entries/:id/attachments {name, data} */
router.post("/teacher/diary/entries/:id/attachments", ...staffGuard, uploadLimit, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const staff = await signedInStaff(req);
    if (!staff) return fail(res, 403, "errSession");
    const e = await staffEntry(staff, String(req.params.id));
    if (!e || !staffMayEdit(staff, e)) return fail(res, 404, "errNotFound");
    if (!canEditEntry(e.status)) return fail(res, 409, "errClosed");
    if ((e.attachments || []).length >= MAX_FILES) return fail(res, 400, "errTooManyFiles");
    const stored = await storeFile(req.body, { kind: "entry", entryId: e.id, schoolId: e.schoolId, grade: e.grade, ownerUid: staff.uid, studentId: null, status: "attached" });
    if (typeof stored === "string") return fail(res, 400, stored);
    const attachments = [...(e.attachments || []), stored];
    await db().collection(ENTRIES).doc(e.id).update({ attachments, updatedAt: nowIso() });
    return res.status(201).json({ attachments });
  } catch (error) {
    return serverError(res, "entry upload", error);
  }
});

router.delete("/teacher/diary/entries/:id/attachments/:fileId", ...staffGuard, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const staff = await signedInStaff(req);
    if (!staff) return fail(res, 403, "errSession");
    const e = await staffEntry(staff, String(req.params.id));
    if (!e || !staffMayEdit(staff, e) || !canEditEntry(e.status)) return fail(res, 404, "errNotFound");
    const fileId = String(req.params.fileId);
    if (!(e.attachments || []).some((a) => a.id === fileId)) return fail(res, 404, "errNotFound");
    const attachments = e.attachments.filter((a) => a.id !== fileId);
    await db().collection(ENTRIES).doc(e.id).update({ attachments, updatedAt: nowIso() });
    await deleteFile(fileId);
    return res.json({ attachments });
  } catch (error) {
    return serverError(res, "entry file delete", error);
  }
});

/* GET /api/teacher/diary/entries/:id/students — every child of the audience with what they did. */
router.get("/teacher/diary/entries/:id/students", ...staffGuard, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const staff = await signedInStaff(req);
    if (!staff) return fail(res, 403, "errSession");
    const e = await staffEntry(staff, String(req.params.id));
    if (!e || e.status === "draft") return fail(res, 404, "errNotFound");
    const [roster, rSnap, sSnap] = await Promise.all([
      classRoster(e.schoolId, e.grade),
      db().collection(RECEIPTS).where("entryId", "==", e.id).get(),
      db().collection(SUBMISSIONS).where("entryId", "==", e.id).get(),
    ]);
    const receipts = new Map(rSnap.docs.filter((d) => d.get("schoolId") === e.schoolId).map((d) => [d.get("studentId"), d.data()]));
    const subs = new Map(sSnap.docs.filter((d) => d.get("schoolId") === e.schoolId).map((d) => [d.get("studentId"), d.data() as Submission]));
    const now = Date.now();
    const students = roster
      .filter((s) => e.section === "all" || s.section === e.section)
      .map((s) => {
        const r = receipts.get(s.id) as EntryReceipt | undefined;
        const sub = subs.get(s.id);
        return {
          ...s,
          viewedAt: r?.viewedAt || null,
          acknowledgedAt: r?.acknowledgedAt || null,
          selfDoneAt: r?.selfDoneAt || null,
          taskStatus: taskStatus(e, r || null, sub && sub.status !== "draft" ? sub : null, now),
          submission: sub && sub.status !== "draft" ? { status: sub.status, version: sub.version, submittedAt: sub.submittedAt, isLate: sub.isLate, files: sub.files.length, hasFeedback: !!sub.feedback } : null,
        };
      })
      .sort((a, b) => Number(a.rollNumber) - Number(b.rollNumber) || a.name.localeCompare(b.name));
    return res.json({ entry: e, students });
  } catch (error) {
    return serverError(res, "entry students", error);
  }
});

/* GET /api/teacher/diary/entries/:id/submissions/:studentId — one child's work (drafts stay private). */
router.get("/teacher/diary/entries/:id/submissions/:studentId", ...staffGuard, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const staff = await signedInStaff(req);
    if (!staff) return fail(res, 403, "errSession");
    const e = await staffEntry(staff, String(req.params.id));
    if (!e) return fail(res, 404, "errNotFound");
    const snap = await submissionRef(e.id, String(req.params.studentId).slice(0, 60)).get();
    if (!snap.exists || snap.get("schoolId") !== e.schoolId || snap.get("status") === "draft") return fail(res, 404, "errNotFound");
    const { draftText: _d, teacherUid: _t, ...sub } = snap.data() as any;
    return res.json({ entry: e, submission: sub });
  } catch (error) {
    return serverError(res, "submission read", error);
  }
});

/* POST /api/teacher/diary/entries/:id/submissions/:studentId/review {action: reviewed|returned, feedback} */
router.post("/teacher/diary/entries/:id/submissions/:studentId/review", ...staffGuard, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const staff = await signedInStaff(req);
    if (!staff) return fail(res, 403, "errSession");
    const e = await staffEntry(staff, String(req.params.id));
    if (!e) return fail(res, 404, "errNotFound");
    const action = req.body?.action === "returned" ? "returned" : req.body?.action === "reviewed" ? "reviewed" : null;
    if (!action) return fail(res, 400, "errValidation");
    const text = cleanText(req.body?.feedback, LIMITS.feedback);
    if (action === "returned" && !text) return fail(res, 400, "errValidation", { fields: { feedback: "errFeedbackNeeded" } });
    const ref = submissionRef(e.id, String(req.params.studentId).slice(0, 60));
    const result = await db().runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists || snap.get("schoolId") !== e.schoolId || snap.get("status") === "draft") return null;
      const cur = snap.data() as Submission;
      const feedback = { text, byName: staff.name, at: nowIso(), action } as const;
      const next = { status: action, feedback, feedbackHistory: [...(cur.feedbackHistory || []), feedback].slice(-20), updatedAt: feedback.at, reviewedBy: staff.uid };
      tx.update(ref, next);
      return { ...cur, ...next };
    });
    if (!result) return fail(res, 404, "errNotFound");
    return res.json({ submission: result });
  } catch (error) {
    return serverError(res, "review", error);
  }
});

// =====================================================================
// HEADMASTER / SUPERADMIN — usage only (never the personal diary)
// =====================================================================

/* GET /api/admin/diary/stats?from&to — school diary use per class (no personal diary data at all). */
router.get("/admin/diary/stats", ...adminGuard, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const staff = await signedInStaff(req);
    if (!staff) return fail(res, 403, "errSession");
    const today = indiaDay();
    const from = isDay(req.query.from) ? String(req.query.from) : addDays(today, -30);
    const to = isDay(req.query.to) ? String(req.query.to) : today;
    const [entrySnap, subSnap, rSnap] = await Promise.all([
      db().collection(ENTRIES).where("schoolId", "==", staff.schoolId).limit(10000).get(),
      db().collection(SUBMISSIONS).where("schoolId", "==", staff.schoolId).select("entryId", "status", "isLate").limit(20000).get(),
      db().collection(RECEIPTS).where("schoolId", "==", staff.schoolId).select("entryId", "acknowledgedAt", "viewedAt").limit(40000).get(),
    ]);
    const entries = entrySnap.docs.map(asEntry).filter((e) => e.status !== "draft" && e.publishOn >= from && e.publishOn <= to);
    const ids = new Set(entries.map((e) => e.id));
    const perClass: Record<string, { entries: number; byCategory: Record<string, number>; submissions: number; reviewed: number; late: number; views: number; acks: number }> = {};
    for (const g of VALID_GRADES) perClass[g] = { entries: 0, byCategory: {}, submissions: 0, reviewed: 0, late: 0, views: 0, acks: 0 };
    const gradeOf = new Map(entries.map((e) => [e.id, e.grade]));
    for (const e of entries) {
      const c = perClass[e.grade];
      if (!c) continue;
      c.entries++;
      c.byCategory[e.category] = (c.byCategory[e.category] || 0) + 1;
    }
    for (const d of subSnap.docs) {
      const c = ids.has(d.get("entryId")) ? perClass[gradeOf.get(d.get("entryId"))!] : null;
      if (!c || d.get("status") === "draft") continue;
      c.submissions++;
      if (d.get("status") === "reviewed") c.reviewed++;
      if (d.get("isLate")) c.late++;
    }
    for (const d of rSnap.docs) {
      const c = ids.has(d.get("entryId")) ? perClass[gradeOf.get(d.get("entryId"))!] : null;
      if (!c) continue;
      if (d.get("viewedAt")) c.views++;
      if (d.get("acknowledgedAt")) c.acks++;
    }
    return res.json({
      from,
      to,
      totals: { entries: entries.length, cancelled: entries.filter((e) => e.status === "cancelled").length, byCategory: Object.fromEntries(SCHOOL_CATEGORIES.map((c) => [c, entries.filter((e) => e.category === c).length])) },
      classes: Object.entries(perClass).filter(([, c]) => c.entries > 0).map(([grade, c]) => ({ grade, ...c })),
      limits: { maxFileBytes: MAX_FILE_BYTES, maxFiles: MAX_FILES, types: ["PDF", "JPG", "PNG", "WebP"] },
    });
  } catch (error) {
    return serverError(res, "admin stats", error);
  }
});

export default router;
