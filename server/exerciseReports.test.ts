import { test } from 'node:test';
import assert from 'node:assert/strict';
import { episodesFor } from '../src/data/exercises/catalogue';
import {
  StoredProgress,
  applyChildUpdate,
  applyVerification,
  buildSchoolExerciseReport,
  classExerciseView,
  cleanRange,
  cleanSuitability,
  studentExerciseDetail,
  weekStart,
  withoutUndefined,
} from './exerciseReports';

const NOW = new Date('2026-11-20T10:00:00Z');
const yoga3 = episodesFor('yoga', 3);
const base = { studentId: 'S1', schoolId: 'sch', grade: 'Class 3' };
const update = (episodeId: string, body: any, existing: StoredProgress | null = null, all: Record<string, any> = {}, suitability = {}) =>
  applyChildUpdate({ ...base, episodeId, body, existing, allProgress: all, suitability, now: NOW });

test('a child can only save episodes of their own class, at open levels', () => {
  const other = episodesFor('yoga', 4)[0];
  assert.deepEqual(update(other.id, { status: 'in_progress' }), { error: 'This episode is for another class.', status: 403 });
  assert.equal((update('yoga-c3-e99', {}) as any).status, 404);
  const mid = yoga3.find((e) => e.level === 'intermediate')!;
  assert.equal((update(mid.id, { status: 'in_progress' }) as any).status, 403);
  const adv = yoga3.find((e) => e.level === 'advanced')!;
  assert.match((update(adv.id, { status: 'in_progress' }) as any).error, /teacher/);
  // Teacher opened advanced but no Intermediate practised yet: still closed.
  assert.equal((update(adv.id, { status: 'in_progress' }, null, {}, { yoga: ['advanced'] }) as any).status, 403);
  // A child cannot verify themself.
  assert.equal((update(yoga3[0].id, { status: 'teacher_verified' }) as any).status, 400);
});

test('watching is not practising: practice needs the checklist and the last step', () => {
  const ep = yoga3[1];
  const last = ep.steps.length + 1;
  assert.match((update(ep.id, { status: 'practice_completed', step: last }) as any).error, /checklist/);
  assert.match((update(ep.id, { status: 'viewed', step: 1 }) as any).error, /Finish/);
  const viewed = update(ep.id, { status: 'viewed', step: last }) as any;
  assert.equal(viewed.record.status, 'viewed');
  assert.equal(viewed.starsAdded, 0);
  const practised = update(ep.id, { status: 'practice_completed', step: last, confirmed: true }, viewed.record) as any;
  assert.equal(practised.record.status, 'practice_completed');
  assert.equal(practised.starsAdded, 3);
  assert.equal(practised.newlyPractised, true);
  // Replaying it (offline retry, double tap) gives nothing more.
  const again = update(ep.id, { status: 'practice_completed', step: last, confirmed: true }, practised.record) as any;
  assert.equal(again.starsAdded, 0);
  assert.equal(again.newlyPractised, false);
  // Revisiting never moves the status back, and the history is kept.
  const back = update(ep.id, { status: 'in_progress', step: 0 }, again.record) as any;
  assert.equal(back.record.status, 'practice_completed');
  assert.equal(back.record.step, last);
  assert.deepEqual(back.record.history.map((h: any) => h.status), ['viewed', 'practice_completed']);
});

test('resume: an unfinished episode keeps the step it reached', () => {
  const ep = yoga3[2];
  const r = update(ep.id, { status: 'in_progress', step: 3, seconds: 40 }) as any;
  assert.equal(r.record.step, 3);
  assert.equal(r.record.seconds, 40);
  const r2 = update(ep.id, { status: 'in_progress', step: 99, seconds: 99999 }, r.record) as any;
  assert.equal(r2.record.step, ep.steps.length + 1);
  assert.equal(r2.record.seconds, 40 + 1800);
  assert.ok(!Object.values(withoutUndefined(r2.record)).includes(undefined));
});

