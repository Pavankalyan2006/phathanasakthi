import React, { useCallback, useEffect, useState } from 'react';
import { Eye, Lock, Plus, ShieldCheck } from 'lucide-react';
import {
  AP_OBSERVATION_FRAMEWORK_META,
  AP_OBSERVATION_INDICATORS,
  summarizeObservation,
  type ClassroomObservationRecord,
  type ObservationRating,
} from '../../data/apObservations';
import { ALL_GRADES } from '../../data/grades';
import { backendApi } from '../../services/backendApi';
import { downloadCsv } from '../../services/csv';

const RATING_LABELS: Record<ObservationRating, string> = {
  not_observed: 'Not Observed',
  emerging: 'Emerging',
  practicing: 'Practicing',
  strong: 'Strong',
};

const DOMAINS = [
  'Planning & Readiness',
  'Pedagogy & Engagement',
  'Foundational & Subject Rigor',
  'Environment, Safety & Inclusivity',
] as const;

export const ApObservationsPanel: React.FC<{ defaultGrade?: string }> = ({ defaultGrade = 'Class 1' }) => {
  const [records, setRecords] = useState<ClassroomObservationRecord[]>([]);
  const [grade, setGrade] = useState(defaultGrade);
  const [subject, setSubject] = useState('Telugu');
  const [observedTeacherName, setObservedTeacherName] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [ratings, setRatings] = useState<Record<string, ObservationRating>>(() =>
    Object.fromEntries(AP_OBSERVATION_INDICATORS.map((i) => [i.id, 'practicing']))
  );
  const [strengths, setStrengths] = useState('');
  const [supportActions, setSupportActions] = useState('');
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [showForm, setShowForm] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await backendApi.school.observations();
      setRecords(res.records);
    } catch {
      // Unauthenticated preview or empty list
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (observedTeacherName.trim().length < 2) return;
    setSaving(true);
    setStatusMsg('');
    try {
      const res = await backendApi.school.saveObservation({
        grade,
        subject,
        observedTeacherName: observedTeacherName.trim(),
        date,
        ratings,
        strengths: strengths.trim(),
        supportActions: supportActions.trim(),
      });
      setRecords((prev) => [res.record, ...prev]);
      setObservedTeacherName('');
      setStrengths('');
      setSupportActions('');
      setShowForm(false);
      setStatusMsg('Classroom observation saved privately to this school.');
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Could not save classroom observation.');
    } finally {
      setSaving(false);
    }
  };

  const exportCsv = () => {
    downloadCsv(`ap-school-observations-${new Date().toISOString().slice(0, 10)}.csv`, [
      ['Date', 'Grade', 'Subject', 'Observed Teacher', 'Observer', 'Strong', 'Practicing', 'Emerging', 'Strengths', 'Support Actions'],
      ...records.map((r) => {
        const s = summarizeObservation(r.ratings);
        return [r.date, r.grade, r.subject, r.observedTeacherName, r.observerName, s.strong, s.practicing, s.emerging, r.strengths, r.supportActions];
      }),
    ]);
  };

  return (
    <div id="ap-observations-panel" className="space-y-5">
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-amber-200 px-2.5 py-0.5 text-[10px] font-black uppercase text-amber-950">
                Pathana Shakthi Supplementary Framework
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-stone-700 ring-1 ring-amber-200">
                <Lock className="h-3 w-3 text-rose-600" /> Staff-Only Mentoring
              </span>
            </div>
            <h2 className="text-lg font-black text-stone-900">{AP_OBSERVATION_FRAMEWORK_META.title}</h2>
            <p className="text-xs text-stone-700">{AP_OBSERVATION_FRAMEWORK_META.pendingNote}</p>
            <p className="text-[11px] font-bold text-rose-800">{AP_OBSERVATION_FRAMEWORK_META.privacyRule}</p>
          </div>
          <div className="flex gap-2">
            {records.length > 0 && (
              <button
                type="button"
                onClick={exportCsv}
                className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-black text-stone-700"
              >
                Export CSV
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-3.5 py-2 text-xs font-black text-white"
            >
              <Plus className="h-3.5 w-3.5" /> {showForm ? 'Close Form' : 'New Observation'}
            </button>
          </div>
        </div>
      </div>

      {statusMsg && (
        <p className="flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800">
          <ShieldCheck className="h-4 w-4" /> {statusMsg}
        </p>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <h3 className="text-sm font-black text-stone-900">Record Classroom Observation (20 Indicators)</h3>
          <div className="grid gap-3 sm:grid-cols-4">
            <div>
              <label className="block text-[11px] font-bold text-stone-700">Teacher Observed</label>
              <input
                type="text"
                required
                value={observedTeacherName}
                onChange={(e) => setObservedTeacherName(e.target.value)}
                placeholder="Teacher full name"
                className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-1.5 text-xs font-bold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-stone-700">Class</label>
              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-1.5 text-xs font-bold"
              >
                {ALL_GRADES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-stone-700">Subject</label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-1.5 text-xs font-bold"
              >
                {['Telugu', 'English', 'Maths', 'EVS / Science', 'Social', 'Hindi'].map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-stone-700">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-1.5 text-xs font-bold"
              />
            </div>
          </div>

          <div className="space-y-4">
            {DOMAINS.map((domain) => (
              <div key={domain} className="rounded-xl border border-stone-200 bg-stone-50/50 p-3">
                <h4 className="mb-2 text-xs font-black text-stone-800">{domain}</h4>
                <div className="space-y-2">
                  {AP_OBSERVATION_INDICATORS.filter((i) => i.domain === domain).map((ind) => (
                    <div key={ind.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white p-2 ring-1 ring-stone-100">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-stone-900">{ind.label}</p>
                        <p className="text-[11px] text-stone-500">{ind.prompt}</p>
                      </div>
                      <select
                        aria-label={ind.label}
                        value={ratings[ind.id] || 'not_observed'}
                        onChange={(e) => setRatings((prev) => ({ ...prev, [ind.id]: e.target.value as ObservationRating }))}
                        className="rounded-lg border border-stone-200 bg-stone-50 px-2 py-1 text-xs font-bold"
                      >
                        {(['strong', 'practicing', 'emerging', 'not_observed'] as ObservationRating[]).map((r) => (
                          <option key={r} value={r}>
                            {RATING_LABELS[r]}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] font-bold text-stone-700">Observed Strengths</label>
              <textarea
                rows={2}
                value={strengths}
                onChange={(e) => setStrengths(e.target.value)}
                placeholder="Strong student choral reading & bilingual board notes"
                className="mt-1 w-full rounded-xl border border-stone-200 p-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-stone-700">Mentoring / Support Action</label>
              <textarea
                rows={2}
                value={supportActions}
                onChange={(e) => setSupportActions(e.target.value)}
                placeholder="Share flashcards TLM for beginning readers next week"
                className="mt-1 w-full rounded-xl border border-stone-200 p-2 text-xs"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving || observedTeacherName.trim().length < 2}
            className="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-black text-white disabled:opacity-50"
          >
            {saving ? 'Saving Observation…' : 'Save Private Mentoring Observation'}
          </button>
        </form>
      )}

      {/* Existing Observations List */}
      <div className="rounded-2xl border border-stone-200 bg-white p-4">
        <h3 className="mb-3 flex items-center gap-1.5 text-sm font-black text-stone-900">
          <Eye className="h-4 w-4 text-sky-600" /> Recorded Mentoring Observations ({records.length})
        </h3>
        {records.length === 0 ? (
          <p className="text-xs text-stone-500">
            No classroom observations recorded yet. Click “New Observation” to log constructive mentoring notes (never public or used for rankings).
          </p>
        ) : (
          <div className="space-y-2.5">
            {records.map((r) => {
              const s = summarizeObservation(r.ratings);
              return (
                <div key={r.id} className="rounded-xl border border-stone-200 bg-stone-50/50 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-black text-stone-900">
                      {r.observedTeacherName} · {r.grade} ({r.subject})
                    </p>
                    <span className="text-[11px] font-bold text-stone-500">
                      {r.date} · By {r.observerName}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] font-bold text-stone-700">
                    Strong: {s.strong} · Practicing: {s.practicing} · Emerging: {s.emerging} (of 20 indicators)
                  </p>
                  {r.strengths && <p className="mt-1 text-xs text-stone-700">✅ {r.strengths}</p>}
                  {r.supportActions && <p className="text-xs text-sky-800">👉 Support: {r.supportActions}</p>}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
