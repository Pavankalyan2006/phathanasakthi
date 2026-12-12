// Space & Universe Explorer (/space, /space/<section>, /space/planets/<id>). Every student,
// Class 1-10, English/Telugu/Hindi. 3D views are lazy chunks; without WebGL (or after a GPU
// failure) the page says so and shows the same facts as a clearly labelled text view.
import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { ArrowLeft, Minus, Pause, Play, Plus, RotateCcw, Volume2, Square } from 'lucide-react';
import type { Student } from '../../types';
import { kidPrefs, uiLangOf } from '../../services/kidPrefs';
import { kidSpeech } from '../../services/speechSynthesis';
import { offlineStorage } from '../../services/offlineStorage';
import { STUDENT_UPDATED_EVENT } from '../../services/progressSync';
import { spaceApi } from '../../services/spaceApi';
import { LanguageSwitch } from '../easy/EasyBits';
import { isForBand, LESSONS, lessonsForTopic, planFor, type ClassSpaceConfig } from '../../data/space/curriculum';
import { ASTRONAUTS, MISSIONS, AGENCIES } from '../../data/space/missions';
import { orbitLabel, PLANETS, planetById, rotationLabel, type PlanetId } from '../../data/space/planets';
import { badges, streak, summary, type SpaceProgress } from '../../data/space/progress';
import { SUN_LAYERS, type QuizAnswer, type QuizTopic } from '../../data/space/quiz';
import { st, type SpaceStringKey } from '../../data/space/strings';
import { bandOf, bandText, classNumOf, SOURCES, tx, type Lesson, type SectionId, type TopicId, type UiLang } from '../../data/space/types';
import { DeepSpaceArt, LightTimeSim, MoonPhaseSim, PlanetDisc, SatelliteSim, SeasonsSim, StarLifeSim, SunLayersDiagram, WeightSim } from './SpaceSims';
import SpaceQuiz, { type QuizResult } from './SpaceQuiz';
import { PlanetIcon } from './SpaceIcon';
import { webglAvailable } from './three/textures';

const SolarSystem3D = lazy(() => import('./three/SolarSystem3D'));
const Body3D = lazy(() => import('./three/Body3D'));

type Route = { section: SectionId | 'home'; planet?: PlanetId };
function routeFromPath(): Route {
  const parts = location.pathname.split('/').filter(Boolean); // ['space', section, id]
  const section = (parts[1] || 'home') as SectionId | 'home';
  if (section === 'planets' && parts[2] && planetById(parts[2])) return { section, planet: parts[2] as PlanetId };
  return { section: section === 'home' || SECTIONS.some((s) => s.id === section) ? section : 'home' };
}
const SECTIONS: { id: SectionId; emoji: string; tint: string }[] = [
  { id: 'solar_system', emoji: '☀️', tint: 'from-amber-500/30' }, { id: 'planets', emoji: '🪐', tint: 'from-orange-500/30' },
  { id: 'sun_stars', emoji: '⭐', tint: 'from-yellow-500/30' }, { id: 'moon_satellites', emoji: '🌙', tint: 'from-slate-400/30' },
  { id: 'earth_space', emoji: '🌍', tint: 'from-sky-500/30' }, { id: 'galaxies', emoji: '🌌', tint: 'from-violet-500/30' },
  { id: 'cosmology', emoji: '🎆', tint: 'from-fuchsia-500/30' }, { id: 'missions', emoji: '🚀', tint: 'from-rose-500/30' },
  { id: 'astronauts', emoji: '👩‍🚀', tint: 'from-teal-500/30' }, { id: 'quiz', emoji: '🏆', tint: 'from-emerald-500/30' },
  { id: 'activities', emoji: '🧪', tint: 'from-cyan-500/30' }, { id: 'discoveries', emoji: '🔭', tint: 'from-indigo-500/30' },
];
const sectionName = (lang: UiLang, id: SectionId) => st(lang, `s_${id}` as SpaceStringKey);
const dayNumber = (day: string) => Math.floor(Date.parse(`${day}T00:00:00Z`) / 86_400_000);

function useVoice(lang: UiLang) {
  const [speaking, setSpeaking] = useState(false);
  const stop = useCallback(() => { kidSpeech.stop(); setSpeaking(false); }, []);
  const toggle = useCallback((text: string) => {
    if (speaking) return stop();
    setSpeaking(true);
    void kidSpeech.speakText(text, lang as any, { onEnd: () => setSpeaking(false), onError: () => setSpeaking(false) } as any).catch(() => setSpeaking(false));
  }, [lang, speaking, stop]);
  useEffect(() => () => kidSpeech.stop(), []);
  return { speaking, toggle, stop };
}

