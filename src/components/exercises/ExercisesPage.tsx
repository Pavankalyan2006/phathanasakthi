import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Student } from '../../types';
import { episodesFor } from '../../data/exercises/catalogue';
import { applyOverride } from '../../data/exercises/content';
import { INSTRUCTORS, DEFAULT_INSTRUCTOR } from '../../data/exercises/characters';
import {
  BADGES,
  OPEN_ADVANCED_AFTER,
  OPEN_INTERMEDIATE_AFTER,
  isPracticed,
  levelAccess,
  moduleSummary,
  nextEpisode,
} from '../../data/exercises/progress';
import {
  EXERCISE_LEVELS,
  EXERCISE_MODULES,
  EpisodeProgress,
  ExerciseEpisode,
  ExerciseLevel,
  ExerciseModule,
  INSTRUCTOR_IDS,
  InstructorId,
  ProgressStatus,
  isExerciseModule,
  tx,
} from '../../data/exercises/types';
import { et } from '../../data/exercises/exerciseStrings';
import { UiLang } from '../../data/uiStrings';
import { uiLangOf } from '../../services/kidPrefs';
import { offlineStorage } from '../../services/offlineStorage';
import { STUDENT_UPDATED_EVENT } from '../../services/progressSync';
import { MyExercises, ProgressResult, exercisesApi } from '../../services/exercisesApi';
import { SayButton, useVoiceGuide } from '../easy/EasyBits';
import InstructorFigure from './InstructorFigure';
import EpisodePlayer from './EpisodePlayer';
import { StatusChip } from './ExerciseBits';

export { StatusChip };

// The child's Exercises area: Yoga and Karate for their class, 50 episodes
// each, with their own guide (a presentation choice only: both guides teach
// every lesson). Sub-pages live in the URL: /exercises, /exercises/yoga,
// /exercises/yoga/yoga-c3-e04.

type View = { module: ExerciseModule | null; episodeId: string | null };

function viewFromUrl(): View {
  const parts = window.location.pathname.split('/').filter(Boolean);
  const i = parts.indexOf('exercises');
  const module = isExerciseModule(parts[i + 1]) ? (parts[i + 1] as ExerciseModule) : null;
  const episodeId = module && parts[i + 2] ? decodeURIComponent(parts[i + 2]) : null;
  return { module, episodeId };
}

const pathFor = (v: View) => `/exercises${v.module ? `/${v.module}` : ''}${v.module && v.episodeId ? `/${encodeURIComponent(v.episodeId)}` : ''}`;

export const MODULE_ART: Record<ExerciseModule, { icon: string; bg: string; ring: string; demo: { start: string; action: string; end: string } }> = {
  yoga: { icon: '🧘', bg: 'from-emerald-100 to-teal-200', ring: 'ring-emerald-300', demo: { start: 'stand', action: 'tree_low', end: 'tree' } },
  karate: { icon: '🥋', bg: 'from-amber-100 to-orange-200', ring: 'ring-amber-300', demo: { start: 'attention', action: 'bow', end: 'ready' } },
};

