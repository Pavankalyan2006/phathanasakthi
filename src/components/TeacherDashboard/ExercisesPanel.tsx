import React, { useCallback, useEffect, useState } from 'react';
import { Download, Loader2, X } from 'lucide-react';
import { ALL_GRADES } from '../../data/grades';
import { EPISODES_PER_CLASS } from '../../data/exercises/catalogue';
import { EXERCISE_MODULES, ExerciseLevel, ExerciseModule, ProgressStatus } from '../../data/exercises/types';
import { ClassExercises, StudentExercises, classExercisesApi } from '../../services/exercisesApi';
import { downloadCsv } from '../../services/csv';
import { StatusChip } from '../exercises/ExerciseBits';

// Teacher view of Yoga and Karate for one of their classes: what each child
// has watched, practised (their own word) and what the teacher has seen them
// do (verified). Verifying is the teacher's observation; opening Intermediate
// or Advanced is the teacher's judgement that a child is ready.

const MODULE_LABEL: Record<ExerciseModule, string> = { yoga: '🧘 Yoga', karate: '🥋 Karate' };
const LEVEL_LABEL: Record<ExerciseLevel, string> = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' };
const first = (name: string) => name.split(' ')[0];

export const ExercisesPanel: React.FC<{ grade: string; grades?: string[]; onSelectGrade: (grade: string) => void }> = ({ grade, grades, onSelectGrade }) => {
  const [data, setData] = useState<ClassExercises | null>(null);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      setData(await classExercisesApi.overview(grade, page));
    } catch (e) {
      setData(null);
      setError(e instanceof Error ? e.message : 'Could not load the exercises.');
    }
  }, [grade, page]);

  useEffect(() => {
    setData(null);
    void load();
  }, [load]);

  const verify = async (studentId: string, episodeIds: string[], undo = false) => {
    setBusy(`${studentId}:${episodeIds.join(',')}`);
    setNotice('');
    try {
      const r = await classExercisesApi.verify(grade, studentId, episodeIds, undo);
      setNotice(r.errors.length ? r.errors.join(' ') : undo ? 'Verification removed.' : `Verified ${r.done.length} episode(s).`);
      await load();
    } catch (e) {
      setNotice(e instanceof Error ? e.message : 'Could not save.');
    } finally {
      setBusy(null);
    }
  };

  const exportCsv = () => {
    if (!data) return;
    downloadCsv(`exercises-${grade.replace(/\s+/g, '-')}.csv`, [
      ['Roll', 'Name', ...EXERCISE_MODULES.flatMap((m) => [`${m} practised (of ${data.episodesPerModule})`, `${m} teacher verified`, `${m} watched only`, `${m} current level`, `${m} levels opened`])],
      ...data.students.map((s) => [
        s.rollNumber,
        s.name,
        ...EXERCISE_MODULES.flatMap((m) => [s[m].practiced, s[m].verified, s[m].viewed, s[m].started ? LEVEL_LABEL[s[m].currentLevel] : 'Not started', (s.suitability[m] || []).join(' + ') || '-']),
      ]),
    ]);
  };

  const classes = grades && grades.length ? grades : ALL_GRADES;

  return (
    <section id="exercises-panel" className="mb-8 overflow-hidden rounded-3xl border border-emerald-200 bg-emerald-50/30 shadow-sm">
      <div className="flex flex-col gap-3 border-b border-emerald-100 bg-white px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-lg font-black text-stone-900">Exercises: Yoga & Karate</h2>
          <p className="text-xs text-stone-600">
            {EPISODES_PER_CLASS} episodes per module for {grade}. <b>Practised</b> = the child ticked the practice checklist; <b>verified</b> = you saw them do it; <b>watched</b> = watched only, not counted as practice.
          </p>
          {data?.publication && (
            <p className="mt-1 text-xs font-bold text-stone-700" role="status">
              Open to children:{' '}
              {EXERCISE_MODULES.map((m) => `${m === 'yoga' ? 'Yoga' : 'Karate'} ${data.publication![m].published} of ${data.publication![m].total}`).join(' · ')}
              {EXERCISE_MODULES.some((m) => data.publication![m].published < data.publication![m].total) &&
                ' — the others are waiting for a qualified instructor\'s review before children can use them.'}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div role="tablist" aria-label="Class" className="flex flex-wrap gap-1.5">
            {classes.map((g) => (
              <button
                key={g}
                type="button"
                role="tab"
                aria-selected={g === grade}
                onClick={() => {
                  setPage(1);
                  onSelectGrade(g);
                }}
                className={`rounded-xl px-3 py-1.5 text-xs font-black ${g === grade ? 'bg-emerald-600 text-white shadow' : 'border border-stone-200 bg-white text-stone-700 hover:border-emerald-300'}`}
              >
                {g}
              </button>
            ))}
          </div>
          <button type="button" onClick={exportCsv} disabled={!data} className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-xs font-black text-stone-700 disabled:opacity-50">
            <Download className="h-3.5 w-3.5" /> Excel
          </button>
        </div>
      </div>

      <div className="space-y-5 p-4 sm:p-5">
        {error && <p role="alert" className="rounded-xl bg-rose-50 px-4 py-2 text-sm font-bold text-rose-700">{error}</p>}
        {notice && <p role="status" className="rounded-xl bg-sky-50 px-4 py-2 text-sm font-bold text-sky-800">{notice}</p>}
        {!data && !error && (
          <p className="flex items-center gap-2 text-xs font-bold text-stone-500">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading {grade}…
          </p>
        )}

        {data && (
          <>
            <div className="grid gap-3 md:grid-cols-2">
              {EXERCISE_MODULES.map((m) => {
                const t = data.totals[m];
                return (
                  <div key={m} className="rounded-2xl border border-stone-200 bg-white p-4">
                    <h3 className="font-black text-stone-900">{MODULE_LABEL[m]}</h3>
                    <dl className="mt-2 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
                      <Stat label="Children started" value={`${t.studentsStarted} / ${data.students.length}`} />
                      <Stat label="Episodes practised" value={t.practised} />
                      <Stat label="Teacher verified" value={t.verified} />
                      <Stat label="Watched only" value={t.watchedOnly} />
                    </dl>
                    <p className="mt-2 text-xs text-stone-600">
                      Working in: {(['beginner', 'intermediate', 'advanced'] as ExerciseLevel[]).map((l) => `${LEVEL_LABEL[l]} ${t.levels[l]}`).join(' · ')}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-4">
              <h3 className="font-black text-stone-900">To check ({data.reviewTotal})</h3>
              <p className="text-xs text-stone-600">
                Children said they practised these. Verify only what you have seen the child do safely. ★ = the episode asks for a teacher's check.
              </p>
              {data.review.length === 0 ? (
                <p className="mt-2 text-sm text-stone-500">Nothing waiting.</p>
              ) : (
                <ul className="mt-3 divide-y divide-stone-100">
                  {data.review.map((r) => (
                    <li key={`${r.studentId}:${r.episodeId}`} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                      <span>
                        <b>{r.name}</b> <span className="text-stone-500">(roll {r.rollNumber})</span> · {MODULE_LABEL[r.module]} ep {r.number}: {r.title}{' '}
                        <span className="text-stone-500">· {LEVEL_LABEL[r.level]}</span>
                        {r.teacherReview && <span title="Teacher check asked for"> ★</span>}
                      </span>
                      <button
                        type="button"
                        disabled={!!busy}
                        onClick={() => void verify(r.studentId, [r.episodeId])}
                        className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-black text-white disabled:opacity-50"
                      >
                        ✓ I saw it — verify
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {data.pages > 1 && (
                <div className="mt-3 flex items-center gap-2 text-xs font-bold">
                  <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-lg border px-2 py-1 disabled:opacity-40">
                    ← Previous
                  </button>
                  Page {data.page} of {data.pages}
                  <button type="button" disabled={page >= data.pages} onClick={() => setPage(page + 1)} className="rounded-lg border px-2 py-1 disabled:opacity-40">
                    Next →
                  </button>
                </div>
              )}
            </div>

            <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white">
              <table className="w-full min-w-[720px] text-left text-sm">
                <caption className="sr-only">Exercise progress of each child in {grade}</caption>
                <thead className="bg-stone-50 text-xs uppercase text-stone-500">
                  <tr>
                    <th scope="col" className="px-3 py-2">Roll</th>
                    <th scope="col" className="px-3 py-2">Child</th>
                    {EXERCISE_MODULES.map((m) => (
                      <th key={m} scope="col" className="px-3 py-2">
                        {MODULE_LABEL[m]}: practised · verified · level
                      </th>
                    ))}
                    <th scope="col" className="px-3 py-2">
                      <span className="sr-only">Details</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {data.students.map((s) => (
                    <tr key={s.id}>
                      <td className="px-3 py-2 text-stone-500">{s.rollNumber}</td>
                      <td className="px-3 py-2 font-bold text-stone-800">
                        {s.avatar} {s.name}
                        {s.waiting > 0 && <span className="ml-1 rounded-full bg-amber-100 px-1.5 text-xs text-amber-900">{s.waiting} to check</span>}
                      </td>
                      {EXERCISE_MODULES.map((m) => (
                        <td key={m} className="px-3 py-2">
                          <span className="font-black">{s[m].practiced}</span>/{s[m].total} · {s[m].verified} ·{' '}
                          {s[m].started ? LEVEL_LABEL[s[m].currentLevel] : <span className="text-stone-400">not started</span>}
                          {(s.suitability[m] || []).length > 0 && <span className="ml-1 text-xs text-emerald-700">(opened: {(s.suitability[m] || []).join(', ')})</span>}
                        </td>
                      ))}
                      <td className="px-3 py-2 text-right">
                        <button type="button" onClick={() => setOpenId(s.id)} className="rounded-xl border border-stone-200 px-3 py-1 text-xs font-black text-stone-700 hover:border-emerald-400">
                          Details
                        </button>
                      </td>
                    </tr>
                  ))}
                  {data.students.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-3 py-4 text-center text-stone-500">
                        No children in {grade} yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {openId && <ChildDrawer grade={grade} studentId={openId} onClose={() => setOpenId(null)} onChanged={load} verify={verify} busy={busy} />}
    </section>
  );
};

const Stat: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div className="rounded-xl bg-stone-50 p-2">
    <dt className="text-[11px] font-bold text-stone-500">{label}</dt>
    <dd className="text-lg font-black text-stone-900">{value}</dd>
  </div>
);

const ChildDrawer: React.FC<{
  grade: string;
  studentId: string;
  onClose: () => void;
  onChanged: () => Promise<void>;
  verify: (studentId: string, ids: string[], undo?: boolean) => Promise<void>;
  busy: string | null;
}> = ({ grade, studentId, onClose, onChanged, verify, busy }) => {
  const [detail, setDetail] = useState<StudentExercises | null>(null);
  const [error, setError] = useState('');
  const [module, setModule] = useState<ExerciseModule>('yoga');
  const [selected, setSelected] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      setDetail(await classExercisesApi.student(grade, studentId));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load.');
    }
  }, [grade, studentId]);
  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const setLevels = async (levels: ExerciseLevel[]) => {
    setSaving(true);
    const before = detail;
    // Shown at once; put back if the save fails.
    setDetail((d) => (d ? { ...d, suitability: { ...d.suitability, [module]: levels } } : d));
    try {
      await classExercisesApi.suitability(grade, [studentId], module, levels);
      await Promise.all([load(), onChanged()]);
    } catch (e) {
      setDetail(before);
      setError(e instanceof Error ? e.message : 'Could not save.');
    } finally {
      setSaving(false);
    }
  };

  const doVerify = async (ids: string[], undo = false) => {
    await verify(studentId, ids, undo);
    setSelected([]);
    await load();
  };

  const opened = detail?.suitability[module] || [];
  const rows = detail?.episodes[module] || [];
  const verifiable = (s: ProgressStatus) => s !== 'teacher_verified';

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/30" onClick={onClose}>
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="ex-drawer-title"
        onClick={(e) => e.stopPropagation()}
        className="h-full w-full max-w-2xl overflow-y-auto bg-white p-5 shadow-xl"
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id="ex-drawer-title" className="text-xl font-black text-stone-900">
            {detail ? `${detail.student.avatar} ${detail.student.name}` : 'Loading…'}
          </h2>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-full p-1 hover:bg-stone-100">
            <X className="h-5 w-5" />
          </button>
        </div>
        {error && <p role="alert" className="mt-2 rounded-xl bg-rose-50 px-3 py-2 text-sm font-bold text-rose-700">{error}</p>}
        <div role="tablist" aria-label="Module" className="mt-4 flex gap-2">
          {EXERCISE_MODULES.map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={m === module}
              onClick={() => {
                setModule(m);
                setSelected([]);
              }}
              className={`rounded-xl px-3 py-1.5 text-sm font-black ${m === module ? 'bg-emerald-600 text-white' : 'border border-stone-200 text-stone-700'}`}
            >
              {MODULE_LABEL[m]}
            </button>
          ))}
        </div>

        {detail && (
          <>
            <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-sm">
              <p className="font-black text-stone-900">Levels you have opened for {first(detail.student.name)}</p>
              <p className="text-xs text-stone-600">
                Beginner is always open. Intermediate also opens by itself after 5 Beginner episodes are practised. Advanced opens only when you
                choose it here <b>and</b> 5 Intermediate episodes are practised, and is done with an adult or trained instructor present.
              </p>
              <div className="mt-2 flex flex-wrap gap-3">
                {(['intermediate', 'advanced'] as ExerciseLevel[]).map((l) => (
                  <label key={l} className="inline-flex items-center gap-2 font-bold">
                    <input
                      type="checkbox"
                      disabled={saving}
                      checked={opened.includes(l)}
                      onChange={(e) =>
                        // Advanced includes Intermediate; closing Intermediate closes Advanced too.
                        void setLevels(
                          e.target.checked
                            ? l === 'advanced'
                              ? ['intermediate', 'advanced']
                              : [...new Set([...opened, l])]
                            : l === 'intermediate'
                              ? []
                              : opened.filter((x) => x !== l),
                        )
                      }
                      className="h-5 w-5 accent-emerald-600"
                    />
                    {LEVEL_LABEL[l]}
                  </label>
                ))}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={!selected.length || !!busy}
                onClick={() => void doVerify(selected)}
                className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-black text-white disabled:opacity-40"
              >
                ✓ Verify selected ({selected.length})
              </button>
              <span className="text-xs text-stone-500">Tick episodes you have seen {first(detail.student.name)} do safely.</span>
            </div>

            <ul className="mt-3 divide-y divide-stone-100 rounded-2xl border border-stone-200">
              {rows.map((r) => (
                <li key={r.episodeId} className="flex flex-wrap items-center gap-2 px-3 py-2 text-sm">
                  {verifiable(r.status) ? (
                    <input
                      type="checkbox"
                      aria-label={`Select episode ${r.number}`}
                      checked={selected.includes(r.episodeId)}
                      onChange={(e) => setSelected(e.target.checked ? [...selected, r.episodeId] : selected.filter((x) => x !== r.episodeId))}
                      className="h-4 w-4 accent-emerald-600"
                    />
                  ) : (
                    <span className="w-4" />
                  )}
                  <span className="w-8 text-stone-500">{r.number}</span>
                  <span className="min-w-0 flex-1">
                    <span className="font-bold text-stone-800">{r.title}</span>
                    <span className="block text-xs text-stone-500">
                      {LEVEL_LABEL[r.level]}
                      {r.supervision !== 'self' && ` · with ${r.supervision === 'instructor' ? 'trained instructor' : 'an adult'}`}
                      {r.teacherReview && ' · ★ teacher check'}
                      {r.status === 'in_progress' && ` · step ${r.step} of ${r.totalSteps - 1}`}
                      {r.verifiedByName && ` · verified by ${r.verifiedByName}`}
                    </span>
                  </span>
                  <StatusChip status={r.status} lang="English" />
                  {r.status === 'teacher_verified' && (
                    <button type="button" disabled={!!busy} onClick={() => void doVerify([r.episodeId], true)} className="text-xs font-bold text-stone-500 underline">
                      Undo
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </>
        )}
      </aside>
    </div>
  );
};

export default ExercisesPanel;
