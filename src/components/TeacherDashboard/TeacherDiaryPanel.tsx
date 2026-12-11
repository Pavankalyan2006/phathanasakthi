// Teacher (and headmaster) School Diary: write homework, notices, exams, events and holidays
// for a class and section; publish, edit, archive or cancel; see who viewed, acknowledged and
// submitted; review work and return it for correction. Children's personal diaries are never
// shown here: the server has no route that gives them to staff.
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Eye, FileText, Loader2, Paperclip, Plus, RotateCcw, Send, Trash2 } from 'lucide-react';
import {
  ds,
  formatDay,
  formatInstant,
  indiaDay,
  isDatedCategory,
  isTaskCategory,
  LIMITS,
  MAX_FILE_BYTES,
  MAX_FILES,
  SCHOOL_CATEGORIES,
  SUBMISSION_MODES,
} from '../../data/diary';
import type { SchoolCategory, SchoolEntry, SchoolEntryInput, Submission, SubmissionMode } from '../../data/diary';
import {
  DiaryError,
  EntryStudentRow,
  formatBytes,
  prepareUpload,
  TeacherEntryRow,
  teacherDiary,
  TeacherOverview,
} from '../../services/diaryApi';
import { CategoryIcon, categoryTone, StatusPill } from '../diary/diaryBits';
import { FileRow } from '../diary/SchoolDiary';

const L = 'English' as const;

/** Teacher-facing messages for the server's error codes. */
const STAFF_ERRORS: Record<string, string> = {
  errTitle: 'Write a title of at least 3 characters.',
  errTooLong: 'This is too long.',
  errDescription: 'Write a description.',
  errCategory: 'Choose a category.',
  errGrade: 'Choose a class.',
  errGradeNotYours: 'You do not teach this class.',
  errSection: 'Choose a section (A-Z) or All sections.',
  errDate: 'This date is not valid.',
  errTime: 'This time is not valid.',
  errDueBeforePublish: 'The due date is before the publish date.',
  errEventDate: 'Choose the date of the exam, event or holiday.',
  errEndBeforeStart: 'The end time is before the start time.',
  errLockedAfterPublish: 'After publishing, the class, category and submission type cannot change. Cancel it and create a new entry instead.',
  errFeedbackNeeded: 'Write what the child should correct before returning the work.',
  errTransition: 'This change is not possible for an entry in its current state.',
  errClosed: 'Archived or cancelled entries cannot be edited.',
  errTooManyFiles: `At most ${MAX_FILES} attachments.`,
  errFileType: 'Only PDF, JPG, PNG or WebP files.',
  errFileSize: 'Each file can be at most 2 MB.',
  errNotFound: 'This entry is not available.',
  errSession: 'Your session has ended. Sign in again.',
  errOffline: 'No internet connection. Nothing was lost; try again.',
  errServer: 'Something went wrong. Please try again.',
};
const staffError = (code: string) => STAFF_ERRORS[code] || STAFF_ERRORS.errServer;
const errorOf = (e: unknown) => (e instanceof DiaryError ? e : new DiaryError('errServer', 0));

const MODE_LABEL: Record<SubmissionMode, string> = {
  none: 'Nothing to submit',
  self: 'Child ticks "done" (not checked by you)',
  text: 'Written answer',
  file: 'File or photo',
  text_or_file: 'Written answer or file',
};
const STATUS_TONE: Record<string, string> = {
  draft: 'bg-amber-100 text-amber-800',
  published: 'bg-emerald-100 text-emerald-800',
  archived: 'bg-stone-200 text-stone-700',
  cancelled: 'bg-rose-100 text-rose-800',
};

type View = { kind: 'home' } | { kind: 'form'; entry: SchoolEntry | null } | { kind: 'entry'; id: string };

const blankInput = (grade: string): SchoolEntryInput => ({
  title: '',
  description: '',
  instructions: '',
  category: 'homework',
  subject: '',
  grade,
  section: 'all',
  publishOn: indiaDay(),
  dueOn: null,
  dueTime: null,
  eventDate: null,
  startTime: null,
  endTime: null,
  venue: '',
  requiresAck: false,
  submission: { mode: 'text_or_file', allowResubmit: true, allowLate: true },
});

