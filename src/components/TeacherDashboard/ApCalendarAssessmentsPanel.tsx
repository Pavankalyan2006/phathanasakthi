import React, { useCallback, useEffect, useState } from 'react';
import { CalendarDays, CheckCircle2, ClipboardCheck, Loader2, Plus, Sparkles } from 'lucide-react';
import {
  AP_ACADEMIC_YEAR_SUMMARIES,
  AP_STATE_CALENDAR_EVENTS,
  dayCalendarStatus,
  mergeCalendarEvents,
  type ApCalendarEvent,
} from '../../data/apAcademicCalendar';
import {
  AP_ASSESSMENT_TEMPLATES,
  BSE_AP_SSC_BLUEPRINTS,
  ITEM_KIND_LABELS,
  assessmentsForGrade,
} from '../../data/apAssessments';
import { getActiveAcademicYearConfig } from '../../data/stateConfig';
import { backendApi } from '../../services/backendApi';
import { ALL_GRADES } from '../../data/grades';

export const ApCalendarAssessmentsPanel: React.FC<{ grade: string; onSelectGrade: (g: string) => void }> = ({
  grade,
  onSelectGrade,
}) => {
  const activeYear = getActiveAcademicYearConfig().id;
  const [academicYear, setAcademicYear] = useState(activeYear);
  const [events, setEvents] = useState<ApCalendarEvent[]>(() => mergeCalendarEvents(activeYear));
  const [checkDate, setCheckDate] = useState(() => {
    const d = new Date();
    // Default sample check date or today
    return d.toISOString().slice(0, 10);
  });
  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [loadingEvents, setLoadingEvents] = useState(false);

  const loadEvents = useCallback(async (year: string) => {
    setLoadingEvents(true);
    try {
      const res = await backendApi.school.apEvents(year);
      setEvents(res.events);
    } catch {
      setEvents(mergeCalendarEvents(year, []));
    } finally {
      setLoadingEvents(false);
    }
  }, []);

  useEffect(() => {
    void loadEvents(academicYear);
  }, [academicYear, loadEvents]);

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 3) return;
    setSaving(true);
    setFeedback('');
    try {
      const res = await backendApi.school.addApEvent({
        title: title.trim(),
        startDate,
        academicYear,
        notes: notes.trim() || undefined,
      });
      setEvents((prev) => [...prev, res.event].sort((a, b) => a.startDate.localeCompare(b.startDate)));
      setTitle('');
      setNotes('');
      setFeedback('School custom calendar event added (official AP state dates remain read-only).');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Could not save event.');
    } finally {
      setSaving(false);
    }
  };

  const summary = AP_ACADEMIC_YEAR_SUMMARIES[academicYear] || AP_ACADEMIC_YEAR_SUMMARIES['2026-27'];
  const dayCheck = dayCalendarStatus(checkDate, academicYear, events.filter((e) => e.scope === 'school_local'));
  const gradeAssessments = assessmentsForGrade(grade);

  return (
    <div id="ap-calendar-assessments" className="space-y-6">
      {/* Calendar Header & No Bag Day Checker */}
      <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-amber-600" />
              <h2 className="text-lg font-black text-stone-900">Andhra Pradesh Academic Calendar ({academicYear})</h2>
            </div>
            <p className="mt-0.5 text-xs text-stone-600">
              Official CSE AP / SCERT AP schedule ({summary.workingDays} working days · {summary.holidays} holidays · Reopening{' '}
              {summary.reopeningDate}). {summary.noBagDayPolicy}
            </p>
          </div>
          <div className="flex gap-1.5">
            {(['2026-27', '2025-26'] as const).map((yr) => (
              <button
                key={yr}
                type="button"
                onClick={() => setAcademicYear(yr)}
                className={`rounded-xl px-3 py-1.5 text-xs font-black ${
                  academicYear === yr ? 'bg-stone-900 text-white' : 'border border-stone-200 bg-stone-50 text-stone-700'
                }`}
              >
                {yr}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-3 sm:grid-cols-[auto_1fr] sm:items-center">
          <div className="flex items-center gap-2">
            <label htmlFor="ap-day-check" className="text-xs font-black text-amber-950">
              Check Date / No Bag Day:
            </label>
            <input
              id="ap-day-check"
              type="date"
              value={checkDate}
              onChange={(e) => setCheckDate(e.target.value)}
              className="rounded-lg border border-amber-300 bg-white px-2.5 py-1 text-xs font-bold"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            {dayCheck.isSunday && <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-rose-800">Sunday Holiday</span>}
            {dayCheck.isVacation && <span className="rounded-full bg-amber-200 px-2.5 py-0.5 text-amber-950">Vacation Window</span>}
            {dayCheck.isNoBagDay && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-emerald-900">
                <Sparkles className="h-3.5 w-3.5" /> No Bag Day Saturday (Creative, Yoga &amp; Joyful Activities)
              </span>
            )}
            {!dayCheck.isSunday && !dayCheck.isVacation && !dayCheck.isNoBagDay && (
              <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-sky-900">Regular Working Day</span>
            )}
            {dayCheck.events.map((ev) => (
              <span key={ev.id} className="rounded-full bg-white px-2.5 py-0.5 text-stone-700 ring-1 ring-stone-200">
                {ev.title}
              </span>
            ))}
          </div>
        </div>

        {/* Merged Calendar Events */}
        <div className="mt-4 grid gap-4 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-8">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black uppercase tracking-wider text-stone-500">State &amp; School Schedule</h3>
              {loadingEvents && <Loader2 className="h-3.5 w-3.5 animate-spin text-stone-400" />}
            </div>
            <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
              {events.map((ev) => (
                <div key={ev.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-200 bg-stone-50/50 px-3 py-2">
                  <div>
                    <p className="text-xs font-black text-stone-900">
                      {ev.title}{' '}
                      {ev.nativeTitle && <span className="font-semibold text-stone-500">({ev.nativeTitle})</span>}
                    </p>
                    <p className="text-[11px] text-stone-600">
                      {ev.startDate}
                      {ev.endDate !== ev.startDate ? ` → ${ev.endDate}` : ''}
                      {ev.notes ? ` · ${ev.notes}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] font-bold">
                    <span
                      className={`rounded-full px-2 py-0.5 ${
                        ev.scope === 'state_ap' ? 'bg-indigo-100 text-indigo-800' : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {ev.scope === 'state_ap' ? 'Official AP (Read-Only)' : 'Local School'}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 ${
                        ev.verificationStatus === 'verified_official'
                          ? 'bg-emerald-50 text-emerald-700'
                          : ev.verificationStatus === 'pending_verification'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-stone-200 text-stone-700'
                      }`}
                    >
                      {ev.verificationStatus === 'verified_official'
                        ? 'Verified'
                        : ev.verificationStatus === 'pending_verification'
                          ? 'Pending Verification'
                          : 'Supplementary'}
                    </span>
                  </div>
                </div>
              ))}
              {events.length === 0 && (
                <p className="text-xs text-stone-500">No events listed for {academicYear}.</p>
              )}
            </div>
          </div>

          {/* Local School Event Adder */}
          <form onSubmit={handleAddEvent} className="space-y-2.5 rounded-xl border border-stone-200 bg-stone-50 p-3.5 lg:col-span-4">
            <h3 className="flex items-center gap-1.5 text-xs font-black text-stone-900">
              <Plus className="h-3.5 w-3.5 text-emerald-600" /> Add Local School Event
            </h3>
            <p className="text-[11px] text-stone-500">Adds a school-specific PTM, sports day, or club day alongside official AP state dates.</p>
            <div>
              <label htmlFor="local-ev-title" className="block text-[11px] font-bold text-stone-700">
                Event Title
              </label>
              <input
                id="local-ev-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Saturday No Bag Day Reading Fair"
                required
                className="mt-0.5 w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs"
              />
            </div>
            <div>
              <label htmlFor="local-ev-date" className="block text-[11px] font-bold text-stone-700">
                Date
              </label>
              <input
                id="local-ev-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
                className="mt-0.5 w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs"
              />
            </div>
            <div>
              <label htmlFor="local-ev-notes" className="block text-[11px] font-bold text-stone-700">
                Notes (optional)
              </label>
              <input
                id="local-ev-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Classes 1–5 parents invited"
                className="mt-0.5 w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs"
              />
            </div>
            <button
              type="submit"
              disabled={saving || title.trim().length < 3}
              className="w-full rounded-xl bg-stone-900 px-3 py-2 text-xs font-black text-white disabled:opacity-50"
            >
              {saving ? 'Saving…' : 'Add to School Calendar'}
            </button>
            {feedback && (
              <p className="flex items-start gap-1 text-[11px] font-bold text-emerald-700">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {feedback}
              </p>
            )}
          </form>
        </div>
      </section>

      {/* AP Assessment Engine & BSE AP SSC Blueprints */}
      <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-black text-stone-900">
              <ClipboardCheck className="h-5 w-5 text-sky-600" /> AP Assessment Blueprints (CBA · FA · SA · SSC)
            </h2>
            <p className="text-xs text-stone-600">Select a class to view Samagra Shiksha AP, SCERT AP, and BSE AP SSC assessment structures.</p>
          </div>
          <select
            aria-label="Filter assessments by class"
            value={grade}
            onChange={(e) => onSelectGrade(e.target.value)}
            className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-black"
          >
            {ALL_GRADES.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {gradeAssessments.map((t) => (
            <div key={t.id} className="rounded-xl border border-stone-200 bg-stone-50/50 p-3.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-black uppercase text-sky-700">{t.authority}</span>
                  <h3 className="text-sm font-black text-stone-900">{t.name}</h3>
                </div>
                <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-black text-stone-700 ring-1 ring-stone-200">
                  {t.totalMarks}M · {t.durationMinutes}m
                </span>
              </div>
              <p className="mt-1 text-xs text-stone-600">{t.description}</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {t.itemKinds.map((k) => (
                  <span key={k} className="rounded-md bg-white px-1.5 py-0.5 text-[10px] font-semibold text-stone-600 ring-1 ring-stone-200">
                    {ITEM_KIND_LABELS[k]}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 border-t border-stone-100 pt-4">
          <h3 className="text-sm font-black text-stone-900">BSE AP Class 10 SSC 100-Marks Blueprints</h3>
          <p className="text-xs text-stone-500">Includes General Science 50 Marks Physical Science + 50 Marks Biological Science split.</p>
          <div className="mt-3 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {BSE_AP_SSC_BLUEPRINTS.map((bp) => (
              <div key={bp.subject} className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-3">
                <p className="text-xs font-black text-indigo-950">{bp.subject}</p>
                <p className="text-[10px] font-bold text-indigo-700">
                  {bp.totalMarks} Marks · {bp.durationMinutes} min (incl. {bp.readingTimeMinutes}m reading)
                </p>
                <ul className="mt-2 space-y-1 text-[11px] text-stone-700">
                  {bp.sections.map((sec) => (
                    <li key={sec.name}>
                      <b>{sec.marks}M</b> — {sec.name}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
