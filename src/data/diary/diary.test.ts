import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_PROMPT_IDS,
  DIARY_STRING_KEYS,
  REFLECTION_PROMPTS,
  academicYearOf,
  addDays,
  calendarItemForEntry,
  canMoveEntry,
  canMoveGoal,
  clampProgress,
  diaryBand,
  diaryStringRow,
  ds,
  entryVisibleTo,
  goalOverdue,
  goalPercent,
  indiaDay,
  isDay,
  isLate,
  journalMatches,
  journalStreak,
  monthGrid,
  nextSubmission,
  safeFileName,
  sniffMime,
  statusAfterProgress,
  submissionBlock,
  submissionContentError,
  taskStatus,
  validateGoal,
  validatePersonalEntry,
  validateSchoolEntry,
  type PersonalEntry,
  type SchoolEntry,
} from './index';

const TODAY = '2026-12-11';
const baseEntry = {
  title: 'Maths page 12',
  description: 'Do sums 1 to 5.',
  category: 'homework',
  grade: 'Class 5',
  section: 'all',
  publishOn: TODAY,
  dueOn: '2026-12-12',
  submission: { mode: 'text_or_file', allowResubmit: true, allowLate: true },
};

test('a good homework entry is valid and keeps its rules', () => {
  const { value, errors } = validateSchoolEntry(baseEntry, TODAY);
  assert.deepEqual(errors, {});
  assert.equal(value.submission.mode, 'text_or_file');
  assert.equal(value.dueOn, '2026-12-12');
  assert.equal(value.eventDate, null);
});

test('entry validation catches every bad field', () => {
  const { errors } = validateSchoolEntry(
    { title: 'x', description: '', category: 'party', grade: 'Class 11', section: 'AB', publishOn: '2026-02-30', dueOn: '2026-12-01' },
    TODAY,
  );
  assert.equal(errors.title, 'errTitle');
  assert.equal(errors.description, 'errDescription');
  assert.equal(errors.category, 'errCategory');
  assert.equal(errors.grade, 'errGrade');
  assert.equal(errors.section, 'errSection');
  assert.equal(errors.publishOn, 'errDate');
  assert.equal(validateSchoolEntry({ ...baseEntry, dueOn: '2026-12-01' }, TODAY).errors.dueOn, 'errDueBeforePublish');
});

test('exams need a day, sensible times and never take submissions', () => {
  const exam = { ...baseEntry, category: 'exam', dueOn: null };
  assert.equal(validateSchoolEntry(exam, TODAY).errors.eventDate, 'errEventDate');
  const ok = validateSchoolEntry({ ...exam, eventDate: '2026-12-20', startTime: '10:00', endTime: '09:00' }, TODAY);
  assert.equal(ok.errors.endTime, 'errEndBeforeStart');
  assert.equal(ok.errors.submission, 'errSubmissionNotTask');
  assert.equal(ok.value.submission.mode, 'none');
  assert.equal(ok.value.dueOn, null, 'an exam has no due date');
});

test('control characters are removed, new lines kept', () => {
  const { value } = validateSchoolEntry({ ...baseEntry, title: 'Read\u0000 story', description: 'Line 1\r\nLine 2' }, TODAY);
  assert.equal(value.title, 'Read story');
  assert.equal(value.description, 'Line 1\nLine 2');
});

test('status changes: cancelled is final, drafts cannot be cancelled', () => {
  assert.ok(canMoveEntry('draft', 'published'));
  assert.ok(canMoveEntry('published', 'cancelled'));
  assert.ok(canMoveEntry('archived', 'published'));
  assert.ok(!canMoveEntry('cancelled', 'published'));
  assert.ok(!canMoveEntry('draft', 'cancelled'));
});

