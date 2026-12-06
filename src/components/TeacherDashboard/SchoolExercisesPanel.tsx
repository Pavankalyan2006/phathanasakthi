import React, { useCallback, useEffect, useState } from 'react';
import { Download, Loader2 } from 'lucide-react';
import { ExerciseLevel } from '../../data/exercises/types';
import { SchoolExercises, schoolExercisesApi } from '../../services/exercisesApi';
import { downloadCsv } from '../../services/csv';
import { BarList, ColumnChart } from './charts';
import { todayLocal } from '../../services/exerciseDay';

// Headmaster / superadmin roll-up of Yoga and Karate for the school: by class,
// by teacher, by level and by week, for a date range. Counts only, no child
// names (each class teacher sees their own children in their Exercises tab).

const LEVELS: ExerciseLevel[] = ['beginner', 'intermediate', 'advanced'];
const LEVEL_LABEL: Record<ExerciseLevel, string> = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' };
const daysAgo = (n: number) => todayLocal(new Date(Date.now() - n * 86_400_000));

export const SchoolExercisesPanel: React.FC<{ schoolId?: string; onOpenClass?: (grade: string) => void }> = ({ schoolId, onOpenClass }) => {
  const [from, setFrom] = useState(daysAgo(29));
  const [to, setTo] = useState(todayLocal());
  const [module, setModule] = useState<'all' | 'yoga' | 'karate'>('all');
  const [data, setData] = useState<SchoolExercises | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setData(await schoolExercisesApi.report({ from, to, module, schoolId }));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load the report.');
    } finally {
      setLoading(false);
    }
  }, [from, to, module, schoolId]);

  useEffect(() => {
    void load();
  }, [load]);

  const exportCsv = () => {
    if (!data) return;
    downloadCsv(`exercises-school-${data.from}-to-${data.to}.csv`, [
      ['Class', 'Children', 'Active in range', 'Episodes practised', 'Teacher verified', 'Watched only', 'Beginner', 'Intermediate', 'Advanced', '% of catalogue practised to date'],
      ...data.byClass.map((c) => [c.grade, c.students, c.activeStudents, c.practised, c.verified, c.watchedOnly, c.levels.beginner, c.levels.intermediate, c.levels.advanced, c.percentPractisedToDate]),
      [],
      ['Teacher', 'Classes', 'Children', 'Practised in their classes', 'Verifications made'],
      ...data.byTeacher.map((t) => [t.name, t.grades.join(' '), t.students, t.practisedInClasses, t.verificationsMade]),
    ]);
  };

  return (
    <section id="school-exercises" className="mb-8 overflow-hidden rounded-3xl border border-emerald-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-emerald-100 px-5 py-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="text-lg font-black text-stone-900">Exercises across the school</h2>
          <p className="text-xs text-stone-600">
            Yoga and Karate, 50 episodes per class each. <b>Practised</b> = first practised (or verified) in the dates chosen; <b>watched only</b> is not
            counted as practice.
          </p>
        </div>
        <div className="flex flex-wrap items-end gap-2 text-xs font-bold text-stone-700">
          <label className="flex flex-col">
            From
            <input type="date" value={from} max={to} onChange={(e) => setFrom(e.target.value)} className="rounded-lg border border-stone-300 px-2 py-1" />
          </label>
          <label className="flex flex-col">
            To
            <input type="date" value={to} min={from} max={todayLocal()} onChange={(e) => setTo(e.target.value)} className="rounded-lg border border-stone-300 px-2 py-1" />
          </label>
          <label className="flex flex-col">
            Module
            <select value={module} onChange={(e) => setModule(e.target.value as any)} className="rounded-lg border border-stone-300 px-2 py-1">
              <option value="all">Yoga + Karate</option>
              <option value="yoga">Yoga</option>
              <option value="karate">Karate</option>
            </select>
          </label>
          <button type="button" onClick={exportCsv} disabled={!data} className="inline-flex items-center gap-1 rounded-lg border border-stone-300 px-3 py-1.5 disabled:opacity-50">
            <Download className="h-3.5 w-3.5" /> Excel
          </button>
        </div>
      </div>

      <div className="space-y-5 p-4 sm:p-5">
        {error && <p role="alert" className="rounded-xl bg-rose-50 px-4 py-2 text-sm font-bold text-rose-700">{error}</p>}
        {loading && !data && (
          <p className="flex items-center gap-2 text-xs font-bold text-stone-500">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading…
          </p>
        )}
        {data && (
          <>
            {data.publication && (
              <p className="rounded-xl bg-sky-50 px-4 py-2 text-xs font-bold text-sky-900" role="status">
                Curriculum review (Classes 1-10):{' '}
                {(['yoga', 'karate'] as const)
                  .map((m) => {
                    const c = data.publication![m];
                    return `${m === 'yoga' ? 'Yoga' : 'Karate'}: ${c.published} of ${c.total} published, ${c.approved} reviewed, ${c.awaiting_review} awaiting review, ${c.changes_requested} changes requested`;
                  })
                  .join(' · ')}
              </p>
            )}
            {data.truncated && <p className="rounded-xl bg-amber-50 px-4 py-2 text-xs font-bold text-amber-900">Very large school: only the first 50,000 progress records were counted.</p>}
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              <Stat label="Children" value={data.totals.students} />
              <Stat label="Active in range" value={data.totals.activeStudents} />
              <Stat label="Episodes practised" value={data.totals.practised} />
              <Stat label="Teacher verified" value={data.totals.verified} />
              <Stat label="Watched only" value={data.totals.watchedOnly} />
            </dl>

            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-2xl border border-stone-200 p-4">
                <h3 className="text-sm font-black text-stone-900">Practised per week</h3>
                <ColumnChart
                  ariaLabel="Episodes practised per week"
                  data={data.weekly.map((w) => ({
                    label: w.week.slice(5),
                    value: w.practised,
                    tip: [`Week of ${w.week}`, `${w.practised} practised`, `${w.watched} watched only`, `${w.verified} verified`, `${w.activeStudents} children`],
                  }))}
                />
              </div>
              <div className="rounded-2xl border border-stone-200 p-4">
                <h3 className="text-sm font-black text-stone-900">Practised by level</h3>
                <BarList rows={LEVELS.map((l) => ({ label: LEVEL_LABEL[l], value: data.totals.levels[l] }))} />
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-stone-200">
              <table className="w-full min-w-[720px] text-left text-sm">
                <caption className="px-3 pt-3 text-left text-sm font-black text-stone-900">By class</caption>
                <thead className="bg-stone-50 text-xs uppercase text-stone-500">
                  <tr>
                    <th scope="col" className="px-3 py-2">Class</th>
                    <th scope="col" className="px-3 py-2">Children</th>
                    <th scope="col" className="px-3 py-2">Active</th>
                    <th scope="col" className="px-3 py-2">Practised</th>
                    <th scope="col" className="px-3 py-2">Verified</th>
                    <th scope="col" className="px-3 py-2">Watched only</th>
                    <th scope="col" className="px-3 py-2">B / I / A</th>
                    <th scope="col" className="px-3 py-2">Catalogue practised to date</th>
                    {onOpenClass && <th scope="col" className="px-3 py-2"><span className="sr-only">Open</span></th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {data.byClass.map((c) => (
                    <tr key={c.grade}>
                      <th scope="row" className="px-3 py-2 font-black text-stone-800">{c.grade}</th>
                      <td className="px-3 py-2">{c.students}</td>
                      <td className="px-3 py-2">{c.activeStudents}</td>
                      <td className="px-3 py-2 font-bold">{c.practised}</td>
                      <td className="px-3 py-2">{c.verified}</td>
                      <td className="px-3 py-2">{c.watchedOnly}</td>
                      <td className="px-3 py-2">
                        {c.levels.beginner} / {c.levels.intermediate} / {c.levels.advanced}
                      </td>
                      <td className="px-3 py-2">{c.percentPractisedToDate}%</td>
                      {onOpenClass && (
                        <td className="px-3 py-2 text-right">
                          <button type="button" onClick={() => onOpenClass(c.grade)} className="rounded-lg border border-stone-200 px-2 py-1 text-xs font-black">
                            Open class
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                  {data.byClass.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-3 py-4 text-center text-stone-500">No children in this school yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-stone-200">
              <table className="w-full min-w-[560px] text-left text-sm">
                <caption className="px-3 pt-3 text-left text-sm font-black text-stone-900">By teacher</caption>
                <thead className="bg-stone-50 text-xs uppercase text-stone-500">
                  <tr>
                    <th scope="col" className="px-3 py-2">Teacher</th>
                    <th scope="col" className="px-3 py-2">Classes</th>
                    <th scope="col" className="px-3 py-2">Children</th>
                    <th scope="col" className="px-3 py-2">Practised in their classes</th>
                    <th scope="col" className="px-3 py-2">Verifications made</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {data.byTeacher.map((t) => (
                    <tr key={t.name + t.grades.join()}>
                      <th scope="row" className="px-3 py-2 font-bold text-stone-800">{t.name}</th>
                      <td className="px-3 py-2">{t.grades.join(', ') || '—'}</td>
                      <td className="px-3 py-2">{t.students}</td>
                      <td className="px-3 py-2">{t.practisedInClasses}</td>
                      <td className="px-3 py-2">{t.verificationsMade}</td>
                    </tr>
                  ))}
                  {data.byTeacher.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-3 py-4 text-center text-stone-500">No teacher accounts in this school.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </section>
  );
};

const Stat: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div className="rounded-2xl border border-stone-200 bg-stone-50 p-3">
    <dt className="text-[10px] font-black uppercase tracking-wider text-stone-500">{label}</dt>
    <dd className="text-2xl font-black text-stone-900">{value}</dd>
  </div>
);

export default SchoolExercisesPanel;
