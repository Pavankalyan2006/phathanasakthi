// Browser side of the Diary (server/diaryRoutes.ts). Nothing private is cached on the device:
// every call goes to the server, which decides what the signed-in person may see.
import { authHeaders } from './backendApi';
import type {
  AttachmentMeta,
  CalendarItem,
  EntryReceipt,
  GoalInput,
  LearningGoal,
  PersonalEntry,
  PersonalEntryInput,
  SchoolEntry,
  SchoolEntryInput,
  Submission,
  TaskStatus,
} from '../data/diary';

export class DiaryError extends Error {
  constructor(public code: string, public status: number, public fields: Record<string, string> = {}) {
    super(code);
  }
}

async function call<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  Object.entries(await authHeaders()).forEach(([k, v]) => headers.set(k, v));
  if (options.body) headers.set('Content-Type', 'application/json');
  let response: Response;
  try {
    response = await fetch(url, { ...options, headers, cache: 'no-store' });
  } catch {
    throw new DiaryError('errOffline', 0);
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const code = response.status === 401 ? 'errSession' : data.error || 'errServer';
    throw new DiaryError(code, response.status, data.fields || {});
  }
  return data as T;
}
const json = (method: string, body: unknown): RequestInit => ({ method, body: JSON.stringify(body) });
const qs = (params: Record<string, string | number | undefined | null>) => {
  const u = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => v !== undefined && v !== null && v !== '' && u.set(k, String(v)));
  const s = u.toString();
  return s ? `?${s}` : '';
};

// ---------------- student ----------------

export interface StudentOverview {
  today: string;
  child: { name: string; grade: string; section: string };
  todayUpdates: number;
  pendingHomework: number;
  dueThisWeek: number;
  upcomingExams: number;
  upcomingEvents: number;
  unseen: number;
  ackNeeded: number;
  newFeedback: number;
  journalEntries: number;
  wroteToday: boolean;
  streak: number;
  activeGoals: number;
  overdueGoals: number;
  completedGoals: number;
  upcoming: CalendarItem[];
}
export type ChildEntryRow = Omit<SchoolEntry, 'teacherUid'> & {
  descriptionCut: boolean;
  taskStatus: TaskStatus;
  viewed: boolean;
  acknowledged: boolean;
  newFeedback: boolean;
};
export interface ChildEntryDetail {
  entry: Omit<SchoolEntry, 'teacherUid'>;
  receipt: EntryReceipt;
  submission: (Submission & { draftText?: string | null }) | null;
  pendingFiles: AttachmentMeta[];
  taskStatus: TaskStatus;
  block: string | null;
  late: boolean;
}