test('a child sees only published entries of their school, class and section from the publish day', () => {
  const e = { status: 'published', grade: 'Class 5', section: 'all', publishOn: TODAY, schoolId: 's1' } as const;
  const child = { grade: 'Class 5', section: 'A', schoolId: 's1' };
  assert.ok(entryVisibleTo(e, child, TODAY));
  assert.ok(!entryVisibleTo({ ...e, status: 'draft' }, child, TODAY));
  assert.ok(!entryVisibleTo(e, { ...child, schoolId: 's2' }, TODAY));
  assert.ok(!entryVisibleTo(e, { ...child, schoolId: null }, TODAY));
  assert.ok(!entryVisibleTo(e, { ...child, grade: 'Class 4' }, TODAY));
  assert.ok(!entryVisibleTo({ ...e, section: 'B' }, child, TODAY));
  assert.ok(entryVisibleTo({ ...e, section: 'A' }, child, TODAY));
  assert.ok(!entryVisibleTo({ ...e, publishOn: '2026-12-12' }, child, TODAY), 'scheduled for tomorrow');
  assert.ok(entryVisibleTo({ ...e, status: 'cancelled' }, child, TODAY), 'a cancelled entry stays visible, marked cancelled');
});

test('due time is India time', () => {
  const e = { dueOn: '2026-12-12', dueTime: '17:00' };
  assert.ok(!isLate(e, Date.parse('2026-12-12T11:29:00Z')));
  assert.ok(isLate(e, Date.parse('2026-12-12T11:31:00Z')));
  assert.ok(!isLate({ dueOn: '2026-12-12', dueTime: null }, Date.parse('2026-12-12T18:28:00Z')), 'no time = end of the day');
  assert.equal(indiaDay(new Date('2026-12-11T19:00:00Z')), '2026-12-12');
});

test('task status from submission, receipt and the clock', () => {
  const entry = { category: 'homework', status: 'published', dueOn: '2026-12-12', dueTime: null, submission: { mode: 'text', allowResubmit: true, allowLate: true } } as const;
  const before = Date.parse('2026-12-11T10:00:00Z');
  const after = Date.parse('2026-12-14T10:00:00Z');
  assert.equal(taskStatus(entry, null, null, before), 'pending');
  assert.equal(taskStatus(entry, null, null, after), 'overdue');
  assert.equal(taskStatus(entry, null, { status: 'draft', isLate: false }, before), 'in_progress');
  assert.equal(taskStatus(entry, null, { status: 'submitted', isLate: false }, after), 'submitted');
  assert.equal(taskStatus(entry, null, { status: 'submitted', isLate: true }, after), 'late');
  assert.equal(taskStatus(entry, null, { status: 'returned', isLate: false }, before), 'returned');
  assert.equal(taskStatus(entry, null, { status: 'reviewed', isLate: false }, before), 'completed');
  const self = { ...entry, submission: { ...entry.submission, mode: 'self' as const } };
  assert.equal(taskStatus(self, { selfDoneAt: 'x' }, null, before), 'completed');
  assert.equal(taskStatus({ ...entry, category: 'announcement' }, null, null, before), 'info');
});

test('submission rules: resubmit, late work, already checked', () => {
  const entry = { status: 'published', dueOn: '2026-12-12', dueTime: null, submission: { mode: 'text', allowResubmit: false, allowLate: false } } as const;
  const now = Date.parse('2026-12-11T10:00:00Z');
  const late = Date.parse('2026-12-14T10:00:00Z');
  assert.equal(submissionBlock(entry, null, now), null);
  assert.equal(submissionBlock(entry, { status: 'submitted' }, now), 'errNoResubmit');
  assert.equal(submissionBlock(entry, { status: 'returned' }, now), null, 'returned work can always be sent again');
  assert.equal(submissionBlock(entry, { status: 'reviewed' }, now), 'errAlreadyReviewed');
  assert.equal(submissionBlock(entry, null, late), 'errPastDeadline');
  assert.equal(submissionBlock({ ...entry, status: 'archived' }, null, now), 'errClosed');
  assert.equal(submissionBlock({ ...entry, submission: { ...entry.submission, mode: 'self' } }, null, now), 'errNoSubmission');
  assert.equal(submissionContentError('text', '', 1), 'errNeedText');
  assert.equal(submissionContentError('file', 'hi', 0), 'errNeedFile');
  assert.equal(submissionContentError('text_or_file', '', 0), 'errNeedTextOrFile');
  assert.equal(submissionContentError('text_or_file', '', 4), 'errTooManyFiles');
});

