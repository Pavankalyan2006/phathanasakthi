// Browser calls for My Body, My Safety (server/bodySafetyRoutes.ts). The
// signed-in account says who the child is; the server scores the quiz.
import { ApiError } from './exercisesApi';
import { authHeaders } from './backendApi';

export interface BodySafetyProgressView {
  classNum: number;
  lessonDone: boolean;
  quizAttempts: number;
  lastScore: number | null;
  bestScore: number | null;
  quizCompleted: boolean;
}

export interface QuizSubmitResult {
  score: { total: number; correct: number; results: { id: string; chosen: number | null; right: boolean }[] };
  progress: BodySafetyProgressView;
  starsAdded: number;
  stars: number;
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
  if (!response.ok) throw new ApiError(data.error || `Request failed (${response.status}).`, response.status);
  return data as T;
}

export const bodySafetyApi = {
  mine: () => call<{ progress: BodySafetyProgressView }>('/api/student/body-safety'),
  lessonDone: () => call<{ progress: BodySafetyProgressView }>('/api/student/body-safety/lesson', { method: 'POST', body: '{}' }),
  submitQuiz: (answers: Record<string, number>) =>
    call<QuizSubmitResult>('/api/student/body-safety/quiz', { method: 'POST', body: JSON.stringify({ answers }) }),
};
