// Space progress per child (Firestore spaceProgress/{studentId}), shared by browser and server.
// Opening a page earns nothing: stars come from a lesson's check answered right (1, once),
// a passed topic quiz (5, once per topic per class) and the daily challenge (3, once a day).
import { isForBand, LESSONS, lessonById, lessonsForTopic } from './curriculum';
import { PASS_SCORE, DAILY_PASS, type QuizTopic } from './quiz';
import { bandOf, L, TOPIC_IDS, type Text, type TopicId } from './types';

export const LESSON_STARS = 1;
export const QUIZ_STARS = 5;
export const DAILY_STARS = 3;

export interface QuizRecord { attempts: number; best: number; last: number; passed: boolean; starsGiven: boolean; history: { at: string; score: number }[] }
export interface SpaceProgress {
  classNum: number;
  lessonsDone: string[];
  /** Objects looked at (planets, layers…), newest first, at most 30: for "recently viewed". */
  recent: string[];
  quizzes: Partial<Record<TopicId, QuizRecord>>;
  /** Daily challenge results by India day "YYYY-MM-DD" (last 40 days). */
  daily: Record<string, { score: number; starsGiven: boolean }>;
  /** Days with a finished lesson, quiz or challenge (last 60). */
  activeDays: string[];
  updatedAt?: string;
}

export function emptyProgress(classNum: number): SpaceProgress {
  return { classNum, lessonsDone: [], recent: [], quizzes: {}, daily: {}, activeDays: [] };
}

const strArr = (v: any, max: number, ok: (s: string) => boolean) => (Array.isArray(v) ? [...new Set(v.map(String))].filter(ok).slice(0, max) : []);
const isDay = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s);

/** Stored record → clean progress. A new class keeps lessons, but quiz stars start afresh. */
export function currentProgress(stored: any, classNum: number): SpaceProgress {
  const p = emptyProgress(classNum);
  if (!stored || typeof stored !== 'object') return p;
  p.lessonsDone = strArr(stored.lessonsDone, 500, (s) => !!lessonById(s));
  p.recent = strArr(stored.recent, 30, (s) => /^[a-z0-9_:-]{1,60}$/.test(s));
  p.activeDays = strArr(stored.activeDays, 60, isDay).sort().reverse();
  if (stored.daily && typeof stored.daily === 'object') {
    for (const [day, v] of Object.entries<any>(stored.daily).sort().reverse().slice(0, 40)) if (isDay(day)) p.daily[day] = { score: Number(v?.score) || 0, starsGiven: !!v?.starsGiven };
  }
  const sameClass = Number(stored.classNum) === classNum;
  if (stored.quizzes && typeof stored.quizzes === 'object') {
    for (const t of TOPIC_IDS) {
      const q = stored.quizzes[t];
      if (!q) continue;
      p.quizzes[t] = {
        attempts: Number(q.attempts) || 0, best: Number(q.best) || 0, last: Number(q.last) || 0, passed: !!q.passed,
        starsGiven: sameClass ? !!q.starsGiven : false,
        history: Array.isArray(q.history) ? q.history.slice(0, 10).map((h: any) => ({ at: String(h?.at || ''), score: Number(h?.score) || 0 })) : [],
      };
    }
  }
  return p;
}

const markActive = (p: SpaceProgress, day: string) => { if (!p.activeDays.includes(day)) p.activeDays = [day, ...p.activeDays].slice(0, 60); };

export function addRecent(p: SpaceProgress, ids: string[]): SpaceProgress {
  const clean = ids.map(String).filter((s) => /^[a-z0-9_:-]{1,60}$/.test(s)).slice(0, 10);
  return { ...p, recent: [...new Set([...clean.reverse(), ...p.recent])].slice(0, 30) };
}

/** A lesson check answered: right → lesson done and 1 star the first time. */
export function completeLesson(p: SpaceProgress, lessonId: string, answer: number, day: string): { progress: SpaceProgress; correct: boolean; starsAdded: number } {
  const lesson = lessonById(lessonId);
  if (!lesson) return { progress: p, correct: false, starsAdded: 0 };
  const correct = answer === lesson.check.answer;
  if (!correct) return { progress: p, correct, starsAdded: 0 };
  const already = p.lessonsDone.includes(lessonId);
  const next = { ...p, lessonsDone: already ? p.lessonsDone : [...p.lessonsDone, lessonId] };
  markActive(next, day);
  return { progress: next, correct, starsAdded: already ? 0 : LESSON_STARS };
}

