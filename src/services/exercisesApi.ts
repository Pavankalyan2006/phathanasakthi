// Browser calls for the Exercises module (server/exerciseRoutes.ts). The
// signed-in account says who the child or teacher is; nothing here sends an id
// the server would trust.
import { authHeaders } from './backendApi';
import type { ContentOverride } from '../data/exercises/content';
import type {
  EpisodeProgress,
  ExerciseEpisode,
  ExerciseLevel,
  ExerciseModule,
  InstructorId,
  ProgressStatus,
  Suitability,
} from '../data/exercises/types';
import type { BadgeId, ModuleSummary } from '../data/exercises/progress';
import type { EpisodeReview, ReviewAction, ReviewCounts, ReviewStatus } from '../data/exercises/review';
import { todayLocal } from './exerciseDay';

export class ApiError extends Error {
  constructor(message: string, public status: number, public errors: string[] = []) {
    super(message);
  }
}

async function call<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  Object.entries(await authHeaders()).forEach(([k, v]) => headers.set(k, v));
  if (options.body) headers.set('Content-Type', 'application/json');
  let response: Response;
  try {
    response = await fetch(url, { ...options, headers });
  } catch {
    throw new ApiError('No connection.', 0);
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const errors: string[] = Array.isArray(data.errors) ? data.errors : [];
    throw new ApiError(data.error || errors[0] || `Request failed (${response.status}).`, response.status, errors);
  }
  return data as T;
}

/* ---------------- student ---------------- */

export interface MyExercises {
  grade: string;
  classNum: number;
  instructor: InstructorId | null;
  suitability: Suitability;
  progress: EpisodeProgress[];
  days: string[];
  badges: BadgeId[];
  content: ContentOverride[];
  /** Episodes of this class reviewed by an instructor and published (only these are shown). */
  published: string[];
  /** An example (seeded) student: every episode is open, before review. */
  testAccount?: boolean;
  stars: number;
}

export interface ProgressResult {
  progress: EpisodeProgress;
  starsAdded: number;
  stars: number;
  badges: BadgeId[];
  newBadges: BadgeId[];
}

export const exercisesApi = {
  mine: () => call<MyExercises>('/api/student/exercises'),
  saveProgress: (
    episodeId: string,
    body: { status: 'in_progress' | 'viewed' | 'practice_completed'; step: number; seconds?: number; confirmed?: boolean },
  ) =>
    call<ProgressResult>(`/api/student/exercises/${encodeURIComponent(episodeId)}/progress`, {
      method: 'POST',
      body: JSON.stringify({ ...body, day: todayLocal() }),
    }),
  setInstructor: (exerciseInstructor: InstructorId) =>
    call<{ student: unknown }>('/api/student/prefs', { method: 'POST', body: JSON.stringify({ exerciseInstructor }) }),
};

/* ---------------- teacher ---------------- */

export interface ClassExerciseRow {
  id: string;
  name: string;
  rollNumber: string;
  avatar: string;
  suitability: Suitability;
  yoga: ModuleSummary;
  karate: ModuleSummary;
  waiting: number;
}

export interface ReviewItem {
  studentId: string;
  name: string;
  rollNumber: string;
  episodeId: string;
  module: ExerciseModule;
  level: ExerciseLevel;
  number: number;
  title: string;
  teacherReview: boolean;
  practicedAt: string;
}

export interface ClassExercises {
  grade: string;
  classNum: number;
  students: ClassExerciseRow[];
  totals: Record<
    ExerciseModule,
    { practised: number; verified: number; watchedOnly: number; inProgress: number; studentsStarted: number; levels: Record<ExerciseLevel, number> }
  >;
  review: ReviewItem[];
  reviewTotal: number;
  page: number;
  pages: number;
  episodesPerModule: number;
  /** How many of this class's episodes are reviewed / published (children see only published ones). */
  publication?: Record<ExerciseModule, ReviewCounts>;
}

export interface EpisodeRow {
  episodeId: string;
  number: number;
  level: ExerciseLevel;
  title: string;
  teacherReview: boolean;
  supervision: ExerciseEpisode['supervision'];
  status: ProgressStatus;
  step: number;
  totalSteps: number;
  viewedAt: string | null;
  practicedAt: string | null;
  verifiedAt: string | null;
  verifiedByName: string | null;
  updatedAt: string | null;
}