export const studentDiary = {
  overview: () => call<StudentOverview>('/api/student/diary/overview'),
  feed: (p: { category?: string; from?: string; to?: string; q?: string; offset?: number; limit?: number }) =>
    call<{ total: number; entries: ChildEntryRow[] }>(`/api/student/diary/school${qs(p)}`),
  entry: (id: string) => call<ChildEntryDetail>(`/api/student/diary/school/${encodeURIComponent(id)}`),
  acknowledge: (id: string) => call<{ acknowledgedAt: string }>(`/api/student/diary/school/${encodeURIComponent(id)}/ack`, json('POST', {})),
  markDone: (id: string, done: boolean) => call<{ selfDoneAt: string | null }>(`/api/student/diary/school/${encodeURIComponent(id)}/done`, json('POST', { done })),
  uploadFile: (id: string, file: { name: string; data: string }) =>
    call<{ file: AttachmentMeta }>(`/api/student/diary/school/${encodeURIComponent(id)}/files`, json('POST', file)),
  removeFile: (id: string, fileId: string) =>
    call<{ ok: true }>(`/api/student/diary/school/${encodeURIComponent(id)}/files/${encodeURIComponent(fileId)}`, { method: 'DELETE' }),
  submit: (id: string, body: { text: string; fileIds: string[]; draft?: boolean }) =>
    call<{ submission: Submission; taskStatus: TaskStatus }>(`/api/student/diary/school/${encodeURIComponent(id)}/submission`, json('POST', body)),

  journal: (p: { q?: string; from?: string; to?: string; subject?: string; offset?: number; limit?: number }) =>
    call<{ total: number; entries: PersonalEntry[]; subjects: string[] }>(`/api/student/diary/journal${qs(p)}`),
  journalEntry: (id: string) => call<{ entry: PersonalEntry }>(`/api/student/diary/journal/${encodeURIComponent(id)}`),
  createJournal: (e: PersonalEntryInput) => call<{ entry: PersonalEntry }>('/api/student/diary/journal', json('POST', e)),
  updateJournal: (id: string, e: PersonalEntryInput) => call<{ entry: PersonalEntry }>(`/api/student/diary/journal/${encodeURIComponent(id)}`, json('PUT', e)),
  deleteJournal: (id: string) => call<{ ok: true }>(`/api/student/diary/journal/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  goals: () => call<{ goals: LearningGoal[] }>('/api/student/diary/goals'),
  createGoal: (g: GoalInput) => call<{ goal: LearningGoal }>('/api/student/diary/goals', json('POST', g)),
  updateGoal: (id: string, body: { fields?: Partial<GoalInput>; progress?: number; status?: string }) =>
    call<{ goal: LearningGoal }>(`/api/student/diary/goals/${encodeURIComponent(id)}`, json('PATCH', body)),
  deleteGoal: (id: string) => call<{ ok: true }>(`/api/student/diary/goals/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  calendar: (from: string, to: string) => call<{ from: string; to: string; items: CalendarItem[] }>(`/api/student/diary/calendar${qs({ from, to })}`),
};

// ---------------- staff ----------------

export interface TeacherOverview {
  published: number;
  drafts: number;
  activeHomework: number;
  toReview: number;
  reviewed: number;
  late: number;
  upcomingExams: number;
  recentAnnouncements: { id: string; title: string; publishOn: string; grade: string }[];
  grades: string[];
}
export type TeacherEntryRow = SchoolEntry & { mine: boolean; canEdit: boolean; counts: { sent: number; toReview: number; acknowledged: number } };
export interface EntryStudentRow {
  id: string;
  name: string;
  rollNumber: string;
  section: string;
  avatar: string;
  viewedAt: string | null;
  acknowledgedAt: string | null;
  selfDoneAt: string | null;
  taskStatus: TaskStatus;
  submission: { status: string; version: number; submittedAt: string | null; isLate: boolean; files: number; hasFeedback: boolean } | null;
}
export interface AdminDiaryStats {
  from: string;
  to: string;
  totals: { entries: number; cancelled: number; byCategory: Record<string, number> };
  classes: { grade: string; entries: number; byCategory: Record<string, number>; submissions: number; reviewed: number; late: number; views: number; acks: number }[];
  limits: { maxFileBytes: number; maxFiles: number; types: string[] };
}

export const teacherDiary = {
  overview: (grade?: string) => call<TeacherOverview>(`/api/teacher/diary/overview${qs({ grade })}`),
  entries: (p: { grade?: string; status?: string; category?: string }) => call<{ entries: TeacherEntryRow[] }>(`/api/teacher/diary/entries${qs(p)}`),
  entry: (id: string) => call<{ entry: SchoolEntry & { canEdit: boolean } }>(`/api/teacher/diary/entries/${encodeURIComponent(id)}`),
  create: (e: SchoolEntryInput & { status: 'draft' | 'published' }) => call<{ entry: SchoolEntry }>('/api/teacher/diary/entries', json('POST', e)),
  update: (id: string, e: SchoolEntryInput) => call<{ entry: SchoolEntry }>(`/api/teacher/diary/entries/${encodeURIComponent(id)}`, json('PUT', e)),
  setStatus: (id: string, status: string) => call<{ entry: SchoolEntry }>(`/api/teacher/diary/entries/${encodeURIComponent(id)}/status`, json('POST', { status })),
  addAttachment: (id: string, file: { name: string; data: string }) =>
    call<{ attachments: AttachmentMeta[] }>(`/api/teacher/diary/entries/${encodeURIComponent(id)}/attachments`, json('POST', file)),
  removeAttachment: (id: string, fileId: string) =>
    call<{ attachments: AttachmentMeta[] }>(`/api/teacher/diary/entries/${encodeURIComponent(id)}/attachments/${encodeURIComponent(fileId)}`, { method: 'DELETE' }),
  students: (id: string) => call<{ entry: SchoolEntry; students: EntryStudentRow[] }>(`/api/teacher/diary/entries/${encodeURIComponent(id)}/students`),
  submission: (id: string, studentId: string) =>
    call<{ entry: SchoolEntry; submission: Submission }>(`/api/teacher/diary/entries/${encodeURIComponent(id)}/submissions/${encodeURIComponent(studentId)}`),
  review: (id: string, studentId: string, action: 'reviewed' | 'returned', feedback: string) =>
    call<{ submission: Submission }>(
      `/api/teacher/diary/entries/${encodeURIComponent(id)}/submissions/${encodeURIComponent(studentId)}/review`,
      json('POST', { action, feedback }),
    ),
  adminStats: (p: { from?: string; to?: string; schoolId?: string }) => call<AdminDiaryStats>(`/api/admin/diary/stats${qs(p)}`),
};

// ---------------- files ----------------

/** Download a diary file with the person's own sign-in (no public link exists). */
export async function downloadDiaryFile(file: AttachmentMeta): Promise<void> {
  const response = await fetch(`/api/diary/files/${encodeURIComponent(file.id)}`, { headers: await authHeaders(), cache: 'no-store' });
  if (!response.ok) throw new DiaryError(response.status === 404 ? 'errNotFound' : 'errServer', response.status);
  const url = URL.createObjectURL(await response.blob());
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

/** Open an image or PDF from the diary in memory (for previews). Caller revokes the URL. */
export async function diaryFileUrl(fileId: string): Promise<string> {
  const response = await fetch(`/api/diary/files/${encodeURIComponent(fileId)}`, { headers: await authHeaders(), cache: 'no-store' });
  if (!response.ok) throw new DiaryError('errNotFound', response.status);
  return URL.createObjectURL(await response.blob());
}

const readAsDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });

/**
 * A picked file ready to upload: photos are shrunk (longest side 1600 px, JPEG) so homework
 * photographed on a phone uploads on a slow connection; PDFs are sent as they are.
 * Returns an error code instead when the file can't be sent.
 */
export async function prepareUpload(file: File, maxBytes: number): Promise<{ name: string; data: string } | string> {
  const isImage = /^image\/(jpeg|png|webp)$/.test(file.type);
  if (!isImage && file.type !== 'application/pdf') return 'errFileType';
  if (isImage && file.size > 400 * 1024) {
    try {
      const bitmap = await createImageBitmap(file);
      const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(bitmap.width * scale);
      canvas.height = Math.round(bitmap.height * scale);
      canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close?.();
      const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/jpeg', 0.82));
      if (blob && blob.size < file.size) {
        if (blob.size > maxBytes) return 'errFileSize';
        return { name: file.name.replace(/\.[^.]+$/, '') + '.jpg', data: await readAsDataUrl(blob) };
      }
    } catch {
      /* fall through: send the original */
    }
  }
  if (file.size > maxBytes) return 'errFileSize';
  return { name: file.name, data: await readAsDataUrl(file) };
}

export const formatBytes = (n: number) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