test('versions grow and keep their history; feedback survives a resubmission', () => {
  const send = { text: 'v1', files: [], studentId: 'p1', studentName: 'A', entryId: 'e1' };
  const first = nextSubmission(null, send, false, '2026-12-11T10:00:00Z');
  assert.equal(first.status, 'submitted');
  assert.equal(first.version, 1);
  const returned = { ...first, status: 'returned' as const, feedback: { text: 'Fix sum 3', byName: 'T', at: 'x', action: 'returned' as const } };
  const second = nextSubmission(returned, { ...send, text: 'v2' }, true, '2026-12-13T10:00:00Z');
  assert.equal(second.status, 'resubmitted');
  assert.equal(second.version, 2);
  assert.equal(second.isLate, true);
  assert.equal(second.history.length, 2);
  assert.equal(second.history[0].text, 'v1');
  assert.equal(second.feedback?.text, 'Fix sum 3');
  const fromDraft = nextSubmission({ ...first, status: 'draft', version: 0, history: [] }, send, false, 'now');
  assert.equal(fromDraft.status, 'submitted', 'a draft is not a submission');
});

test('files are recognised by their bytes, names made safe', () => {
  assert.equal(sniffMime(new TextEncoder().encode('%PDF-1.7')), 'application/pdf');
  assert.equal(sniffMime(new Uint8Array([0xff, 0xd8, 0xff, 0xe0])), 'image/jpeg');
  assert.equal(sniffMime(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), 'image/png');
  assert.equal(sniffMime(new TextEncoder().encode('RIFF1234WEBPVP8 ')), 'image/webp');
  assert.equal(sniffMime(new TextEncoder().encode('<html><script>')), null);
  assert.equal(sniffMime(new TextEncoder().encode('MZ\u0090\u0000')), null);
  assert.equal(safeFileName('../../etc/passwd.exe', 'application/pdf'), 'etcpasswd.pdf');
  assert.equal(safeFileName('My homework.png', 'image/jpeg'), 'My homework.jpg');
  assert.equal(safeFileName('గణితం.pdf', 'application/pdf'), 'గణితం.pdf');
});

test('personal entries: optional fields, no future days, something written', () => {
  const ok = validatePersonalEntry({ learned: 'Fractions', feeling: 'happy', prompts: { b56_mistake: 'I fixed 3/4', 'bad key!': 'x' } }, TODAY);
  assert.deepEqual(ok.errors, {});
  assert.equal(ok.value.entryDate, TODAY);
  assert.deepEqual(ok.value.prompts, { b56_mistake: 'I fixed 3/4' });
  assert.equal(validatePersonalEntry({ learned: 'x', entryDate: '2026-12-12' }, TODAY).errors.entryDate, 'errFutureDay');
  assert.equal(validatePersonalEntry({}, TODAY).errors.learned, 'errEmptyEntry');
  assert.deepEqual(validatePersonalEntry({ status: 'draft' }, TODAY).errors, {}, 'an empty draft is fine');
  assert.equal(validatePersonalEntry({ learned: 'x', feeling: 'angry' }, TODAY).value.feeling, null);
});

test('journal search and streak', () => {
  const e = { learned: 'Python loops', understood: 'for loop', difficult: 'nested loops', improve: '', tomorrow: '', achievements: '', notes: '', subject: 'Computers', prompts: {} } as unknown as PersonalEntry;
  assert.ok(journalMatches(e, 'NESTED'));
  assert.ok(journalMatches(e, 'python computers'));
  assert.ok(!journalMatches(e, 'fractions'));
  assert.equal(journalStreak(['2026-12-11', '2026-12-10', '2026-12-08'], TODAY), 2);
  assert.equal(journalStreak(['2026-12-10', '2026-12-09'], TODAY), 2, 'not written yet today still counts');
  assert.equal(journalStreak(['2026-12-01'], TODAY), 0);
});

