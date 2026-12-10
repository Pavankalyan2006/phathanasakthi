// Teacher Dashboard panel: Human Body Explorer class progress & quiz scores for assigned students.

import React, { useEffect, useState } from 'react';
import { RefreshCw, Award, BookOpen } from 'lucide-react';
import { SECTION_CARDS, SECTION_IDS } from '../../data/humanBody';
import { humanBodyApi, type TeacherHumanBodyStudentRow } from '../../services/humanBodyApi';
import { HumanBodyIcon } from '../humanBody/HumanBodyIcon';

interface Props {
  grade: string;
}

export const HumanBodyTeacherPanel: React.FC<Props> = ({ grade }) => {
  const [rows, setRows] = useState<TeacherHumanBodyStudentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    if (!grade) return;
    setLoading(true);
    setError(null);
    try {
      const res = await humanBodyApi.teacherGradeReport(grade);
      setRows(res.students || []);
    } catch (e: any) {
      setError(e?.message || 'Could not load Human Body Explorer progress.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [grade]);

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <HumanBodyIcon size={30} />
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              Human Body Explorer — {grade}
            </h3>
            <p className="text-xs text-slate-500">
              Student exploration progress, sections completed, and 10-question quiz scores across all 6 modules.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800">
          {error}
        </div>
      )}

      {loading ? (
        <p className="py-8 text-center text-sm font-semibold text-slate-500">Loading student progress...</p>
      ) : rows.length === 0 ? (
        <div className="rounded-xl border border-slate-100 bg-slate-50 p-6 text-center text-sm text-slate-600">
          No student records found for {grade} yet.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                <th className="py-2.5 pr-3">Student</th>
                <th className="px-2 py-2.5">Overall</th>
                <th className="px-2 py-2.5">Sections</th>
                <th className="px-2 py-2.5">Parts / Organs</th>
                <th className="px-2 py-2.5">Quizzes Passed</th>
                {SECTION_CARDS.map((c) => (
                  <th key={c.id} className="px-2 py-2.5 text-center">
                    {c.title.English.split(' ')[0]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => (
                <tr key={r.studentId} className="hover:bg-slate-50/80">
                  <td className="py-2.5 pr-3 font-bold text-slate-900">{r.studentName}</td>
                  <td className="px-2 py-2.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 font-extrabold text-sky-800">
                      {r.overallPercent}%
                    </span>
                  </td>
                  <td className="px-2 py-2.5 font-semibold text-slate-700">
                    <span className="inline-flex items-center gap-1">
                      <BookOpen className="h-3.5 w-3.5 text-slate-400" />
                      {r.sectionsCompleted} / 6
                    </span>
                  </td>
                  <td className="px-2 py-2.5 font-semibold text-slate-700">
                    {r.partsStudiedCount} ext · {r.organsLearnedCount} org · {r.systemsCompletedCount} sys
                  </td>
                  <td className="px-2 py-2.5 font-bold text-emerald-700">
                    <span className="inline-flex items-center gap-1">
                      <Award className="h-3.5 w-3.5" />
                      {r.quizzesPassed} / 6
                      {r.averageQuizPercent !== null ? ` (${r.averageQuizPercent}%)` : ''}
                    </span>
                  </td>
                  {SECTION_IDS.map((sec) => {
                    const best = r.quizBestByCategory[sec];
                    return (
                      <td key={sec} className="px-2 py-2.5 text-center font-bold">
                        {best !== null ? (
                          <span
                            className={`rounded-md px-1.5 py-0.5 ${
                              best >= 6 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {best}/10
                          </span>
                        ) : (
                          <span className="text-slate-300">—</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
