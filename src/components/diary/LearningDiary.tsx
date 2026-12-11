// My Learning Diary: the child's private journal and learning goals. Only the child can
// read these (the server has no route that gives them to anyone else). Unsaved writing is
// kept for this browser tab only (sessionStorage), never in shared storage.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Lock, Loader2, Pencil, Plus, Search, Target, Trash2 } from 'lucide-react';
import type { UiLang } from '../../data/uiStrings';
import {
  ds,
  FEELINGS,
  formatDay,
  GOAL_CATEGORIES,
  goalOverdue,
  goalPercent,
  LIMITS,
  PERSONAL_FIELDS,
  promptsFor,
} from '../../data/diary';
import type { Feeling, GoalInput, LearningGoal, PersonalEntry, PersonalEntryInput } from '../../data/diary';
import { DiaryError, studentDiary } from '../../services/diaryApi';

export type LearningView = 'write' | 'history' | 'goals';

const FEELING_EMOJI: Record<Feeling, string> = { happy: '😊', proud: '🌟', okay: '🙂', tired: '😴', confused: '🤔' };

const blankEntry = (today: string): PersonalEntryInput => ({
  entryDate: today,
  learned: '',
  understood: '',
  difficult: '',
  improve: '',
  tomorrow: '',
  achievements: '',
  notes: '',
  subject: '',
  feeling: null,
  prompts: {},
  status: 'saved',
});

export const LearningDiary: React.FC<{
  lang: UiLang;
  studentId: string;
  classNum: number;
  today: string;
  view: LearningView;
  onView: (v: LearningView) => void;
  openJournalId?: string | null;
  onChanged?: () => void;
}> = ({ lang, studentId, classNum, today, view, onView, openJournalId, onChanged }) => {
  const [editing, setEditing] = useState<PersonalEntry | 'new' | null>(null);

  useEffect(() => {
    if (!openJournalId) return;
    studentDiary
      .journalEntry(openJournalId)
      .then((r) => {
        onView('history');
        setEditing(r.entry);
      })
      .catch(() => undefined);
  }, [openJournalId]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section aria-labelledby="learning-diary-heading" className="space-y-4">
      <h2 id="learning-diary-heading" className="sr-only">
        {ds(lang, 'tabPersonal')}
      </h2>
      <p className="flex items-center gap-2 rounded-xl bg-violet-50 px-3 py-2 text-sm font-bold text-violet-900" data-testid="diary-private-note">
        <Lock className="h-4 w-4 shrink-0" aria-hidden /> {ds(lang, 'privateNote')}
      </p>
      <div className="flex gap-2" role="tablist" aria-label={ds(lang, 'tabPersonal')}>
        {(
          [
            ['write', ds(lang, 'todayEntry')],
            ['history', ds(lang, 'previousEntries')],
            ['goals', ds(lang, 'goals')],
          ] as [LearningView, string][]
        ).map(([v, label]) => (
          <button
            key={v}
            role="tab"
            type="button"
            aria-selected={view === v}
            onClick={() => {
              setEditing(null);
              onView(v);
            }}
            className={`rounded-full px-4 py-2 text-sm font-black transition ${view === v ? 'bg-violet-600 text-white' : 'bg-white text-stone-700 ring-1 ring-stone-200 hover:ring-violet-300'}`}
            data-testid={`diary-learning-${v}`}
          >
            {label}
          </button>
        ))}
      </div>

      {view === 'write' && !editing && <TodayEntry lang={lang} studentId={studentId} classNum={classNum} today={today} onSaved={onChanged} />}
      {view === 'history' && !editing && <History lang={lang} onOpen={setEditing} />}
      {view === 'history' && editing && editing !== 'new' && (
        <JournalEditor
          lang={lang}
          studentId={studentId}
          classNum={classNum}
          today={today}
          existing={editing}
          onDone={() => {
            setEditing(null);
            onChanged?.();
          }}
        />
      )}
      {view === 'goals' && <Goals lang={lang} today={today} onChanged={onChanged} />}
    </section>
  );
};

// ---------------- today's entry ----------------