const ExercisesPage: React.FC<{ student: Student; onBack: () => void; onStudentChanged?: () => void }> = ({
  student,
  onBack,
  onStudentChanged,
}) => {
  const lang = uiLangOf(student);
  const [view, setView] = useState<View>(viewFromUrl);
  const [data, setData] = useState<MyExercises | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [picking, setPicking] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setData(await exercisesApi.mine());
    } catch {
      setError(et(lang, 'loadFailed'));
    } finally {
      setLoading(false);
    }
  }, [lang]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const onPop = () => setView(viewFromUrl());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const go = (v: View) => {
    setView(v);
    const path = pathFor(v);
    if (window.location.pathname !== path) window.history.pushState({}, '', path);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const instructor: InstructorId = data?.instructor || DEFAULT_INSTRUCTOR;
  const progress = useMemo(() => Object.fromEntries((data?.progress || []).map((p) => [p.episodeId, p])), [data]);
  const classNum = data?.classNum || Number(String(student.grade).replace(/\D/g, '')) || 1;
  const episodes = useMemo(() => {
    const edits = new Map((data?.content || []).map((o) => [o.episodeId, o]));
    // Only episodes an instructor has reviewed and the superadmin published reach children
    // (example test accounts get all of them from the server, with a banner).
    const open = new Set(data?.published || []);
    return Object.fromEntries(
      EXERCISE_MODULES.map((m) => [m, episodesFor(m, classNum).filter((e) => open.has(e.id)).map((e) => applyOverride(e, edits.get(e.id)))]),
    ) as Record<ExerciseModule, ExerciseEpisode[]>;
  }, [data, classNum]);

  const chooseInstructor = async (id: InstructorId) => {
    setPicking(false);
    setData((d) => (d ? { ...d, instructor: id } : d));
    try {
      await exercisesApi.setInstructor(id);
    } catch {
      /* the choice stays on screen; it is saved next time */
    }
  };

  const onSaved = (result: ProgressResult) => {
    setData((d) =>
      d
        ? {
            ...d,
            progress: [...d.progress.filter((p) => p.episodeId !== result.progress.episodeId), result.progress],
            badges: result.badges,
            stars: result.stars,
          }
        : d,
    );
    if (result.starsAdded) {
      offlineStorage.updateCurrentStudent({ stars: result.stars });
      window.dispatchEvent(new CustomEvent(STUDENT_UPDATED_EVENT));
      onStudentChanged?.();
    }
  };

  const guideText = `${et(lang, 'exercises')}. ${et(lang, 'exercisesSay')}`;
  useVoiceGuide('exercises-home', guideText, lang, !view.module && !!data && !loading, 900);

  const episode = view.module && view.episodeId ? episodes[view.module].find((e) => e.id === view.episodeId) || null : null;

  if (episode && data) {
    const access = levelAccess(episode.module, episode.level, episodes[episode.module], progress, data.suitability);
    if (access.open || progress[episode.id]) {
      return (
        <EpisodePlayer
          key={episode.id}
          episode={episode}
          instructor={instructor}
          lang={lang}
          saved={progress[episode.id] || null}
          onSaved={onSaved}
          onClose={() => go({ module: episode.module, episodeId: null })}
          onNext={(next) => go({ module: next.module, episodeId: next.id })}
          onInstructor={(id) => void chooseInstructor(id)}
          nextEpisode={nextEpisode(
            episodes[episode.module],
            { ...progress },
            data.suitability,
          )}
        />
      );
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 to-amber-50 pb-16">
      <div className="mx-auto max-w-5xl px-4 pt-6 sm:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => (view.module ? go({ module: null, episodeId: null }) : onBack())}
            className="btn-3d rounded-2xl bg-white px-4 py-2 text-sm font-bold text-stone-700 ring-1 ring-stone-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-400"
          >
            ← {et(lang, 'back')}
          </button>
          <h1 className="flex items-center gap-2 text-2xl font-black text-stone-800 sm:text-3xl">
            <span aria-hidden="true">{view.module ? MODULE_ART[view.module].icon : '🤸'}</span>
            {view.module ? et(lang, view.module) : et(lang, 'exercises')}
          </h1>
          <SayButton text={view.module ? `${et(lang, view.module)}. ${et(lang, `${view.module}Say` as any)}` : guideText} lang={lang} />
        </div>

        {loading && (
          <p role="status" className="mt-10 text-center text-lg font-bold text-stone-500">
            {et(lang, 'loading')}
          </p>
        )}
        {!loading && error && (
          <div role="alert" className="mt-8 rounded-3xl bg-rose-50 p-6 text-center ring-1 ring-rose-200">
            <p className="font-bold text-rose-800">{error}</p>
            <button type="button" onClick={() => void load()} className="btn-3d mt-4 rounded-2xl bg-rose-600 px-5 py-2 font-bold text-white">
              {et(lang, 'tryAgain')}
            </button>
          </div>
        )}

        {!loading && data?.testAccount && (
          <p role="note" className="mt-3 rounded-2xl bg-violet-50 px-4 py-2 text-sm font-bold text-violet-900 ring-1 ring-violet-200">
            🧪 {et(lang, 'testAccountNote')}
          </p>
        )}
        {!loading && data && !view.module && (
          <>
            <p className="mt-2 text-stone-600">{et(lang, 'exercisesSay')}</p>

            <section aria-labelledby="guide-heading" className="mt-6 rounded-3xl bg-white/80 p-4 shadow-sm ring-1 ring-stone-200 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id="guide-heading" className="text-lg font-black text-stone-800">
                  {et(lang, 'chooseInstructor')}
                </h2>
                {data.instructor && !picking && (
                  <button type="button" onClick={() => setPicking(true)} className="rounded-xl px-3 py-1 text-sm font-bold text-sky-700 underline focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-400">
                    {et(lang, 'change')}
                  </button>
                )}
              </div>
              <p className="mt-1 text-sm text-stone-600">{et(lang, 'instructorNote')}</p>
              {!data.instructor || picking ? (
                <div role="radiogroup" aria-labelledby="guide-heading" className="mt-3 grid grid-cols-2 gap-3 sm:max-w-md">
                  {INSTRUCTOR_IDS.map((id) => (
                    <button
                      key={id}
                      type="button"
                      role="radio"
                      aria-checked={instructor === id && !!data.instructor}
                      onClick={() => void chooseInstructor(id)}
                      className={`card-3d flex flex-col items-center rounded-2xl bg-white p-2 ring-2 focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-400 ${
                        instructor === id && data.instructor ? 'ring-sky-500' : 'ring-stone-200'
                      }`}
                    >
                      <img src={INSTRUCTORS[id].portrait} alt="" width={84} height={176} loading="lazy" className="h-44 w-auto rounded-xl object-contain" />
                      <span className="mt-1 font-black text-stone-800">{tx(INSTRUCTORS[id].name, lang)}</span>
                      <span className="text-xs text-stone-500">{tx(INSTRUCTORS[id].label, lang)}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="mt-3 flex items-center gap-3">
                  <img src={INSTRUCTORS[instructor].portrait} alt={tx(INSTRUCTORS[instructor].name, lang)} width={48} height={100} className="h-24 w-auto rounded-xl object-contain" />
                  <p className="font-bold text-stone-700">{tx(INSTRUCTORS[instructor].hello, lang)}</p>
                </div>
              )}
            </section>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {EXERCISE_MODULES.map((m) => {
                const sum = moduleSummary(episodes[m], progress);
                const next = nextEpisode(episodes[m], progress, data.suitability);
                return (
                  <article key={m} className={`card-3d overflow-hidden rounded-3xl bg-gradient-to-br ${MODULE_ART[m].bg} ring-2 ${MODULE_ART[m].ring}`}>
                    <button
                      type="button"
                      onClick={() => go({ module: m, episodeId: null })}
                      className="flex w-full items-center gap-3 p-4 text-left focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-500"
                    >
                      <InstructorFigure demo={MODULE_ART[m].demo} instructor={instructor} module={m} still stillPose="end" className="h-28 w-28 shrink-0 rounded-2xl" title={et(lang, m)} />
                      <span className="min-w-0">
                        <span className="block text-2xl font-black text-stone-800">
                          <span aria-hidden="true">{MODULE_ART[m].icon} </span>
                          {et(lang, m)}
                        </span>
                        <span className="mt-1 block text-sm text-stone-700">{et(lang, `${m}Say` as any)}</span>
                        <span className="mt-2 block text-sm font-bold text-stone-800">{et(lang, 'practisedOf', { n: sum.practiced, total: sum.total })}</span>
                      </span>
                    </button>
                    <ProgressBar value={sum.percentPracticed} label={et(lang, 'practisedOf', { n: sum.practiced, total: sum.total })} />
                    {!episodes[m].length && (
                      <p className="mx-4 mt-2 rounded-2xl bg-white/80 p-3 text-sm font-bold text-stone-700" role="note">
                        🔎 {et(lang, 'notReviewedYet')}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-2 px-4 pb-4 pt-2">
                      <span className="text-xs text-stone-700">
                        {et(lang, 'watchedN', { n: sum.viewed })} · {et(lang, 'checkedN', { n: sum.verified })}
                      </span>
                      {next && (
                        <button
                          type="button"
                          onClick={() => go({ module: m, episodeId: next.id })}
                          className="btn-3d rounded-2xl bg-white px-4 py-2 text-sm font-black text-stone-800 ring-1 ring-stone-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-500"
                        >
                          {progress[next.id] ? et(lang, 'continue') : et(lang, 'start')}: {et(lang, 'episodeN', { n: next.number })}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

            <BadgeShelf earned={data.badges} lang={lang} />
            <p className="mt-6 text-center text-xs text-stone-500">🔒 {et(lang, 'privacy')}</p>
          </>
        )}

        {!loading && data && view.module && (
          <ModuleView
            module={view.module}
            episodes={episodes[view.module]}
            progress={progress}
            suitability={data.suitability}
            lang={lang}
            instructor={instructor}
            onOpen={(e) => go({ module: e.module, episodeId: e.id })}
          />
        )}
      </div>
    </div>
  );
};

export const ProgressBar: React.FC<{ value: number; label: string }> = ({ value, label }) => (
  <div
    role="progressbar"
    aria-valuemin={0}
    aria-valuemax={100}
    aria-valuenow={value}
    aria-label={label}
    className="mx-4 h-3 overflow-hidden rounded-full bg-white/70 ring-1 ring-black/5"
  >
    <div className="h-full rounded-full bg-emerald-500" style={{ width: `${value}%` }} />
  </div>
);

const BadgeShelf: React.FC<{ earned: string[]; lang: UiLang }> = ({ earned, lang }) => (
  <section aria-labelledby="badges-heading" className="mt-6 rounded-3xl bg-white/80 p-4 ring-1 ring-stone-200 sm:p-5">
    <h2 id="badges-heading" className="text-lg font-black text-stone-800">
      🏅 {et(lang, 'myBadges')}
    </h2>
    <p className="text-xs text-stone-500">{et(lang, 'badgesNote')}</p>
    <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
      {BADGES.map((b) => {
        const got = earned.includes(b.id);
        return (
          <li key={b.id} className={`flex items-start gap-2 rounded-2xl p-3 ring-1 ${got ? 'bg-amber-50 ring-amber-300' : 'bg-stone-50 ring-stone-200'}`}>
            <span aria-hidden="true" className={`text-2xl ${got ? '' : 'opacity-30 grayscale'}`}>
              {b.icon}
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-black text-stone-800">
                {tx(b.name, lang)} {got ? <span className="text-emerald-700">✔</span> : <span className="sr-only">({et(lang, 'locked')})</span>}
              </span>
              <span className="block text-xs text-stone-600">{tx(b.how, lang)}</span>
            </span>
          </li>
        );
      })}
    </ul>
  </section>
);

const ModuleView: React.FC<{
  module: ExerciseModule;
  episodes: ExerciseEpisode[];
  progress: Record<string, EpisodeProgress>;
  suitability: MyExercises['suitability'];
  lang: UiLang;
  instructor: InstructorId;
  onOpen: (e: ExerciseEpisode) => void;
}> = ({ module, episodes, progress, suitability, lang, instructor, onOpen }) => {
  const sum = moduleSummary(episodes, progress);
  const next = nextEpisode(episodes, progress, suitability);
  const practisedIn = (lv: ExerciseLevel) => episodes.filter((e) => e.level === lv && isPracticed(progress[e.id]?.status)).length;
  return (
    <>
      <p className="mt-2 text-stone-600">{et(lang, `${module}Say` as any)}</p>
      {episodes[0] && (
        <div className="mt-3 rounded-3xl bg-sky-50 px-4 py-3 ring-1 ring-sky-200">
          <p className="text-xs font-black uppercase tracking-wide text-sky-700">{et(lang, 'yearFocus', { grade: episodes[0].classNum })}</p>
          <p className="text-lg font-black text-sky-950">🎯 {tx(episodes[0].classFocus, lang)}</p>
          <p className="text-sm text-sky-900">{tx(episodes[0].objectives[episodes[0].objectives.length - 1], lang)}</p>
        </div>
      )}
      <div className="mt-4 rounded-3xl bg-white/80 py-3 ring-1 ring-stone-200">
        <p className="px-4 pb-2 text-sm font-bold text-stone-700">
          {et(lang, 'practisedOf', { n: sum.practiced, total: sum.total })} · {et(lang, 'watchedN', { n: sum.viewed })} · {et(lang, 'checkedN', { n: sum.verified })}
        </p>
        <ProgressBar value={sum.percentPracticed} label={et(lang, 'practisedOf', { n: sum.practiced, total: sum.total })} />
        <p className="px-4 pt-2 text-xs text-stone-500">{et(lang, 'percentNote')}</p>
      </div>
      {next ? (
        <button
          type="button"
          onClick={() => onOpen(next)}
          className="btn-3d mt-4 flex w-full items-center gap-3 rounded-3xl bg-emerald-600 p-4 text-left text-white focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-400"
        >
          <span className="text-3xl" aria-hidden="true">
            ▶
          </span>
          <span>
            <span className="block text-xs font-bold uppercase tracking-wide text-emerald-100">{et(lang, 'nextForYou')}</span>
            <span className="block text-lg font-black">
              {et(lang, 'episodeN', { n: next.number })}: {tx(next.title, lang)}
            </span>
          </span>
        </button>
      ) : episodes.length ? (
        <p className="mt-4 rounded-3xl bg-emerald-50 p-4 text-center font-bold text-emerald-800">{et(lang, 'allDone')}</p>
      ) : (
        <p className="mt-4 rounded-3xl bg-amber-50 p-4 text-center font-bold text-amber-900" role="note">🔎 {et(lang, 'notReviewedYet')}</p>
      )}

      {EXERCISE_LEVELS.map((level) => {
        const inLevel = episodes.filter((e) => e.level === level);
        if (!inLevel.length) return null;
        const access = levelAccess(module, level, episodes, progress, suitability);
        const teacherOpened = level !== 'beginner' && (suitability[module] || []).includes(level);
        let lockText = '';
        if (!access.open) {
          if (access.reason === 'teacher') lockText = et(lang, 'lockedTeacher');
          else if (level === 'intermediate') lockText = et(lang, 'lockedPractise', { n: OPEN_INTERMEDIATE_AFTER - practisedIn('beginner') });
          else lockText = et(lang, 'lockedPractiseMid', { n: OPEN_ADVANCED_AFTER - practisedIn('intermediate') });
        }
        return (
          <section key={level} aria-labelledby={`lv-${level}`} className="mt-6">
            <div className="flex flex-wrap items-baseline gap-2">
              <h2 id={`lv-${level}`} className="text-xl font-black text-stone-800">
                {et(lang, `level_${level}` as any)}
              </h2>
              <span className="text-sm text-stone-500">
                {et(lang, 'episodes')} {inLevel[0]?.number}–{inLevel[inLevel.length - 1]?.number}
              </span>
              {!access.open && (
                <span className="rounded-full bg-stone-200 px-2 py-0.5 text-xs font-bold text-stone-700">🔒 {et(lang, 'locked')}</span>
              )}
            </div>
            {lockText && <p className="mt-1 text-sm font-semibold text-stone-600">{lockText}</p>}
            {teacherOpened && access.open && <p className="mt-1 text-sm font-semibold text-emerald-700">✔ {et(lang, 'teacherOpened')}</p>}
            <ul className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {inLevel.map((e) => {
                const p = progress[e.id];
                const status: ProgressStatus = p?.status || 'not_started';
                const disabled = !access.open && !p;
                return (
                  <li key={e.id} className="min-w-0">
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => onOpen(e)}
                      aria-label={`${et(lang, 'episodeN', { n: e.number })}: ${tx(e.title, lang)}. ${et(lang, `status_${status}` as any)}${disabled ? `. ${et(lang, 'locked')}` : ''}`}
                      className="card-3d flex h-full w-full items-center gap-3 rounded-2xl bg-white p-3 text-left ring-1 ring-stone-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <InstructorFigure
                        demo={e.steps[Math.min(1, e.steps.length - 1)].demo}
                        instructor={instructor}
                        module={module}
                        still
                        stillPose="end"
                        className="h-16 w-16 shrink-0 rounded-xl"
                      />
                      <span className="min-w-0">
                        <span className="block text-xs font-bold text-stone-500">
                          {et(lang, 'episodeN', { n: e.number })} · {et(lang, 'minutesN', { n: e.minutes })}
                          {e.supervision !== 'self' && <span title={et(lang, e.supervision === 'instructor' ? 'instructorNeeded' : 'adultNeeded')}> · 🧑‍🏫</span>}
                        </span>
                        {e.classOnly && (
                          <span className="mt-0.5 inline-block rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-black text-amber-900">
                            ⭐ {et(lang, 'classOnly', { grade: e.classNum })}
                          </span>
                        )}
                        <span className="line-clamp-2 block font-black leading-snug text-stone-800">{tx(e.title, lang)}</span>
                        <span className="mt-1 block">{disabled ? <span className="text-xs font-bold text-stone-500">🔒 {et(lang, 'locked')}</span> : <StatusChip status={status} lang={lang} />}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </>
  );
};

export default ExercisesPage;
