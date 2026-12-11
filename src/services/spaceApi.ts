// Browser side of the Space & Universe Explorer (server/spaceRoutes.ts). Progress is
// cached on the device so the page opens offline; stars and lesson completion only ever
// come back from the server, which checks the answers itself.
import { ApiError } from './exercisesApi';
import { authHeaders } from './backendApi';
import { currentProgress, type SpaceProgress } from '../data/space/progress';
import type { ClassSpaceConfig, BandPlan } from '../data/space/curriculum';
import type { QuizAnswer, QuizTopic } from '../data/space/quiz';

async function call<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  Object.entries(await authHeaders()).forEach(([k, v]) => headers.set(k, v));
  if (options.body) headers.set('Content-Type', 'application/json');
  let response: Response;
  try { response = await fetch(url, { ...options, headers }); } catch { throw new ApiError('No connection.', 0); }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new ApiError(data.error || `Request failed (${response.status}).`, response.status);
  return data as T;
}

const KEY = (id: string) => `ps_space_${id}`;
const post = (body: unknown) => ({ method: 'POST', body: JSON.stringify(body) });

export interface SpaceState { classNum: number; progress: SpaceProgress; config: ClassSpaceConfig; today: string }
export interface SpaceStarResult { starsAdded: number; stars: number; progress: SpaceProgress }

export const spaceApi = {
  cached(studentId: string, classNum: number): SpaceProgress {
    try { return currentProgress(JSON.parse(localStorage.getItem(KEY(studentId)) || 'null'), classNum); } catch { return currentProgress(null, classNum); }
  },
  save(studentId: string, p: SpaceProgress) { try { localStorage.setItem(KEY(studentId), JSON.stringify(p)); } catch { /* storage full */ } },
  load: () => call<SpaceState>('/api/student/space'),
  viewed: (ids: string[]) => call<{ progress: SpaceProgress }>('/api/student/space/viewed', post({ ids })),
  lesson: (lessonId: string, answer: number) => call<SpaceStarResult & { correct: boolean }>('/api/student/space/lesson', post({ lessonId, answer })),
  quiz: (topic: QuizTopic, attempt: number, answers: QuizAnswer[]) =>
    call<SpaceStarResult & { score: number; total: number; correct: boolean[]; passed: boolean }>('/api/student/space/quiz', post({ topic, attempt, answers })),
  // staff
  classSummary: (grade: string) => call<{ grade: string; plan: BandPlan; config: ClassSpaceConfig; students: SpaceClassRow[] }>(`/api/class/${encodeURIComponent(grade)}/space`),
  saveConfig: (grade: string, config: ClassSpaceConfig) => call<{ config: ClassSpaceConfig }>(`/api/class/${encodeURIComponent(grade)}/space/config`, { method: 'PUT', body: JSON.stringify(config) }),
};

export interface SpaceClassRow {
  studentId: string; name: string; rollNumber: string; lessonsDone: number; lessonsForClass: number; percent: number; quizzesPassed: number;
  quizBest: Record<string, number | null>; lastActive: string | null;
}
