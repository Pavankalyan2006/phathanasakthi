// Explore the World progress: one small record per child (Firestore
// geographyProgress/{studentId}). Only what was explored (place ids), lessons
// read and quiz scores; never answers, search text or location.
import { BAND_INFO } from './bands';
import { STATE_IDS } from './indiaStates';
import { GEO_BANDS, MapKind } from './types';
import { CONTINENTS, OCEANS } from './world';

export const GEO_QUIZ_STARS = 5;
export const GEO_PASS_SCORE = 7;
export type ExploreKind = 'country' | 'state' | 'continent' | 'ocean' | 'lesson';

export interface QuizRecord { attempts: number; lastScore: number | null; bestScore: number | null; starsGiven: boolean }
export interface GeoProgress {
  classNum: number;
  countries: string[];
  states: string[];
  continents: string[];
  oceans: string[];
  lessons: string[];
  quiz: Record<MapKind, QuizRecord>;
  updatedAt?: string;
}

const emptyQuiz = (): QuizRecord => ({ attempts: 0, lastScore: null, bestScore: null, starsGiven: false });
const LESSON_IDS = new Set(GEO_BANDS.flatMap((b) => BAND_INFO[b].lessons.map((l) => l.id)));
const MAX_COUNTRIES = 300;

export function currentProgress(stored: Partial<GeoProgress> | null | undefined, classNum: number): GeoProgress {
  const list = (x: unknown) => (Array.isArray(x) ? x.filter((v) => typeof v === 'string') : []);
  return {
    classNum,
    countries: list(stored?.countries),
    states: list(stored?.states),
    continents: list(stored?.continents),
    oceans: list(stored?.oceans),
    lessons: list(stored?.lessons),
    quiz: { world: { ...emptyQuiz(), ...(stored?.quiz?.world || {}) }, india: { ...emptyQuiz(), ...(stored?.quiz?.india || {}) } },
    updatedAt: stored?.updatedAt,
  };
}

export function validExploreId(kind: ExploreKind, id: unknown): id is string {
  if (typeof id !== 'string') return false;
  switch (kind) {
    case 'country': return /^[A-Z][A-Z0-9]{2}$/.test(id);
    case 'state': return STATE_IDS.includes(id);
    case 'continent': return CONTINENTS.some((c) => c.id === id);
    case 'ocean': return OCEANS.some((o) => o.id === id);
    case 'lesson': return LESSON_IDS.has(id);
    default: return false;
  }
}

const FIELD: Record<ExploreKind, 'countries' | 'states' | 'continents' | 'oceans' | 'lessons'> = {
  country: 'countries', state: 'states', continent: 'continents', ocean: 'oceans', lesson: 'lessons',
};

/** Adds explored places; unknown kinds/ids are ignored. Returns the same object when nothing changed. */
export function addExplored(p: GeoProgress, items: { kind: ExploreKind; id: string }[]): { progress: GeoProgress; changed: boolean } {
  const next: GeoProgress = { ...p, countries: [...p.countries], states: [...p.states], continents: [...p.continents], oceans: [...p.oceans], lessons: [...p.lessons] };
  let changed = false;
  for (const it of items.slice(0, 20)) {
    if (!it || !FIELD[it.kind] || !validExploreId(it.kind, it.id)) continue;
    const arr = next[FIELD[it.kind]];
    if (arr.includes(it.id)) continue;
    if (it.kind === 'country' && arr.length >= MAX_COUNTRIES) continue;
    arr.push(it.id);
    changed = true;
  }
  return { progress: changed ? next : p, changed };
}

/** Records a 10-question quiz score; 5 stars the first time a map's quiz scores 7+. */
export function recordQuiz(p: GeoProgress, map: MapKind, score: number): { progress: GeoProgress; starsAdded: number } {
  const s = Math.max(0, Math.min(10, Math.round(score)));
  const q = p.quiz[map];
  const starsAdded = !q.starsGiven && s >= GEO_PASS_SCORE ? GEO_QUIZ_STARS : 0;
  const nq: QuizRecord = { attempts: q.attempts + 1, lastScore: s, bestScore: Math.max(q.bestScore ?? 0, s), starsGiven: q.starsGiven || starsAdded > 0 };
  return { progress: { ...p, quiz: { ...p.quiz, [map]: nq } }, starsAdded };
}
