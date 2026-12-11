// Pure rules for the Diary: cleaning and validating input, status changes, files,
// due dates, task status, goals, search and the calendar. Used by the browser
// (forms show the same errors) and by server/diaryRoutes.ts (which decides).
import {
  AttachmentMeta,
  CalendarItem,
  DATED_CATEGORIES,
  EntryReceipt,
  EntryStatus,
  FEELINGS,
  GOAL_CATEGORIES,
  GoalInput,
  GoalStatus,
  LearningGoal,
  PersonalEntry,
  PersonalEntryInput,
  SCHOOL_CATEGORIES,
  SchoolCategory,
  SchoolEntry,
  SchoolEntryInput,
  SUBMISSION_MODES,
  Submission,
  TASK_CATEGORIES,
  TaskStatus,
} from './types';

export const LIMITS = {
  title: 120,
  description: 4000,
  instructions: 2000,
  subject: 60,
  venue: 120,
  personalField: 3000,
  submissionText: 8000,
  feedback: 2000,
  goalTitle: 120,
  goalText: 1000,
};

/** Files: PDF and pictures only, checked by their bytes. */
export const MAX_FILE_BYTES = 2 * 1024 * 1024;
export const MAX_FILES = 3;
export const ALLOWED_MIMES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'] as const;

// ---------------- small helpers ----------------

const CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g;
/** Text as typed, minus control characters (new lines kept), trimmed and cut to `max`. */
export const cleanText = (value: unknown, max: number): string =>
  String(value ?? '').replace(CONTROL, '').replace(/\r\n?/g, '\n').trim().slice(0, max);
/** One line. */
export const cleanLine = (value: unknown, max: number): string =>
  String(value ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

export const isDay = (v: unknown): v is string => {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
};
export const isTime = (v: unknown): v is string => typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);