test('Intermediate opens after 5 Beginner practices; a closed level keeps an already-started record', () => {
  const all: Record<string, any> = {};
  yoga3.filter((e) => e.level === 'beginner').slice(0, 5).forEach((e) => (all[e.id] = { status: 'practice_completed' }));
  const mid = yoga3.find((e) => e.level === 'intermediate')!;
  assert.equal((update(mid.id, { status: 'in_progress' }, null, all) as any).record.status, 'in_progress');
});

test('teacher verification: stars once, undo returns the earlier status', () => {
  const ep = yoga3[0];
  const t = { uid: 'T1', name: 'Ms Rao' };
  const practised = (update(ep.id, { status: 'practice_completed', step: ep.steps.length + 1, confirmed: true }) as any).record;
  const v = applyVerification(practised, { ...base, episodeId: ep.id }, t, false, NOW) as any;
  assert.equal(v.record.status, 'teacher_verified');
  assert.equal(v.starsAdded, 0); // already given when practised
  assert.equal(v.record.verifiedByName, 'Ms Rao');
  const again = applyVerification(v.record, { ...base, episodeId: ep.id }, t, false, NOW) as any;
  assert.equal(again.starsAdded, 0);
  const undone = applyVerification(v.record, { ...base, episodeId: ep.id }, t, true, NOW) as any;
  assert.equal(undone.record.status, 'practice_completed');
  // Seen in class without a self-report: one set of stars.
  const fresh = applyVerification(null, { ...base, episodeId: yoga3[3].id }, t, false, NOW) as any;
  assert.equal(fresh.starsAdded, 3);
  assert.equal(fresh.record.statusBeforeVerify, 'not_started');
  assert.ok('error' in applyVerification(null, { ...base, episodeId: episodesFor('karate', 5)[0].id }, t, false, NOW));
  assert.ok('error' in applyVerification(null, { ...base, episodeId: ep.id }, t, true, NOW));
});

test('suitability keeps only Intermediate/Advanced per module', () => {
  assert.deepEqual(cleanSuitability({ yoga: ['advanced', 'beginner', 'x'], karate: 'advanced', chess: ['advanced'] }), { yoga: ['advanced'] });
  assert.deepEqual(cleanSuitability(null), {});
});

const rec = (studentId: string, episodeId: string, status: any, extra: Partial<StoredProgress> = {}): StoredProgress => {
  const [module, c] = episodeId.split('-');
  const ep = episodesFor(module as any, Number(c.slice(1))).find((e) => e.id === episodeId)!;
  return { studentId, schoolId: 'sch', grade: `Class ${ep.classNum}`, episodeId, module: ep.module, level: ep.level, status, step: 0, totalSteps: 6, ...extra };
};

test('class view: summaries per child, review queue, other classes ignored', () => {
  const kids = [
    { id: 'A', name: 'Anu', rollNumber: '1', avatar: '🧒' },
    { id: 'B', name: 'Bala', rollNumber: '2', avatar: '🧒', exerciseSuitability: { karate: ['intermediate'] } },
  ];
  const records = [
    rec('A', yoga3[0].id, 'practice_completed', { practicedAt: '2026-11-18T09:00:00Z' }),
    rec('A', yoga3[1].id, 'teacher_verified'),
    rec('A', yoga3[2].id, 'viewed'),
    rec('B', episodesFor('karate', 3)[0].id, 'in_progress'),
    rec('Z', yoga3[0].id, 'practice_completed'), // not in the class
    rec('A', episodesFor('yoga', 4)[0].id, 'practice_completed'), // another class's episode
  ];
  const v = classExerciseView('Class 3', kids, records);
  const a = v.students.find((s) => s.id === 'A')!;
  assert.equal(a.yoga.practiced, 2);
  assert.equal(a.yoga.verified, 1);
  assert.equal(a.yoga.viewed, 1);
  assert.equal(a.yoga.percentPracticed, 10);
  assert.equal(a.waiting, 1);
  assert.deepEqual(v.students[1].suitability, { karate: ['intermediate'] });
  assert.equal(v.review.length, 1);
  assert.equal(v.review[0].studentId, 'A');
  assert.equal(v.totals.yoga.practised, 2);
  assert.equal(v.totals.karate.studentsStarted, 1);
  const detail = studentExerciseDetail('Class 3', records.filter((r) => r.studentId === 'A'));
  assert.equal(detail.yoga.length, 20);
  assert.equal(detail.yoga[1].status, 'teacher_verified');
  assert.equal(detail.karate[0].status, 'not_started');
});

