import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { playerSteps } from '../../data/exercises/catalogue';
import { INSTRUCTORS } from '../../data/exercises/characters';
import { BADGES, isPracticed } from '../../data/exercises/progress';
import { EpisodeProgress, ExerciseEpisode, InstructorId, Text, tx } from '../../data/exercises/types';
import { et } from '../../data/exercises/exerciseStrings';
import { UiLang } from '../../data/uiStrings';
import { say } from '../../services/kidPrefs';
import { kidSpeech } from '../../services/speechSynthesis';
import { ApiError, ProgressResult, exercisesApi } from '../../services/exercisesApi';
import { SayButton } from '../easy/EasyBits';
import InstructorFigure, { usePrefersReducedMotion } from './InstructorFigure';
import { StatusChip } from './ExerciseBits';
import type { CameraView } from './three/Instructor3D';
import { LOOP_MS, TIMELINE_PHASES, timelinePhaseAt } from '../../data/exercises/motion';
import { INSTRUCTOR_IDS } from '../../data/exercises/characters';

// The 3D guide is its own chunk (three.js), loaded only when a step opens.
const Instructor3D = lazy(() => import('./three/Instructor3D'));

let webgl: boolean | null = null;
/** Can this device draw 3D? Checked once; old phones get the flat drawing. */
function hasWebGL(): boolean {
  if (webgl !== null) return webgl;
  try {
    const c = document.createElement('canvas');
    webgl = !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    webgl = false;
  }
  return webgl;
}
const VIEW_KEY = 'ps_exercise_view';
const CAPTIONS_KEY = 'ps_exercise_captions';
const SPEEDS = [1, 0.5] as const;
const CAMERAS: { id: CameraView; label: 'camAngle' | 'camFront' | 'camSide' | 'camClose' }[] = [
  { id: 'angle', label: 'camAngle' },
  { id: 'front', label: 'camFront' },
  { id: 'side', label: 'camSide' },
  { id: 'close', label: 'camClose' },
];

// One episode, start to finish: what it is → a safety check → warm-up, the
// steps and cool-down (the cartoon guide shows each move, a voice reads it) →
// "did you practise it with your body?" → saved on the server. Practice only
// counts when the child says they did it; watching alone is saved as watched.

type Phase = 'intro' | 'safety' | 'steps' | 'finish' | 'done';

interface Props {
  episode: ExerciseEpisode;
  instructor: InstructorId;
  lang: UiLang;
  saved: EpisodeProgress | null;
  nextEpisode: ExerciseEpisode | null;
  onSaved: (result: ProgressResult) => void;
  onClose: () => void;
  onNext: (next: ExerciseEpisode) => void;
  /** Switch between Tara and Veer without leaving the step (same lesson for both). */
  onInstructor?: (id: InstructorId) => void;
  /** Staff preview (reviewers, teachers): the same lesson, but nothing is saved. */
  preview?: boolean;
}

