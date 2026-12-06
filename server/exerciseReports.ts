// Pure logic behind the Exercises routes (server/exerciseRoutes.ts), unit
// tested in exerciseReports.test.ts: what a child's progress update becomes,
// the teacher's class view and the headmaster's school roll-up. Everything is
// worked out from real progress records; nothing is estimated or invented.
import { EPISODES_PER_CLASS, episodeById, episodesFor } from '../src/data/exercises/catalogue';
import {
  STARS_FOR_PRACTICE,
  earnedBadges,
  isPracticed,
  laterStatus,
  levelAccess,
  moduleSummary,
} from '../src/data/exercises/progress';
import {
  EXERCISE_LEVELS,
  EXERCISE_MODULES,
  EpisodeProgress,
  ExerciseLevel,
  ExerciseModule,
  ProgressStatus,
  Suitability,
  isExerciseLevel,
  isExerciseModule,
} from '../src/data/exercises/types';
import { gradeNum } from '../src/data/grades';

/** A stored progress record (`exerciseProgress/{studentId}_{episodeId}`). */
export interface StoredProgress extends EpisodeProgress {
  studentId: string;
  schoolId: string | null;
  grade: string;
  starsGiven?: boolean;
  /** Status before a teacher's verification (so a mistaken tick can be undone). */
  statusBeforeVerify?: ProgressStatus | null;
  verifiedByName?: string | null;
  history?: { status: ProgressStatus; at: string; by?: string }[];
}

export const progressDocId = (studentId: string, episodeId: string) => `${studentId}_${episodeId}`.slice(0, 150);

const clamp = (v: unknown, min: number, max: number) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min;
};

/** What a child may send (a teacher's verification never comes from here). */
export const CHILD_STATUSES: ProgressStatus[] = ['in_progress', 'viewed', 'practice_completed'];

export function cleanSuitability(raw: any): Suitability {
  const out: Suitability = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const module of EXERCISE_MODULES) {
    const levels = Array.isArray(raw[module]) ? raw[module].filter(isExerciseLevel) : [];
    const kept = EXERCISE_LEVELS.filter((l) => l !== 'beginner' && levels.includes(l));
    if (kept.length) out[module] = kept;
  }
  return out;
}

export type ChildUpdate =
  | { error: string; status: number }
  | {
      record: StoredProgress;
      starsAdded: number;
      newlyPractised: boolean;
      changed: boolean;
    };

/**
 * A child's progress report for one episode, checked against their own class
 * and the levels open to them, folded into the stored record. Status only
 * moves forward; stars are given once, the first time it is practised.
 */
export function applyChildUpdate(input: {
  studentId: string;
  schoolId: string | null;
  grade: string;
  episodeId: string;
  body: any;
  existing: StoredProgress | null;
  allProgress: Record<string, Pick<EpisodeProgress, 'status'> | undefined>;
  suitability: Suitability | undefined;
  now: Date;
}): ChildUpdate {
  const episode = episodeById(input.episodeId);
  if (!episode) return { error: 'Unknown episode.', status: 404 };
  if (episode.classNum !== gradeNum(input.grade) || !/^Class \d+$/.test(input.grade)) {
    return { error: 'This episode is for another class.', status: 403 };
  }
  const requested = String(input.body?.status || 'in_progress') as ProgressStatus;
  if (!CHILD_STATUSES.includes(requested)) return { error: 'Invalid status.', status: 400 };
  const classEpisodes = episodesFor(episode.module, episode.classNum);
  const access = levelAccess(episode.module, episode.level, classEpisodes, input.allProgress, input.suitability);
  if (!access.open && !input.existing) {
    return {
      error: access.reason === 'teacher' ? 'Your teacher has not opened this level yet.' : 'Practise more episodes to open this level.',
      status: 403,
    };
  }
  const totalSteps = episode.steps.length + 2; // warm-up + steps + cool-down
  if (requested === 'practice_completed' && input.body?.confirmed !== true) {
    return { error: 'Tick the practice checklist first.', status: 400 };
  }
  const step = Math.round(clamp(input.body?.step, 0, totalSteps - 1));
  if (requested !== 'in_progress' && step < totalSteps - 1 && !input.existing?.viewedAt) {
    return { error: 'Finish every step first.', status: 400 };
  }
  const at = input.now.toISOString();
  const prev = input.existing;
  const status = laterStatus(prev?.status, requested);
  const record: StoredProgress = {
    studentId: input.studentId,
    schoolId: input.schoolId,
    grade: input.grade,
    episodeId: episode.id,
    module: episode.module,
    level: episode.level,
    status,
    // A practised episode keeps its place at the end; an unfinished one resumes here.
    step: isPracticed(status) ? totalSteps - 1 : step,
    totalSteps,
    startedAt: prev?.startedAt || at,
    viewedAt: prev?.viewedAt || (requested !== 'in_progress' ? at : undefined),
    practicedAt: prev?.practicedAt || (requested === 'practice_completed' ? at : undefined),
    verifiedAt: prev?.verifiedAt,
    verifiedBy: prev?.verifiedBy,
    verifiedByName: prev?.verifiedByName ?? null,
    statusBeforeVerify: prev?.statusBeforeVerify ?? null,
    seconds: Math.round(Math.min(4 * 3600, (prev?.seconds || 0) + clamp(input.body?.seconds, 0, 1800))),
    updatedAt: at,
    starsGiven: prev?.starsGiven === true,
    history: [...(prev?.history || [])],
  };
  for (const k of Object.keys(record) as (keyof StoredProgress)[]) if (record[k] === undefined) delete record[k];
  const statusChanged = status !== (prev?.status || 'not_started');
  if (statusChanged) record.history = [...record.history!, { status, at }].slice(-20);
  const newlyPractised = isPracticed(status) && !record.starsGiven;
  let starsAdded = 0;
  if (newlyPractised) {
    record.starsGiven = true;
    starsAdded = STARS_FOR_PRACTICE;
  }
  return { record, starsAdded, newlyPractised, changed: statusChanged || step !== prev?.step };
}