const Btn: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }> = ({ active, className = '', ...p }) => (
  <button type="button" {...p} aria-pressed={active} className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-black ring-1 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300 ${active ? 'bg-amber-400 text-slate-900 ring-amber-500' : 'bg-slate-800 text-slate-100 ring-slate-600 hover:bg-slate-700'} ${className}`} />
);

/** Lazy 3D with loading, "not available" and retry states. Never swaps in a picture silently. */
const Viewer3D: React.FC<{ lang: UiLang; height: string; render: (onFail: (r: string) => void) => React.ReactNode }> = ({ lang, height, render }) => {
  const [failed, setFailed] = useState<string | null>(() => (webglAvailable() ? null : 'no-webgl'));
  const [key, setKey] = useState(0);
  return (
    <div className={`relative overflow-hidden rounded-3xl bg-slate-950 ${height}`}>
      {failed ? (
        <div role="alert" data-testid="space-3d-error" className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center text-sm font-bold text-slate-200">
          <p>{st(lang, 'no3d')}</p>
          {failed !== 'no-webgl' && <Btn onClick={() => { setFailed(null); setKey((k) => k + 1); }}>{st(lang, 'tryAgain')}</Btn>}
        </div>
      ) : (
        <Suspense fallback={<div className="flex h-full items-center justify-center text-sm font-bold text-slate-300" role="status">{st(lang, 'loading3d')}</div>}>
          <React.Fragment key={key}>{render((r) => setFailed(r || 'error'))}</React.Fragment>
        </Suspense>
      )}
    </div>
  );
};

const CertaintyBadge: React.FC<{ lesson: Lesson; lang: UiLang }> = ({ lesson, lang }) => {
  if (!lesson.certainty) return null;
  const tone = { observed: 'bg-emerald-900/60 text-emerald-200', model: 'bg-sky-900/60 text-sky-200', artistic: 'bg-pink-900/60 text-pink-200', uncertain: 'bg-amber-900/60 text-amber-200' }[lesson.certainty];
  return (
    <p className={`mt-2 rounded-xl px-2 py-1 text-xs font-bold ${tone}`}>
      {st(lang, lesson.certainty)}{lesson.certaintyNote ? ` — ${tx(lesson.certaintyNote, lang)}` : ''}
    </p>
  );
};

const LessonCard: React.FC<{ lesson: Lesson; lang: UiLang; classNum: number; done: boolean; assigned: boolean; voice: ReturnType<typeof useVoice>;
  onCheck: (lessonId: string, answer: number) => Promise<{ correct: boolean; starsAdded: number } | null> }> = ({ lesson, lang, classNum, done, assigned, voice, onCheck }) => {
  const band = bandOf(classNum);
  const text = tx(bandText(lesson.text, band), lang);
  const [picked, setPicked] = useState<number | null>(null);
  const [result, setResult] = useState<{ correct: boolean; starsAdded: number } | null>(null);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const art = lesson.visual && !lesson.visual.startsWith('planet:') && !lesson.visual.startsWith('mission:') ? lesson.visual : null;
  const check = async (k: number) => {
    setPicked(k); setBusy(true); setError(false);
    const r = await onCheck(lesson.id, k);
    setBusy(false);
    if (!r) setError(true); else setResult(r);
  };
  const isDone = done || !!result?.correct;
  return (
    <article id={`space-lesson-${lesson.id}`} className="rounded-3xl border-2 border-slate-700 bg-slate-900/90 p-4 text-slate-100">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="text-base font-black"><span aria-hidden>{lesson.emoji}</span> {tx(lesson.title, lang)}</h3>
        <div className="flex flex-wrap gap-1 text-[10px] font-black">
          {assigned && <span className="rounded-full bg-violet-600 px-2 py-0.5">{st(lang, 'fromTeacher')}</span>}
          {!isForBand(lesson, band) && <span className="rounded-full bg-fuchsia-700 px-2 py-0.5">{st(lang, 'challenge')}</span>}
          {isDone && <span className="rounded-full bg-emerald-600 px-2 py-0.5">✓ {st(lang, 'done')}</span>}
        </div>
      </div>
      <p className="mt-2 text-sm font-semibold leading-relaxed text-slate-200">{text}</p>
      {art && <div className="mt-2"><DeepSpaceArt kind={art} lang={lang} /></div>}
      {lesson.facts && <ul className="mt-2 list-disc space-y-0.5 pl-5 text-sm text-slate-300">{lesson.facts.map((f, k) => <li key={k}>{tx(f, lang)}</li>)}</ul>}
      <CertaintyBadge lesson={lesson} lang={lang} />
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Btn onClick={() => voice.toggle(`${tx(lesson.title, lang)}. ${text}`)}>{voice.speaking ? <Square size={12} /> : <Volume2 size={12} />} {voice.speaking ? st(lang, 'stop') : st(lang, 'listen')}</Btn>
        {lesson.source && <a href={lesson.source.url} target="_blank" rel="noreferrer noopener" className="text-[11px] font-bold text-sky-300 underline">{st(lang, 'source')}: {lesson.source.name}</a>}
      </div>
      <div className="mt-3 rounded-2xl bg-slate-800 p-3">
        <p className="text-xs font-black uppercase tracking-wide text-amber-300">{st(lang, 'checkTitle')}</p>
        <p className="mt-1 text-sm font-bold">{tx(lesson.check.prompt, lang)}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {lesson.check.options.map((o, k) => (
            <button key={k} type="button" disabled={busy || !!result?.correct} onClick={() => check(k)} aria-pressed={picked === k}
              className={`min-h-10 rounded-xl border-2 px-3 py-1.5 text-sm font-bold ${picked === k && result ? (result.correct ? 'border-emerald-400 bg-emerald-900/60' : 'border-rose-400 bg-rose-900/50') : 'border-slate-600 bg-slate-900 hover:border-slate-400'}`}>{tx(o, lang)}</button>
          ))}
        </div>
        <div aria-live="polite">
          {result && <p className={`mt-2 text-sm font-black ${result.correct ? 'text-emerald-300' : 'text-rose-300'}`}>{result.correct ? st(lang, 'checkRight') : st(lang, 'checkWrong')}{result.starsAdded > 0 && ` ⭐ ${st(lang, 'starsAdded', { n: result.starsAdded })}`}</p>}
          {error && <p className="mt-2 text-sm font-bold text-rose-300" role="alert">{st(lang, 'saveFailed')}</p>}
        </div>
      </div>
    </article>
  );
};

const PlanetFacts: React.FC<{ id: PlanetId; lang: UiLang; classNum: number }> = ({ id, lang, classNum }) => {
  const p = planetById(id)!;
  const rot = rotationLabel(p.rotationHours);
  const orb = orbitLabel(p.orbitDays);
  const rows: [SpaceStringKey, string][] = [
    ['kind', tx(p.kind, lang)],
    ['distance', `${p.distanceMkm.toLocaleString('en-IN')} ${st(lang, 'millionKm')} (${(p.distanceMkm / 149.6).toFixed(2)} AU)`],
    ['diameter', `${p.diameterKm.toLocaleString('en-IN')} km`],
    ['moons', `${p.moons}${p.moonsNote ? ' *' : ''}`],
    ['rotation', `${rot.value} ${st(lang, rot.unit)} ${rot.backwards ? st(lang, 'backwards') : ''}`],
    ['orbit', `${orb.value} ${st(lang, orb.unit)}`],
    ['temperature', `${p.meanTempC} °C`],
    ['tilt', `${p.tiltDeg}°`],
    ['surface', tx(p.surface, lang)],
    ['atmosphere', tx(p.atmosphere, lang)],
  ];
  return (
    <section aria-label={tx(p.name, lang)} className="rounded-3xl bg-slate-900 p-4 text-slate-100">
      <h3 className="text-xl font-black text-amber-300">{p.emoji} {tx(p.name, lang)}</h3>
      <dl className="mt-2 grid gap-x-4 gap-y-1 text-sm sm:grid-cols-2">
        {rows.map(([k, v]) => <div key={k} className="flex gap-2 border-b border-slate-800 py-1"><dt className="shrink-0 font-black text-slate-400">{st(lang, k)}:</dt><dd className="font-bold">{v}</dd></div>)}
      </dl>
      {p.moonsNote && <p className="mt-1 text-[11px] text-slate-400">* {tx(p.moonsNote, lang)}</p>}
      <h4 className="mt-3 text-sm font-black text-amber-300">{st(lang, 'explain')}</h4>
      <p className="text-sm font-semibold leading-relaxed">{tx(bandText(p.text, bandOf(classNum)), lang)}</p>
      <h4 className="mt-3 text-sm font-black text-amber-300">{st(lang, 'facts')}</h4>
      <ul className="list-disc pl-5 text-sm">{p.facts.map((f, k) => <li key={k}>{tx(f, lang)}</li>)}</ul>
      <h4 className="mt-3 text-sm font-black text-amber-300">{st(lang, 'observedVsArt')}</h4>
      <p className="text-sm">{tx(p.observed, lang)}</p>
      <p className="mt-2 text-[11px] text-slate-400">{st(lang, 'source')}: <a className="underline" href={SOURCES.nasaFacts.url} target="_blank" rel="noreferrer noopener">{SOURCES.nasaFacts.name}</a>{p.moonsNote && <> · <a className="underline" href={SOURCES.nasaMoons.url} target="_blank" rel="noreferrer noopener">{SOURCES.nasaMoons.name}</a></>}</p>
    </section>
  );
};

const ViewControls: React.FC<{ lang: UiLang; onZoom: (d: 1 | -1) => void; onReset: () => void; children?: React.ReactNode }> = ({ lang, onZoom, onReset, children }) => (
  <div className="flex flex-wrap gap-1.5">
    <Btn onClick={() => onZoom(1)} aria-label={st(lang, 'zoomIn')}><Plus size={14} /></Btn>
    <Btn onClick={() => onZoom(-1)} aria-label={st(lang, 'zoomOut')}><Minus size={14} /></Btn>
    <Btn onClick={onReset}><RotateCcw size={14} /> {st(lang, 'reset')}</Btn>
    {children}
  </div>
);

const SpacePage: React.FC<{ student: Student; onBack: () => void; onStudentChanged?: () => void }> = ({ student, onBack, onStudentChanged }) => {
  const reduced = !!useReducedMotion();
  const lang = uiLangOf(student);
  const classNum = classNumOf(student.grade) || 1;
  const band = bandOf(classNum);
  const [route, setRoute] = useState<Route>(routeFromPath);
  const [progress, setProgress] = useState<SpaceProgress>(() => spaceApi.cached(student.id, classNum));
  const [config, setConfig] = useState<ClassSpaceConfig>({ topics: planFor(band).topics, assigned: [] });
  const [today, setToday] = useState(() => new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10));
  const [quiz, setQuiz] = useState<{ topic: QuizTopic; attempt: number | string } | null>(null);
  const voice = useVoice(lang);
  const viewedQueue = useRef<string[]>([]);
  const viewedTimer = useRef<number | null>(null);

  useEffect(() => {
    spaceApi.load().then((s) => { setProgress(s.progress); setConfig(s.config); setToday(s.today); spaceApi.save(student.id, s.progress); }).catch(() => undefined);
  }, [student.id]);
  useEffect(() => { const onPop = () => { setRoute(routeFromPath()); setQuiz(null); }; window.addEventListener('popstate', onPop); return () => window.removeEventListener('popstate', onPop); }, []);

  const go = (r: Route) => {
    voice.stop(); setQuiz(null);
    const path = r.section === 'home' ? '/space' : r.planet ? `/space/planets/${r.planet}` : `/space/${r.section}`;
    if (location.pathname !== path) history.pushState(null, '', path);
    setRoute(r);
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  };

  const applyServer = (p: SpaceProgress, starsAdded: number, stars: number) => {
    setProgress(p); spaceApi.save(student.id, p);
    if (starsAdded) { offlineStorage.updateCurrentStudent({ stars }); window.dispatchEvent(new CustomEvent(STUDENT_UPDATED_EVENT)); onStudentChanged?.(); }
  };
  const viewed = useCallback((id: string) => {
    if (!viewedQueue.current.includes(id)) viewedQueue.current.push(id);
    setProgress((p) => ({ ...p, recent: [id, ...p.recent.filter((x) => x !== id)].slice(0, 30) }));
    if (viewedTimer.current) window.clearTimeout(viewedTimer.current);
    viewedTimer.current = window.setTimeout(() => {
      const ids = viewedQueue.current.splice(0);
      if (ids.length) spaceApi.viewed(ids).catch(() => undefined);
    }, 1500);
  }, []);
  useEffect(() => { if (route.planet) viewed(`planet:${route.planet}`); else if (route.section !== 'home') viewed(`section:${route.section}`); }, [route, viewed]);

  const onCheck = async (lessonId: string, answer: number) => {
    try { const r = await spaceApi.lesson(lessonId, answer); if (r.correct) applyServer(r.progress, r.starsAdded, r.stars); return { correct: r.correct, starsAdded: r.starsAdded }; } catch { return null; }
  };
  const submitQuiz = async (topic: QuizTopic, attempt: number | string, answers: QuizAnswer[]): Promise<QuizResult> => {
    const r = await spaceApi.quiz(topic, typeof attempt === 'number' ? attempt : 1, answers);
    applyServer(r.progress, r.starsAdded, r.stars);
    return { score: r.score, total: r.total, starsAdded: r.starsAdded, passed: r.passed };
  };
  const startQuiz = (topic: QuizTopic) => setQuiz({ topic, attempt: topic === 'daily' ? today : (progress.quizzes[topic as TopicId]?.attempts || 0) + 1 });

  const sum = summary(progress);
  const myBadges = badges(progress, today);
  const streakDays = streak(progress, today);
  const firstName = (student.name || '').split(' ')[0];

  const lessonList = (topic: TopicId) => {
    const ls = [...lessonsForTopic(topic)].sort((a, b) => Number(!isForBand(a, band)) - Number(!isForBand(b, band)) || Number(!config.assigned.includes(a.id)) - Number(!config.assigned.includes(b.id)));
    return (
      <section aria-label={st(lang, 'lessons')} className="grid gap-3 lg:grid-cols-2">
        {ls.map((l) => <LessonCard key={l.id} lesson={l} lang={lang} classNum={classNum} done={progress.lessonsDone.includes(l.id)} assigned={config.assigned.includes(l.id)} voice={voice} onCheck={onCheck} />)}
      </section>
    );
  };
  const quizButton = (topic: TopicId) => (
    <Btn onClick={() => startQuiz(topic)} className="!px-4 !py-2 !text-sm">🏆 {st(lang, 's_quiz')}: {sectionName(lang, topic)}{progress.quizzes[topic] ? ` · ${st(lang, 'best')} ${progress.quizzes[topic]!.best}/10` : ''}</Btn>
  );

  // ---------- 3D controls state ----------
  const [paused, setPaused] = useState(reduced);
  const [speed, setSpeed] = useState(1);
  const [showOrbits, setShowOrbits] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [resetToken, setResetToken] = useState(0);
  const [zoomToken, setZoomToken] = useState<{ dir: 1 | -1; token: number } | null>(null);
  const [selected, setSelected] = useState<PlanetId | null>(null);
  const [sunMode, setSunMode] = useState<'surface' | 'layers'>('surface');
  const [layer, setLayer] = useState<string | null>(null);
  const [flareToken, setFlareToken] = useState(0);
  const [autoRotate, setAutoRotate] = useState(!reduced);
  const zoom = (dir: 1 | -1) => setZoomToken({ dir, token: Date.now() });
  const labels = useMemo(() => Object.fromEntries([['sun', lang === 'Telugu' ? 'సూర్యుడు' : lang === 'Hindi' ? 'सूर्य' : 'Sun'], ...PLANETS.map((p) => [p.id, tx(p.name, lang)])]), [lang]);

  const bodyView = (body: Parameters<typeof Body3D>[0]['body'], extra?: React.ReactNode, height = 'h-[320px] sm:h-[420px]') => (
    <div className="space-y-2">
      <Viewer3D lang={lang} height={height} render={(fail) => (
        <Body3D body={body} sunMode={sunMode} selectedLayer={layer} onLayer={setLayer} flareToken={flareToken} autoRotate={autoRotate} resetToken={resetToken} zoomToken={zoomToken} reducedMotion={reduced} onUnavailable={fail} ariaLabel={`${labels[body] || body} 3D`} />
      )} />
      <ViewControls lang={lang} onZoom={zoom} onReset={() => setResetToken(Date.now())}>
        <Btn active={autoRotate} onClick={() => setAutoRotate((v) => !v)}>{autoRotate ? <Pause size={14} /> : <Play size={14} />} {autoRotate ? st(lang, 'pause') : st(lang, 'play')}</Btn>
        {extra}
      </ViewControls>
      <p className="text-[11px] font-bold text-slate-400">ⓘ {st(lang, 'dragHint')} {st(lang, 'scaleNote')}</p>
    </div>
  );

  // ---------- sections ----------
  let content: React.ReactNode;
  const s = route.section;
  if (quiz) {
    const title = quiz.topic === 'daily' ? st(lang, 'dailyChallenge') : `${st(lang, 's_quiz')}: ${sectionName(lang, quiz.topic as SectionId)}`;
    content = <SpaceQuiz key={`${quiz.topic}-${quiz.attempt}`} topic={quiz.topic} classNum={classNum} attempt={quiz.attempt} lang={lang} title={title}
      onSubmit={(a) => submitQuiz(quiz.topic, quiz.attempt, a)} onClose={() => setQuiz(null)} onRetry={quiz.topic === 'daily' ? undefined : () => startQuiz(quiz.topic)} />;
  } else if (s === 'home') {
    const dn = dayNumber(today);
    const planetOfDay = PLANETS[dn % PLANETS.length];
    const pool = LESSONS.filter((l) => isForBand(l, band) && l.topic !== 'planets');
    const discovery = pool[dn % pool.length];
    const next = LESSONS.filter((l) => config.topics.includes(l.topic) && isForBand(l, band) && !progress.lessonsDone.includes(l.id));
    const assignedTodo = config.assigned.filter((id) => !progress.lessonsDone.includes(id));
    const daily = progress.daily[today];
    content = (
      <div className="space-y-4">
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950 via-slate-950 to-black p-5 text-white">
          <div className="space-stars pointer-events-none absolute inset-0 opacity-70" aria-hidden />
          <div className="relative flex flex-wrap items-center gap-4">
            <svg viewBox="0 0 160 160" className={`h-36 w-36 shrink-0 ${reduced ? '' : 'space-spin'}`} aria-hidden>
              <circle cx={80} cy={80} r={14} fill="#ffb300" />
              {[30, 46, 62, 76].map((r, k) => <g key={r}><circle cx={80} cy={80} r={r} fill="none" stroke="#475569" strokeDasharray="3 4" /><circle cx={80 + r * Math.cos(k * 1.7)} cy={80 + r * Math.sin(k * 1.7)} r={[4, 5, 9, 7][k]} fill={['#c1440e', '#2b6cb0', '#d8b48a', '#7cc4cc'][k]} /></g>)}
            </svg>
            <div className="min-w-0 flex-1">
              <h2 className="text-2xl font-black">{st(lang, 'hello', { name: firstName })}</h2>
              <p className="mt-1 text-sm font-semibold text-slate-300">{st(lang, 'cardText')}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Btn onClick={() => go({ section: 'solar_system' })} className="!px-4 !py-2 !text-sm">☀️ {st(lang, 's_solar_system')} (3D)</Btn>
                {next[0] && <Btn onClick={() => { go({ section: next[0].topic }); setTimeout(() => document.getElementById(`space-lesson-${next[0].id}`)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }), 300); }} className="!px-4 !py-2 !text-sm">▶ {st(lang, 'continueLearning')}: {tx(next[0].title, lang)}</Btn>}
              </div>
            </div>
          </div>
        </section>
        <div className="grid gap-3 md:grid-cols-3">
          <button type="button" onClick={() => go({ section: 'planets', planet: planetOfDay.id })} className="flex items-center gap-3 rounded-3xl bg-slate-900 p-4 text-left text-slate-100 ring-1 ring-slate-700 hover:ring-amber-400">
            <PlanetDisc id={`pod-${planetOfDay.id}`} look={planetOfDay.look} size={80} label={tx(planetOfDay.name, lang)} />
            <span><span className="block text-xs font-black uppercase text-amber-300">{st(lang, 'planetOfDay')}</span><span className="text-lg font-black">{tx(planetOfDay.name, lang)}</span><span className="block text-xs text-slate-300">{tx(planetOfDay.facts[dn % planetOfDay.facts.length], lang)}</span></span>
          </button>
          <button type="button" onClick={() => go({ section: discovery.topic })} className="rounded-3xl bg-slate-900 p-4 text-left text-slate-100 ring-1 ring-slate-700 hover:ring-amber-400">
            <span className="block text-xs font-black uppercase text-amber-300">{st(lang, 'discoveryOfDay')}</span>
            <span className="text-lg font-black">{discovery.emoji} {tx(discovery.title, lang)}</span>
            <span className="block text-xs text-slate-300 line-clamp-3">{tx(bandText(discovery.text, band), lang)}</span>
          </button>
          <div className="rounded-3xl bg-gradient-to-br from-emerald-900 to-slate-900 p-4 text-slate-100 ring-1 ring-emerald-700">
            <span className="block text-xs font-black uppercase text-emerald-300">{st(lang, 'dailyChallenge')}</span>
            <p className="text-sm font-semibold">{st(lang, 'dailyText')}</p>
            {daily ? <p className="mt-2 font-black text-emerald-300">✓ {st(lang, 'dailyDone', { score: daily.score })}</p> : null}
            <Btn onClick={() => startQuiz('daily')} className="mt-2 !px-4 !py-2 !text-sm">{st(lang, 'start')}</Btn>
          </div>
        </div>
        {assignedTodo.length > 0 && (
          <section className="rounded-3xl bg-violet-950/80 p-4 text-slate-100 ring-1 ring-violet-700">
            <h3 className="font-black text-violet-200">📌 {st(lang, 'fromTeacher')}</h3>
            <div className="mt-2 flex flex-wrap gap-2">{assignedTodo.map((id) => { const l = LESSONS.find((x) => x.id === id)!; return <Btn key={id} onClick={() => { go({ section: l.topic }); setTimeout(() => document.getElementById(`space-lesson-${id}`)?.scrollIntoView(), 300); }}>{l.emoji} {tx(l.title, lang)}</Btn>; })}</div>
          </section>
        )}
        <section aria-label={st(lang, 'forYourClass')}>
          <h3 className="mb-2 text-sm font-black uppercase tracking-wide text-slate-300">{st(lang, 'forYourClass')} · {tx(planFor(band).label, lang)}</h3>
          <ul className="mb-3 list-disc pl-5 text-sm text-slate-300">{planFor(band).objectives.map((o, k) => <li key={k}>{tx(o, lang)}</li>)}</ul>
          <nav className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4" aria-label={st(lang, 'title')}>
            {SECTIONS.map((sec) => {
              const rec = (config.topics as string[]).includes(sec.id);
              return (
                <button key={sec.id} type="button" onClick={() => go({ section: sec.id })} data-testid={`space-section-${sec.id}`}
                  className={`relative rounded-3xl bg-gradient-to-br ${sec.tint} to-slate-900 p-4 text-left text-slate-100 ring-1 ring-slate-700 transition hover:-translate-y-0.5 hover:ring-amber-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300`}>
                  <span className="text-3xl" aria-hidden>{sec.emoji}</span>
                  <span className="mt-1 block text-sm font-black">{sectionName(lang, sec.id)}</span>
                  {rec && <span className="absolute right-2 top-2 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-black text-slate-900">★ {st(lang, 'forYourClass')}</span>}
                </button>
              );
            })}
          </nav>
        </section>
        <div className="grid gap-3 md:grid-cols-2">
          <section className="rounded-3xl bg-slate-900 p-4 text-slate-100">
            <h3 className="font-black text-amber-300">{st(lang, 'progress')}</h3>
            <p className="mt-1 text-sm font-bold">{st(lang, 'lessonsDone')}: {sum.lessonsDoneForClass}/{sum.lessonsForClass} · {st(lang, 'quizzesPassed')}: {sum.quizzesPassed} · 🔥 {streakDays} {st(lang, 'dayStreak')}</p>
            <div className="mt-2 h-3 overflow-hidden rounded-full bg-slate-700" role="progressbar" aria-valuenow={sum.percent} aria-valuemin={0} aria-valuemax={100}><div className="h-full bg-amber-400" style={{ width: `${sum.percent}%` }} /></div>
            <div className="mt-3 flex flex-wrap gap-1.5">{myBadges.map((b) => <span key={b.id} title={tx(b.name, lang)} className={`rounded-full px-2 py-1 text-xs font-black ${b.earned ? 'bg-amber-400 text-slate-900' : 'bg-slate-800 text-slate-500'}`}>{b.emoji} {tx(b.name, lang)}</span>)}</div>
          </section>
          <section className="rounded-3xl bg-slate-900 p-4 text-slate-100">
            <h3 className="font-black text-amber-300">{st(lang, 'recent')}</h3>
            {progress.recent.length === 0 ? <p className="text-sm text-slate-400">—</p> : (
              <div className="mt-2 flex flex-wrap gap-2">{progress.recent.slice(0, 8).map((id) => {
                const [kind, key] = id.split(':');
                if (kind === 'planet' && planetById(key)) return <Btn key={id} onClick={() => go({ section: 'planets', planet: key as PlanetId })}>{planetById(key)!.emoji} {tx(planetById(key)!.name, lang)}</Btn>;
                if (kind === 'section' && SECTIONS.some((x) => x.id === key)) return <Btn key={id} onClick={() => go({ section: key as SectionId })}>{SECTIONS.find((x) => x.id === key)!.emoji} {sectionName(lang, key as SectionId)}</Btn>;
                return null;
              })}</div>
            )}
          </section>
        </div>
      </div>
    );
  } else if (s === 'solar_system') {
    content = (
      <div className="space-y-4">
        <div className="grid gap-3 lg:grid-cols-[1fr_360px]">
          <div className="space-y-2">
            <Viewer3D lang={lang} height="h-[360px] sm:h-[480px]" render={(fail) => (
              <SolarSystem3D key={lang} labels={labels} selected={selected} paused={paused} speed={speed} showOrbits={showOrbits} showLabels={showLabels} resetToken={resetToken} zoomToken={zoomToken}
                reducedMotion={reduced} onSelect={(id) => { setSelected(id); if (id) viewed(`planet:${id}`); }} onUnavailable={fail} ariaLabel={st(lang, 's_solar_system')} />
            )} />
            <ViewControls lang={lang} onZoom={zoom} onReset={() => { setSelected(null); setResetToken(Date.now()); }}>
              <Btn active={!paused} onClick={() => setPaused((v) => !v)}>{paused ? <Play size={14} /> : <Pause size={14} />} {paused ? st(lang, 'play') : st(lang, 'pause')}</Btn>
              <label className="inline-flex items-center gap-1 rounded-xl bg-slate-800 px-2 py-1 text-xs font-black text-slate-100 ring-1 ring-slate-600">{st(lang, 'speed')}
                <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="rounded bg-slate-900 px-1">{[0.25, 0.5, 1, 2, 4].map((v) => <option key={v} value={v}>{v}×</option>)}</select>
              </label>
              <Btn active={showOrbits} onClick={() => setShowOrbits((v) => !v)}>{st(lang, 'orbits')}</Btn>
              <Btn active={showLabels} onClick={() => setShowLabels((v) => !v)}>{st(lang, 'labels')}</Btn>
            </ViewControls>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label={st(lang, 's_planets')}>
              {PLANETS.map((p) => <Btn key={p.id} active={selected === p.id} onClick={() => { setSelected(p.id); viewed(`planet:${p.id}`); }} data-testid={`solar-pick-${p.id}`}>{tx(p.name, lang)}</Btn>)}
            </div>
            <p className="text-[11px] font-bold text-amber-200/80">ⓘ {st(lang, 'scaleNote')}</p>
          </div>
          <div>
            {selected ? <><PlanetFacts id={selected} lang={lang} classNum={classNum} /><Btn className="mt-2" onClick={() => go({ section: 'planets', planet: selected })}>{st(lang, 'open')}: {tx(planetById(selected)!.name, lang)} →</Btn></>
              : <p className="rounded-3xl bg-slate-900 p-4 text-sm font-bold text-slate-300">{st(lang, 'dragHint')}</p>}
          </div>
        </div>
        <details className="rounded-3xl bg-slate-900 p-4 text-slate-100">
          <summary className="cursor-pointer font-black">{st(lang, 'textAlt')}</summary>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">{PLANETS.map((p) => <li key={p.id}><b>{tx(p.name, lang)}</b> — {tx(p.kind, lang)}, {p.distanceMkm.toLocaleString('en-IN')} {st(lang, 'millionKm')}, {p.diameterKm.toLocaleString('en-IN')} km</li>)}</ol>
        </details>
        <div className="flex flex-wrap gap-2">{quizButton('solar_system')}</div>
        {lessonList('solar_system')}
      </div>
    );
  } else if (s === 'planets' && route.planet) {
    const p = planetById(route.planet)!;
    const idx = PLANETS.indexOf(p);
    const lesson = LESSONS.find((l) => l.id === `planet_${p.id}`)!;
    content = (
      <div className="space-y-4">
        <div className="grid gap-3 lg:grid-cols-[1fr_400px]">
          {bodyView(p.id)}
          <PlanetFacts id={p.id} lang={lang} classNum={classNum} />
        </div>
        <LessonCard lesson={lesson} lang={lang} classNum={classNum} done={progress.lessonsDone.includes(lesson.id)} assigned={config.assigned.includes(lesson.id)} voice={voice} onCheck={onCheck} />
        {p.id === 'earth' && <SeasonsSim lang={lang} />}
        <div className="flex flex-wrap gap-2">
          {quizButton('planets')}
          {idx > 0 && <Btn onClick={() => go({ section: 'planets', planet: PLANETS[idx - 1].id })}>← {tx(PLANETS[idx - 1].name, lang)}</Btn>}
          {idx < PLANETS.length - 1 && <Btn onClick={() => go({ section: 'planets', planet: PLANETS[idx + 1].id })}>{tx(PLANETS[idx + 1].name, lang)} →</Btn>}
        </div>
      </div>
    );
  } else if (s === 'planets') {
    content = (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {PLANETS.map((p) => (
            <button key={p.id} type="button" onClick={() => go({ section: 'planets', planet: p.id })} data-testid={`planet-card-${p.id}`} className="flex flex-col items-center rounded-3xl bg-slate-900 p-3 text-slate-100 ring-1 ring-slate-700 transition hover:-translate-y-0.5 hover:ring-amber-400">
              <PlanetDisc id={`card-${p.id}`} look={p.look} size={100} label={tx(p.name, lang)} />
              <span className="font-black">{tx(p.name, lang)}</span>
              <span className="text-xs text-slate-400">{tx(p.kind, lang)}</span>
              {progress.lessonsDone.includes(`planet_${p.id}`) && <span className="mt-1 rounded-full bg-emerald-600 px-2 text-[10px] font-black">✓ {st(lang, 'done')}</span>}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">{quizButton('planets')}</div>
      </div>
    );
  } else if (s === 'sun_stars') {
    const layerInfo = SUN_LAYERS.find((l) => l.id === layer);
    content = (
      <div className="space-y-4">
        <div className="rounded-2xl border-2 border-amber-500 bg-amber-950/70 p-3 text-sm font-black text-amber-100" role="note">⚠️ {tx(LESSONS.find((l) => l.id === 'sun_safety')!.text.c1_2!, lang)}</div>
        <div className="grid gap-3 lg:grid-cols-[1fr_360px]">
          {bodyView('sun', <>
            <Btn active={sunMode === 'surface'} onClick={() => setSunMode('surface')}>🌞 {lang === 'Telugu' ? 'ఉపరితలం' : lang === 'Hindi' ? 'सतह' : 'Surface'}</Btn>
            <Btn active={sunMode === 'layers'} onClick={() => setSunMode('layers')}>🧅 {st(lang, 'sunLayers')}</Btn>
            {sunMode === 'surface' && <Btn onClick={() => setFlareToken(Date.now())}>🔥 {st(lang, 'flare')}</Btn>}
          </>)}
          <section className="rounded-3xl bg-slate-900 p-4 text-slate-100">
            <h3 className="font-black text-amber-300">{st(lang, 'sunLayers')}</h3>
            <SunLayersDiagram lang={lang} selected={layer} onPick={setLayer} size={220} />
            {layerInfo ? <p className="mt-2 text-sm font-bold" aria-live="polite"><b>{tx(layerInfo.name, lang)}:</b> {tx(layerInfo.about, lang)}</p> : <p className="mt-2 text-xs text-slate-400">{st(lang, 'dragHint')}</p>}
            <p className="mt-2 text-[11px] text-slate-400">ⓘ {st(lang, 'model')}</p>
          </section>
        </div>
        <StarLifeSim lang={lang} />
        <div className="flex flex-wrap gap-2">{quizButton('sun_stars')}</div>
        {lessonList('sun_stars')}
      </div>
    );
  } else if (s === 'moon_satellites') {
    content = (
      <div className="space-y-4">
        <div className="grid gap-3 lg:grid-cols-2">{bodyView('moon')}<MoonPhaseSim lang={lang} /></div>
        <SatelliteSim lang={lang} reducedMotion={reduced} />
        <div className="flex flex-wrap gap-2">{quizButton('moon_satellites')}</div>
        {lessonList('moon_satellites')}
      </div>
    );
  } else if (s === 'earth_space') {
    content = (
      <div className="space-y-4">
        <div className="grid gap-3 lg:grid-cols-2">{bodyView('earth')}<SeasonsSim lang={lang} /></div>
        <div className="flex flex-wrap gap-2">{quizButton('earth_space')}</div>
        {lessonList('earth_space')}
      </div>
    );
  } else if (s === 'galaxies' || s === 'cosmology') {
    content = <div className="space-y-4"><div className="flex flex-wrap gap-2">{quizButton(s)}</div>{lessonList(s)}</div>;
  } else if (s === 'missions') {
    content = <MissionsView lang={lang} lessonList={lessonList('missions')} quizButton={quizButton('missions')} />;
  } else if (s === 'astronauts') {
    content = (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ASTRONAUTS.map((a) => (
          <article key={a.id} className="rounded-3xl bg-slate-900 p-4 text-slate-100 ring-1 ring-slate-700">
            <p className="text-3xl" aria-hidden>{a.emoji}</p>
            <h3 className="text-lg font-black">{a.name}</h3>
            <p className="text-xs font-black text-amber-300">{tx(a.country, lang)} · {a.year}</p>
            <p className="mt-1 text-sm">{tx(a.about, lang)}</p>
          </article>
        ))}
      </div>
    );
  } else if (s === 'quiz') {
    const topics: TopicId[] = ['solar_system', 'planets', 'sun_stars', 'moon_satellites', 'earth_space', 'galaxies', 'cosmology', 'missions'];
    content = (
      <div className="space-y-3">
        <p className="text-sm font-bold text-slate-300">{st(lang, 'quizIntro')}</p>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <button type="button" onClick={() => startQuiz('daily')} className="rounded-3xl bg-emerald-800 p-4 text-left text-white ring-1 ring-emerald-500"><span className="text-2xl">📅</span><span className="block font-black">{st(lang, 'dailyChallenge')}</span>{progress.daily[today] && <span className="text-xs">✓ {progress.daily[today].score}/5</span>}</button>
          {topics.map((t) => {
            const q = progress.quizzes[t];
            return (
              <button key={t} type="button" onClick={() => startQuiz(t)} data-testid={`space-quiz-${t}`} className="rounded-3xl bg-slate-900 p-4 text-left text-slate-100 ring-1 ring-slate-700 hover:ring-amber-400">
                <span className="text-2xl" aria-hidden>{SECTIONS.find((x) => x.id === t)!.emoji}</span>
                <span className="block font-black">{sectionName(lang, t)}</span>
                {q ? <span className="text-xs font-bold text-amber-300">{st(lang, 'best')}: {q.best}/10 {q.passed ? '✓' : ''} · {q.attempts}×</span> : <span className="text-xs text-slate-400">—</span>}
              </button>
            );
          })}
        </div>
      </div>
    );
  } else if (s === 'activities') {
    content = <div className="grid gap-3 lg:grid-cols-2"><SeasonsSim lang={lang} /><MoonPhaseSim lang={lang} /><SatelliteSim lang={lang} reducedMotion={reduced} /><WeightSim lang={lang} /><LightTimeSim lang={lang} /><StarLifeSim lang={lang} /></div>;
  } else if (s === 'discoveries') {
    const doneLessons = LESSONS.filter((l) => progress.lessonsDone.includes(l.id));
    content = (
      <div className="space-y-3">
        <section className="rounded-3xl bg-slate-900 p-4 text-slate-100">
          <h3 className="font-black text-amber-300">{st(lang, 'badges')}</h3>
          <div className="mt-2 flex flex-wrap gap-2">{myBadges.map((b) => <span key={b.id} className={`rounded-2xl px-3 py-2 text-sm font-black ${b.earned ? 'bg-amber-400 text-slate-900' : 'bg-slate-800 text-slate-500'}`}>{b.emoji} {tx(b.name, lang)} {b.earned ? '✓' : '🔒'}</span>)}</div>
          <p className="mt-3 text-sm font-bold">{st(lang, 'lessonsDone')}: {sum.lessonsDone} · {st(lang, 'quizzesPassed')}: {sum.quizzesPassed} · 🔥 {streakDays} {st(lang, 'dayStreak')}</p>
        </section>
        <section className="rounded-3xl bg-slate-900 p-4 text-slate-100">
          <h3 className="font-black text-amber-300">🔭 {st(lang, 's_discoveries')}</h3>
          {doneLessons.length === 0 ? <p className="text-sm text-slate-400">{st(lang, 'noDiscoveries')}</p> : <ul className="mt-2 grid gap-1 sm:grid-cols-2">{doneLessons.map((l) => <li key={l.id} className="text-sm font-bold">{l.emoji} {tx(l.title, lang)} <span className="text-xs text-slate-400">({sectionName(lang, l.topic)})</span></li>)}</ul>}
        </section>
        <section className="rounded-3xl bg-slate-900 p-4 text-slate-100">
          <h3 className="font-black text-amber-300">{st(lang, 'history')}</h3>
          <ul className="mt-2 space-y-1 text-sm">{(Object.entries(progress.quizzes) as [TopicId, any][]).map(([t, q]) => <li key={t}><b>{sectionName(lang, t)}</b>: {st(lang, 'best')} {q.best}/10 · {q.history.map((h: any) => `${h.score}`).join(', ')}</li>)}</ul>
        </section>
      </div>
    );
  }

  const title = route.planet ? tx(planetById(route.planet)!.name, lang) : s === 'home' ? st(lang, 'title') : sectionName(lang, s as SectionId);
  return (
    <div className="min-h-screen bg-[#070a18] pb-16 text-slate-100" data-testid="space-page">
      <header className="sticky top-0 z-20 flex flex-wrap items-center gap-2 border-b border-slate-800 bg-[#070a18]/95 px-3 py-2 backdrop-blur">
        <button type="button" onClick={() => (quiz ? setQuiz(null) : s === 'home' ? onBack() : go(route.planet ? { section: 'planets' } : { section: 'home' }))} className="inline-flex items-center gap-1 rounded-xl bg-slate-800 px-3 py-2 text-sm font-black ring-1 ring-slate-600 hover:bg-slate-700">
          <ArrowLeft size={16} /> {st(lang, 'back')}
        </button>
        <PlanetIcon className="h-7 w-7" />
        <h1 className="min-w-0 flex-1 truncate text-lg font-black">{title}</h1>
        {s !== 'home' && <Btn onClick={() => go({ section: 'home' })}>{st(lang, 'home')}</Btn>}
        <span className="rounded-xl bg-slate-800 px-2 py-1 text-xs font-black">⭐ {student.stars || 0}</span>
        <LanguageSwitch lang={lang} onChange={(l) => { kidPrefs.setLanguage(l); onStudentChanged?.(); }} dark id="space-lang" />
      </header>
      <main className="mx-auto max-w-6xl space-y-4 px-3 pt-4">
        {content}
        <p className="text-center text-[11px] text-slate-500">{st(lang, 'reviewNote')}</p>
      </main>
    </div>
  );
};

const MissionsView: React.FC<{ lang: UiLang; lessonList: React.ReactNode; quizButton: React.ReactNode }> = ({ lang, lessonList, quizButton }) => {
  const [india, setIndia] = useState(false);
  const list = [...MISSIONS].filter((m) => !india || m.india).sort((a, b) => a.year - b.year);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2"><Btn active={!india} onClick={() => setIndia(false)}>{st(lang, 'all')}</Btn><Btn active={india} onClick={() => setIndia(true)}>🇮🇳 {st(lang, 'indiaOnly')}</Btn>{quizButton}</div>
      <ol className="relative space-y-3 border-l-2 border-slate-700 pl-5" aria-label={st(lang, 's_missions')}>
        {list.map((m) => (
          <li key={m.id} className="relative rounded-3xl bg-slate-900 p-4 text-slate-100 ring-1 ring-slate-700">
            <span className="absolute -left-[31px] top-4 flex h-6 w-6 items-center justify-center rounded-full bg-amber-400 text-xs" aria-hidden>{m.emoji}</span>
            <h3 className="font-black">{m.name} <span className="text-xs font-black text-amber-300">· {m.year} · {tx(AGENCIES.find((a) => a.id === m.agency)!.name, lang)}</span></h3>
            <p className="text-sm"><b>{st(lang, 'objective')}:</b> {tx(m.objective, lang)}</p>
            <p className="text-sm"><b>{st(lang, 'discoveries')}:</b> {tx(m.result, lang)}</p>
            <p className="text-sm"><b>{st(lang, 'status')}</b> ({st(lang, 'asOf')} {m.statusAsOf}): {tx(m.status, lang)}</p>
            <a href={m.source.url} target="_blank" rel="noreferrer noopener" className="text-[11px] font-bold text-sky-300 underline">{st(lang, 'source')}: {m.source.name}</a>
          </li>
        ))}
      </ol>
      {lessonList}
    </div>
  );
};

export default SpacePage;
