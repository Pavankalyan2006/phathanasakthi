// Client API + localStorage offline cache for Human Body Explorer (server/humanBodyRoutes.ts).

import { ApiError } from './exercisesApi';
import { authHeaders } from './backendApi';
import {
  DEFAULT_CONTENT_GOVERNANCE,
  type ContentGovernanceRecord,
  type HumanBodyProgress,
  type ReviewStatus,
  type SectionId,
} from '../data/humanBody';
import { emptyProgress, mergeProgress } from '../data/humanBody/progress';

const CACHE_KEY = (studentId: string) => `ps_human_body_progress_${studentId}`;

export function readCachedHumanBodyProgress(studentId: string, classNum: number): HumanBodyProgress {
  try {
    const raw = localStorage.getItem(CACHE_KEY(studentId));
    if (!raw) return emptyProgress(classNum);
    return mergeProgress(JSON.parse(raw), classNum);
  } catch {
    return emptyProgress(classNum);
  }
}

export function writeCachedHumanBodyProgress(studentId: string, progress: HumanBodyProgress): void {
  try {
    localStorage.setItem(CACHE_KEY(studentId), JSON.stringify(progress));
  } catch {
    /* ignore quota/private mode */
  }
}

async function call<T>(url: string, options: RequestInit = {}): Promise<T> {
  const auth = await authHeaders();
  if (!auth.Authorization && !auth.authorization) {
    throw new ApiError('Sign in to sync with cloud.', 401);
  }
  const headers = new Headers(options.headers);
  Object.entries(auth).forEach(([k, v]) => headers.set(k, v));
  if (options.body) headers.set('Content-Type', 'application/json');
  let response: Response;
  try {
    response = await fetch(url, { ...options, headers });
  } catch {
    throw new ApiError('No connection.', 0);
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(data.error || `Request failed (${response.status}).`, response.status);
  }
  return data as T;
}

export interface HumanBodyQuizResponse {
  progress: HumanBodyProgress;
  starsAdded: number;
  stars?: number;
  score: {
    score: number;
    total: number;
    percentage: number;
    passed: boolean;
  };
}

export interface TeacherHumanBodyStudentRow {
  studentId: string;
  studentName: string;
  grade: string;
  overallPercent: number;
  sectionsCompleted: number;
  partsStudiedCount: number;
  organsLearnedCount: number;
  systemsCompletedCount: number;
  quizzesPassed: number;
  averageQuizPercent: number | null;
  quizBestByCategory: Record<SectionId, number | null>;
  updatedAt: string | null;
}

export const humanBodyApi = {
  mine: () => call<{ progress: HumanBodyProgress }>('/api/student/human-body'),

  saveProgress: (payload: {
    section?: SectionId;
    studyItemId?: string;
    activityId?: string;
    completeLessonSection?: SectionId;
    progress?: HumanBodyProgress;
  }) =>
    call<{ progress: HumanBodyProgress; starsAdded: number; stars?: number }>(
      '/api/student/human-body/progress',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),

  submitQuiz: (payload: {
    category: SectionId;
    classNum: number;
    attempt: number;
    answers: Record<string, number>;
    questionIds: string[];
  }) =>
    call<HumanBodyQuizResponse>('/api/student/human-body/quiz', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  teacherGradeReport: (grade: string) =>
    call<{ grade: string; students: TeacherHumanBodyStudentRow[] }>(
      `/api/teacher/human-body/${encodeURIComponent(grade)}`
    ),

  adminGetContent: async (): Promise<{ records: ContentGovernanceRecord[] }> => {
    try {
      return await call<{ records: ContentGovernanceRecord[] }>('/api/admin/human-body/content');
    } catch {
      return { records: DEFAULT_CONTENT_GOVERNANCE };
    }
  },

  adminUpdateContent: (payload: {
    id: SectionId;
    status: ReviewStatus;
    published: boolean;
    reviewer?: string;
    notes?: string;
  }) =>
    call<{ records: ContentGovernanceRecord[] }>('/api/admin/human-body/content', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
