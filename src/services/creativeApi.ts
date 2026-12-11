// Browser side of the Creative Studio (server/creativeRoutes.ts). Every edit is also kept on the
// device (localStorage, per child and project) until the server confirms the save, so closing the
// tab or losing the connection never loses work.
import { ApiError } from './exercisesApi';
import { authHeaders } from './backendApi';
import type { Project, ProjectKind, ProjectSummary } from '../data/creative/types';
import type { Achievement, BuiltInChallenge } from '../data/creative/projects';

async function call<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  Object.entries(await authHeaders()).forEach(([k, v]) => headers.set(k, v));
  if (options.body) headers.set('Content-Type', 'application/json');
  let response: Response;
  try { response = await fetch(url, { ...options, headers }); } catch { throw new ApiError('No connection.', 0); }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) { const e = new ApiError(data.error || `Request failed (${response.status}).`, response.status); (e as any).data = data; throw e; }
  return data as T;
}
const json = (method: string, body: unknown) => ({ method, body: JSON.stringify(body) });
const enc = encodeURIComponent;

export interface SaveBody { kind?: ProjectKind; title?: string; category?: string; doc?: unknown; thumb?: string | null; status?: 'draft' | 'finished'; baseVersion?: number; challengeId?: string | null }
export interface SaveResult { project: ProjectSummary; version: number; stars: number; totalStars: number | null; notMeaningful?: boolean }
export interface ClassChallenge { id: string; title: string; description: string; kind: ProjectKind; deadline: string; reference: string; status: 'open' | 'closed'; teacherName: string; createdAt: string; section?: string; submitted?: number; reviewed?: number; late?: number }
export interface MySubmission { id: string; challengeId: string; projectTitle: string; kind: ProjectKind; submittedAt: string; late: boolean; reviewed: boolean; feedback: string; reviewedAt: string | null }
export interface StaffSubmission extends MySubmission { studentId: string; studentName: string; section: string; thumb: string | null; doc: unknown; versions: number }
export interface SharedProject extends ProjectSummary { studentId: string; studentName: string; sharedAt: string; doc: unknown }

// ---- device backup of unsaved work ----
export interface LocalDraft { key: string; projectId: string | null; kind: ProjectKind; title: string; category: string; doc: unknown; version: number; savedAt: number; challengeId?: string | null }
const DKEY = (student: string, key: string) => `ps_creative_${student}_${key}`;
export const localDrafts = {
  put(student: string, d: LocalDraft) { try { localStorage.setItem(DKEY(student, d.key), JSON.stringify(d)); } catch { /* storage full: the server copy is still the newest saved one */ } },
  get(student: string, key: string): LocalDraft | null { try { return JSON.parse(localStorage.getItem(DKEY(student, key)) || 'null'); } catch { return null; } },
  drop(student: string, key: string) { try { localStorage.removeItem(DKEY(student, key)); } catch { /* ignore */ } },
  list(student: string): LocalDraft[] {
    const out: LocalDraft[] = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i) || '';
        if (k.startsWith(`ps_creative_${student}_`)) { const d = JSON.parse(localStorage.getItem(k) || 'null'); if (d?.kind) out.push(d); }
      }
    } catch { /* ignore */ }
    return out.sort((a, b) => b.savedAt - a.savedAt);
  },
};

export const creativeApi = {
  list: (q: { kind?: string; status?: string; q?: string; shared?: boolean; from?: string; to?: string; offset?: number; limit?: number } = {}) => {
    const p = new URLSearchParams();
    Object.entries(q).forEach(([k, v]) => { if (v !== undefined && v !== '' && v !== false) p.set(k, v === true ? '1' : String(v)); });
    return call<{ projects: ProjectSummary[]; total: number; count: number; more: boolean }>(`/api/student/creative/projects?${p}`);
  },
  get: (id: string) => call<{ project: Project & { version?: number } }>(`/api/student/creative/projects/${enc(id)}`),
  create: (body: SaveBody) => call<SaveResult>('/api/student/creative/projects', json('POST', body)),
  update: (id: string, body: SaveBody) => call<SaveResult>(`/api/student/creative/projects/${enc(id)}`, json('PUT', body)),
  patch: (id: string, body: { title?: string; sharedWithTeacher?: boolean }) => call<{ project: ProjectSummary }>(`/api/student/creative/projects/${enc(id)}`, json('PATCH', body)),
  duplicate: (id: string) => call<{ project: ProjectSummary }>(`/api/student/creative/projects/${enc(id)}/duplicate`, { method: 'POST' }),
  remove: (id: string) => call<{ deleted: boolean }>(`/api/student/creative/projects/${enc(id)}`, { method: 'DELETE' }),
  summary: () => call<{ total: number; finished: number; byKind: Record<ProjectKind, number>; submissions: number; achievements: Achievement[] }>('/api/student/creative/summary'),
  challenges: () => call<{ today: string; builtIn: BuiltInChallenge[]; classChallenges: ClassChallenge[]; submissions: MySubmission[] }>('/api/student/creative/challenges'),
  submit: (challengeId: string, projectId: string) => call<{ submitted: boolean; stars: number; totalStars: number | null; late: boolean }>(`/api/student/creative/challenges/${enc(challengeId)}/submit`, json('POST', { projectId })),
  ideas: (kind: ProjectKind, topic: string, lang: string) => call<{ ideas: string[]; source: 'ai' | 'text' }>('/api/student/creative/ideas', json('POST', { kind, topic, lang })),
  // staff
  classOverview: (grade: string) => call<{ challenges: ClassChallenge[]; sharedProjects: number; students: number }>(`/api/class/${enc(grade)}/creative`),
  createChallenge: (grade: string, body: Partial<ClassChallenge>) => call<{ challenge: ClassChallenge }>(`/api/class/${enc(grade)}/creative/challenges`, json('POST', body)),
  editChallenge: (grade: string, id: string, body: Partial<ClassChallenge>) => call<{ challenge: ClassChallenge }>(`/api/class/${enc(grade)}/creative/challenges/${enc(id)}`, json('PUT', body)),
  deleteChallenge: (grade: string, id: string) => call<{ deleted: boolean }>(`/api/class/${enc(grade)}/creative/challenges/${enc(id)}`, { method: 'DELETE' }),
  submissions: (grade: string, id: string) => call<{ challenge: ClassChallenge; submissions: StaffSubmission[] }>(`/api/class/${enc(grade)}/creative/challenges/${enc(id)}/submissions`),
  review: (grade: string, id: string, studentId: string, body: { feedback?: string; reviewed?: boolean }) =>
    call<{ saved: boolean }>(`/api/class/${enc(grade)}/creative/challenges/${enc(id)}/submissions/${enc(studentId)}`, json('PATCH', body)),
  shared: (grade: string) => call<{ projects: SharedProject[] }>(`/api/class/${enc(grade)}/creative/shared`),
};