export interface StudentExercises {
  student: { id: string; name: string; rollNumber: string; avatar: string };
  suitability: Suitability;
  episodes: Record<ExerciseModule, EpisodeRow[]>;
}

const g = (grade: string) => encodeURIComponent(grade);

export const classExercisesApi = {
  overview: (grade: string, page = 1) => call<ClassExercises>(`/api/class/${g(grade)}/exercises?page=${page}`),
  student: (grade: string, id: string) => call<StudentExercises>(`/api/class/${g(grade)}/exercises/students/${encodeURIComponent(id)}`),
  verify: (grade: string, studentId: string, episodeIds: string[], undo = false) =>
    call<{ done: string[]; errors: string[]; starsAdded: number }>(`/api/class/${g(grade)}/exercises/verify`, {
      method: 'POST',
      body: JSON.stringify({ studentId, episodeIds, undo }),
    }),
  suitability: (grade: string, studentIds: string[], module: ExerciseModule, levels: ExerciseLevel[]) =>
    call<{ updated: string[] }>(`/api/class/${g(grade)}/exercises/suitability`, {
      method: 'PATCH',
      body: JSON.stringify({ studentIds, module, levels }),
    }),
};

/* ---------------- headmaster / superadmin ---------------- */

export interface SchoolExercises {
  publication?: Record<ExerciseModule, ReviewCounts>;
  school: { id: string; name: string };
  from: string;
  to: string;
  module: ExerciseModule | 'all';
  totals: { students: number; activeStudents: number; practised: number; verified: number; watchedOnly: number; levels: Record<ExerciseLevel, number> };
  byClass: {
    grade: string;
    students: number;
    activeStudents: number;
    practised: number;
    verified: number;
    watchedOnly: number;
    levels: Record<ExerciseLevel, number>;
    percentPractisedToDate: number;
  }[];
  byTeacher: { name: string; grades: string[]; students: number; practisedInClasses: number; verificationsMade: number }[];
  weekly: { week: string; practised: number; watched: number; verified: number; activeStudents: number }[];
  truncated: boolean;
}

export interface ContentListItem {
  id: string;
  number: number;
  level: ExerciseLevel;
  title: string;
  status: 'built_in' | 'draft' | 'published' | 'archived';
  version: number;
  updatedAt: string | null;
  updatedBy: string | null;
  safetyReviewedBy: string | null;
  kind: 'single' | 'pair' | 'flow';
  review: { status: ReviewStatus; published: boolean; reviewedBy: string | null; qualification: string | null; note: string | null; reviewedAt: string | null };
}

export interface ContentDetail {
  episode: ExerciseEpisode;
  override: ContentOverride | null;
  preview: ExerciseEpisode;
  audit: { action: string; version: number; byName: string; at: string; safetyReviewedBy?: string }[];
  canEdit: boolean;
  review: EpisodeReview;
}

export const schoolExercisesApi = {
  report: (q: { from?: string; to?: string; module?: string; schoolId?: string }) => {
    const params = new URLSearchParams();
    Object.entries(q).forEach(([k, v]) => v && params.set(k, v));
    return call<SchoolExercises>(`/api/school/exercises?${params}`);
  },
  contentList: (module: ExerciseModule, classNum: number) =>
    call<{ episodes: ContentListItem[]; publication: ReviewCounts; canEdit: boolean }>(`/api/exercises/content?module=${module}&grade=${encodeURIComponent(`Class ${classNum}`)}`),
  contentDetail: (id: string) => call<ContentDetail>(`/api/exercises/content/${encodeURIComponent(id)}`),
  saveDraft: (id: string, override: Partial<ContentOverride>) =>
    call<{ override: ContentOverride }>(`/api/exercises/content/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(override) }),
  publish: (id: string, safetyReviewedBy: string) =>
    call<{ override: ContentOverride }>(`/api/exercises/content/${encodeURIComponent(id)}/publish`, {
      method: 'POST',
      body: JSON.stringify({ safetyReviewedBy }),
    }),
  archive: (id: string) => call<{ ok: true }>(`/api/exercises/content/${encodeURIComponent(id)}/archive`, { method: 'POST', body: '{}' }),
  review: (body: { episodeIds: string[]; action: ReviewAction; reviewedBy?: string; qualification?: string; confirmSafety?: boolean; note?: string }) =>
    call<{ done: string[]; refused: { episodeId: string; errors: string[] }[] }>('/api/exercises/review', { method: 'POST', body: JSON.stringify(body) }),
};