/** Today's date in India (the school's day), "YYYY-MM-DD". */
export function indiaDay(now: Date = new Date()): string {
  return new Date(now.getTime() + 330 * 60_000).toISOString().slice(0, 10);
}
/** A day + time in India as an instant. */
export function indiaInstant(day: string, time: string | null): number {
  return Date.parse(`${day}T${time || '23:59'}:00+05:30`);
}
export const addDays = (day: string, n: number): string =>
  new Date(Date.parse(`${day}T12:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);

export const isTaskCategory = (c: SchoolCategory) => TASK_CATEGORIES.includes(c);
export const isDatedCategory = (c: SchoolCategory) => DATED_CATEGORIES.includes(c);
export const isCategory = (c: unknown): c is SchoolCategory => SCHOOL_CATEGORIES.includes(c as SchoolCategory);

export type FieldErrors = Record<string, string>;

// ---------------- School Diary entries ----------------

/** Error codes (keys in strings.ts) per field; empty when the entry is fine. */
export function validateSchoolEntry(raw: any, today: string): { value: SchoolEntryInput; errors: FieldErrors } {
  const errors: FieldErrors = {};
  const category: SchoolCategory = isCategory(raw?.category) ? raw.category : 'homework';
  if (!isCategory(raw?.category)) errors.category = 'errCategory';
  const isTask = isTaskCategory(category);
  const isDated = isDatedCategory(category);

  const title = cleanLine(raw?.title, LIMITS.title + 1);
  if (title.length < 3) errors.title = 'errTitle';
  if (title.length > LIMITS.title) errors.title = 'errTooLong';
  const description = cleanText(raw?.description, LIMITS.description + 1);
  if (!description) errors.description = 'errDescription';
  if (description.length > LIMITS.description) errors.description = 'errTooLong';
  const instructions = cleanText(raw?.instructions, LIMITS.instructions + 1);
  if (instructions.length > LIMITS.instructions) errors.instructions = 'errTooLong';

  const grade = cleanLine(raw?.grade, 20);
  if (!/^Class ([1-9]|10)$/.test(grade)) errors.grade = 'errGrade';
  const sectionRaw = cleanLine(raw?.section, 3).toUpperCase();
  const section = sectionRaw === '' || sectionRaw === 'ALL' ? 'all' : sectionRaw;
  if (section !== 'all' && !/^[A-Z]$/.test(section)) errors.section = 'errSection';

  const publishOn = isDay(raw?.publishOn) ? raw.publishOn : today;
  if (raw?.publishOn && !isDay(raw.publishOn)) errors.publishOn = 'errDate';

  let dueOn: string | null = null;
  let dueTime: string | null = null;
  if (isTask && raw?.dueOn) {
    if (!isDay(raw.dueOn)) errors.dueOn = 'errDate';
    else if (raw.dueOn < publishOn) errors.dueOn = 'errDueBeforePublish';
    else dueOn = raw.dueOn;
    if (raw?.dueTime) {
      if (!isTime(raw.dueTime)) errors.dueOn = 'errTime';
      else dueTime = raw.dueTime;
    }
  }

  let eventDate: string | null = null;
  let startTime: string | null = null;
  let endTime: string | null = null;
  if (isDated) {
    if (!isDay(raw?.eventDate)) errors.eventDate = 'errEventDate';
    else eventDate = raw.eventDate;
    if (raw?.startTime) {
      if (!isTime(raw.startTime)) errors.startTime = 'errTime';
      else startTime = raw.startTime;
    }
    if (raw?.endTime) {
      if (!isTime(raw.endTime)) errors.endTime = 'errTime';
      else endTime = raw.endTime;
    }
    if (startTime && endTime && endTime <= startTime) errors.endTime = 'errEndBeforeStart';
  }

  const modeRaw = SUBMISSION_MODES.includes(raw?.submission?.mode) ? raw.submission.mode : 'none';
  const mode = isTask ? modeRaw : 'none';
  if (!isTask && modeRaw !== 'none') errors.submission = 'errSubmissionNotTask';

  const value: SchoolEntryInput = {
    title: title.slice(0, LIMITS.title),
    description: description.slice(0, LIMITS.description),
    instructions: instructions.slice(0, LIMITS.instructions),
    category,
    subject: cleanLine(raw?.subject, LIMITS.subject),
    grade,
    section,
    publishOn,
    dueOn,
    dueTime: dueOn ? dueTime : null,
    eventDate,
    startTime,
    endTime,
    venue: isDated ? cleanLine(raw?.venue, LIMITS.venue) : '',
    requiresAck: raw?.requiresAck === true,
    submission: {
      mode,
      allowResubmit: mode !== 'none' && mode !== 'self' && raw?.submission?.allowResubmit !== false,
      allowLate: mode !== 'none' && raw?.submission?.allowLate !== false,
    },
  };
  return { value, errors };
}

/** Which status changes a teacher may make. Cancelled is final. */
export const ENTRY_TRANSITIONS: Record<EntryStatus, EntryStatus[]> = {
  draft: ['published', 'archived'],
  published: ['archived', 'cancelled'],
  archived: ['published'],
  cancelled: [],
};
export const canMoveEntry = (from: EntryStatus, to: EntryStatus) => ENTRY_TRANSITIONS[from]?.includes(to) ?? false;
/** Drafts and published entries can still be edited. */
export const canEditEntry = (status: EntryStatus) => status === 'draft' || status === 'published';

/** Whether a child of this class/section sees the entry today. */
export function entryVisibleTo(entry: Pick<SchoolEntry, 'status' | 'grade' | 'section' | 'publishOn' | 'schoolId'>, child: { grade: string; section: string; schoolId: string | null }, today: string): boolean {
  if (entry.status !== 'published' && entry.status !== 'cancelled') return false;
  if (!child.schoolId || entry.schoolId !== child.schoolId) return false;
  if (entry.grade !== child.grade) return false;
  if (entry.section !== 'all' && entry.section !== (child.section || 'A').toUpperCase()) return false;
  return entry.publishOn <= today;
}

/** Whether a submission at `now` is after the deadline. */
export function isLate(entry: Pick<SchoolEntry, 'dueOn' | 'dueTime'>, now: number): boolean {
  return !!entry.dueOn && now > indiaInstant(entry.dueOn, entry.dueTime);
}

/** Can the child send (or send again) now? Returns an error code or null. */
export function submissionBlock(
  entry: Pick<SchoolEntry, 'status' | 'submission' | 'dueOn' | 'dueTime'>,
  current: Pick<Submission, 'status'> | null,
  now: number,
): string | null {
  if (entry.status !== 'published') return 'errClosed';
  const mode = entry.submission.mode;
  if (mode === 'none' || mode === 'self') return 'errNoSubmission';
  if (current && current.status === 'reviewed') return 'errAlreadyReviewed';
  if (current && (current.status === 'submitted' || current.status === 'resubmitted') && !entry.submission.allowResubmit) return 'errNoResubmit';
  if (isLate(entry, now) && !entry.submission.allowLate) return 'errPastDeadline';
  return null;
}

/** What a submission must contain for the entry's mode. */
export function submissionContentError(mode: string, text: string, fileCount: number): string | null {
  if (fileCount > MAX_FILES) return 'errTooManyFiles';
  if (mode === 'text' && !text) return 'errNeedText';
  if (mode === 'file' && fileCount === 0) return 'errNeedFile';
  if (mode === 'text_or_file' && !text && fileCount === 0) return 'errNeedTextOrFile';
  return null;
}

/** A child's state of one task, from the entry, their receipt and their submission. */
export function taskStatus(
  entry: Pick<SchoolEntry, 'category' | 'submission' | 'dueOn' | 'dueTime' | 'status'>,
  receipt: Partial<EntryReceipt> | null,
  sub: Pick<Submission, 'status' | 'isLate'> | null,
  now: number,
): TaskStatus {
  if (!isTaskCategory(entry.category) || entry.submission.mode === 'none') return 'info';
  const overdue = isLate(entry, now);
  if (entry.submission.mode === 'self') return receipt?.selfDoneAt ? 'completed' : overdue ? 'overdue' : 'pending';
  if (!sub) return overdue ? 'overdue' : 'pending';
  switch (sub.status) {
    case 'reviewed':
      return 'completed';
    case 'returned':
      return 'returned';
    case 'resubmitted':
      return 'resubmitted';
    case 'submitted':
      return sub.isLate ? 'late' : 'submitted';
    default:
      return overdue ? 'overdue' : 'in_progress';
  }
}
export const OPEN_TASK: TaskStatus[] = ['pending', 'in_progress', 'returned', 'overdue'];

/** The next submission record when a child sends work. */
export function nextSubmission(
  current: Submission | null,
  send: { text: string; files: AttachmentMeta[]; studentId: string; studentName: string; entryId: string },
  late: boolean,
  nowIso: string,
): Submission {
  const prev = current && current.version > 0 ? current : null;
  const version = (prev?.version || 0) + 1;
  const history = [...(current?.history || []), { version, text: send.text, files: send.files, submittedAt: nowIso, isLate: late }];
  return {
    entryId: send.entryId,
    studentId: send.studentId,
    studentName: send.studentName,
    status: prev ? 'resubmitted' : 'submitted',
    version,
    text: send.text,
    files: send.files,
    submittedAt: nowIso,
    isLate: late,
    history: history.slice(-20),
    feedback: current?.feedback || null,
    feedbackHistory: current?.feedbackHistory || [],
    updatedAt: nowIso,
  };
}

// ---------------- files ----------------

/** The real type of a file from its first bytes (not its name or what the browser said). */
export function sniffMime(head: Uint8Array): (typeof ALLOWED_MIMES)[number] | null {
  const b = head;
  if (b.length >= 5 && b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46 && b[4] === 0x2d) return 'application/pdf';
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b.length >= 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 && b[4] === 0x0d && b[5] === 0x0a && b[6] === 0x1a && b[7] === 0x0a) return 'image/png';
  if (b.length >= 12 && String.fromCharCode(...b.slice(0, 4)) === 'RIFF' && String.fromCharCode(...b.slice(8, 12)) === 'WEBP') return 'image/webp';
  return null;
}
const EXT: Record<string, string> = { 'application/pdf': 'pdf', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
/** A safe file name ending in the real type's extension. */
export function safeFileName(name: unknown, mime: string): string {
  const base = cleanLine(name, 80).replace(/\.[A-Za-z0-9]{1,5}$/, '').replace(/[^\p{L}\p{N}\p{M} _-]/gu, '').trim() || 'file';
  return `${base.slice(0, 60)}.${EXT[mime] || 'bin'}`;
}

// ---------------- Personal Learning Diary ----------------

export function validatePersonalEntry(raw: any, today: string): { value: PersonalEntryInput; errors: FieldErrors } {
  const errors: FieldErrors = {};
  const entryDate = isDay(raw?.entryDate) ? raw.entryDate : today;
  if (raw?.entryDate && !isDay(raw.entryDate)) errors.entryDate = 'errDate';
  if (entryDate > today) errors.entryDate = 'errFutureDay';
  const field = (k: string) => {
    const v = cleanText(raw?.[k], LIMITS.personalField + 1);
    if (v.length > LIMITS.personalField) errors[k] = 'errTooLong';
    return v.slice(0, LIMITS.personalField);
  };
  const prompts: Record<string, string> = {};
  if (raw?.prompts && typeof raw.prompts === 'object') {
    for (const [k, v] of Object.entries(raw.prompts).slice(0, 12)) {
      if (!/^[a-z0-9_]{1,40}$/.test(k)) continue;
      const text = cleanText(v, LIMITS.personalField);
      if (text) prompts[k] = text;
    }
  }
  const value: PersonalEntryInput = {
    entryDate,
    learned: field('learned'),
    understood: field('understood'),
    difficult: field('difficult'),
    improve: field('improve'),
    tomorrow: field('tomorrow'),
    achievements: field('achievements'),
    notes: field('notes'),
    subject: cleanLine(raw?.subject, LIMITS.subject),
    feeling: FEELINGS.includes(raw?.feeling) ? raw.feeling : null,
    prompts,
    status: raw?.status === 'draft' ? 'draft' : 'saved',
  };
  const written = [value.learned, value.understood, value.difficult, value.improve, value.tomorrow, value.achievements, value.notes, ...Object.values(prompts)];
  if (value.status === 'saved' && !written.some(Boolean)) errors.learned = 'errEmptyEntry';
  return { value, errors };
}

/** Case- and accent-insensitive search over an entry's own words. */
export function journalMatches(e: PersonalEntry, query: string): boolean {
  const q = query.trim().toLocaleLowerCase();
  if (!q) return true;
  const hay = [e.learned, e.understood, e.difficult, e.improve, e.tomorrow, e.achievements, e.notes, e.subject, ...Object.values(e.prompts || {})]
    .join('\n')
    .toLocaleLowerCase();
  return q.split(/\s+/).every((w) => hay.includes(w));
}

/** Days in a row (ending today or yesterday) with a saved entry. */
export function journalStreak(days: string[], today: string): number {
  const set = new Set(days);
  let day = set.has(today) ? today : addDays(today, -1);
  let n = 0;
  while (set.has(day)) {
    n++;
    day = addDays(day, -1);
  }
  return n;
}

// ---------------- Learning goals ----------------

export function validateGoal(raw: any, today: string): { value: GoalInput; errors: FieldErrors } {
  const errors: FieldErrors = {};
  const title = cleanLine(raw?.title, LIMITS.goalTitle);
  if (title.length < 2) errors.title = 'errTitle';
  const startOn = isDay(raw?.startOn) ? raw.startOn : today;
  let targetOn: string | null = null;
  if (raw?.targetOn) {
    if (!isDay(raw.targetOn)) errors.targetOn = 'errDate';
    else if (raw.targetOn < startOn) errors.targetOn = 'errTargetBeforeStart';
    else targetOn = raw.targetOn;
  }
  let targetValue: number | null = null;
  if (raw?.targetValue !== undefined && raw?.targetValue !== null && raw?.targetValue !== '') {
    const n = Number(raw.targetValue);
    if (!Number.isFinite(n) || n <= 0 || n > 100_000) errors.targetValue = 'errNumber';
    else targetValue = Math.round(n * 100) / 100;
  }
  const progress = clampProgress(raw?.progress, targetValue);
  return {
    value: {
      title,
      description: cleanText(raw?.description, LIMITS.goalText),
      category: GOAL_CATEGORIES.includes(raw?.category) ? raw.category : 'weekly',
      subject: cleanLine(raw?.subject, LIMITS.subject),
      startOn,
      targetOn,
      targetValue,
      unit: cleanLine(raw?.unit, 30),
      progress,
      notes: cleanText(raw?.notes, LIMITS.goalText),
    },
    errors,
  };
}

/** Progress is 0…target for a measurable goal, else 0…100 (%). */
export function clampProgress(value: unknown, targetValue: number | null): number {
  const n = Number(value);
  const max = targetValue ?? 100;
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(max, Math.round(n * 100) / 100);
}
export const goalPercent = (g: Pick<LearningGoal, 'progress' | 'targetValue' | 'status'>): number =>
  g.status === 'completed' ? 100 : Math.round((Math.min(g.progress, g.targetValue ?? 100) / (g.targetValue ?? 100)) * 100);

export const GOAL_TRANSITIONS: Record<GoalStatus, GoalStatus[]> = {
  not_started: ['in_progress', 'completed', 'paused', 'archived'],
  in_progress: ['completed', 'paused', 'archived'],
  paused: ['in_progress', 'archived'],
  completed: ['in_progress', 'archived'],
  archived: ['in_progress'],
};
export const canMoveGoal = (from: GoalStatus, to: GoalStatus) => GOAL_TRANSITIONS[from]?.includes(to) ?? false;
/** Writing progress starts a goal; it never completes one by itself. */
export const statusAfterProgress = (status: GoalStatus, progress: number): GoalStatus =>
  status === 'not_started' && progress > 0 ? 'in_progress' : status;
export const goalOverdue = (g: Pick<LearningGoal, 'status' | 'targetOn'>, today: string) =>
  !!g.targetOn && g.targetOn < today && (g.status === 'not_started' || g.status === 'in_progress');

// ---------------- Calendar ----------------

/** The day a school entry belongs on in a calendar. */
export function calendarItemForEntry(e: Pick<SchoolEntry, 'id' | 'category' | 'title' | 'publishOn' | 'dueOn' | 'dueTime' | 'eventDate' | 'startTime' | 'status'>): CalendarItem {
  const kind = isDatedCategory(e.category) ? (e.category as 'exam' | 'event' | 'holiday') : isTaskCategory(e.category) && e.dueOn ? 'homework' : 'school';
  const date = isDatedCategory(e.category) ? e.eventDate || e.publishOn : kind === 'homework' ? (e.dueOn as string) : e.publishOn;
  const time = isDatedCategory(e.category) ? e.startTime : kind === 'homework' ? e.dueTime : null;
  return { key: `entry:${e.id}`, kind, date, time, title: e.title, ref: { type: 'entry', id: e.id }, cancelled: e.status === 'cancelled' };
}
export const calendarItemForJournal = (e: Pick<PersonalEntry, 'id' | 'entryDate' | 'subject' | 'learned'>): CalendarItem => ({
  key: `journal:${e.id}`,
  kind: 'journal',
  date: e.entryDate,
  time: null,
  title: e.subject || e.learned.slice(0, 40) || '📓',
  ref: { type: 'journal', id: e.id },
});
export const calendarItemForGoal = (g: Pick<LearningGoal, 'id' | 'title' | 'targetOn'>): CalendarItem | null =>
  g.targetOn ? { key: `goal:${g.id}`, kind: 'goal', date: g.targetOn, time: null, title: g.title, ref: { type: 'goal', id: g.id } } : null;

/** The weeks (Monday first) shown for a month: 5 or 6 rows of 7 days. */
export function monthGrid(year: number, month: number): string[][] {
  const first = `${year}-${String(month).padStart(2, '0')}-01`;
  const dow = (new Date(`${first}T12:00:00Z`).getUTCDay() + 6) % 7;
  let day = addDays(first, -dow);
  const weeks: string[][] = [];
  do {
    const week: string[] = [];
    for (let i = 0; i < 7; i++) {
      week.push(day);
      day = addDays(day, 1);
    }
    weeks.push(week);
  } while (day.slice(0, 7) === first.slice(0, 7));
  return weeks;
}
export const sortCalendar = (items: CalendarItem[]) =>
  [...items].sort((a, b) => a.date.localeCompare(b.date) || (a.time || '99').localeCompare(b.time || '99') || a.title.localeCompare(b.title));
