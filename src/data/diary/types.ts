// Diary: School Diary (teacher → class) and the private Personal Learning Diary.
// Shared by the browser and server/diaryRoutes.ts. Dates are "YYYY-MM-DD" days and
// "HH:MM" times in India time (the school's day), never raw Date objects.

export const SCHOOL_CATEGORIES = [
  'homework',
  'classwork',
  'assignment',
  'project',
  'reading',
  'announcement',
  'exam',
  'event',
  'holiday',
  'notice',
] as const;
export type SchoolCategory = (typeof SCHOOL_CATEGORIES)[number];

/** Work a child does: these can have a due date and a submission. */
export const TASK_CATEGORIES: SchoolCategory[] = ['homework', 'classwork', 'assignment', 'project', 'reading'];
/** Things that happen on a day: these need an event date. */
export const DATED_CATEGORIES: SchoolCategory[] = ['exam', 'event', 'holiday'];

export const ENTRY_STATUSES = ['draft', 'published', 'archived', 'cancelled'] as const;
export type EntryStatus = (typeof ENTRY_STATUSES)[number];

/**
 * How a child answers a task: nothing (information only), tick it done themselves
 * ("self" — never a teacher-checked submission), or submit text and/or files.
 */
export const SUBMISSION_MODES = ['none', 'self', 'text', 'file', 'text_or_file'] as const;
export type SubmissionMode = (typeof SUBMISSION_MODES)[number];

export interface SubmissionRules {
  mode: SubmissionMode;
  allowResubmit: boolean;
  allowLate: boolean;
}

/** 'all' or one section letter (every student record has a section; today all are "A"). */
export type SectionTarget = string;

export interface AttachmentMeta {
  id: string;
  name: string;
  mime: string;
  size: number;
}

/** What a teacher fills in. */
export interface SchoolEntryInput {
  title: string;
  description: string;
  instructions: string;
  category: SchoolCategory;
  subject: string;
  grade: string;
  section: SectionTarget;
  publishOn: string;
  dueOn: string | null;
  dueTime: string | null;
  eventDate: string | null;
  startTime: string | null;
  endTime: string | null;
  venue: string;
  requiresAck: boolean;
  submission: SubmissionRules;
}

export interface SchoolEntry extends SchoolEntryInput {
  id: string;
  schoolId: string;
  teacherUid: string;
  teacherName: string;
  status: EntryStatus;
  attachments: AttachmentMeta[];
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
  /** Set when a published entry was changed afterwards. */
  editedAt: string | null;
}

/** One child's view/acknowledgement/self-tick of one entry. */
export interface EntryReceipt {
  viewedAt: string | null;
  acknowledgedAt: string | null;
  selfDoneAt: string | null;
}

export const SUBMISSION_STATUSES = ['draft', 'submitted', 'resubmitted', 'returned', 'reviewed'] as const;
export type SubmissionStatus = (typeof SUBMISSION_STATUSES)[number];

export interface SubmissionVersion {
  version: number;
  text: string;
  files: AttachmentMeta[];
  submittedAt: string;
  isLate: boolean;
}

export interface SubmissionFeedback {
  text: string;
  byName: string;
  at: string;
  action: 'reviewed' | 'returned';
}

export interface Submission {
  entryId: string;
  studentId: string;
  studentName: string;
  status: SubmissionStatus;
  /** The current (latest) version; 0 while it is only a draft. */
  version: number;
  text: string;
  files: AttachmentMeta[];
  submittedAt: string | null;
  isLate: boolean;
  history: SubmissionVersion[];
  feedback: SubmissionFeedback | null;
  /** Every piece of feedback given, oldest first. */
  feedbackHistory: SubmissionFeedback[];
  updatedAt: string;
}

/** What a child sees as the state of a task. */
export type TaskStatus =
  | 'info'
  | 'pending'
  | 'in_progress'
  | 'submitted'
  | 'late'
  | 'returned'
  | 'resubmitted'
  | 'completed'
  | 'overdue';

// ---------------- Personal Learning Diary (private to the child) ----------------

export const FEELINGS = ['happy', 'proud', 'okay', 'tired', 'confused'] as const;
export type Feeling = (typeof FEELINGS)[number];

export const PERSONAL_FIELDS = ['learned', 'understood', 'difficult', 'improve', 'tomorrow', 'achievements', 'notes'] as const;
export type PersonalField = (typeof PERSONAL_FIELDS)[number];

export interface PersonalEntryInput {
  entryDate: string;
  learned: string;
  understood: string;
  difficult: string;
  improve: string;
  tomorrow: string;
  achievements: string;
  notes: string;
  subject: string;
  /** Optional, never required. */
  feeling: Feeling | null;
  /** Answers to the class's reflection prompts (prompt id → text); all optional. */
  prompts: Record<string, string>;
  status: 'draft' | 'saved';
}

export interface PersonalEntry extends PersonalEntryInput {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export const GOAL_CATEGORIES = ['daily', 'weekly', 'monthly', 'subject', 'reading', 'practice', 'revision', 'skill', 'exam', 'project'] as const;
export type GoalCategory = (typeof GOAL_CATEGORIES)[number];
export const GOAL_STATUSES = ['not_started', 'in_progress', 'completed', 'paused', 'archived'] as const;
export type GoalStatus = (typeof GOAL_STATUSES)[number];

export interface GoalInput {
  title: string;
  description: string;
  category: GoalCategory;
  subject: string;
  startOn: string;
  targetOn: string | null;
  /** For a measurable goal ("10 problems"): the target and how far the child got. */
  targetValue: number | null;
  unit: string;
  progress: number;
  notes: string;
}

export interface LearningGoal extends GoalInput {
  id: string;
  status: GoalStatus;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

// ---------------- Calendar ----------------

export type CalendarKind = 'homework' | 'exam' | 'event' | 'holiday' | 'school' | 'journal' | 'goal';
export const CALENDAR_KINDS: CalendarKind[] = ['school', 'homework', 'exam', 'event', 'holiday', 'journal', 'goal'];

export interface CalendarItem {
  key: string;
  kind: CalendarKind;
  date: string;
  time: string | null;
  title: string;
  /** What opens when it is tapped. */
  ref: { type: 'entry' | 'journal' | 'goal'; id: string };
  cancelled?: boolean;
}