test('school report: date range, classes, teachers, weeks; no child names', () => {
  const report = buildSchoolExerciseReport({
    from: '2026-11-01',
    to: '2026-11-20',
    module: 'all',
    students: [
      { id: 'A', grade: 'Class 3' },
      { id: 'B', grade: 'Class 3' },
      { id: 'C', grade: 'Class 5' },
    ],
    teachers: [{ uid: 'T1', name: 'Ms Rao', grades: ['Class 3'] }],
    records: [
      rec('A', yoga3[0].id, 'practice_completed', { practicedAt: '2026-11-03T09:00:00Z', updatedAt: '2026-11-03T09:00:00Z' }),
      rec('A', yoga3[1].id, 'teacher_verified', { practicedAt: '2026-10-01T09:00:00Z', verifiedAt: '2026-11-10T09:00:00Z', verifiedBy: 'T1', updatedAt: '2026-11-10T09:00:00Z' }),
      rec('B', yoga3[2].id, 'viewed', { viewedAt: '2026-11-11T09:00:00Z', updatedAt: '2026-11-11T09:00:00Z' }),
      rec('C', episodesFor('karate', 5)[0].id, 'practice_completed', { practicedAt: '2026-09-01T09:00:00Z', updatedAt: '2026-09-01T09:00:00Z' }),
    ],
  });
  const c3 = report.byClass.find((c) => c.grade === 'Class 3')!;
  assert.equal(c3.students, 2);
  assert.equal(c3.activeStudents, 2);
  assert.equal(c3.practised, 1); // the October practice is outside the range
  assert.equal(c3.verified, 1);
  assert.equal(c3.watchedOnly, 1);
  assert.equal(report.byClass.find((c) => c.grade === 'Class 5')!.practised, 0);
  assert.equal(report.byTeacher[0].verificationsMade, 1);
  assert.equal(report.totals.practised, 1);
  assert.equal(report.weekly[0].week, '2026-10-26');
  assert.equal(report.weekly.reduce((n, w) => n + w.practised, 0), 1);
  assert.ok(!JSON.stringify(report).includes('"A"'));
  const karateOnly = buildSchoolExerciseReport({ ...{ from: '2026-08-01', to: '2026-11-20', teachers: [] }, module: 'karate', students: [{ id: 'C', grade: 'Class 5' }], records: [rec('C', episodesFor('karate', 5)[0].id, 'practice_completed', { practicedAt: '2026-09-01T09:00:00Z' })] });
  assert.equal(karateOnly.totals.practised, 1);
  assert.equal(karateOnly.byClass[0].percentPractisedToDate, 5);
});

test('date ranges are clamped to a valid, past, year-long window', () => {
  const now = new Date('2026-11-20T10:00:00Z');
  assert.deepEqual(cleanRange(undefined, undefined, now), { from: '2026-10-22', to: '2026-11-20' });
  assert.deepEqual(cleanRange('2026-12-01', '2027-01-01', now), { from: '2026-11-20', to: '2026-11-20' });
  assert.deepEqual(cleanRange('2020-01-01', '2026-11-20', now), { from: '2025-11-20', to: '2026-11-20' });
  assert.deepEqual(cleanRange('bad', "'; drop", now), { from: '2026-10-22', to: '2026-11-20' });
  assert.equal(weekStart('2026-11-20'), '2026-11-16');
});