/** A teacher's verification (or its undo) of one child's episode. */
export function applyVerification(
  existing: StoredProgress | null,
  base: { studentId: string; schoolId: string | null; grade: string; episodeId: string },
  teacher: { uid: string; name: string },
  undo: boolean,
  now: Date,
): { record: StoredProgress; starsAdded: number } | { error: string } {
  const episode = episodeById(base.episodeId);
  if (!episode || episode.classNum !== gradeNum(base.grade)) return { error: `${base.episodeId} is not an episode of ${base.grade}.` };
  const at = now.toISOString();
  const totalSteps = episode.steps.length + 2;
  if (undo) {
    if (!existing || existing.status !== 'teacher_verified') return { error: 'That episode is not verified.' };
    const back = existing.statusBeforeVerify || 'practice_completed';
    return {
      record: {
        ...existing,
        status: back,
        verifiedAt: undefined as any,
        verifiedBy: undefined as any,
        verifiedByName: null,
        statusBeforeVerify: null,
        updatedAt: at,
        history: [...(existing.history || []), { status: back, at, by: teacher.uid }].slice(-20),
      },
      starsAdded: 0,
    };
  }
  if (existing?.status === 'teacher_verified') return { record: existing, starsAdded: 0 };
  const record: StoredProgress = {
    ...(existing || {
      ...base,
      module: episode.module,
      level: episode.level,
      step: totalSteps - 1,
      totalSteps,
      startedAt: at,
      starsGiven: false,
      seconds: 0,
    }),
    ...base,
    module: episode.module,
    level: episode.level,
    status: 'teacher_verified',
    statusBeforeVerify: existing?.status || 'not_started',
    verifiedAt: at,
    verifiedBy: teacher.uid,
    verifiedByName: teacher.name,
    updatedAt: at,
    history: [...(existing?.history || []), { status: 'teacher_verified' as ProgressStatus, at, by: teacher.uid }].slice(-20),
  };
  const starsAdded = record.starsGiven ? 0 : STARS_FOR_PRACTICE;
  record.starsGiven = true;
  return { record, starsAdded };
}

/** Firestore cannot store `undefined`: drop those keys (FieldValue.delete is applied by the caller). */
export const withoutUndefined = <T extends object>(o: T): T =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as T;

/* ---------------- teacher: one class ---------------- */

export interface ClassStudent {
  id: string;
  name: string;
  rollNumber: string;
  avatar: string;
  exerciseSuitability?: any;
}