test('goals: validation, progress, status changes and never auto-complete', () => {
  const { value, errors } = validateGoal({ title: 'Solve problems', targetValue: '10', progress: 14, targetOn: '2026-12-01', startOn: TODAY }, TODAY);
  assert.equal(errors.targetOn, 'errTargetBeforeStart');
  assert.equal(value.targetValue, 10);
  assert.equal(value.progress, 10, 'progress cannot pass the target');
  assert.equal(clampProgress(-3, null), 0);
  assert.equal(clampProgress(250, null), 100);
  assert.equal(goalPercent({ progress: 6, targetValue: 10, status: 'in_progress' }), 60);
  assert.equal(goalPercent({ progress: 0, targetValue: null, status: 'completed' }), 100);
  assert.equal(statusAfterProgress('not_started', 3), 'in_progress');
  assert.equal(statusAfterProgress('in_progress', 10), 'in_progress', 'reaching the target does not complete it');
  assert.ok(canMoveGoal('in_progress', 'completed'));
  assert.ok(!canMoveGoal('paused', 'completed'));
  assert.ok(goalOverdue({ status: 'in_progress', targetOn: '2026-12-10' }, TODAY));
  assert.ok(!goalOverdue({ status: 'completed', targetOn: '2026-12-10' }, TODAY));
  assert.equal(validateGoal({ title: 'x' }, TODAY).errors.title, 'errTitle');
  assert.equal(validateGoal({ title: 'ok', targetValue: 0 }, TODAY).errors.targetValue, 'errNumber');
});

test('calendar: right day per kind, month grid starts Monday', () => {
  const entry = { id: 'e', title: 't', status: 'published', publishOn: '2026-12-01', dueOn: null, dueTime: null, eventDate: null, startTime: null } as unknown as SchoolEntry;
  assert.equal(calendarItemForEntry({ ...entry, category: 'homework', dueOn: '2026-12-05' }).date, '2026-12-05');
  assert.equal(calendarItemForEntry({ ...entry, category: 'homework', dueOn: '2026-12-05' }).kind, 'homework');
  assert.equal(calendarItemForEntry({ ...entry, category: 'exam', eventDate: '2026-12-20', startTime: '10:00' }).time, '10:00');
  assert.equal(calendarItemForEntry({ ...entry, category: 'notice' }).kind, 'school');
  assert.ok(calendarItemForEntry({ ...entry, category: 'event', eventDate: '2026-12-20', status: 'cancelled' }).cancelled);
  const grid = monthGrid(2026, 12);
  assert.equal(grid[0][0], '2026-11-30', '1 Dec 2026 is a Tuesday');
  assert.ok(grid.every((w) => w.length === 7));
  assert.ok(grid.flat().includes('2026-12-31'));
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.ok(isDay('2028-02-29') && !isDay('2027-02-29'));
  assert.equal(academicYearOf('2026-12-11'), '2026-27');
  assert.equal(academicYearOf('2027-04-01'), '2026-27');
});

test('reflection prompts: a band for every class, all three languages, unique ids', () => {
  assert.equal(diaryBand(1), '1-2');
  assert.equal(diaryBand(6), '5-6');
  assert.equal(diaryBand(10), '9-10');
  const all = Object.values(REFLECTION_PROMPTS).flat();
  assert.equal(ALL_PROMPT_IDS.size, all.length);
  for (const pr of all) {
    assert.match(pr.text.Telugu, /[ఀ-౿]/, pr.id);
    assert.match(pr.text.Hindi, /[ऀ-ॿ]/, pr.id);
    assert.ok(pr.text.English.endsWith('?'), pr.id);
  }
});

test('every interface string exists in all three scripts with the same placeholders', () => {
  for (const key of DIARY_STRING_KEYS) {
    const [en, te, hi] = diaryStringRow(key);
    assert.ok(en && te && hi, key);
    assert.match(te, /[ఀ-౿]/, `${key} Telugu`);
    assert.match(hi, /[ऀ-ॿ]/, `${key} Hindi`);
    const vars = (s: string) => (s.match(/\{\w+\}/g) || []).sort().join();
    assert.equal(vars(te), vars(en), `${key} Telugu placeholders`);
    assert.equal(vars(hi), vars(en), `${key} Hindi placeholders`);
  }
  assert.equal(ds('English', 'dueOn', { date: '12 Dec' }), 'Due 12 Dec');
  assert.equal(ds('Telugu', 'newBadge', { n: 3 }), '3 కొత్తవి');
});