export const TeacherDiaryPanel: React.FC<{ grade: string; grades?: string[]; onSelectGrade?: (g: string) => void; headmaster?: boolean }> = ({
  grade,
  grades,
  onSelectGrade,
  headmaster,
}) => {
  const [view, setView] = useState<View>({ kind: 'home' });
  return (
    <section className="space-y-4" data-testid="teacher-diary">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-xl font-black text-stone-900">School Diary</h2>
        {grades && grades.length > 1 && (
          <label className="flex items-center gap-2 text-sm font-bold text-stone-600">
            Class
            <select value={grade} onChange={(e) => onSelectGrade?.(e.target.value)} className="rounded-lg border border-stone-300 px-2 py-1.5" data-testid="teacher-diary-grade">
              {grades.map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
          </label>
        )}
        <p className="w-full text-xs text-stone-500">
          Homework, notices, exams, events and holidays for your classes. Children's personal learning diaries are private: they are not shown to teachers or headmasters.
        </p>
      </div>
      {view.kind === 'home' && <Home grade={grade} headmaster={headmaster} onNew={() => setView({ kind: 'form', entry: null })} onOpen={(id) => setView({ kind: 'entry', id })} />}
      {view.kind === 'form' && (
        <EntryForm grade={grade} grades={grades?.length ? grades : [grade]} entry={view.entry} onDone={(id) => setView(id ? { kind: 'entry', id } : { kind: 'home' })} />
      )}
      {view.kind === 'entry' && <EntryDetail id={view.id} onBack={() => setView({ kind: 'home' })} onEdit={(e) => setView({ kind: 'form', entry: e })} />}
    </section>
  );
};

// ---------------- overview + list ----------------

const Home: React.FC<{ grade: string; headmaster?: boolean; onNew: () => void; onOpen: (id: string) => void }> = ({ grade, onNew, onOpen }) => {
  const [overview, setOverview] = useState<TeacherOverview | null>(null);
  const [rows, setRows] = useState<TeacherEntryRow[] | null>(null);
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [error, setError] = useState<string | null>(null);
  // Only the latest request may fill the screen: switching class quickly must never show
  // an earlier class's answer under the new class's name.
  const latest = React.useRef(0);
  const load = useCallback(async () => {
    const ticket = ++latest.current;
    setError(null);
    setRows(null);
    setOverview(null);
    try {
      const [o, l] = await Promise.all([teacherDiary.overview(grade), teacherDiary.entries({ grade, status, category })]);
      if (ticket !== latest.current) return;
      setOverview(o);
      setRows(l.entries);
    } catch (e) {
      if (ticket === latest.current) setError(staffError(errorOf(e).code));
    }
  }, [grade, status, category]);
  useEffect(() => {
    load();
  }, [load]);

  const stats: [string, number | undefined, string][] = [
    ['Published', overview?.published, 'published'],
    ['My drafts', overview?.drafts, 'drafts'],
    ['Active homework', overview?.activeHomework, 'homework'],
    ['Work to review', overview?.toReview, 'review'],
    ['Reviewed', overview?.reviewed, 'reviewed'],
    ['Sent late', overview?.late, 'late'],
    ['Upcoming exams', overview?.upcomingExams, 'exams'],
  ];
  return (
    <div className="space-y-4">
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7" data-testid="teacher-diary-stats">
        {stats.map(([label, value, key]) => (
          <li key={key} className="rounded-2xl border border-stone-200 bg-white p-3 shadow-sm" data-testid={`teacher-diary-stat-${key}`}>
            <span className="block text-2xl font-black text-stone-900">{value ?? '—'}</span>
            <span className="text-xs font-bold text-stone-600">{label}</span>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-end gap-2">
        <button type="button" onClick={onNew} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-black text-white shadow hover:bg-indigo-700" data-testid="teacher-diary-new">
          <Plus className="h-4 w-4" aria-hidden /> Create entry
        </button>
        <label className="ml-auto flex flex-col text-xs font-bold text-stone-600">
          Status
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="mt-1 rounded-lg border border-stone-300 px-2 py-1.5 font-normal">
            <option value="">All</option>
            <option value="draft">Drafts</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </label>
        <label className="flex flex-col text-xs font-bold text-stone-600">
          Category
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="mt-1 rounded-lg border border-stone-300 px-2 py-1.5 font-normal">
            <option value="">All</option>
            <option value="tasks">Homework & tasks</option>
            {SCHOOL_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {ds(L, `cat_${c}`)}
              </option>
            ))}
          </select>
        </label>
      </div>
      {error && (
        <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800">
          {error}{' '}
          <button type="button" className="font-bold underline" onClick={load}>
            Try again
          </button>
        </p>
      )}
      {!rows && !error && <Spinner />}
      {rows && rows.length === 0 && <p className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center text-sm text-stone-500">No diary entries for {grade} yet.</p>}
      {rows && rows.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm">
          <table className="w-full min-w-[720px] text-sm" data-testid="teacher-diary-list">
            <thead className="bg-stone-50 text-left text-xs font-black uppercase tracking-wide text-stone-500">
              <tr>
                <th className="px-3 py-2">Entry</th>
                <th className="px-3 py-2">Section</th>
                <th className="px-3 py-2">Publish / due</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Submitted</th>
                <th className="px-3 py-2">To review</th>
                <th className="px-3 py-2">Acknowledged</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="cursor-pointer border-t border-stone-100 hover:bg-indigo-50/40" onClick={() => onOpen(r.id)}>
                  <td className="px-3 py-2">
                    <button type="button" className="flex items-center gap-2 text-left font-bold text-stone-900" onClick={() => onOpen(r.id)} data-testid={`teacher-diary-row-${r.id}`}>
                      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${categoryTone(r.category)}`}>
                        <CategoryIcon category={r.category} className="h-4 w-4" />
                      </span>
                      <span>
                        {r.title}
                        <span className="block text-xs font-normal text-stone-500">
                          {ds(L, `cat_${r.category}`)}
                          {r.subject && ` · ${r.subject}`}
                          {!r.mine && ` · by ${r.teacherName}`}
                        </span>
                      </span>
                    </button>
                  </td>
                  <td className="px-3 py-2">{r.section === 'all' ? 'All' : r.section}</td>
                  <td className="px-3 py-2 text-xs">
                    {formatDay(r.publishOn, L)}
                    {r.dueOn && <span className="block font-bold">Due {formatDay(r.dueOn, L)}</span>}
                    {r.eventDate && <span className="block font-bold">On {formatDay(r.eventDate, L)}</span>}
                  </td>
                  <td className="px-3 py-2">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-black ${STATUS_TONE[r.status]}`}>{r.status}</span>
                  </td>
                  <td className="px-3 py-2">{isTaskCategory(r.category) ? r.counts.sent : '—'}</td>
                  <td className="px-3 py-2">{r.counts.toReview ? <span className="font-black text-indigo-700">{r.counts.toReview}</span> : 0}</td>
                  <td className="px-3 py-2">{r.requiresAck ? r.counts.acknowledged : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

// ---------------- create / edit ----------------

const EntryForm: React.FC<{ grade: string; grades: string[]; entry: SchoolEntry | null; onDone: (id?: string) => void }> = ({ grade, grades, entry, onDone }) => {
  const [form, setForm] = useState<SchoolEntryInput>(() => (entry ? { ...entry } : blankInput(grade)));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [preview, setPreview] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const locked = entry?.status === 'published';
  const task = isTaskCategory(form.category);
  const dated = isDatedCategory(form.category);
  const set = <K extends keyof SchoolEntryInput>(k: K, v: SchoolEntryInput[K]) => setForm((f) => ({ ...f, [k]: v }));
  const setCategory = (c: SchoolCategory) =>
    setForm((f) => ({
      ...f,
      category: c,
      submission: isTaskCategory(c) ? (f.submission.mode === 'none' ? { ...f.submission, mode: 'text_or_file' } : f.submission) : { ...f.submission, mode: 'none' },
      requiresAck: c === 'notice' || c === 'announcement' ? f.requiresAck || c === 'notice' : f.requiresAck,
    }));

  // Checks the browser can make before the server (the server checks everything again).
  const localErrors = useMemo(() => {
    const e: Record<string, string> = {};
    if (form.title.trim().length < 3) e.title = 'errTitle';
    if (!form.description.trim()) e.description = 'errDescription';
    if (task && form.dueOn && form.dueOn < form.publishOn) e.dueOn = 'errDueBeforePublish';
    if (dated && !form.eventDate) e.eventDate = 'errEventDate';
    if (dated && form.startTime && form.endTime && form.endTime <= form.startTime) e.endTime = 'errEndBeforeStart';
    return e;
  }, [form, task, dated]);

  const save = async (status: 'draft' | 'published') => {
    if (Object.keys(localErrors).length) {
      setErrors(localErrors);
      setNotice('Please fix the marked fields.');
      return;
    }
    setBusy(status);
    setErrors({});
    setNotice(null);
    try {
      let id: string;
      if (entry) {
        await teacherDiary.update(entry.id, form);
        id = entry.id;
        if (status === 'published' && entry.status !== 'published') await teacherDiary.setStatus(id, 'published');
      } else {
        id = (await teacherDiary.create({ ...form, status })).entry.id;
      }
      for (const f of files) {
        const prepared = await prepareUpload(f, MAX_FILE_BYTES);
        if (typeof prepared === 'string') throw new DiaryError(prepared, 400);
        await teacherDiary.addAttachment(id, prepared);
      }
      onDone(id);
    } catch (e) {
      const err = errorOf(e);
      setErrors(err.fields);
      setNotice(err.code === 'errValidation' ? 'Please fix the marked fields.' : staffError(err.code));
    } finally {
      setBusy(null);
    }
  };

  const field = 'mt-1 w-full rounded-lg border border-stone-300 px-2.5 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200';
  const Err: React.FC<{ k: string }> = ({ k }) => (errors[k] ? <span className="mt-1 block text-xs font-bold text-rose-700">{staffError(errors[k])}</span> : null);

  if (preview)
    return (
      <div className="space-y-3" data-testid="teacher-diary-preview">
        <button type="button" onClick={() => setPreview(false)} className="inline-flex items-center gap-1 text-sm font-bold text-indigo-700">
          <ArrowLeft className="h-4 w-4" aria-hidden /> Back to editing
        </button>
        <p className="text-xs font-bold uppercase tracking-wide text-stone-500">Preview: what children in {form.grade}{form.section === 'all' ? '' : ` section ${form.section}`} will see</p>
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <div className="flex items-start gap-3">
            <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${categoryTone(form.category)}`}>
              <CategoryIcon category={form.category} />
            </span>
            <div>
              <p className="text-xs font-bold text-stone-500">
                {ds(L, `cat_${form.category}`)}
                {form.subject && ` · ${form.subject}`}
              </p>
              <h3 className="text-xl font-black text-stone-900">{form.title || '(no title)'}</h3>
              <p className="text-xs text-stone-500">
                Given on {formatDay(form.publishOn, L)}
                {form.dueOn && ` · Due ${formatDay(form.dueOn, L, true)}${form.dueTime ? ` ${form.dueTime}` : ''}`}
                {form.eventDate && ` · On ${formatDay(form.eventDate, L, true)}${form.startTime ? ` ${form.startTime}` : ''}${form.endTime ? `–${form.endTime}` : ''}`}
                {form.venue && ` · ${form.venue}`}
              </p>
            </div>
          </div>
          <p className="mt-4 whitespace-pre-line text-[15px] text-stone-800">{form.description}</p>
          {form.instructions && <p className="mt-3 whitespace-pre-line rounded-xl bg-amber-50 p-3 text-sm">{form.instructions}</p>}
          {form.requiresAck && <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm font-bold text-amber-900">Children will be asked to acknowledge this.</p>}
          {task && <p className="mt-3 text-sm text-stone-600">Submission: {MODE_LABEL[form.submission.mode]}</p>}
        </div>
      </div>
    );

  return (
    <form
      className="space-y-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:p-5"
      onSubmit={(e) => {
        e.preventDefault();
        save('published');
      }}
      data-testid="teacher-diary-form"
      noValidate
    >
      <button type="button" onClick={() => onDone(entry?.id)} className="inline-flex items-center gap-1 text-sm font-bold text-indigo-700">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Cancel
      </button>
      <h3 className="text-lg font-black text-stone-900">{entry ? 'Edit diary entry' : 'New diary entry'}</h3>
      {locked && <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900">This entry is published. Children will see it marked "Updated by the teacher". Class, category and submission type are fixed.</p>}

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm font-bold text-stone-700 sm:col-span-2">
          Title *
          <input value={form.title} onChange={(e) => set('title', e.target.value)} maxLength={LIMITS.title} className={field} aria-invalid={!!errors.title} data-testid="teacher-diary-title" />
          <Err k="title" />
        </label>
        <label className="block text-sm font-bold text-stone-700">
          Category *
          <select value={form.category} disabled={locked} onChange={(e) => setCategory(e.target.value as SchoolCategory)} className={field} data-testid="teacher-diary-category">
            {SCHOOL_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {ds(L, `cat_${c}`)}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-bold text-stone-700">
          Subject
          <input value={form.subject} onChange={(e) => set('subject', e.target.value)} maxLength={LIMITS.subject} className={field} data-testid="teacher-diary-subject" />
        </label>
        <label className="block text-sm font-bold text-stone-700">
          Class *
          <select value={form.grade} disabled={locked} onChange={(e) => set('grade', e.target.value)} className={field} data-testid="teacher-diary-form-grade">
            {grades.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
          <Err k="grade" />
        </label>
        <label className="block text-sm font-bold text-stone-700">
          Section
          <select value={form.section} onChange={(e) => set('section', e.target.value)} className={field} data-testid="teacher-diary-section">
            <option value="all">All sections</option>
            {'ABCDEF'.split('').map((s) => (
              <option key={s} value={s}>
                Section {s}
              </option>
            ))}
          </select>
          <Err k="section" />
        </label>
        <label className="block text-sm font-bold text-stone-700">
          Publish date
          <input type="date" value={form.publishOn} onChange={(e) => set('publishOn', e.target.value)} className={field} />
          <span className="mt-1 block text-xs font-normal text-stone-500">Children see it from this day.</span>
          <Err k="publishOn" />
        </label>
        {task && (
          <div className="grid grid-cols-[1fr_auto] gap-2">
            <label className="block text-sm font-bold text-stone-700">
              Due date
              <input type="date" value={form.dueOn || ''} min={form.publishOn} onChange={(e) => set('dueOn', e.target.value || null)} className={field} aria-invalid={!!errors.dueOn} data-testid="teacher-diary-due" />
            </label>
            <label className="block text-sm font-bold text-stone-700">
              Time
              <input type="time" value={form.dueTime || ''} onChange={(e) => set('dueTime', e.target.value || null)} className={field} />
            </label>
            <span className="col-span-2">
              <Err k="dueOn" />
            </span>
          </div>
        )}
        {dated && (
          <>
            <label className="block text-sm font-bold text-stone-700">
              {form.category === 'holiday' ? 'Holiday date *' : form.category === 'exam' ? 'Exam date *' : 'Event date *'}
              <input type="date" value={form.eventDate || ''} onChange={(e) => set('eventDate', e.target.value || null)} className={field} aria-invalid={!!errors.eventDate} data-testid="teacher-diary-event-date" />
              <Err k="eventDate" />
            </label>
            {form.category !== 'holiday' && (
              <div className="grid grid-cols-2 gap-2">
                <label className="block text-sm font-bold text-stone-700">
                  Start
                  <input type="time" value={form.startTime || ''} onChange={(e) => set('startTime', e.target.value || null)} className={field} />
                </label>
                <label className="block text-sm font-bold text-stone-700">
                  End
                  <input type="time" value={form.endTime || ''} onChange={(e) => set('endTime', e.target.value || null)} className={field} aria-invalid={!!errors.endTime} />
                </label>
                <span className="col-span-2">
                  <Err k="endTime" />
                </span>
              </div>
            )}
            {form.category !== 'holiday' && (
              <label className="block text-sm font-bold text-stone-700">
                Venue
                <input value={form.venue} onChange={(e) => set('venue', e.target.value)} maxLength={LIMITS.venue} className={field} />
              </label>
            )}
          </>
        )}
        <label className="block text-sm font-bold text-stone-700 sm:col-span-2">
          Description *
          <textarea value={form.description} onChange={(e) => set('description', e.target.value)} maxLength={LIMITS.description} rows={5} className={field} aria-invalid={!!errors.description} data-testid="teacher-diary-description" />
          <Err k="description" />
        </label>
        <label className="block text-sm font-bold text-stone-700 sm:col-span-2">
          Instructions
          <textarea value={form.instructions} onChange={(e) => set('instructions', e.target.value)} maxLength={LIMITS.instructions} rows={2} className={field} />
        </label>
        {task && (
          <fieldset className="rounded-xl border border-stone-200 p-3 sm:col-span-2">
            <legend className="px-1 text-sm font-bold text-stone-700">Submission</legend>
            <select
              value={form.submission.mode}
              disabled={locked}
              onChange={(e) => set('submission', { ...form.submission, mode: e.target.value as SubmissionMode })}
              className={field}
              data-testid="teacher-diary-mode"
            >
              {SUBMISSION_MODES.map((m) => (
                <option key={m} value={m}>
                  {MODE_LABEL[m]}
                </option>
              ))}
            </select>
            {(form.submission.mode === 'text' || form.submission.mode === 'file' || form.submission.mode === 'text_or_file') && (
              <div className="mt-2 flex flex-wrap gap-4 text-sm">
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={form.submission.allowLate} onChange={(e) => set('submission', { ...form.submission, allowLate: e.target.checked })} /> Accept late work (marked late)
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={form.submission.allowResubmit} onChange={(e) => set('submission', { ...form.submission, allowResubmit: e.target.checked })} /> Allow sending again before review
                </label>
              </div>
            )}
          </fieldset>
        )}
        <label className="flex items-center gap-2 text-sm font-bold text-stone-700 sm:col-span-2">
          <input type="checkbox" checked={form.requiresAck} onChange={(e) => set('requiresAck', e.target.checked)} data-testid="teacher-diary-ack" /> Children must acknowledge that they have read this
        </label>
        {!entry && (
          <div className="sm:col-span-2">
            <p className="text-sm font-bold text-stone-700">Attachments</p>
            <p className="text-xs text-stone-500">PDF, JPG, PNG or WebP, up to 2 MB each, at most {MAX_FILES}. Stored privately; only children of this class and section can download them.</p>
            <input
              type="file"
              multiple
              accept="application/pdf,image/jpeg,image/png,image/webp"
              onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, MAX_FILES))}
              className="mt-2 text-sm"
              data-testid="teacher-diary-files"
            />
          </div>
        )}
      </div>

      {notice && (
        <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm font-bold text-rose-800" data-testid="teacher-diary-form-error">
          {notice}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={!!busy} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-black text-white disabled:opacity-60" data-testid="teacher-diary-publish">
          {busy === 'published' ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Send className="h-4 w-4" aria-hidden />}
          {entry?.status === 'published' ? 'Save changes' : 'Publish'}
        </button>
        {(!entry || entry.status === 'draft') && (
          <button type="button" disabled={!!busy} onClick={() => save('draft')} className="rounded-xl border border-stone-300 px-4 py-2.5 text-sm font-bold text-stone-700 disabled:opacity-60" data-testid="teacher-diary-save-draft">
            {busy === 'draft' ? 'Saving…' : 'Save draft'}
          </button>
        )}
        <button type="button" onClick={() => setPreview(true)} className="inline-flex items-center gap-1 rounded-xl px-4 py-2.5 text-sm font-bold text-indigo-700 hover:bg-indigo-50" data-testid="teacher-diary-preview-btn">
          <Eye className="h-4 w-4" aria-hidden /> Preview
        </button>
      </div>
    </form>
  );
};

// ---------------- one entry: status per child, review ----------------

const EntryDetail: React.FC<{ id: string; onBack: () => void; onEdit: (e: SchoolEntry) => void }> = ({ id, onBack, onEdit }) => {
  const [entry, setEntry] = useState<(SchoolEntry & { canEdit: boolean }) | null>(null);
  const [students, setStudents] = useState<EntryStudentRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [reviewing, setReviewing] = useState<EntryStudentRow | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const { entry: e } = await teacherDiary.entry(id);
      setEntry(e);
      if (e.status !== 'draft') setStudents((await teacherDiary.students(id)).students);
      else setStudents([]);
    } catch (err) {
      setError(staffError(errorOf(err).code));
    }
  }, [id]);
  useEffect(() => {
    load();
  }, [load]);

  const move = async (status: string, confirmText?: string) => {
    if (confirmText && !window.confirm(confirmText)) return;
    setBusy(status);
    try {
      await teacherDiary.setStatus(id, status);
      await load();
    } catch (err) {
      setError(staffError(errorOf(err).code));
    } finally {
      setBusy(null);
    }
  };

  if (reviewing && entry) return <ReviewSubmission entry={entry} student={reviewing} onBack={() => { setReviewing(null); load(); }} />;
  if (error)
    return (
      <div className="space-y-3">
        <BackLink onClick={onBack} />
        <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800">
          {error}
        </p>
      </div>
    );
  if (!entry) return <Spinner />;

  const task = isTaskCategory(entry.category) && entry.submission.mode !== 'none';
  const counts = students
    ? {
        viewed: students.filter((s) => s.viewedAt).length,
        acked: students.filter((s) => s.acknowledgedAt).length,
        sent: students.filter((s) => s.submission).length,
        done: students.filter((s) => s.taskStatus === 'completed').length,
      }
    : null;

  return (
    <div className="space-y-4" data-testid="teacher-diary-entry">
      <BackLink onClick={onBack} />
      <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-start gap-3">
          <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${categoryTone(entry.category)}`}>
            <CategoryIcon category={entry.category} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-stone-500">
              {ds(L, `cat_${entry.category}`)} · {entry.grade} · {entry.section === 'all' ? 'All sections' : `Section ${entry.section}`}
              {entry.subject && ` · ${entry.subject}`}
            </p>
            <h3 className="text-xl font-black text-stone-900">{entry.title}</h3>
            <p className="text-xs text-stone-500">
              By {entry.teacherName} · publish {formatDay(entry.publishOn, L)}
              {entry.dueOn && ` · due ${formatDay(entry.dueOn, L, true)}${entry.dueTime ? ` ${entry.dueTime}` : ''}`}
              {entry.eventDate && ` · on ${formatDay(entry.eventDate, L, true)}`}
            </p>
          </div>
          <span className={`rounded-full px-2 py-0.5 text-xs font-black ${STATUS_TONE[entry.status]}`} data-testid="teacher-diary-entry-status">
            {entry.status}
          </span>
        </div>
        <p className="mt-3 whitespace-pre-line text-sm text-stone-800">{entry.description}</p>
        {entry.attachments.length > 0 && (
          <div className="mt-3 space-y-2">
            {entry.attachments.map((a) => (
              <div key={a.id} className="flex items-center gap-2">
                <div className="flex-1">
                  <FileRow lang={L} file={a} onError={(c) => setError(staffError(c))} />
                </div>
                {entry.canEdit && (entry.status === 'draft' || entry.status === 'published') && (
                  <button
                    type="button"
                    aria-label={`Remove ${a.name}`}
                    onClick={async () => {
                      if (!window.confirm(`Remove ${a.name}?`)) return;
                      await teacherDiary.removeAttachment(entry.id, a.id).catch((e) => setError(staffError(errorOf(e).code)));
                      load();
                    }}
                    className="rounded-lg p-2 text-rose-700 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
        {entry.canEdit && (
          <div className="mt-4 flex flex-wrap gap-2 text-sm">
            {(entry.status === 'draft' || entry.status === 'published') && (
              <button type="button" onClick={() => onEdit(entry)} className="rounded-xl border border-stone-300 px-3 py-2 font-bold" data-testid="teacher-diary-edit">
                Edit
              </button>
            )}
            {(entry.status === 'draft' || entry.status === 'published') && entry.attachments.length < MAX_FILES && <AttachButton entryId={entry.id} onDone={load} onError={setError} />}
            {entry.status === 'draft' && (
              <button type="button" disabled={!!busy} onClick={() => move('published')} className="rounded-xl bg-indigo-600 px-3 py-2 font-bold text-white" data-testid="teacher-diary-do-publish">
                Publish
              </button>
            )}
            {entry.status === 'archived' && (
              <button type="button" disabled={!!busy} onClick={() => move('published')} className="rounded-xl border border-stone-300 px-3 py-2 font-bold">
                Restore
              </button>
            )}
            {(entry.status === 'draft' || entry.status === 'published') && (
              <button type="button" disabled={!!busy} onClick={() => move('archived', 'Archive this entry? Children will no longer see it.')} className="rounded-xl border border-stone-300 px-3 py-2 font-bold" data-testid="teacher-diary-archive">
                Archive
              </button>
            )}
            {entry.status === 'published' && (
              <button
                type="button"
                disabled={!!busy}
                onClick={() => move('cancelled', 'Cancel this entry? Children will see it marked "Cancelled". This cannot be undone.')}
                className="rounded-xl border border-rose-300 px-3 py-2 font-bold text-rose-700"
                data-testid="teacher-diary-cancel"
              >
                Cancel entry
              </button>
            )}
          </div>
        )}
      </div>

      {entry.status !== 'draft' && students && (
        <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
          {counts && (
            <p className="mb-3 text-sm font-bold text-stone-700" data-testid="teacher-diary-counts">
              {students.length} children · viewed {counts.viewed}
              {entry.requiresAck && ` · acknowledged ${counts.acked}`}
              {task && ` · submitted ${counts.sent} · completed ${counts.done}`}
            </p>
          )}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-sm" data-testid="teacher-diary-students">
              <thead className="text-left text-xs font-black uppercase tracking-wide text-stone-500">
                <tr>
                  <th className="py-2 pr-2">Roll</th>
                  <th className="py-2 pr-2">Child</th>
                  <th className="py-2 pr-2">Viewed</th>
                  {entry.requiresAck && <th className="py-2 pr-2">Acknowledged</th>}
                  {task && <th className="py-2 pr-2">Status</th>}
                  {task && <th className="py-2 pr-2">Work</th>}
                </tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s.id} className="border-t border-stone-100">
                    <td className="py-2 pr-2 text-stone-500">{s.rollNumber}</td>
                    <td className="py-2 pr-2 font-bold">
                      <span aria-hidden>{s.avatar}</span> {s.name}
                    </td>
                    <td className="py-2 pr-2 text-xs">{s.viewedAt ? formatInstant(s.viewedAt, L) : <span className="text-stone-400">Not viewed</span>}</td>
                    {entry.requiresAck && <td className="py-2 pr-2 text-xs">{s.acknowledgedAt ? <span className="font-bold text-emerald-700">✓ {formatInstant(s.acknowledgedAt, L)}</span> : <span className="text-stone-400">Not yet</span>}</td>}
                    {task && (
                      <td className="py-2 pr-2">
                        <StatusPill lang={L} status={s.taskStatus} />
                        {s.selfDoneAt && <span className="ml-1 text-[11px] text-stone-500">(child's own tick)</span>}
                      </td>
                    )}
                    {task && (
                      <td className="py-2 pr-2">
                        {s.submission ? (
                          <button type="button" onClick={() => setReviewing(s)} className="rounded-lg bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-800 hover:bg-indigo-100" data-testid={`teacher-diary-review-${s.id}`}>
                            {s.submission.status === 'submitted' || s.submission.status === 'resubmitted' ? 'Review' : 'Open'} · try {s.submission.version}
                            {s.submission.isLate && ' · late'}
                          </button>
                        ) : (
                          <span className="text-xs text-stone-400">—</span>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

const AttachButton: React.FC<{ entryId: string; onDone: () => void; onError: (m: string) => void }> = ({ entryId, onDone, onError }) => {
  const [busy, setBusy] = useState(false);
  return (
    <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-stone-300 px-3 py-2 font-bold">
      {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Paperclip className="h-4 w-4" aria-hidden />} {busy ? 'Uploading…' : 'Attach file'}
      <input
        type="file"
        className="sr-only"
        accept="application/pdf,image/jpeg,image/png,image/webp"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (!f) return;
          setBusy(true);
          try {
            const prepared = await prepareUpload(f, MAX_FILE_BYTES);
            if (typeof prepared === 'string') throw new DiaryError(prepared, 400);
            await teacherDiary.addAttachment(entryId, prepared);
            onDone();
          } catch (err) {
            onError(staffError(errorOf(err).code));
          } finally {
            setBusy(false);
          }
        }}
      />
    </label>
  );
};

const ReviewSubmission: React.FC<{ entry: SchoolEntry; student: EntryStudentRow; onBack: () => void }> = ({ entry, student, onBack }) => {
  const [sub, setSub] = useState<Submission | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  useEffect(() => {
    teacherDiary
      .submission(entry.id, student.id)
      .then((r) => setSub(r.submission))
      .catch((e) => setError(staffError(errorOf(e).code)));
  }, [entry.id, student.id]);
  const review = async (action: 'reviewed' | 'returned') => {
    setBusy(action);
    setError(null);
    try {
      const r = await teacherDiary.review(entry.id, student.id, action, feedback);
      setSub(r.submission);
      setFeedback('');
      setDone(action === 'reviewed' ? 'Marked as reviewed. The child sees your feedback.' : 'Returned for correction. The child can send it again.');
    } catch (e) {
      const err = errorOf(e);
      setError(staffError(err.fields.feedback || err.code));
    } finally {
      setBusy(null);
    }
  };
  return (
    <div className="space-y-4" data-testid="teacher-diary-review">
      <BackLink onClick={onBack} />
      <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <p className="text-xs font-bold text-stone-500">{entry.title}</p>
        <h3 className="text-lg font-black text-stone-900">
          {student.name} · roll {student.rollNumber}
        </h3>
        {!sub && !error && <Spinner />}
        {sub && (
          <>
            <p className="mt-1 text-xs text-stone-500">
              Status: <b>{sub.status}</b> · try {sub.version} · sent {sub.submittedAt ? formatInstant(sub.submittedAt, L) : '—'}
              {sub.isLate && <b className="text-orange-700"> · late</b>}
            </p>
            {sub.text && <p className="mt-3 whitespace-pre-line rounded-xl bg-stone-50 p-3 text-[15px]" data-testid="teacher-diary-sub-text">{sub.text}</p>}
            {sub.files.length > 0 && (
              <div className="mt-3 space-y-2">
                {sub.files.map((f) => (
                  <FileRow key={f.id} lang={L} file={f} onError={(c) => setError(staffError(c))} />
                ))}
              </div>
            )}
            {sub.history.length > 1 && (
              <details className="mt-3 text-sm">
                <summary className="cursor-pointer font-bold text-stone-600">Earlier tries ({sub.history.length - 1})</summary>
                <ol className="mt-2 space-y-2">
                  {sub.history.slice(0, -1).reverse().map((v) => (
                    <li key={v.version} className="border-l-2 border-stone-200 pl-3">
                      <p className="text-xs text-stone-500">
                        Try {v.version} · {formatInstant(v.submittedAt, L)}
                        {v.isLate && ' · late'}
                      </p>
                      {v.text && <p className="whitespace-pre-line">{v.text}</p>}
                      {v.files.map((f) => (
                        <span key={f.id} className="mr-2 inline-flex items-center gap-1 text-xs">
                          <FileText className="h-3 w-3" aria-hidden /> {f.name} ({formatBytes(f.size)})
                        </span>
                      ))}
                    </li>
                  ))}
                </ol>
              </details>
            )}
            {sub.feedbackHistory.length > 0 && (
              <div className="mt-3 space-y-1 text-sm">
                {sub.feedbackHistory.map((f, i) => (
                  <p key={i} className="rounded-lg bg-stone-50 p-2">
                    <b>{f.action === 'returned' ? 'Returned' : 'Reviewed'}</b> · {formatInstant(f.at, L)} · {f.byName}: {f.text || '—'}
                  </p>
                ))}
              </div>
            )}
            <label className="mt-4 block text-sm font-bold text-stone-700">
              Feedback for the child
              <textarea value={feedback} onChange={(e) => setFeedback(e.target.value)} maxLength={LIMITS.feedback} rows={3} className="mt-1 w-full rounded-lg border border-stone-300 p-2.5 text-sm" data-testid="teacher-diary-feedback" />
            </label>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" disabled={!!busy} onClick={() => review('reviewed')} className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-black text-white disabled:opacity-60" data-testid="teacher-diary-mark-reviewed">
                <CheckCircle2 className="h-4 w-4" aria-hidden /> Mark reviewed
              </button>
              <button type="button" disabled={!!busy} onClick={() => review('returned')} className="inline-flex items-center gap-1 rounded-xl border border-rose-300 px-4 py-2 text-sm font-black text-rose-700 disabled:opacity-60" data-testid="teacher-diary-return">
                <RotateCcw className="h-4 w-4" aria-hidden /> Return for correction
              </button>
            </div>
          </>
        )}
        {done && (
          <p role="status" className="mt-3 rounded-xl bg-emerald-50 p-3 text-sm font-bold text-emerald-800" data-testid="teacher-diary-review-done">
            {done}
          </p>
        )}
        {error && (
          <p role="alert" className="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-800">
            {error}
          </p>
        )}
      </div>
    </div>
  );
};

/** Headmaster view: school diary use per class. Never personal diaries. */
export const AdminDiaryStats: React.FC = () => {
  const [data, setData] = useState<Awaited<ReturnType<typeof teacherDiary.adminStats>> | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    teacherDiary
      .adminStats({})
      .then(setData)
      .catch((e) => setError(staffError(errorOf(e).code)));
  }, []);
  if (error) return <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{error}</p>;
  if (!data) return <Spinner />;
  return (
    <section className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm" data-testid="admin-diary-stats">
      <h3 className="text-lg font-black text-stone-900">School Diary use, last 30 days</h3>
      <p className="text-xs text-stone-500">
        {formatDay(data.from, L)} – {formatDay(data.to, L)} · {data.totals.entries} entries ({data.totals.cancelled} cancelled). Files: {data.limits.types.join(', ')}, up to {formatBytes(data.limits.maxFileBytes)}, {data.limits.maxFiles} per entry or submission. Personal learning diaries are private and not counted here.
      </p>
      {data.classes.length === 0 ? (
        <p className="mt-3 text-sm text-stone-500">No diary entries in this period.</p>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="text-left text-xs font-black uppercase tracking-wide text-stone-500">
              <tr>
                <th className="py-2">Class</th>
                <th>Entries</th>
                <th>Homework & tasks</th>
                <th>Views</th>
                <th>Acknowledged</th>
                <th>Submissions</th>
                <th>Reviewed</th>
                <th>Late</th>
              </tr>
            </thead>
            <tbody>
              {data.classes.map((c) => (
                <tr key={c.grade} className="border-t border-stone-100">
                  <td className="py-2 font-bold">{c.grade}</td>
                  <td>{c.entries}</td>
                  <td>{['homework', 'classwork', 'assignment', 'project', 'reading'].reduce((n, k) => n + (c.byCategory[k] || 0), 0)}</td>
                  <td>{c.views}</td>
                  <td>{c.acks}</td>
                  <td>{c.submissions}</td>
                  <td>{c.reviewed}</td>
                  <td>{c.late}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

const BackLink: React.FC<{ onClick: () => void }> = ({ onClick }) => (
  <button type="button" onClick={onClick} className="inline-flex items-center gap-1 text-sm font-bold text-indigo-700" data-testid="teacher-diary-back">
    <ArrowLeft className="h-4 w-4" aria-hidden /> Back
  </button>
);
const Spinner = () => (
  <p className="flex items-center gap-2 py-6 text-sm text-stone-500">
    <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Loading…
  </p>
);
