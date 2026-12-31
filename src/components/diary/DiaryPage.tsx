// /diary — the student's Diary: School Diary (from teachers) and My Learning Diary (private).
import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, CalendarDays, Lock, NotebookPen, PenLine, Target } from 'lucide-react';
import type { Student } from '../../types';
import { academicYearOf, ds, formatDay, indiaDay } from '../../data/diary';
import type { CalendarItem } from '../../data/diary';
import { kidPrefs, uiLangOf } from '../../services/kidPrefs';
import { LanguageSwitch } from '../easy/EasyBits';
import { DiaryError, StudentOverview, studentDiary } from '../../services/diaryApi';
import { DiaryIcon } from './diaryBits';
import { SchoolDiary } from './SchoolDiary';
import { LearningDiary, LearningView } from './LearningDiary';
import { DiaryCalendar } from './DiaryCalendar';

type Tab = 'school' | 'personal' | 'calendar';

export interface DiaryPageProps {
  student: Student | null;
  onBack: () => void;
  onStudentChanged?: () => void;
}

const DiaryPage: React.FC<DiaryPageProps> = ({ student, onBack, onStudentChanged }) => {
  const lang = uiLangOf(student);
  const [tab, setTab] = useState<Tab>(() => (new URLSearchParams(window.location.search).get('tab') === 'personal' ? 'personal' : 'school'));
  const [learningView, setLearningView] = useState<LearningView>('write');
  const [overview, setOverview] = useState<StudentOverview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [openEntry, setOpenEntry] = useState<string | null>(null);
  const [openJournal, setOpenJournal] = useState<string | null>(null);
  const today = overview?.today || indiaDay();

  const loadOverview = useCallback(async () => {
    setError(null);
    try {
      setOverview(await studentDiary.overview());
    } catch (e) {
      setError(e instanceof DiaryError ? e.code : 'errServer');
    }
  }, []);
  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const openCalendarItem = (item: CalendarItem) => {
    if (item.ref.type === 'entry') {
      setTab('school');
      setOpenEntry(item.ref.id);
    } else if (item.ref.type === 'journal') {
      setTab('personal');
      setOpenJournal(item.ref.id);
    } else {
      setTab('personal');
      setLearningView('goals');
    }
  };

  if (!student) return null;
  const child = overview?.child;
  const classNum = Number(String(child?.grade || student.grade).replace(/\D/g, '')) || 1;

  const cards: { key: string; label: string; value: number | string; tone: string; onClick?: () => void }[] = overview
    ? [
        { key: 'today', label: ds(lang, 'ovToday'), value: overview.todayUpdates, tone: 'from-sky-50 to-white border-sky-200', onClick: () => setTab('school') },
        { key: 'pending', label: ds(lang, 'ovPending'), value: overview.pendingHomework, tone: 'from-indigo-50 to-white border-indigo-200', onClick: () => setTab('school') },
        { key: 'due', label: ds(lang, 'ovDeadlines'), value: overview.dueThisWeek, tone: 'from-amber-50 to-white border-amber-200', onClick: () => setTab('calendar') },
        { key: 'exams', label: ds(lang, 'ovExams'), value: overview.upcomingExams, tone: 'from-rose-50 to-white border-rose-200', onClick: () => setTab('calendar') },
        { key: 'events', label: ds(lang, 'ovEvents'), value: overview.upcomingEvents, tone: 'from-emerald-50 to-white border-emerald-200', onClick: () => setTab('calendar') },
        {
          key: 'journal',
          label: ds(lang, 'ovJournal'),
          value: overview.journalEntries,
          tone: 'from-violet-50 to-white border-violet-200',
          onClick: () => {
            setTab('personal');
            setLearningView('history');
          },
        },
        {
          key: 'goals',
          label: ds(lang, 'ovGoals'),
          value: overview.activeGoals,
          tone: 'from-fuchsia-50 to-white border-fuchsia-200',
          onClick: () => {
            setTab('personal');
            setLearningView('goals');
          },
        },
      ]
    : [];

  return (
    <div className="mx-auto w-full max-w-6xl px-3 py-4 sm:px-6 sm:py-6" data-testid="diary-page">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button type="button" onClick={onBack} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-bold text-stone-700 hover:bg-stone-100">
          <ArrowLeft className="h-4 w-4" aria-hidden /> {ds(lang, 'back')}
        </button>
        <LanguageSwitch
          lang={lang}
          onChange={(l) => {
            kidPrefs.setLanguage(l);
            onStudentChanged?.();
          }}
          id="diary-lang"
        />
      </div>

      <header className="mt-3 overflow-hidden rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50 via-white to-violet-50 p-4 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center gap-4">
          <DiaryIcon className="h-14 w-14 shrink-0 sm:h-16 sm:w-16" />
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-black text-stone-900 sm:text-3xl">{ds(lang, 'pageTitle')}</h1>
            <p className="mt-1 max-w-2xl text-sm text-stone-600">{ds(lang, 'pageSubtitle')}</p>
          </div>
          <div className="flex items-center gap-3 rounded-2xl bg-white/80 px-3 py-2 ring-1 ring-stone-200">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-100 text-2xl" aria-hidden>
              {student.avatar || '🧒'}
            </span>
            <div className="text-sm">
              <p className="font-black text-stone-900">{child?.name || student.name}</p>
              <p className="text-xs font-bold text-stone-600">
                {ds(lang, 'classLabel', { grade: child?.grade || student.grade, section: child?.section || 'A' })}
              </p>
              <p className="text-xs text-stone-500">
                {formatDay(today, lang, true)} · {ds(lang, 'academicYear', { year: academicYearOf(today) })}
              </p>
            </div>
          </div>
        </div>
      </header>

      {error && (
        <div role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error === 'errSession' || error === 'errOffline' || error === 'errServer'
            ? ds(lang, error === 'errServer' ? 'loadError' : error)
            : error}{' '}
          <button type="button" onClick={loadOverview} className="font-bold underline">
            {ds(lang, 'retry')}
          </button>
        </div>
      )}

      {overview && (
        <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7" data-testid="diary-overview">
          {cards.map((c) => (
            <li key={c.key}>
              <button type="button" onClick={c.onClick} className={`h-full w-full rounded-2xl border bg-gradient-to-br p-3 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow ${c.tone}`} data-testid={`diary-ov-${c.key}`}>
                <span className="block text-2xl font-black text-stone-900">{c.value}</span>
                <span className="block text-xs font-bold leading-tight text-stone-600">{c.label}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        <main className="min-w-0">
          <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label={ds(lang, 'pageTitle')}>
            {(
              [
                ['school', ds(lang, 'tabSchool'), NotebookPen, overview ? overview.unseen + overview.ackNeeded + overview.newFeedback : 0],
                ['personal', ds(lang, 'tabPersonal'), Lock, 0],
                ['calendar', ds(lang, 'calendar'), CalendarDays, 0],
              ] as [Tab, string, React.ElementType, number][]
            ).map(([t, label, Icon, badge]) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={tab === t}
                onClick={() => {
                  setTab(t);
                  setOpenEntry(null);
                }}
                className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-black transition ${
                  tab === t ? 'bg-stone-900 text-white shadow' : 'bg-white text-stone-700 ring-1 ring-stone-200 hover:ring-stone-400'
                }`}
                data-testid={`diary-tab-${t}`}
              >
                <Icon className="h-4 w-4" aria-hidden /> {label}
                {badge > 0 && <span className="rounded-full bg-rose-500 px-1.5 text-[11px] text-white">{badge}</span>}
              </button>
            ))}
          </div>

          {tab === 'school' && (
            <SchoolDiary lang={lang} openId={openEntry} onOpened={() => setOpenEntry(null)} onChanged={loadOverview} />
          )}
          {tab === 'personal' && (
            <LearningDiary
              lang={lang}
              studentId={student.id}
              classNum={classNum}
              today={today}
              view={learningView}
              onView={setLearningView}
              openJournalId={openJournal}
              onChanged={() => {
                setOpenJournal(null);
                loadOverview();
              }}
            />
          )}
          {tab === 'calendar' && <DiaryCalendar lang={lang} today={today} onOpen={openCalendarItem} />}
        </main>

        <aside className="space-y-4">
          <section className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm" aria-labelledby="diary-upcoming">
            <h2 id="diary-upcoming" className="text-sm font-black uppercase tracking-wide text-stone-500">
              {ds(lang, 'upcoming')}
            </h2>
            {overview && overview.upcoming.length === 0 && <p className="mt-2 text-sm text-stone-500">{ds(lang, 'nothingUpcoming')}</p>}
            <ul className="mt-2 space-y-2" data-testid="diary-upcoming-list">
              {overview?.upcoming.map((i) => (
                <li key={i.key}>
                  <button type="button" onClick={() => openCalendarItem(i)} className="w-full rounded-xl border border-stone-100 bg-stone-50 px-3 py-2 text-left hover:border-indigo-200">
                    <span className="block text-[11px] font-bold text-stone-500">
                      {ds(lang, `k_${i.kind}`)} · {formatDay(i.date, lang, true)}
                      {i.time && ` · ${i.time}`}
                    </span>
                    <span className={`block truncate text-sm font-bold text-stone-900 ${i.cancelled ? 'line-through' : ''}`}>{i.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm" aria-labelledby="diary-quick">
            <h2 id="diary-quick" className="text-sm font-black uppercase tracking-wide text-stone-500">
              {ds(lang, 'quickActions')}
            </h2>
            {overview && (
              <p className="mt-2 text-xs text-stone-600">
                {overview.wroteToday ? `✅ ${ds(lang, 'todayEntry')}` : ds(lang, 'notWrittenToday')}
                {overview.streak > 0 && ` · 🔥 ${overview.streak} ${ds(lang, 'ovStreak')}`}
              </p>
            )}
            <div className="mt-3 grid gap-2">
              <QuickAction
                icon={PenLine}
                label={overview?.wroteToday ? ds(lang, 'editToday') : ds(lang, 'writeToday')}
                onClick={() => {
                  setTab('personal');
                  setLearningView('write');
                }}
                testId="diary-quick-write"
              />
              <QuickAction
                icon={Target}
                label={ds(lang, 'newGoal')}
                onClick={() => {
                  setTab('personal');
                  setLearningView('goals');
                }}
                testId="diary-quick-goal"
              />
              <QuickAction icon={CalendarDays} label={ds(lang, 'openCalendar')} onClick={() => setTab('calendar')} testId="diary-quick-calendar" />
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
};

const QuickAction: React.FC<{ icon: React.ElementType; label: string; onClick: () => void; testId: string }> = ({ icon: Icon, label, onClick, testId }) => (
  <button type="button" onClick={onClick} className="flex items-center gap-2 rounded-xl border border-stone-200 px-3 py-2.5 text-left text-sm font-bold text-stone-800 hover:border-violet-300 hover:bg-violet-50" data-testid={testId}>
    <Icon className="h-4 w-4 text-violet-600" aria-hidden /> {label}
  </button>
);

export default DiaryPage;