export function classExerciseView(grade: string, students: ClassStudent[], records: StoredProgress[]) {
  const classNum = gradeNum(grade);
  const catalogue = { yoga: episodesFor('yoga', classNum), karate: episodesFor('karate', classNum) };
  const ids = new Set(students.map((s) => s.id));
  const byStudent = new Map<string, Record<string, StoredProgress>>();
  for (const r of records) {
    if (!ids.has(r.studentId)) continue;
    const ep = episodeById(r.episodeId);
    if (!ep || ep.classNum !== classNum) continue;
    if (!byStudent.has(r.studentId)) byStudent.set(r.studentId, {});
    byStudent.get(r.studentId)![r.episodeId] = r;
  }
  const rows = students.map((s) => {
    const progress = byStudent.get(s.id) || {};
    const suitability = cleanSuitability(s.exerciseSuitability);
    return {
      id: s.id,
      name: s.name,
      rollNumber: s.rollNumber,
      avatar: s.avatar,
      suitability,
      yoga: moduleSummary(catalogue.yoga, progress),
      karate: moduleSummary(catalogue.karate, progress),
      waiting: Object.values(progress).filter((p) => p.status === 'practice_completed').length,
    };
  });
  const review = students
    .flatMap((s) =>
      Object.values(byStudent.get(s.id) || {})
        .filter((p) => p.status === 'practice_completed')
        .map((p) => {
          const ep = episodeById(p.episodeId)!;
          return {
            studentId: s.id,
            name: s.name,
            rollNumber: s.rollNumber,
            episodeId: p.episodeId,
            module: ep.module,
            level: ep.level,
            number: ep.number,
            title: ep.title.English,
            teacherReview: ep.teacherReview,
            practicedAt: p.practicedAt || p.updatedAt || '',
          };
        }),
    )
    // Episodes the catalogue marks for teacher review first, then the oldest.
    .sort((a, b) => Number(b.teacherReview) - Number(a.teacherReview) || a.practicedAt.localeCompare(b.practicedAt));
  const sum = (m: ExerciseModule, k: 'practiced' | 'verified' | 'viewed' | 'inProgress') => rows.reduce((t, r) => t + r[m][k], 0);
  const levels = (m: ExerciseModule) => {
    const out: Record<ExerciseLevel, number> = { beginner: 0, intermediate: 0, advanced: 0 };
    for (const r of rows) if (r[m].started > 0) out[r[m].currentLevel]++;
    return out;
  };
  const totals = Object.fromEntries(
    EXERCISE_MODULES.map((m) => [
      m,
      {
        practised: sum(m, 'practiced'),
        verified: sum(m, 'verified'),
        watchedOnly: sum(m, 'viewed'),
        inProgress: sum(m, 'inProgress'),
        studentsStarted: rows.filter((r) => r[m].started > 0).length,
        levels: levels(m),
      },
    ]),
  ) as Record<ExerciseModule, any>;
  return { grade, classNum, students: rows, totals, review, episodesPerModule: catalogue.yoga.length };
}

/** One child's episode-by-episode view for the teacher's drawer. */
export function studentExerciseDetail(grade: string, records: StoredProgress[]) {
  const classNum = gradeNum(grade);
  const byId = new Map(records.map((r) => [r.episodeId, r]));
  return Object.fromEntries(
    EXERCISE_MODULES.map((m) => [
      m,
      episodesFor(m, classNum).map((e) => {
        const p = byId.get(e.id);
        return {
          episodeId: e.id,
          number: e.number,
          level: e.level,
          title: e.title.English,
          teacherReview: e.teacherReview,
          supervision: e.supervision,
          status: (p?.status || 'not_started') as ProgressStatus,
          step: p?.step ?? 0,
          totalSteps: p?.totalSteps ?? e.steps.length + 2,
          viewedAt: p?.viewedAt || null,
          practicedAt: p?.practicedAt || null,
          verifiedAt: p?.verifiedAt || null,
          verifiedByName: p?.verifiedByName || null,
          updatedAt: p?.updatedAt || null,
        };
      }),
    ]),
  ) as Record<ExerciseModule, any[]>;
}

/* ---------------- headmaster: the school ---------------- */

export interface SchoolInput {
  from: string; // YYYY-MM-DD, inclusive
  to: string; // YYYY-MM-DD, inclusive
  module: ExerciseModule | 'all';
  students: { id: string; grade: string }[];
  teachers: { uid: string; name: string; grades: string[] }[];
  records: StoredProgress[];
}

const dayOf = (iso?: string | null) => (iso ? String(iso).slice(0, 10) : '');
const inRange = (iso: string | null | undefined, from: string, to: string) => {
  const d = dayOf(iso);
  return !!d && d >= from && d <= to;
};

/** Monday of the ISO week a day falls in. */
export function weekStart(day: string): string {
  const t = Date.parse(`${day}T12:00:00Z`);
  const dow = (new Date(t).getUTCDay() + 6) % 7;
  return new Date(t - dow * 86_400_000).toISOString().slice(0, 10);
}

/**
 * Class-wise, teacher-wise, level and weekly counts for a date range. Only
 * aggregates and teacher names; no child names. "Practised" counts episodes
 * first practised (or verified) in the range, "watched" episodes first
 * watched in the range that were not practised.
 */