const TodayEntry: React.FC<{ lang: UiLang; studentId: string; classNum: number; today: string; onSaved?: () => void }> = (p) => {
  const [existing, setExisting] = useState<PersonalEntry | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(async () => {
    setError(null);
    try {
      const r = await studentDiary.journal({ from: p.today, to: p.today, limit: 1 });
      setExisting(r.entries[0] || null);
    } catch (e) {
      setError(e instanceof DiaryError ? e.code : 'errServer');
    }
  }, [p.today]);
  useEffect(() => {
    load();
  }, [load]);
  if (error)
    return (
      <p role="alert" className="rounded-xl bg-rose-50 p-4 text-sm text-rose-800">
        {ds(p.lang, error)}{' '}
        <button type="button" className="font-bold underline" onClick={load}>
          {ds(p.lang, 'retry')}
        </button>
      </p>
    );
  if (existing === undefined) return <Loading lang={p.lang} />;
  return (
    <JournalEditor
      key={existing?.id || 'new'}
      lang={p.lang}
      studentId={p.studentId}
      classNum={p.classNum}
      today={p.today}
      existing={existing}
      onDone={() => {
        load();
        p.onSaved?.();
      }}
    />
  );
};

// ---------------- editor ----------------

const JournalEditor: React.FC<{
  lang: UiLang;
  studentId: string;
  classNum: number;
  today: string;
  existing: PersonalEntry | null;
  onDone: () => void;
}> = ({ lang, studentId, classNum, today, existing, onDone }) => {
  const draftKey = `ps_diary_draft_${studentId}_${existing?.id || 'new'}`;
  const initial = useMemo<PersonalEntryInput>(() => {
    const base = existing ? { ...blankEntry(today), ...existing } : blankEntry(today);
    try {
      const saved = sessionStorage.getItem(draftKey);
      if (saved) return { ...base, ...JSON.parse(saved) };
    } catch {
      /* ignore */
    }
    return base;
  }, [draftKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const [form, setForm] = useState<PersonalEntryInput>(initial);
  const [dirty, setDirty] = useState(() => {
    try {
      return !!sessionStorage.getItem(draftKey);
    } catch {
      return false;
    }
  });
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const prompts = promptsFor(classNum);
  const isToday = form.entryDate === today;

  // Keep unsaved writing for this tab, so a reload or a lost connection doesn't lose it.
  useEffect(() => {
    if (!dirty) return;
    try {
      sessionStorage.setItem(draftKey, JSON.stringify(form));
    } catch {
      /* storage full: the page still warns before leaving */
    }
  }, [form, dirty, draftKey]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const set = <K extends keyof PersonalEntryInput>(k: K, v: PersonalEntryInput[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    setDirty(true);
    setNotice(null);
  };

  const save = async (status: 'draft' | 'saved') => {
    setBusy(status);
    setNotice(null);
    setFieldErrors({});
    try {
      const body = { ...form, status };
      if (existing) await studentDiary.updateJournal(existing.id, body);
      else await studentDiary.createJournal(body);
      // Only now, after the server confirmed it, is the writing "saved".
      try {
        sessionStorage.removeItem(draftKey);
      } catch {
        /* ignore */
      }
      setDirty(false);
      setNotice({ tone: 'ok', text: ds(lang, status === 'draft' ? 'draftSaved' : 'saved') });
      window.setTimeout(onDone, 600);
    } catch (e) {
      const err = e instanceof DiaryError ? e : new DiaryError('errServer', 0);
      setFieldErrors(err.fields);
      setNotice({ tone: 'err', text: ds(lang, err.code === 'errValidation' ? Object.values(err.fields)[0] || 'errValidation' : err.code === 'errOffline' ? 'errOffline' : 'saveFailed') });
    } finally {
      setBusy(null);
    }
  };

  const remove = async () => {
    if (!existing || !window.confirm(ds(lang, 'confirmDelete'))) return;
    setBusy('delete');
    try {
      await studentDiary.deleteJournal(existing.id);
      try {
        sessionStorage.removeItem(draftKey);
      } catch {
        /* ignore */
      }
      setDirty(false);
      onDone();
    } catch (e) {
      setNotice({ tone: 'err', text: ds(lang, e instanceof DiaryError ? e.code : 'errServer') });
    } finally {
      setBusy(null);
    }
  };

  const cancel = () => {
    if (dirty && !window.confirm(ds(lang, 'unsavedWarning'))) return;
    try {
      sessionStorage.removeItem(draftKey);
    } catch {
      /* ignore */
    }
    setDirty(false);
    if (existing && !isToday) onDone();
    else {
      setForm(existing ? { ...blankEntry(today), ...existing } : blankEntry(today));
    }
  };

  return (
    <form
      className="space-y-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:p-5"
      onSubmit={(e) => {
        e.preventDefault();
        save('saved');
      }}
      data-testid="diary-journal-editor"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-black uppercase tracking-wide text-violet-700">{existing ? ds(lang, 'edit') : ds(lang, 'writeToday')}</p>
          <p className="text-lg font-black text-stone-900">{formatDay(form.entryDate, lang, true)}</p>
          {existing?.status === 'draft' && <span className="mt-1 inline-block rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">{ds(lang, 'draft')}</span>}
        </div>
        <div className="flex flex-wrap gap-3">
          <label className="flex flex-col text-xs font-bold text-stone-600">
            {ds(lang, 'entryDate')}
            <input
              type="date"
              max={today}
              value={form.entryDate}
              onChange={(e) => set('entryDate', e.target.value)}
              className="mt-1 rounded-lg border border-stone-300 px-2 py-1.5 font-normal"
              aria-invalid={!!fieldErrors.entryDate}
            />
          </label>
          <label className="flex flex-col text-xs font-bold text-stone-600">
            {ds(lang, 'subject')}
            <input
              value={form.subject}
              onChange={(e) => set('subject', e.target.value)}
              maxLength={LIMITS.subject}
              className="mt-1 w-40 rounded-lg border border-stone-300 px-2 py-1.5 font-normal"
              data-testid="diary-journal-subject"
            />
          </label>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {PERSONAL_FIELDS.map((k) => (
          <label key={k} className={`block ${k === 'learned' || k === 'notes' ? 'md:col-span-2' : ''}`}>
            <span className="text-sm font-bold text-stone-700">{ds(lang, `f_${k}`)}</span>
            <textarea
              value={form[k]}
              onChange={(e) => set(k, e.target.value)}
              rows={k === 'learned' || k === 'notes' ? 3 : 2}
              maxLength={LIMITS.personalField}
              aria-invalid={!!fieldErrors[k]}
              className="mt-1 w-full rounded-xl border border-stone-300 p-2.5 text-[15px] focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-200"
              data-testid={`diary-field-${k}`}
            />
          </label>
        ))}
      </div>

      <fieldset className="rounded-xl bg-violet-50/60 p-3">
        <legend className="px-1 text-sm font-black text-violet-900">{ds(lang, 'reflectPrompts')}</legend>
        <div className="mt-1 space-y-2">
          {prompts.map((pr) => (
            <label key={pr.id} className="block">
              <span className="text-sm text-stone-700">{pr.text[lang]}</span>
              <input
                value={form.prompts[pr.id] || ''}
                onChange={(e) => set('prompts', { ...form.prompts, [pr.id]: e.target.value })}
                maxLength={LIMITS.personalField}
                className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-sm"
              />
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-bold text-stone-700">{ds(lang, 'feelingOptional')}</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {FEELINGS.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={form.feeling === f}
              onClick={() => set('feeling', form.feeling === f ? null : f)}
              className={`rounded-full border px-3 py-1.5 text-sm font-bold ${form.feeling === f ? 'border-violet-600 bg-violet-600 text-white' : 'border-stone-300 bg-white text-stone-700'}`}
            >
              <span aria-hidden>{FEELING_EMOJI[f]}</span> {ds(lang, `fe_${f}`)}
            </button>
          ))}
          {form.feeling && (
            <button type="button" onClick={() => set('feeling', null)} className="rounded-full px-3 py-1.5 text-sm font-bold text-stone-500 underline">
              {ds(lang, 'skipFeeling')}
            </button>
          )}
        </div>
      </fieldset>

      {notice && (
        <p role={notice.tone === 'err' ? 'alert' : 'status'} className={`rounded-xl p-3 text-sm font-bold ${notice.tone === 'err' ? 'bg-rose-50 text-rose-800' : 'bg-emerald-50 text-emerald-800'}`} data-testid="diary-journal-notice">
          {notice.text}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={!!busy} className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-black text-white shadow hover:bg-violet-700 disabled:opacity-60" data-testid="diary-journal-save">
          {busy === 'saved' ? ds(lang, 'saving') : ds(lang, 'saveEntry')}
        </button>
        <button type="button" disabled={!!busy} onClick={() => save('draft')} className="rounded-xl border border-stone-300 px-4 py-2.5 text-sm font-bold text-stone-700 hover:bg-stone-50 disabled:opacity-60" data-testid="diary-journal-draft">
          {busy === 'draft' ? ds(lang, 'saving') : ds(lang, 'saveDraft')}
        </button>
        {(dirty || (existing && !isToday)) && (
          <button type="button" onClick={cancel} className="rounded-xl px-4 py-2.5 text-sm font-bold text-stone-600 hover:bg-stone-100">
            {ds(lang, 'cancel')}
          </button>
        )}
        {existing && (
          <button type="button" disabled={!!busy} onClick={remove} className="ml-auto inline-flex items-center gap-1 rounded-xl px-3 py-2.5 text-sm font-bold text-rose-700 hover:bg-rose-50" data-testid="diary-journal-delete">
            <Trash2 className="h-4 w-4" aria-hidden /> {ds(lang, 'delete')}
          </button>
        )}
      </div>
    </form>
  );
};

// ---------------- history ----------------

const History: React.FC<{ lang: UiLang; onOpen: (e: PersonalEntry) => void }> = ({ lang, onOpen }) => {
  const [q, setQ] = useState('');
  const [subject, setSubject] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [rows, setRows] = useState<PersonalEntry[]>([]);
  const [subjects, setSubjects] = useState<string[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [debounced, setDebounced] = useState('');
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setDebounced(q.trim()), 350);
    return () => window.clearTimeout(timer.current);
  }, [q]);
  const latest = useRef(0);
  const load = useCallback(
    async (offset: number) => {
      const ticket = ++latest.current;
      setLoading(true);
      setError(null);
      try {
        const r = await studentDiary.journal({ q: debounced, subject, from, to, offset, limit: 20 });
        if (ticket !== latest.current) return;
        setTotal(r.total);
        setSubjects(r.subjects);
        setRows((prev) => (offset === 0 ? r.entries : [...prev, ...r.entries]));
      } catch (e) {
        setError(e instanceof DiaryError ? e.code : 'errServer');
      } finally {
        setLoading(false);
      }
    },
    [debounced, subject, from, to],
  );
  useEffect(() => {
    load(0);
  }, [load]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-stone-200 bg-white p-3">
        <label className="relative min-w-[200px] flex-1">
          <span className="sr-only">{ds(lang, 'searchDiary')}</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" aria-hidden />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={ds(lang, 'searchDiary')}
            className="w-full rounded-xl border border-stone-300 py-2 pl-9 pr-3 text-sm"
            data-testid="diary-journal-search"
          />
        </label>
        <label className="flex flex-col text-xs font-bold text-stone-600">
          {ds(lang, 'filterSubject')}
          <select value={subject} onChange={(e) => setSubject(e.target.value)} className="mt-1 rounded-lg border border-stone-300 px-2 py-1.5 font-normal">
            <option value="">{ds(lang, 'cat_all')}</option>
            {subjects.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col text-xs font-bold text-stone-600">
          {ds(lang, 'from')}
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="mt-1 rounded-lg border border-stone-300 px-2 py-1.5 font-normal" />
        </label>
        <label className="flex flex-col text-xs font-bold text-stone-600">
          {ds(lang, 'to')}
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="mt-1 rounded-lg border border-stone-300 px-2 py-1.5 font-normal" />
        </label>
      </div>
      {error && (
        <p role="alert" className="rounded-xl bg-rose-50 p-4 text-sm text-rose-800">
          {ds(lang, error)}
        </p>
      )}
      {!loading && !error && rows.length === 0 && <p className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center text-sm text-stone-500">{ds(lang, 'noJournal')}</p>}
      <ol className="relative space-y-3 border-l-2 border-violet-200 pl-4" data-testid="diary-journal-list">
        {rows.map((e) => (
          <li key={e.id} className="relative">
            <span className="absolute -left-[23px] top-4 h-3 w-3 rounded-full border-2 border-white bg-violet-500" aria-hidden />
            <button type="button" onClick={() => onOpen(e)} className="w-full rounded-2xl border border-stone-200 bg-white p-4 text-left shadow-sm hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-stone-500">
                <span className="text-stone-800">{formatDay(e.entryDate, lang, true)}</span>
                {e.subject && <span>· {e.subject}</span>}
                {e.feeling && <span aria-label={ds(lang, `fe_${e.feeling}`)}>{FEELING_EMOJI[e.feeling]}</span>}
                {e.status === 'draft' && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-amber-800">{ds(lang, 'draft')}</span>}
                <Pencil className="ml-auto h-3.5 w-3.5 text-stone-400" aria-hidden />
              </div>
              <p className="mt-1 line-clamp-2 whitespace-pre-line text-sm text-stone-700">{e.learned || e.notes || e.achievements || Object.values(e.prompts)[0] || '—'}</p>
            </button>
          </li>
        ))}
      </ol>
      {loading && <Loading lang={lang} />}
      {!loading && rows.length < total && (
        <div className="text-center">
          <button type="button" onClick={() => load(rows.length)} className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-bold">
            {ds(lang, 'loadMore')}
          </button>
        </div>
      )}
    </div>
  );
};

// ---------------- goals ----------------

const blankGoal = (today: string): GoalInput => ({
  title: '',
  description: '',
  category: 'weekly',
  subject: '',
  startOn: today,
  targetOn: null,
  targetValue: null,
  unit: '',
  progress: 0,
  notes: '',
});

const Goals: React.FC<{ lang: UiLang; today: string; onChanged?: () => void }> = ({ lang, today, onChanged }) => {
  const [goals, setGoals] = useState<LearningGoal[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<LearningGoal | 'new' | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const load = useCallback(async () => {
    setError(null);
    try {
      setGoals((await studentDiary.goals()).goals);
    } catch (e) {
      setError(e instanceof DiaryError ? e.code : 'errServer');
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const act = async (id: string, body: Parameters<typeof studentDiary.updateGoal>[1]) => {
    setBusy(id);
    try {
      const { goal } = await studentDiary.updateGoal(id, body);
      setGoals((gs) => gs?.map((g) => (g.id === id ? goal : g)) || null);
      onChanged?.();
    } catch (e) {
      setError(e instanceof DiaryError ? e.code : 'errServer');
    } finally {
      setBusy(null);
    }
  };

  if (editing)
    return (
      <GoalForm
        lang={lang}
        today={today}
        goal={editing === 'new' ? null : editing}
        onDone={() => {
          setEditing(null);
          load();
          onChanged?.();
        }}
      />
    );
  if (error)
    return (
      <p role="alert" className="rounded-xl bg-rose-50 p-4 text-sm text-rose-800">
        {ds(lang, error)}{' '}
        <button type="button" className="font-bold underline" onClick={load}>
          {ds(lang, 'retry')}
        </button>
      </p>
    );
  if (!goals) return <Loading lang={lang} />;

  const active = goals.filter((g) => g.status !== 'completed' && g.status !== 'archived');
  const done = goals.filter((g) => g.status === 'completed');
  return (
    <div className="space-y-4">
      <button type="button" onClick={() => setEditing('new')} className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-black text-white shadow hover:bg-violet-700" data-testid="diary-goal-new">
        <Plus className="h-4 w-4" aria-hidden /> {ds(lang, 'newGoal')}
      </button>
      {goals.length === 0 && <p className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center text-sm text-stone-500">{ds(lang, 'noGoals')}</p>}
      {[
        [ds(lang, 'activeGoals'), active],
        [ds(lang, 'completedGoals'), done],
      ].map(([label, list]) =>
        (list as LearningGoal[]).length ? (
          <div key={label as string}>
            <h3 className="mb-2 text-sm font-black uppercase tracking-wide text-stone-500">{label as string}</h3>
            <ul className="grid gap-3 md:grid-cols-2" data-testid="diary-goal-list">
              {(list as LearningGoal[]).map((g) => {
                const pct = goalPercent(g);
                const reached = g.status !== 'completed' && (g.targetValue ? g.progress >= g.targetValue : g.progress >= 100);
                return (
                  <li key={g.id} className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm" data-testid={`diary-goal-${g.id}`}>
                    <div className="flex items-start gap-2">
                      <Target className="mt-0.5 h-5 w-5 shrink-0 text-violet-600" aria-hidden />
                      <div className="min-w-0 flex-1">
                        <p className="font-black text-stone-900">{g.title}</p>
                        <p className="text-xs text-stone-500">
                          {ds(lang, `gc_${g.category}`)}
                          {g.subject && ` · ${g.subject}`}
                          {g.targetOn && ` · ${ds(lang, 'goalTarget')}: ${formatDay(g.targetOn, lang)}`}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-black text-stone-700" data-status={g.status}>
                        {ds(lang, `gs_${g.status}`)}
                      </span>
                    </div>
                    {goalOverdue(g, today) && <p className="mt-2 text-xs font-bold text-rose-700">{ds(lang, 'overdueGoal')}</p>}
                    <div className="mt-3" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={g.title}>
                      <div className="h-2.5 overflow-hidden rounded-full bg-stone-100">
                        <div className="h-full rounded-full bg-violet-500 transition-all" style={{ width: `${pct}%` }} />
                      </div>
                      <p className="mt-1 text-xs font-bold text-stone-600">
                        {g.targetValue ? `${g.progress} / ${g.targetValue} ${g.unit}` : `${pct}%`}
                      </p>
                    </div>
                    {reached && <p className="mt-2 rounded-lg bg-emerald-50 p-2 text-xs font-bold text-emerald-800">{ds(lang, 'reachedTarget')}</p>}
                    <div className="mt-3 flex flex-wrap gap-2 text-xs">
                      {(g.status === 'not_started' || g.status === 'in_progress') && (
                        <>
                          <ProgressInput lang={lang} goal={g} disabled={busy === g.id} onSave={(v) => act(g.id, { progress: v })} />
                          <button type="button" disabled={busy === g.id} onClick={() => act(g.id, { status: 'completed' })} className="rounded-lg bg-emerald-600 px-3 py-1.5 font-bold text-white" data-testid="diary-goal-complete">
                            {ds(lang, 'completeGoal')}
                          </button>
                          <button type="button" disabled={busy === g.id} onClick={() => act(g.id, { status: 'paused' })} className="rounded-lg border border-stone-300 px-3 py-1.5 font-bold">
                            {ds(lang, 'pauseGoal')}
                          </button>
                        </>
                      )}
                      {(g.status === 'paused' || g.status === 'completed') && (
                        <button type="button" disabled={busy === g.id} onClick={() => act(g.id, { status: 'in_progress' })} className="rounded-lg border border-stone-300 px-3 py-1.5 font-bold">
                          {ds(lang, 'resumeGoal')}
                        </button>
                      )}
                      <button type="button" onClick={() => setEditing(g)} className="rounded-lg px-3 py-1.5 font-bold text-violet-700 hover:bg-violet-50">
                        {ds(lang, 'edit')}
                      </button>
                      <button type="button" disabled={busy === g.id} onClick={() => act(g.id, { status: 'archived' })} className="rounded-lg px-3 py-1.5 font-bold text-stone-500 hover:bg-stone-100">
                        {ds(lang, 'archiveGoal')}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null,
      )}
    </div>
  );
};

const ProgressInput: React.FC<{ lang: UiLang; goal: LearningGoal; disabled: boolean; onSave: (v: number) => void }> = ({ lang, goal, disabled, onSave }) => {
  const [v, setV] = useState(String(goal.progress));
  useEffect(() => setV(String(goal.progress)), [goal.progress]);
  return (
    <span className="inline-flex items-center gap-1">
      <label className="sr-only" htmlFor={`gp-${goal.id}`}>
        {ds(lang, 'goalProgress')}
      </label>
      <input id={`gp-${goal.id}`} type="number" min={0} max={goal.targetValue ?? 100} value={v} onChange={(e) => setV(e.target.value)} className="w-20 rounded-lg border border-stone-300 px-2 py-1.5" data-testid="diary-goal-progress" />
      <button type="button" disabled={disabled} onClick={() => onSave(Number(v))} className="rounded-lg bg-violet-100 px-3 py-1.5 font-bold text-violet-800" data-testid="diary-goal-progress-save">
        {ds(lang, 'updateProgress')}
      </button>
    </span>
  );
};

const GoalForm: React.FC<{ lang: UiLang; today: string; goal: LearningGoal | null; onDone: () => void }> = ({ lang, today, goal, onDone }) => {
  const [form, setForm] = useState<GoalInput>(goal ? { ...goal } : blankGoal(today));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const set = <K extends keyof GoalInput>(k: K, v: GoalInput[K]) => setForm((f) => ({ ...f, [k]: v }));
  const save = async () => {
    setBusy(true);
    setErrors({});
    setNotice(null);
    try {
      if (goal) await studentDiary.updateGoal(goal.id, { fields: form });
      else await studentDiary.createGoal(form);
      onDone();
    } catch (e) {
      const err = e instanceof DiaryError ? e : new DiaryError('errServer', 0);
      setErrors(err.fields);
      setNotice(ds(lang, err.code === 'errValidation' ? Object.values(err.fields)[0] || 'errValidation' : err.code));
    } finally {
      setBusy(false);
    }
  };
  const remove = async () => {
    if (!goal || !window.confirm(ds(lang, 'confirmDelete'))) return;
    setBusy(true);
    try {
      await studentDiary.deleteGoal(goal.id);
      onDone();
    } catch (e) {
      setNotice(ds(lang, e instanceof DiaryError ? e.code : 'errServer'));
      setBusy(false);
    }
  };
  const input = 'mt-1 w-full rounded-lg border border-stone-300 px-2.5 py-2 text-sm';
  return (
    <form
      className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:p-5"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      data-testid="diary-goal-form"
    >
      <button type="button" onClick={onDone} className="inline-flex items-center gap-1 text-sm font-bold text-violet-700">
        <ArrowLeft className="h-4 w-4" aria-hidden /> {ds(lang, 'back')}
      </button>
      <label className="block text-sm font-bold text-stone-700">
        {ds(lang, 'goalTitle')} *
        <input value={form.title} onChange={(e) => set('title', e.target.value)} maxLength={LIMITS.goalTitle} required aria-invalid={!!errors.title} className={input} data-testid="diary-goal-title" />
      </label>
      <label className="block text-sm font-bold text-stone-700">
        {ds(lang, 'goalDescription')}
        <textarea value={form.description} onChange={(e) => set('description', e.target.value)} maxLength={LIMITS.goalText} rows={2} className={input} />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm font-bold text-stone-700">
          {ds(lang, 'goalCategory')}
          <select value={form.category} onChange={(e) => set('category', e.target.value as GoalInput['category'])} className={input}>
            {GOAL_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {ds(lang, `gc_${c}`)}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-bold text-stone-700">
          {ds(lang, 'subject')}
          <input value={form.subject} onChange={(e) => set('subject', e.target.value)} maxLength={LIMITS.subject} className={input} />
        </label>
        <label className="block text-sm font-bold text-stone-700">
          {ds(lang, 'goalStart')}
          <input type="date" value={form.startOn} onChange={(e) => set('startOn', e.target.value)} className={input} />
        </label>
        <label className="block text-sm font-bold text-stone-700">
          {ds(lang, 'goalTarget')}
          <input type="date" value={form.targetOn || ''} onChange={(e) => set('targetOn', e.target.value || null)} aria-invalid={!!errors.targetOn} className={input} data-testid="diary-goal-target" />
        </label>
        <label className="block text-sm font-bold text-stone-700">
          {ds(lang, 'goalTargetValue')}
          <input
            type="number"
            min={1}
            value={form.targetValue ?? ''}
            onChange={(e) => set('targetValue', e.target.value === '' ? null : Number(e.target.value))}
            aria-invalid={!!errors.targetValue}
            className={input}
            data-testid="diary-goal-value"
          />
        </label>
        <label className="block text-sm font-bold text-stone-700">
          {ds(lang, 'goalUnit')}
          <input value={form.unit} onChange={(e) => set('unit', e.target.value)} maxLength={30} className={input} />
        </label>
      </div>
      <label className="block text-sm font-bold text-stone-700">
        {ds(lang, 'goalNotes')}
        <textarea value={form.notes} onChange={(e) => set('notes', e.target.value)} maxLength={LIMITS.goalText} rows={2} className={input} />
      </label>
      {notice && (
        <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm font-bold text-rose-800">
          {notice}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={busy} className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-black text-white disabled:opacity-60" data-testid="diary-goal-save">
          {busy ? ds(lang, 'saving') : ds(lang, 'saveGoal')}
        </button>
        <button type="button" onClick={onDone} className="rounded-xl px-4 py-2.5 text-sm font-bold text-stone-600 hover:bg-stone-100">
          {ds(lang, 'cancel')}
        </button>
        {goal && (
          <button type="button" disabled={busy} onClick={remove} className="ml-auto inline-flex items-center gap-1 rounded-xl px-3 py-2.5 text-sm font-bold text-rose-700 hover:bg-rose-50">
            <Trash2 className="h-4 w-4" aria-hidden /> {ds(lang, 'delete')}
          </button>
        )}
      </div>
    </form>
  );
};

const Loading: React.FC<{ lang: UiLang }> = ({ lang }) => (
  <p className="flex items-center gap-2 py-6 text-sm text-stone-500" aria-live="polite">
    <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> {ds(lang, 'loading')}
  </p>
);