export function recordQuiz(p: SpaceProgress, topic: QuizTopic, score: number, total: number, day: string, at: string): { progress: SpaceProgress; starsAdded: number; passed: boolean } {
  const next: SpaceProgress = { ...p, quizzes: { ...p.quizzes }, daily: { ...p.daily }, activeDays: [...p.activeDays] };
  markActive(next, day);
  if (topic === 'daily') {
    const passed = score >= DAILY_PASS;
    const prev = next.daily[day];
    const give = passed && !prev?.starsGiven;
    next.daily[day] = { score: Math.max(score, prev?.score || 0), starsGiven: !!prev?.starsGiven || give };
    return { progress: next, starsAdded: give ? DAILY_STARS : 0, passed };
  }
  const passed = score >= PASS_SCORE && total > 0;
  const prev = next.quizzes[topic] || { attempts: 0, best: 0, last: 0, passed: false, starsGiven: false, history: [] };
  const give = passed && !prev.starsGiven;
  next.quizzes[topic] = {
    attempts: prev.attempts + 1, best: Math.max(prev.best, score), last: score, passed: prev.passed || passed, starsGiven: prev.starsGiven || give,
    history: [{ at, score }, ...prev.history].slice(0, 10),
  };
  return { progress: next, starsAdded: give ? QUIZ_STARS : 0, passed };
}

/** Days in a row with activity, ending today or yesterday. */
export function streak(p: SpaceProgress, today: string): number {
  const set = new Set(p.activeDays);
  const d = new Date(`${today}T00:00:00Z`);
  if (!set.has(today)) d.setUTCDate(d.getUTCDate() - 1);
  let n = 0;
  while (set.has(d.toISOString().slice(0, 10))) { n++; d.setUTCDate(d.getUTCDate() - 1); }
  return n;
}

export interface Badge { id: string; emoji: string; name: Text; earned: boolean }

export function badges(p: SpaceProgress, today: string): Badge[] {
  const band = bandOf(p.classNum);
  const done = new Set(p.lessonsDone);
  const topicDone = (t: TopicId) => { const ls = lessonsForTopic(t).filter((l) => isForBand(l, band)); return ls.length > 0 && ls.every((l) => done.has(l.id)); };
  const quizzesPassed = Object.values(p.quizzes).filter((q) => q?.passed).length;
  return [
    { id: 'first_step', emoji: '👣', name: L('First discovery', 'మొదటి ఆవిష్కరణ', 'पहली खोज'), earned: done.size >= 1 },
    { id: 'planet_expert', emoji: '🪐', name: L('Planet expert', 'గ్రహ నిపుణుడు', 'ग्रह विशेषज्ञ'), earned: LESSONS.filter((l) => l.topic === 'planets').every((l) => done.has(l.id)) },
    { id: 'sun_scholar', emoji: '🌞', name: L('Sun and stars scholar', 'సూర్య-నక్షత్ర పండితుడు', 'सूर्य-तारा विद्वान'), earned: topicDone('sun_stars') },
    { id: 'moon_watcher', emoji: '🌙', name: L('Moon watcher', 'చంద్ర పరిశీలకుడు', 'चाँद निरीक्षक'), earned: topicDone('moon_satellites') },
    { id: 'mission_explorer', emoji: '🚀', name: L('Mission explorer', 'మిషన్ అన్వేషకుడు', 'मिशन खोजी'), earned: topicDone('missions') },
    { id: 'deep_space', emoji: '🌌', name: L('Deep space voyager', 'లోతైన అంతరిక్ష యాత్రికుడు', 'गहरे अंतरिक्ष का यात्री'), earned: topicDone('galaxies') && topicDone('cosmology') },
    { id: 'quiz_champ', emoji: '🏆', name: L('Quiz champion (3 quizzes passed)', 'క్విజ్ ఛాంపియన్ (3 క్విజ్‌లు పాస్)', 'क्विज़ चैंपियन (3 क्विज़ पास)'), earned: quizzesPassed >= 3 },
    { id: 'streak3', emoji: '🔥', name: L('3 days in a row', 'వరుసగా 3 రోజులు', 'लगातार 3 दिन'), earned: streak(p, today) >= 3 },
  ];
}

export function summary(p: SpaceProgress) {
  const band = bandOf(p.classNum);
  const forClass = LESSONS.filter((l) => isForBand(l, band));
  const done = forClass.filter((l) => p.lessonsDone.includes(l.id)).length;
  const planetsDone = LESSONS.filter((l) => l.topic === 'planets' && p.lessonsDone.includes(l.id)).length;
  const quizzesPassed = Object.values(p.quizzes).filter((q) => q?.passed).length;
  return { lessonsForClass: forClass.length, lessonsDoneForClass: done, lessonsDone: p.lessonsDone.length, planetsDone, quizzesPassed, percent: forClass.length ? Math.round((done / forClass.length) * 100) : 0 };
}

/** India day for a Date (the app's day boundary). */
export const indiaDay = (d = new Date()) => new Date(d.getTime() + 5.5 * 3600_000).toISOString().slice(0, 10);