export function buildSchoolExerciseReport(input: SchoolInput) {
  const { from, to } = input;
  const studentGrade = new Map(input.students.map((s) => [s.id, s.grade]));
  const records = input.records.filter(
    (r) => studentGrade.has(r.studentId) && (input.module === 'all' || r.module === input.module) && isExerciseModule(r.module),
  );
  const practisedAt = (r: StoredProgress) => r.practicedAt || (r.status === 'teacher_verified' ? r.verifiedAt : null);
  const grades = [...new Set(input.students.map((s) => s.grade))].sort((a, b) => gradeNum(a) - gradeNum(b));
  const byClass = grades.map((grade) => {
    const kids = input.students.filter((s) => s.grade === grade).map((s) => s.id);
    const kidSet = new Set(kids);
    const rs = records.filter((r) => kidSet.has(r.studentId) && r.grade === grade);
    const active = new Set(rs.filter((r) => inRange(r.updatedAt, from, to)).map((r) => r.studentId));
    const practised = rs.filter((r) => inRange(practisedAt(r), from, to));
    const levels: Record<ExerciseLevel, number> = { beginner: 0, intermediate: 0, advanced: 0 };
    for (const r of practised) levels[r.level]++;
    const modules = input.module === 'all' ? EXERCISE_MODULES.length : 1;
    const allPractised = rs.filter((r) => isPracticed(r.status)).length;
    return {
      grade,
      students: kids.length,
      activeStudents: active.size,
      practised: practised.length,
      verified: rs.filter((r) => inRange(r.verifiedAt, from, to)).length,
      watchedOnly: rs.filter((r) => r.status === 'viewed' && inRange(r.viewedAt, from, to)).length,
      levels,
      // Share of the class's whole catalogue practised so far (any date).
      percentPractisedToDate: kids.length ? Math.round((allPractised / (kids.length * EPISODES_PER_CLASS * modules)) * 100) : 0,
    };
  });
  const byTeacher = input.teachers.map((t) => {
    const cls = byClass.filter((c) => t.grades.includes(c.grade));
    return {
      name: t.name,
      grades: t.grades.filter((g) => grades.includes(g)),
      students: cls.reduce((n, c) => n + c.students, 0),
      practisedInClasses: cls.reduce((n, c) => n + c.practised, 0),
      verificationsMade: records.filter((r) => r.verifiedBy === t.uid && inRange(r.verifiedAt, from, to)).length,
    };
  });
  const weeks = new Map<string, { practised: number; watched: number; verified: number; students: Set<string> }>();
  for (let t = Date.parse(`${weekStart(from)}T12:00:00Z`); t <= Date.parse(`${to}T12:00:00Z`); t += 7 * 86_400_000) {
    weeks.set(new Date(t).toISOString().slice(0, 10), { practised: 0, watched: 0, verified: 0, students: new Set() });
  }
  const bump = (iso: string | null | undefined, key: 'practised' | 'watched' | 'verified', studentId: string) => {
    if (!inRange(iso, from, to)) return;
    const w = weeks.get(weekStart(dayOf(iso)));
    if (!w) return;
    w[key]++;
    w.students.add(studentId);
  };
  for (const r of records) {
    bump(practisedAt(r), 'practised', r.studentId);
    if (r.status === 'viewed') bump(r.viewedAt, 'watched', r.studentId);
    bump(r.verifiedAt, 'verified', r.studentId);
  }
  const totals = {
    students: input.students.length,
    activeStudents: byClass.reduce((n, c) => n + c.activeStudents, 0),
    practised: byClass.reduce((n, c) => n + c.practised, 0),
    verified: byClass.reduce((n, c) => n + c.verified, 0),
    watchedOnly: byClass.reduce((n, c) => n + c.watchedOnly, 0),
    levels: EXERCISE_LEVELS.reduce(
      (o, l) => ({ ...o, [l]: byClass.reduce((n, c) => n + c.levels[l], 0) }),
      {} as Record<ExerciseLevel, number>,
    ),
  };
  return {
    from,
    to,
    module: input.module,
    totals,
    byClass,
    byTeacher,
    weekly: [...weeks.entries()].map(([week, w]) => ({ week, practised: w.practised, watched: w.watched, verified: w.verified, activeStudents: w.students.size })),
  };
}

/** A YYYY-MM-DD range from a query (defaults: the last 30 days; at most a year). */
export function cleanRange(fromRaw: unknown, toRaw: unknown, now = new Date()): { from: string; to: string } {
  const ok = (v: unknown) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && Number.isFinite(Date.parse(`${v}T00:00:00Z`));
  const today = now.toISOString().slice(0, 10);
  let to = ok(toRaw) ? String(toRaw) : today;
  if (to > today) to = today;
  let from = ok(fromRaw) ? String(fromRaw) : new Date(Date.parse(`${to}T12:00:00Z`) - 29 * 86_400_000).toISOString().slice(0, 10);
  if (from > to) from = to;
  const earliest = new Date(Date.parse(`${to}T12:00:00Z`) - 365 * 86_400_000).toISOString().slice(0, 10);
  if (from < earliest) from = earliest;
  return { from, to };
}

export { earnedBadges };
