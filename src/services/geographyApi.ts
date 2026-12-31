// Browser side of Explore the World: map files (public/geo/, loaded once,
// lazily) and progress calls (server/geographyRoutes.ts). Progress is also kept
// on the device so the page works offline; explored places queue and are sent later.
import { ApiError } from './exercisesApi';
import { authHeaders } from './backendApi';
import { buildBundle, GeoBundle } from '../data/geography/geoData';
import { addExplored, currentProgress, ExploreKind, GeoProgress } from '../data/geography/progress';
import type { MapKind } from '../data/geography/types';

let bundlePromise: Promise<GeoBundle> | null = null;

async function getJson(url: string) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  return r.json();
}

export function loadGeo(): Promise<GeoBundle> {
  if (!bundlePromise) {
    bundlePromise = Promise.all(['/geo/world.topo.json', '/geo/india.topo.json', '/geo/features.topo.json', '/geo/countries.json'].map(getJson))
      .then(([w, i, f, c]) => buildBundle(w, i, f, c))
      .catch((e) => { bundlePromise = null; throw e; });
  }
  return bundlePromise;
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

const KEY = (studentId: string) => `ps_geo_${studentId}`;
const QUEUE = (studentId: string) => `ps_geo_queue_${studentId}`;
const readJson = <T,>(k: string, fallback: T): T => { try { return JSON.parse(localStorage.getItem(k) || 'null') ?? fallback; } catch { return fallback; } };
const writeJson = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage full or blocked */ } };

export const geographyApi = {
  cached(studentId: string, classNum: number): GeoProgress {
    return currentProgress(readJson<Partial<GeoProgress> | null>(KEY(studentId), null), classNum);
  },
  save(studentId: string, p: GeoProgress) { writeJson(KEY(studentId), p); },

  async refresh(studentId: string, classNum: number): Promise<GeoProgress> {
    const local = this.cached(studentId, classNum);
    const hdrs = await authHeaders();
    if (!hdrs.Authorization) return local;
    await this.flush(studentId).catch(() => undefined);
    const { progress } = await call<{ progress: GeoProgress }>('/api/student/geography');
    // keep anything explored on this device that has not reached the server yet
    const merged = addExplored(currentProgress(progress, classNum), [
      ...local.countries.map((id) => ({ kind: 'country' as const, id })),
      ...local.states.map((id) => ({ kind: 'state' as const, id })),
      ...local.continents.map((id) => ({ kind: 'continent' as const, id })),
      ...local.oceans.map((id) => ({ kind: 'ocean' as const, id })),
      ...local.lessons.map((id) => ({ kind: 'lesson' as const, id })),
    ]).progress;
    this.save(studentId, merged);
    return merged;
  },

  /** Records a place locally at once and sends it (batched) to the server. */
  explore(studentId: string, p: GeoProgress, kind: ExploreKind, id: string): GeoProgress {
    const { progress, changed } = addExplored(p, [{ kind, id }]);
    if (!changed) return p;
    this.save(studentId, progress);
    const q = readJson<{ kind: ExploreKind; id: string }[]>(QUEUE(studentId), []);
    q.push({ kind, id });
    writeJson(QUEUE(studentId), q.slice(-200));
    void this.flushSoon(studentId);
    return progress;
  },

  timer: 0 as any,
  flushSoon(studentId: string) {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => { void this.flush(studentId).catch(() => undefined); }, 1500);
  },

  async flush(studentId: string) {
    const hdrs = await authHeaders();
    if (!hdrs.Authorization) return;
    const q = readJson<{ kind: ExploreKind; id: string }[]>(QUEUE(studentId), []);
    while (q.length) {
      const batch = q.slice(0, 20);
      await call('/api/student/geography/explore', { method: 'POST', body: JSON.stringify({ items: batch }) });
      q.splice(0, batch.length);
      writeJson(QUEUE(studentId), q);
    }
  },

  submitQuiz: (map: MapKind, score: number) =>
    call<{ progress: GeoProgress; starsAdded: number; stars: number }>('/api/student/geography/quiz', { method: 'POST', body: JSON.stringify({ map, score }) }),
};