const EpisodePlayer: React.FC<Props> = ({ episode, instructor, lang, saved, nextEpisode, onSaved, onClose, onNext, onInstructor, preview = false }) => {
  const steps = useMemo(() => playerSteps(episode), [episode]);
  const last = steps.length - 1;
  const reduced = usePrefersReducedMotion();
  const [phase, setPhase] = useState<Phase>('intro');
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState<number>(1);
  const [replayToken, setReplayToken] = useState(0);
  const [camera, setCamera] = useState<CameraView>('angle');
  const [cameraToken, setCameraToken] = useState(0);
  const [view, setView] = useState<'3d' | '2d'>(() => {
    try {
      const saved = localStorage.getItem(VIEW_KEY);
      if (saved === '2d' || saved === '3d') return saved === '3d' && !hasWebGL() ? '2d' : saved;
    } catch {
      /* private mode */
    }
    return hasWebGL() ? '3d' : '2d';
  });
  const chooseView = (v: '3d' | '2d') => {
    setView(v);
    try {
      localStorage.setItem(VIEW_KEY, v);
    } catch {
      /* private mode */
    }
  };
  // Timeline of the current step (3D): which part of the move is showing, and jumps.
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [seek, setSeek] = useState<{ ms: number; token: number } | undefined>(undefined);
  const sliderRef = useRef<HTMLInputElement>(null);
  const phaseRef = useRef(0);
  const onTime = (ms: number) => {
    if (sliderRef.current && document.activeElement !== sliderRef.current) sliderRef.current.value = String(Math.round(ms));
    const i = timelinePhaseAt(ms);
    if (i !== phaseRef.current) {
      phaseRef.current = i;
      setPhaseIdx(i);
    }
  };
  const jumpTo = (ms: number, pause = true) => {
    setSeek((s) => ({ ms, token: (s?.token || 0) + 1 }));
    if (pause) setPaused(true);
  };
  const [captions, setCaptions] = useState(() => {
    try {
      return localStorage.getItem(CAPTIONS_KEY) !== 'off';
    } catch {
      return true;
    }
  });
  const toggleCaptions = () =>
    setCaptions((c) => {
      try {
        localStorage.setItem(CAPTIONS_KEY, c ? 'off' : 'on');
      } catch {
        /* private mode */
      }
      return !c;
    });
  const stageRef = useRef<HTMLDivElement>(null);
  const [full, setFull] = useState(false);
  useEffect(() => {
    const on = () => setFull(document.fullscreenElement === stageRef.current && !!stageRef.current);
    document.addEventListener('fullscreenchange', on);
    return () => document.removeEventListener('fullscreenchange', on);
  }, []);
  const toggleFull = () => {
    const el = stageRef.current;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen?.();
    else void el.requestFullscreen?.().catch(() => undefined);
  };
  const canFull = typeof document !== 'undefined' && !!document.fullscreenEnabled;
  const [checks, setChecks] = useState<Record<string, boolean>>({});
  const [ticks, setTicks] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [result, setResult] = useState<(ProgressResult & { watchedOnly: boolean }) | null>(null);
  const savedStep = useRef(saved?.step ?? -1);
  const secondsRef = useRef(0);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const resumable = saved && !isPracticed(saved.status) && saved.step > 0 && saved.step < last;

  // Time actually spent on the steps (sent with each save, capped by the server).
  useEffect(() => {
    if (phase !== 'steps' || paused) return;
    const t = window.setInterval(() => (secondsRef.current += 1), 1000);
    return () => window.clearInterval(t);
  }, [phase, paused]);

  useEffect(() => () => kidSpeech.stop(), []);

  useEffect(() => {
    headingRef.current?.focus();
  }, [phase, index]);

  const takeSeconds = () => {
    const s = secondsRef.current;
    secondsRef.current = 0;
    return s;
  };

  /** A resume point: only when the child moved further than last saved; failures are quiet. */
  const checkpoint = (step: number) => {
    if (preview) return;
    if (step <= savedStep.current || (saved && isPracticed(saved.status))) return;
    savedStep.current = step;
    exercisesApi
      .saveProgress(episode.id, { status: 'in_progress', step, seconds: takeSeconds() })
      .then(onSaved)
      .catch(() => {
        savedStep.current = Math.min(savedStep.current, step - 1);
      });
  };

  const step = steps[index];
  const stepLabel = index === 0 ? et(lang, 'warmup') : index === last ? et(lang, 'cooldown') : et(lang, 'stepOf', { n: index, total: last - 1 });
  const countText = step?.count ? et(lang, step.count.kind === 'breaths' ? 'breathsN' : 'repsN', { n: step.count.n }) : '';

  // Read each step aloud as it opens.
  useEffect(() => {
    if (phase !== 'steps' || !step) return;
    const timer = window.setTimeout(() => say(`${tx(step.text, lang)} ${countText}`, lang), 350);
    return () => window.clearTimeout(timer);
  }, [phase, index]); // eslint-disable-line react-hooks/exhaustive-deps

  const goStep = (i: number) => {
    const n = Math.max(0, Math.min(last, i));
    kidSpeech.stop();
    setIndex(n);
    setPaused(false);
    checkpoint(n);
  };

  const begin = (from: number) => {
    setIndex(from);
    setPhase('safety');
  };

  const safetyItems: { key: string; text: string }[] = [
    { key: 'space', text: et(lang, 'safetySpace') },
    { key: 'feel', text: et(lang, 'safetyFeel') },
    { key: 'water', text: et(lang, 'safetyWater') },
    ...(episode.supervision === 'adult' ? [{ key: 'adult', text: et(lang, 'safetyAdult') }] : []),
    ...(episode.supervision === 'instructor' ? [{ key: 'adult', text: et(lang, 'safetyInstructor') }] : []),
  ];
  const practiceItems = [
    { key: 'slow', text: et(lang, 'checkSlow') },
    { key: 'breath', text: et(lang, 'checkBreath') },
    { key: 'safe', text: et(lang, 'checkSafe') },
  ];

  const finish = async (practised: boolean) => {
    if (preview) {
      kidSpeech.stop();
      onClose();
      return;
    }
    setSaving(true);
    setSaveError('');
    try {
      const r = await exercisesApi.saveProgress(episode.id, {
        status: practised ? 'practice_completed' : 'viewed',
        step: last,
        seconds: takeSeconds(),
        confirmed: practised,
      });
      savedStep.current = last;
      onSaved(r);
      setResult({ ...r, watchedOnly: !practised });
      setPhase('done');
      say(practised ? `${et(lang, 'wellDone')} ${r.starsAdded ? et(lang, 'starsAdded', { n: r.starsAdded }) : ''}` : et(lang, 'watchedSaved'), lang);
    } catch (e) {
      setSaveError(e instanceof ApiError && e.status && e.status < 500 ? e.message : et(lang, 'saveFailed'));
    } finally {
      setSaving(false);
    }
  };

  const supervisionLine =
    episode.supervision === 'instructor' ? et(lang, 'instructorNeeded') : episode.supervision === 'adult' ? et(lang, 'adultNeeded') : '';

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 to-amber-50 pb-16">
      <div className="mx-auto max-w-4xl px-4 pt-5 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              kidSpeech.stop();
              onClose();
            }}
            className="btn-3d rounded-2xl bg-white px-4 py-2 text-sm font-bold text-stone-700 ring-1 ring-stone-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-400"
          >
            ✕ {et(lang, 'close')}
          </button>
          <span className="text-sm font-bold text-stone-500">
            {et(lang, episode.module)} · {et(lang, `level_${episode.level}` as any)} · {et(lang, 'episodeN', { n: episode.number })}{episode.classOnly ? ` · ⭐ ${et(lang, 'classOnly', { grade: episode.classNum })}` : ''}
          </span>
        </div>
        {preview && (
          <p role="note" className="mt-3 rounded-2xl bg-violet-50 px-4 py-2 text-sm font-bold text-violet-900 ring-1 ring-violet-200">
            👀 Preview for staff: this is what children see. Nothing is saved.
          </p>
        )}

        {phase === 'intro' && (
          <section className="mt-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-stone-200 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row">
              <InstructorFigure demo={steps[1].demo} instructor={instructor} module={episode.module} playing={!reduced} className="mx-auto h-56 w-56 shrink-0 rounded-3xl sm:mx-0" title={tx(episode.title, lang)} />
              <div className="min-w-0">
                <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-black text-stone-800 focus:outline-none sm:text-3xl">
                  {tx(episode.title, lang)}
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <StatusChip status={saved?.status || 'not_started'} lang={lang} />
                  <span className="text-sm font-bold text-stone-500">⏱ {et(lang, 'minutesN', { n: episode.minutes })}</span>
                  <SayButton text={`${tx(episode.title, lang)}. ${tx(episode.intro, lang)}`} lang={lang} />
                </div>
                <p className="mt-3 text-lg text-stone-700">{tx(episode.intro, lang)}</p>
                {supervisionLine && <p className="mt-3 rounded-2xl bg-amber-50 p-3 font-bold text-amber-900 ring-1 ring-amber-200">🧑‍🏫 {supervisionLine}</p>}
              </div>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <InfoList title={et(lang, 'whatYouLearn')} icon="🎯" items={episode.objectives} lang={lang} />
              <div>
                <h2 className="font-black text-stone-800">🧺 {et(lang, 'youNeed')}</h2>
                <p className="mt-1 text-stone-700">{tx(episode.equipment, lang)}</p>
                {episode.why && (
                  <>
                    <h2 className="mt-3 font-black text-stone-800">💡 {et(lang, 'whyItHelps')}</h2>
                    <p className="mt-1 text-stone-700">{tx(episode.why, lang)}</p>
                  </>
                )}
              </div>
            </div>
            {episode.media.videoUrl && (
              <video className="mt-5 w-full rounded-2xl bg-black" controls preload="none" poster={episode.media.posterUrl || undefined} src={episode.media.videoUrl}>
                {tx(episode.intro, lang)}
              </video>
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              {resumable ? (
                <>
                  <button type="button" onClick={() => begin(saved!.step)} className="btn-3d rounded-2xl bg-emerald-600 px-6 py-3 text-lg font-black text-white focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-400">
                    ▶ {et(lang, 'continueFrom', { n: saved!.step })}
                  </button>
                  <button type="button" onClick={() => begin(0)} className="btn-3d rounded-2xl bg-white px-5 py-3 font-bold text-stone-700 ring-1 ring-stone-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-400">
                    {et(lang, 'startOver')}
                  </button>
                </>
              ) : (
                <button type="button" onClick={() => begin(0)} className="btn-3d rounded-2xl bg-emerald-600 px-6 py-3 text-lg font-black text-white focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-400">
                  ▶ {saved && isPracticed(saved.status) ? et(lang, 'practiseAgain') : et(lang, 'start')}
                </button>
              )}
            </div>
          </section>
        )}

        {phase === 'safety' && (
          <section className="mt-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-stone-200 sm:p-6" aria-labelledby="safety-heading">
            <div className="flex items-center gap-2">
              <h1 id="safety-heading" ref={headingRef} tabIndex={-1} className="text-2xl font-black text-stone-800 focus:outline-none">
                🛟 {et(lang, 'safetyTitle')}
              </h1>
              <SayButton text={`${et(lang, 'safetyTitle')}. ${safetyItems.map((s) => s.text).join(' ')}`} lang={lang} />
            </div>
            <p className="mt-1 text-stone-600">{et(lang, 'safetyTickAll')}</p>
            <Checklist items={safetyItems} value={checks} onChange={setChecks} />
            <ul className="mt-4 space-y-1 text-sm text-stone-700">
              {episode.safety.slice(0, 3).map((s, i) => (
                <li key={i}>⚠️ {tx(s, lang)}</li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                disabled={!safetyItems.every((s) => checks[s.key])}
                onClick={() => {
                  setPhase('steps');
                  checkpoint(index);
                }}
                className="btn-3d rounded-2xl bg-emerald-600 px-6 py-3 text-lg font-black text-white focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-400"
              >
                ✔ {et(lang, 'imReady')}
              </button>
              <button type="button" onClick={onClose} className="btn-3d rounded-2xl bg-white px-5 py-3 font-bold text-stone-700 ring-1 ring-stone-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-400">
                {et(lang, 'notToday')}
              </button>
            </div>
          </section>
        )}

        {phase === 'steps' && step && (
          <section className="mt-4 overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-stone-200" aria-labelledby="step-heading">
            <div className="grid md:grid-cols-[1.1fr_1fr]">
              <div ref={stageRef} className={`relative bg-sky-100 ${full ? 'flex flex-col justify-center overflow-auto' : ''}`}>
                {view === '3d' ? (
                  <Suspense
                    fallback={
                      <InstructorFigure demo={step.demo} instructor={instructor} module={episode.module} still stillPose="start" showArrow={false} className="aspect-square w-full" />
                    }
                  >
                    <Instructor3D
                      demo={step.demo}
                      instructor={instructor}
                      module={episode.module}
                      playing={!paused}
                      speed={speed}
                      replayToken={replayToken}
                      camera={camera}
                      cameraToken={cameraToken}
                      still={reduced}
                      onUnavailable={() => chooseView('2d')}
                      onTime={onTime}
                      seek={seek}
                      className={full ? 'mx-auto aspect-square h-[70vh] max-w-full' : 'aspect-square w-full'}
                      title={`${tx(INSTRUCTORS[instructor].name, lang)}: ${tx(step.text, lang)}`}
                    />
                  </Suspense>
                ) : (
                  <InstructorFigure
                    key={`${step.id}:${replayToken}`}
                    demo={step.demo}
                    instructor={instructor}
                    module={episode.module}
                    playing={!paused}
                    speed={speed}
                    showArrow
                    className="aspect-square w-full"
                    title={`${tx(INSTRUCTORS[instructor].name, lang)}: ${tx(step.text, lang)}`}
                  />
                )}
                {speed < 1 && !reduced && (
                  <p className="pointer-events-none absolute left-2 top-2 rounded-full bg-white/90 px-3 py-1 text-xs font-black text-sky-800 shadow-sm">🐢 {et(lang, 'slowMotion')} ½×</p>
                )}
                {reduced && <p className="absolute inset-x-2 top-12 rounded-xl bg-white/90 p-2 text-xs text-stone-600">{et(lang, 'motionOff')}</p>}
                {captions && (
                  <p className="pointer-events-none mx-2 -mt-14 mb-2 rounded-xl bg-stone-900/80 px-3 py-2 text-center text-base font-bold leading-snug text-white" aria-hidden="true" style={{ position: 'relative' }}>
                    {tx(step.text, lang)}
                    {countText ? ` · ${countText}` : ''}
                  </p>
                )}
                {view === '3d' && !reduced && (
                  <div className="border-t border-sky-200 bg-white/90 px-2.5 py-2">
                    <p className="text-xs font-black text-stone-700" id="timeline-label">
                      {et(lang, 'timeline')}: <span className="text-sky-800">{et(lang, `phase_${TIMELINE_PHASES[phaseIdx].id}` as any)}</span>
                    </p>
                    <input
                      ref={sliderRef}
                      type="range"
                      min={0}
                      max={LOOP_MS - 1}
                      step={10}
                      defaultValue={0}
                      aria-label={et(lang, 'timelineSlider')}
                      onChange={(e) => jumpTo(Number(e.target.value))}
                      className="mt-1 w-full accent-sky-700"
                    />
                    <ol aria-labelledby="timeline-label" className="mt-1 grid grid-cols-7 gap-1">
                      {TIMELINE_PHASES.map((ph, i) => (
                        <li key={ph.id}>
                          <button
                            type="button"
                            onClick={() => jumpTo(ph.from + 1)}
                            aria-current={i === phaseIdx ? 'step' : undefined}
                            className={`min-h-[40px] w-full rounded-lg px-1 py-1 text-[11px] font-bold leading-tight focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-400 ${
                              i === phaseIdx ? 'bg-sky-700 text-white' : 'bg-sky-50 text-stone-700 ring-1 ring-sky-200'
                            }`}
                          >
                            {et(lang, `phase_${ph.id}` as any)}
                          </button>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
                <StageControls
                  lang={lang}
                  view={view}
                  can3d={hasWebGL()}
                  onView={chooseView}
                  speed={speed}
                  onSpeed={setSpeed}
                  onReplay={() => {
                    setReplayToken((t) => t + 1);
                    setPaused(false);
                  }}
                  camera={camera}
                  onCamera={(c) => {
                    setCamera(c);
                    setCameraToken((t) => t + 1);
                  }}
                  reduced={reduced}
                  captions={captions}
                  onCaptions={toggleCaptions}
                  full={full}
                  onFull={canFull ? toggleFull : undefined}
                  instructor={instructor}
                  onInstructor={onInstructor}
                />
              </div>
              <div className="flex flex-col p-5 sm:p-6">
                <p className="text-sm font-black uppercase tracking-wide text-sky-700">{stepLabel}</p>
                <h1 id="step-heading" ref={headingRef} tabIndex={-1} aria-live="polite" className="mt-2 text-2xl font-black leading-snug text-stone-800 focus:outline-none sm:text-3xl">
                  {tx(step.text, lang)}
                </h1>
                {countText && <p className="mt-3 inline-flex w-fit rounded-2xl bg-amber-100 px-3 py-1 text-lg font-black text-amber-900">🔁 {countText}</p>}
                <ol className="mt-5 flex flex-wrap gap-1.5" aria-label={stepLabel}>
                  {steps.map((s, i) => (
                    <li key={s.id}>
                      <button
                        type="button"
                        onClick={() => goStep(i)}
                        aria-current={i === index ? 'step' : undefined}
                        aria-label={i === 0 ? et(lang, 'warmup') : i === last ? et(lang, 'cooldown') : et(lang, 'stepOf', { n: i, total: last - 1 })}
                        className={`h-3 rounded-full transition-all focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-400 ${
                          i === index ? 'w-8 bg-sky-600' : i < index ? 'w-3 bg-emerald-500' : 'w-3 bg-stone-300'
                        }`}
                      />
                    </li>
                  ))}
                </ol>
                <div className="mt-6 flex flex-wrap gap-2">
                  <button type="button" onClick={() => { goStep(0); setReplayToken((t) => t + 1); }} disabled={index === 0} className="btn-3d rounded-2xl bg-white px-4 py-3 font-bold text-stone-700 ring-1 ring-stone-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-400">
                    ⏮ {et(lang, 'restartEpisode')}
                  </button>
                  <button type="button" onClick={() => goStep(index - 1)} disabled={index === 0} className="btn-3d rounded-2xl bg-white px-4 py-3 font-bold text-stone-700 ring-1 ring-stone-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-400">
                    ← {et(lang, 'back')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPaused((p) => !p);
                      kidSpeech.stop();
                    }}
                    aria-pressed={paused}
                    className="btn-3d rounded-2xl bg-white px-4 py-3 font-bold text-stone-700 ring-1 ring-stone-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-400"
                  >
                    {paused ? `▶ ${et(lang, 'play')}` : `⏸ ${et(lang, 'pause')}`}
                  </button>
                  <button type="button" onClick={() => say(`${tx(step.text, lang)} ${countText}`, lang)} className="btn-3d rounded-2xl bg-white px-4 py-3 font-bold text-stone-700 ring-1 ring-stone-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-400">
                    🔊 {et(lang, 'listen')}
                  </button>
                  <button
                    type="button"
                    onClick={() => (index === last ? (kidSpeech.stop(), setPhase('finish')) : goStep(index + 1))}
                    className="btn-3d rounded-2xl bg-emerald-600 px-5 py-3 font-black text-white focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-400"
                  >
                    {et(lang, 'next')} →
                  </button>
                </div>
                <div className="mt-6 space-y-2">
                  <Fold title={`🌬️ ${et(lang, 'breathing')}`} items={episode.breathing} lang={lang} />
                  <Fold title={`👀 ${et(lang, 'careful')}`} items={episode.mistakes} lang={lang} />
                  <Fold title={`🪑 ${et(lang, 'easierWay')}`} items={episode.modifications} lang={lang} />
                  <Fold title={`🛟 ${et(lang, 'safety')}`} items={episode.safety} lang={lang} />
                </div>
              </div>
            </div>
          </section>
        )}

        {phase === 'finish' && (
          <section className="mt-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-stone-200 sm:p-6" aria-labelledby="finish-heading">
            <div className="flex items-center gap-2">
              <h1 id="finish-heading" ref={headingRef} tabIndex={-1} className="text-2xl font-black text-stone-800 focus:outline-none">
                {et(lang, 'didYouPractise')}
              </h1>
              <SayButton text={`${et(lang, 'didYouPractise')} ${practiceItems.map((p) => p.text).join(' ')}`} lang={lang} />
            </div>
            <p className="mt-2 text-stone-700">{tx(episode.completion, lang)}</p>
            <Checklist items={practiceItems} value={ticks} onChange={setTicks} />
            {saveError && (
              <p role="alert" className="mt-4 rounded-2xl bg-rose-50 p-3 font-bold text-rose-800 ring-1 ring-rose-200">
                {saveError}
              </p>
            )}
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                disabled={saving || !practiceItems.every((p) => ticks[p.key])}
                onClick={() => void finish(true)}
                className="btn-3d rounded-2xl bg-emerald-600 px-6 py-3 text-lg font-black text-white focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-400"
              >
                {saving ? et(lang, 'saving') : `🙌 ${et(lang, 'iPractised')}`}
              </button>
              <button type="button" disabled={saving} onClick={() => void finish(false)} className="btn-3d rounded-2xl bg-white px-5 py-3 font-bold text-stone-700 ring-1 ring-stone-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-400">
                👀 {et(lang, 'iOnlyWatched')}
              </button>
              <button type="button" disabled={saving} onClick={() => setPhase('steps')} className="rounded-2xl px-4 py-3 font-bold text-stone-600 underline focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-400">
                ← {et(lang, 'back')}
              </button>
            </div>
          </section>
        )}

        {phase === 'done' && result && (
          <section className="mt-4 rounded-3xl bg-white p-6 text-center shadow-sm ring-1 ring-stone-200" aria-labelledby="done-heading">
            <InstructorFigure demo={{ start: 'stand', action: 'namaste', end: 'namaste' }} instructor={instructor} module={episode.module} playing={!reduced} className="mx-auto h-44 w-44 rounded-3xl" />
            <h1 id="done-heading" ref={headingRef} tabIndex={-1} className="mt-3 text-3xl font-black text-stone-800 focus:outline-none">
              {result.watchedOnly ? '👀' : '🎉'} {result.watchedOnly ? et(lang, 'status_viewed') : et(lang, 'wellDone')}
            </h1>
            <p className="mt-2 text-lg font-bold text-stone-700" role="status">
              {result.watchedOnly ? et(lang, 'watchedSaved') : result.starsAdded ? `⭐ ${et(lang, 'starsAdded', { n: result.starsAdded })}` : et(lang, 'starsAlready')}
            </p>
            {result.newBadges.length > 0 && (
              <div className="mx-auto mt-4 max-w-md rounded-2xl bg-amber-50 p-4 ring-1 ring-amber-300">
                <p className="font-black text-amber-900">🏅 {et(lang, 'newBadge')}</p>
                {result.newBadges.map((id) => {
                  const b = BADGES.find((x) => x.id === id)!;
                  return (
                    <p key={id} className="mt-1 text-stone-800">
                      {b.icon} {tx(b.name, lang)}
                    </p>
                  );
                })}
              </div>
            )}
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {nextEpisode && nextEpisode.id !== episode.id && (
                <button type="button" onClick={() => onNext(nextEpisode)} className="btn-3d rounded-2xl bg-emerald-600 px-6 py-3 text-lg font-black text-white focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-400">
                  ▶ {et(lang, 'nextForYou')}: {tx(nextEpisode.title, lang)}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setTicks({});
                  setIndex(0);
                  setPhase('steps');
                }}
                className="btn-3d rounded-2xl bg-white px-5 py-3 font-bold text-stone-700 ring-1 ring-stone-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-400"
              >
                🔁 {et(lang, 'practiseAgain')}
              </button>
              <button type="button" onClick={onClose} className="btn-3d rounded-2xl bg-white px-5 py-3 font-bold text-stone-700 ring-1 ring-stone-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-400">
                {et(lang, 'episodes')}
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

const InfoList: React.FC<{ title: string; icon: string; items: Text[]; lang: UiLang }> = ({ title, icon, items, lang }) => (
  <div>
    <h2 className="font-black text-stone-800">
      {icon} {title}
    </h2>
    <ul className="mt-1 list-disc space-y-1 pl-5 text-stone-700">
      {items.map((t, i) => (
        <li key={i}>{tx(t, lang)}</li>
      ))}
    </ul>
  </div>
);

const Fold: React.FC<{ title: string; items: Text[]; lang: UiLang }> = ({ title, items, lang }) =>
  items.length ? (
    <details className="rounded-2xl bg-stone-50 px-4 py-2 ring-1 ring-stone-200">
      <summary className="cursor-pointer font-bold text-stone-800 focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-400">{title}</summary>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-stone-700">
        {items.map((t, i) => (
          <li key={i}>{tx(t, lang)}</li>
        ))}
      </ul>
    </details>
  ) : null;

const Checklist: React.FC<{ items: { key: string; text: string }[]; value: Record<string, boolean>; onChange: (v: Record<string, boolean>) => void }> = ({
  items,
  value,
  onChange,
}) => (
  <ul className="mt-4 space-y-2">
    {items.map((item) => (
      <li key={item.key}>
        <label className={`flex cursor-pointer items-center gap-3 rounded-2xl p-3 text-lg font-bold ring-2 ${value[item.key] ? 'bg-emerald-50 text-emerald-900 ring-emerald-400' : 'bg-white text-stone-700 ring-stone-200'}`}>
          <input
            type="checkbox"
            checked={!!value[item.key]}
            onChange={(e) => onChange({ ...value, [item.key]: e.target.checked })}
            className="h-7 w-7 shrink-0 accent-emerald-600"
          />
          {item.text}
        </label>
      </li>
    ))}
  </ul>
);

/** Under the guide: 3D / drawing, speed, replay and (3D) camera presets. Big, labelled, keyboard friendly. */
const StageControls: React.FC<{
  lang: UiLang;
  view: '3d' | '2d';
  can3d: boolean;
  onView: (v: '3d' | '2d') => void;
  speed: number;
  onSpeed: (s: number) => void;
  onReplay: () => void;
  camera: CameraView;
  onCamera: (c: CameraView) => void;
  reduced: boolean;
  captions: boolean;
  onCaptions: () => void;
  full: boolean;
  onFull?: () => void;
  instructor: InstructorId;
  onInstructor?: (id: InstructorId) => void;
}> = ({ lang, view, can3d, onView, speed, onSpeed, onReplay, camera, onCamera, reduced, captions, onCaptions, full, onFull, instructor, onInstructor }) => {
  const chip = (on: boolean) =>
    `min-h-[40px] rounded-xl px-3 py-1.5 text-sm font-black focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-400 ${
      on ? 'bg-sky-700 text-white' : 'bg-white text-stone-700 ring-1 ring-stone-300'
    }`;
  return (
    <div className="space-y-2 border-t border-sky-200 bg-sky-50 p-2.5">
      <div className="flex flex-wrap items-center gap-2">
        {can3d && (
          <div role="group" aria-label={et(lang, 'viewLabel')} className="flex gap-1">
            <button type="button" aria-pressed={view === '3d'} onClick={() => onView('3d')} className={chip(view === '3d')}>
              🧊 {et(lang, 'view3d')}
            </button>
            <button type="button" aria-pressed={view === '2d'} onClick={() => onView('2d')} className={chip(view === '2d')}>
              ✏️ {et(lang, 'viewDrawing')}
            </button>
          </div>
        )}
        {!reduced && (
          <>
            <div role="group" aria-label={et(lang, 'speedLabel')} className="flex gap-1">
              {SPEEDS.map((s) => (
                <button key={s} type="button" aria-pressed={speed === s} onClick={() => onSpeed(s)} className={chip(speed === s)}>
                  {s === 1 ? `🐇 ${et(lang, 'normalSpeed')}` : `🐢 ${et(lang, 'slowMotion')}`}
                </button>
              ))}
            </div>
            <button type="button" onClick={onReplay} className={chip(false)}>
              ↺ {et(lang, 'replay')}
            </button>
          </>
        )}
        <button type="button" aria-pressed={captions} onClick={onCaptions} className={chip(captions)}>
          💬 {et(lang, 'captions')}
        </button>
        {onFull && (
          <button type="button" aria-pressed={full} onClick={onFull} className={chip(full)}>
            ⛶ {et(lang, full ? 'exitFullscreen' : 'fullscreen')}
          </button>
        )}
        {onInstructor && (
          <div role="group" aria-label={et(lang, 'guideLabel')} className="flex gap-1">
            {INSTRUCTOR_IDS.map((id) => (
              <button key={id} type="button" aria-pressed={instructor === id} onClick={() => onInstructor(id)} className={chip(instructor === id)}>
                <img src={INSTRUCTORS[id].portrait} alt="" className="mr-1 inline h-6 w-6 rounded-full object-cover" />
                {tx(INSTRUCTORS[id].name, lang)}
              </button>
            ))}
          </div>
        )}
      </div>
      {view === '3d' && (
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label={et(lang, 'cameraLabel')} className="flex flex-wrap gap-1">
            {CAMERAS.map((c) => (
              <button key={c.id} type="button" aria-pressed={camera === c.id} onClick={() => onCamera(c.id)} className={chip(camera === c.id)}>
                🎥 {et(lang, c.label)}
              </button>
            ))}
          </div>
          <p className="text-xs font-bold text-stone-500">{et(lang, 'dragToTurn')}</p>
        </div>
      )}
    </div>
  );
};

export default EpisodePlayer;
