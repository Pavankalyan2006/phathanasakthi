import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import type { Student } from '../../types';
import { kidPrefs, uiLangOf } from '../../services/kidPrefs';
import { offlineStorage } from '../../services/offlineStorage';
import { STUDENT_UPDATED_EVENT } from '../../services/progressSync';
import { bodySafetyApi, BodySafetyProgressView } from '../../services/bodySafetyApi';
import { LanguageSwitch } from '../easy/EasyBits';
import {
  BAND_LABEL,
  BAND_LESSONS,
  BANDS,
  REMEMBER,
  RegionId,
  View,
  classNumOf,
  modelForClass,
  quizForClass,
  regionById,
  regionLesson,
  tx,
} from '../../data/bodySafety';
import { bs } from '../../data/bodySafety/strings';
import { BodyModel, RegionThumb, regionsInView } from './BodyModel';
import { EducatorCard, useTeacherVoice, voicePreference } from './Educator';
import { BodySafetyQuiz } from './BodySafetyQuiz';
import { ShieldHeartIcon } from './ShieldHeartIcon';
import { BraveStar, GirlWithHeart, ViewHead } from './Illustrations';

const BodyModel3D = lazy(() => import('./three/BodyModel3D'));

const MODE_KEY = 'ps_bs_model';
function webglAvailable(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}
function initialMode(): '3d' | '2d' {
  try {
    const saved = localStorage.getItem(MODE_KEY);
    if (saved === '2d') return '2d';
  } catch {
    /* private mode */
  }
  return webglAvailable() ? '3d' : '2d';
}

// My Body, My Safety (/student/body-safety): for girls' profiles, Classes 1-10.
// The class decides the model and every explanation (src/data/bodySafety).
// Which region a child opens is kept only in this page's memory — never saved
// or sent anywhere. The page never asks about the child's own experiences.

const PROGRESS_CACHE = (id: string) => `ps_bodysafety_${id}`;

function cachedProgress(studentId: string): BodySafetyProgressView | null {
  try {
    return JSON.parse(localStorage.getItem(PROGRESS_CACHE(studentId)) || 'null');
  } catch {
    return null;
  }
}

const List: React.FC<{ items: string[]; icon: string; id?: string }> = ({ items, icon, id }) => (
  <ul id={id} className="mt-1.5 space-y-1.5">
    {items.map((t, i) => (
      <li key={i} className="flex gap-2 text-sm font-semibold leading-snug text-stone-700">
        <span aria-hidden className="shrink-0">
          {icon}
        </span>
        <span className="[overflow-wrap:anywhere]">{t}</span>
      </li>
    ))}
  </ul>
);

const Card: React.FC<{ title: string; tone: string; children: React.ReactNode; id?: string }> = ({ title, tone, children, id }) => (
  <motion.section
    id={id}
    variants={{ hidden: { opacity: 0, y: 10, scale: 0.98 }, show: { opacity: 1, y: 0, scale: 1 } }}
    className={`rounded-2xl border-2 p-3 ${tone}`}
  >
    <h3 className="text-sm font-black uppercase tracking-wide text-stone-800">{title}</h3>
    {children}
  </motion.section>
);

export const BodySafetyPage: React.FC<{ student: Student; onBack: () => void; onStudentChanged?: () => void }> = ({ student, onBack, onStudentChanged }) => {
  const lang = uiLangOf(student);
  const classNum = classNumOf(student.grade);
  const eligible = student.gender === 'girl' && classNum !== null;
  const model = modelForClass(classNum || 1);
  const band = model.band;
  const lessons = BAND_LESSONS[band];
  const questions = useMemo(() => quizForClass(classNum || 1), [classNum]);
  const firstName = String(student.name || '').split(/\s+/)[0];

  const [view, setView] = useState<View>('front');
  const [selected, setSelected] = useState<RegionId | null>(null);
  // Regions opened this visit (memory only, to unlock "I finished the lesson").
  const [opened, setOpened] = useState<Set<RegionId>>(new Set());
  const [progress, setProgress] = useState<BodySafetyProgressView | null>(() => cachedProgress(student.id));
  const [lessonError, setLessonError] = useState('');
  const voice = useTeacherVoice(lang, voicePreference(classNum || 1));
  const reduce = useReducedMotion();
  // 3D girl (turn her round, touch anywhere) or the flat drawing.
  const [mode, setModeState] = useState<'3d' | '2d'>(initialMode);
  const [turn, setTurn] = useState<{ view: View; token: number }>({ view: 'front', token: 0 });
  const [pulse, setPulse] = useState<{ id: RegionId; token: number } | undefined>();
  const [missed, setMissed] = useState(false);
  const setMode = (m: '3d' | '2d') => {
    setModeState(m);
    try {
      localStorage.setItem(MODE_KEY, m);
    } catch {
      /* ignore */
    }
  };
  const showView = (v: View) => {
    setView(v);
    setTurn((t) => ({ view: v, token: t.token + 1 }));
  };

  const region = selected ? regionById(selected) : null;
  const lesson = selected ? regionLesson(band, selected) : null;
  const caption = region && lesson ? `${tx(region.label, lang)}. ${tx(lesson.about, lang)}${region.private ? ` ${tx(lessons.privateRule, lang)}` : ''}` : `${bs(lang, 'greetBubble', { name: firstName })} ${tx(lessons.welcome, lang)}`;

  const keep = (p: BodySafetyProgressView) => {
    setProgress(p);
    try {
      localStorage.setItem(PROGRESS_CACHE(student.id), JSON.stringify(p));
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    if (!eligible) return;
    bodySafetyApi
      .mine()
      .then((r) => keep(r.progress))
      .catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eligible, student.id]);

  // A region that is not on the new view is put away when the model turns.
  useEffect(() => {
    if (selected && !regionsInView(model, view).some((r) => r.id === selected)) setSelected(null);
  }, [view, model, selected]);

  const select = (id: RegionId) => {
    setMissed(false);
    setSelected(id);
    setOpened((s) => new Set(s).add(id));
    const r = regionById(id)!;
    const l = regionLesson(band, id);
    if (voice.voiceOn) voice.speak(`${tx(r.label, lang)}. ${tx(l.about, lang)}${r.private ? ` ${tx(lessons.privateRule, lang)}` : ''}`);
  };

  const finishLesson = async () => {
    setLessonError('');
    try {
      keep((await bodySafetyApi.lessonDone()).progress);
    } catch {
      setLessonError(bs(lang, 'saveFailed'));
    }
  };

  const onQuizSaved = (p: BodySafetyProgressView, stars: number | null) => {
    keep(p);
    if (stars !== null) {
      offlineStorage.updateCurrentStudent({ stars });
      window.dispatchEvent(new CustomEvent(STUDENT_UPDATED_EVENT));
      onStudentChanged?.();
    }
  };

  const header = (
    <header className="flex flex-wrap items-start gap-3">
      <button type="button" id="bs-back" onClick={onBack} aria-label={bs(lang, 'back')} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-2 border-stone-200 bg-white">
        <ArrowLeft className="h-5 w-5" />
      </button>
      <ShieldHeartIcon className="h-12 w-12 shrink-0" />
      <div className="min-w-[12rem] flex-1">
        <h1 className="text-2xl font-black leading-tight text-stone-900 sm:text-3xl">{bs(lang, 'title')}</h1>
        <p className="text-sm font-semibold text-stone-600">{bs(lang, 'subtitle')}</p>
      </div>
      <div className="w-full sm:w-auto">
        <LanguageSwitch id="bs-language" lang={lang} onChange={(l) => kidPrefs.setLanguage(l)} />
      </div>
    </header>
  );

  if (!eligible) {
    return (
      <main id="body-safety-page" className="min-h-screen bg-gradient-to-b from-pink-50 via-white to-violet-50 px-4 py-5 sm:px-6">
        <div className="mx-auto max-w-3xl space-y-4">
          {header}
          <p id="bs-not-eligible" className="rounded-3xl border-2 border-violet-200 bg-white p-5 text-base font-bold text-stone-700">
            {classNum === null ? bs(lang, 'noClass') : bs(lang, 'notForProfile')}
          </p>
        </div>
      </main>
    );
  }

  const inView = regionsInView(model, view);
  const nameFor = (id: RegionId) => tx(regionById(id)!.label, lang);

  // "Your learning progress": four steps, from what this visit and the saved progress show.
  const lessonDone = !!progress?.lessonDone;
  const steps = [
    { key: 'stepBoundaries' as const, done: lessonDone || opened.size >= Math.min(3, inView.length) },
    { key: 'stepTouch' as const, done: lessonDone || ['chest', 'private_front', 'bottom'].some((r) => opened.has(r as RegionId)) },
    { key: 'stepHelp' as const, done: lessonDone },
    { key: 'stepQuiz' as const, done: !!progress?.quizCompleted },
  ];
  const percent = Math.round((steps.filter((x) => x.done).length / steps.length) * 100);
  const ADULT_ICONS = ['👨‍👩‍👧', '👩‍🏫', '🧑‍⚕️', '🧕'];

  return (
    <main id="body-safety-page" data-class={classNum} data-band={band} className="min-h-screen bg-gradient-to-b from-pink-50 via-white to-violet-50 px-3 py-4 pb-16 sm:px-6">
      <div className="mx-auto max-w-[1440px] space-y-4">
        {header}

        {/* Desktop (xl): teacher + class | girl | selected area | remember + trusted adults,
            then quiz | progress | brave. Tablet (lg): two columns. Phones: one column in
            the order teacher, girl, selected area, quiz, progress, help, brave, class. */}
        <div
          className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:[grid-template-areas:'left_model'_'panel_side'_'quiz_quiz'_'prog_brave'] xl:grid-cols-[250px_minmax(0,1fr)_minmax(0,1.15fr)_250px] xl:[grid-template-areas:'left_model_panel_side'_'quiz_quiz_prog_brave']"
        >
          {/* teacher and class list: one column on desktop; on phones they dissolve
              (display: contents) so the class list can go to the end */}
          <div className="contents lg:flex lg:flex-col lg:gap-4 lg:[grid-area:left]">
          <div className="order-1 lg:order-none">
            <EducatorCard lang={lang} caption={caption} voice={voice} />
          </div>

          {/* class list: the child's own class band is the lesson she gets */}
          <section id="bs-classes" aria-labelledby="bs-classes-title" className="order-8 rounded-3xl border-2 border-violet-200 bg-white p-3 shadow-sm lg:order-none">
            <h2 id="bs-classes-title" className="text-sm font-black uppercase tracking-wide text-violet-900">
              🎓 {bs(lang, 'chooseClass')}
            </h2>
            <ul className="mt-2 space-y-1.5">
              {BANDS.map((b) => (
                <li
                  key={b}
                  data-band={b}
                  aria-current={b === band ? 'true' : undefined}
                  className={`flex items-center justify-between rounded-2xl px-3 py-2 text-sm font-black ${
                    b === band ? 'bg-yellow-300 text-stone-900 shadow ring-2 ring-yellow-400' : 'bg-violet-50 text-violet-400'
                  }`}
                >
                  <span>{BAND_LABEL[b]}</span>
                  {b === band && <span aria-hidden>▶</span>}
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[11px] font-semibold text-stone-500">{bs(lang, 'classNote')}</p>
          </section>
          </div>

          {/* the girl on her stage in a soft room */}
          <section aria-labelledby="bs-model-title" className="order-2 relative flex flex-col overflow-hidden rounded-3xl border-2 border-violet-200 bg-gradient-to-b from-sky-50 via-violet-50 to-pink-100 p-3 shadow-sm lg:[grid-area:model]">
            {/* room: a window, a shelf and the floor */}
            <div aria-hidden className="pointer-events-none absolute inset-0">
              <div className="absolute left-4 top-36 h-24 w-16 rounded-t-full border-4 border-white/80 bg-sky-100/80" />
              <div className="absolute right-4 top-48 h-2 w-16 rounded bg-amber-200/80" />
              <div className="absolute right-6 top-[11.4rem] h-5 w-4 rounded-sm bg-pink-300/70" />
              <div className="absolute right-11 top-[11.75rem] h-3 w-5 rounded-sm bg-violet-300/70" />
              <div className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-b from-violet-100/0 to-violet-200/70" />
            </div>
            {/* stays on screen (and never jumps) while the panel beside it grows */}
            <div className="relative lg:sticky lg:top-3">
              <h2 id="bs-model-title" className="text-center text-base font-black text-stone-900">
                👆 {bs(lang, 'chooseRegion')} <span className="text-xs font-bold text-violet-700">· {BAND_LABEL[band]}</span>
              </h2>
              <div role="group" aria-label={`${bs(lang, 'frontView')} / ${bs(lang, 'backView')}`} className="mx-auto mt-2 flex w-fit gap-2 rounded-full bg-white/80 p-1 shadow-sm">
                {(['front', 'back'] as View[]).map((v) => (
                  <button
                    key={v}
                    type="button"
                    id={`bs-view-${v}`}
                    aria-pressed={view === v}
                    onClick={() => showView(v)}
                    className={`flex min-h-[44px] items-center gap-2 rounded-full px-4 text-sm font-black ${view === v ? 'bg-violet-600 text-white shadow' : 'text-violet-800'}`}
                  >
                    <ViewHead view={v} />
                    {v === 'front' ? bs(lang, 'frontView') : bs(lang, 'backView')}
                  </button>
                ))}
              </div>
              <div role="group" aria-label={bs(lang, 'modeLabel')} className="mx-auto mt-2 flex w-fit rounded-full bg-white/80 p-0.5 text-xs font-black shadow-sm">
                {(['3d', '2d'] as const).map((md) => (
                  <button
                    key={md}
                    type="button"
                    id={`bs-mode-${md}`}
                    aria-pressed={mode === md}
                    onClick={() => setMode(md)}
                    className={`min-h-[32px] rounded-full px-2.5 ${mode === md ? 'bg-violet-600 text-white' : 'text-violet-800'}`}
                  >
                    {md === '3d' ? `🧊 ${bs(lang, 'mode3d')}` : `✏️ ${bs(lang, 'modeDrawing')}`}
                  </button>
                ))}
              </div>
              <div className="mt-1">
              {mode === '3d' ? (
                <div className="mx-auto w-full max-w-[420px]">
                  <div
                    tabIndex={0}
                    role="application"
                    aria-label={`${bs(lang, 'modelLabel', { n: classNum!, view: view === 'front' ? bs(lang, 'frontView') : bs(lang, 'backView') })}. ${bs(lang, 'dragHint')} ${bs(lang, 'keysHint')}`}
                    aria-describedby="bs-model-status"
                    onKeyDown={(e) => {
                      const i = inView.findIndex((r) => r.id === selected);
                      let next = -1;
                      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = i < 0 ? 0 : (i + 1) % inView.length;
                      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = i < 0 ? inView.length - 1 : (i - 1 + inView.length) % inView.length;
                      else if (e.key === 'Home') next = 0;
                      else if (e.key === 'End') next = inView.length - 1;
                      else if ((e.key === 'Enter' || e.key === ' ') && i < 0) next = 0;
                      if (next < 0) return;
                      e.preventDefault();
                      const id = inView[next].id;
                      select(id);
                      setPulse((p) => ({ id, token: (p?.token ?? 0) + 1 }));
                    }}
                    className="h-[min(58vh,520px)] min-h-[340px] w-full rounded-3xl outline-none focus-visible:ring-4 focus-visible:ring-violet-400"
                  >
                    <Suspense
                      fallback={
                        <div className="flex h-full items-center justify-center">
                          <p className="animate-pulse rounded-full bg-white/80 px-4 py-2 text-sm font-black text-violet-700">✨ {bs(lang, 'loading3d')}</p>
                        </div>
                      }
                    >
                      <BodyModel3D
                        model={model}
                        selected={selected}
                        onSelect={select}
                        onMiss={() => setMissed(true)}
                        onViewChange={setView}
                        turn={turn}
                        pulse={pulse}
                        still={!!reduce}
                        onUnavailable={() => setModeState('2d')}
                        label={bs(lang, 'modelLabel', { n: classNum!, view: view === 'front' ? bs(lang, 'frontView') : bs(lang, 'backView') })}
                      />
                    </Suspense>
                  </div>
                  <p
                    id="bs-model-status"
                    role="status"
                    className={`mx-auto mt-1 w-fit max-w-full rounded-full px-4 py-1.5 text-center text-sm font-black ${missed ? 'bg-rose-50 text-rose-700' : region ? 'bg-violet-600 text-white' : 'bg-white/80 text-violet-800'}`}
                  >
                    {missed ? bs(lang, 'touchBody') : region ? bs(lang, 'youTouched', { part: nameFor(region.id) }) : `🔄 ${bs(lang, 'dragHint')}`}
                  </p>
                </div>
              ) : (
              <BodyModel
                model={model}
                view={view}
                lang={lang}
                selected={selected}
                onSelect={select}
                label={bs(lang, 'modelLabel', { n: classNum!, view: view === 'front' ? bs(lang, 'frontView') : bs(lang, 'backView') })}
              />
              )}
              </div>
              {/* Phones: the answer right under the picture, so the picture stays under the child's finger. */}
              {region && lesson && (
                <div id="bs-quick" className="mt-2 rounded-2xl border-2 border-violet-200 bg-white/90 p-3 lg:hidden">
                  <p className="text-sm font-black text-violet-900">{tx(region.label, lang)}</p>
                  <p className="mt-1 text-sm font-semibold leading-snug text-stone-700">{tx(lesson.about, lang)}</p>
                  <button
                    type="button"
                    id="bs-read-more"
                    onClick={() => document.getElementById('bs-region-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                    className="mt-2 min-h-[44px] rounded-2xl bg-violet-600 px-4 text-sm font-black text-white"
                  >
                    {bs(lang, 'readMore')} ↓
                  </button>
                </div>
              )}
              {selected && ['chest', 'private_front', 'bottom'].includes(selected) && (
                <p id="bs-private-mark" className="mt-1 flex items-center justify-center gap-2 text-[11px] font-bold text-violet-800">
                  <span aria-hidden className="inline-block h-3 w-5 rounded border-2 border-dashed border-violet-600 bg-violet-100" />
                  {bs(lang, 'privateMark')}
                </p>
              )}
              {/* Nothing is marked on the picture. For keyboard and screen-reader
                  users the parts are also a list, shown only while it has focus. */}
              <nav aria-label={bs(lang, 'partsList')} className="sr-only focus-within:not-sr-only">
                <ul id="bs-region-buttons" className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {inView.map((r) => (
                    <li key={r.id}>
                      <button
                        type="button"
                        data-region={r.id}
                        aria-pressed={selected === r.id}
                        onClick={() => select(r.id)}
                        className={`bs-region-btn flex min-h-[48px] w-full items-center gap-2 rounded-2xl border-2 px-2.5 text-left text-sm font-black ${
                          selected === r.id ? 'border-violet-600 bg-violet-600 text-white' : 'border-violet-200 bg-white text-stone-800'
                        }`}
                      >
                        <span className="[overflow-wrap:anywhere]">
                          {nameFor(r.id)}
                          {opened.has(r.id) && <span className="sr-only"> ✓</span>}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </section>

          {/* what the touched part means */}
          <div id="bs-panel" aria-live="polite" className="order-3 lg:[grid-area:panel]">
            {!region || !lesson ? (
              <section className="rounded-3xl border-2 border-pink-200 bg-white p-4 shadow-sm">
                <p className="text-sm font-black text-violet-800">🔍 {bs(lang, 'noneSelected')}</p>
                <h2 className="mt-1 text-lg font-black text-stone-900">{tx(lessons.title, lang)}</h2>
                <p className="mt-1 text-xs font-bold uppercase text-pink-700">{bs(lang, 'focus')}</p>
                <div id="bs-focus" className="mt-2 grid gap-2 sm:grid-cols-2">
                  {lessons.focus.map((f, i) => (
                    <div key={i} className="rounded-2xl bg-pink-50 p-3">
                      <p className="text-sm font-black text-stone-900">{tx(f.title, lang)}</p>
                      <p className="text-sm font-semibold text-stone-700">{tx(f.text, lang)}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-sm font-bold text-violet-800">👆 {bs(lang, 'chooseHint')}</p>
              </section>
            ) : (
              <motion.article
                key={region.id}
                id="bs-region-panel"
                data-region={region.id}
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduce ? 0.1 : 0.3, ease: 'easeOut' }}
                className="space-y-3 rounded-3xl border-2 border-violet-300 bg-white p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-xl font-black text-violet-900">
                    {bs(lang, 'selectedArea', { part: tx(region.label, lang) })}
                    {region.private && <span className="ml-2 rounded-lg bg-violet-100 px-2 py-0.5 align-middle text-xs font-black text-violet-800">🔒 {bs(lang, 'privateMark')}</span>}
                  </h2>
                  <button
                    type="button"
                    id="bs-panel-close"
                    onClick={() => setSelected(null)}
                    aria-label={bs(lang, 'closePanel')}
                    title={bs(lang, 'closePanel')}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-violet-200 text-lg font-black text-violet-700 hover:bg-violet-50"
                  >
                    ✕
                  </button>
                </div>
                <div id="bs-about" className="flex gap-3 rounded-2xl bg-sky-50/70 p-3">
                  <RegionThumb model={model} view={view} id={region.id} />
                  <div className="min-w-0">
                    <h3 className="text-sm font-black uppercase tracking-wide text-stone-800">{bs(lang, 'about')}</h3>
                    <p className="mt-1 text-sm font-semibold text-stone-700">{tx(lesson.about, lang)}</p>
                    <p className="mt-1.5 text-xs font-semibold text-stone-500">{bs(lang, 'contextNote')}</p>
                  </div>
                </div>
                <motion.div
                  className="grid gap-3 sm:grid-cols-2"
                  initial="hidden"
                  animate="show"
                  variants={{ hidden: {}, show: { transition: { staggerChildren: reduce ? 0 : 0.07 } } }}
                >
                  <Card title={`✓ ${bs(lang, 'safeTouch')}`} tone="border-emerald-300 bg-emerald-50" id="bs-safe">
                    <List icon="✅" items={lesson.safe.map((t) => tx(t, lang))} />
                  </Card>
                  <Card title={`✗ ${bs(lang, 'unsafeTouch')}`} tone="border-rose-300 bg-rose-50" id="bs-unsafe">
                    {region.private && <p className="mt-1 text-sm font-black text-stone-800">🔒 {tx(lessons.privateRule, lang)}</p>}
                    <List icon="❌" items={lesson.unsafe.map((t) => tx(t, lang))} />
                    <p className="mt-2 text-xs font-black text-stone-600">{bs(lang, 'unsafeSigns')}</p>
                    <List icon="•" items={lessons.unsafeSigns.map((t) => tx(t, lang))} />
                  </Card>
                  <Card title={`💭 ${bs(lang, 'affect')}`} tone="border-violet-300 bg-violet-50" id="bs-affect">
                    <List icon="💜" items={lessons.feelings.map((t) => tx(t, lang))} />
                    <p className="mt-1.5 text-sm font-black text-violet-900">{bs(lang, 'affectNote')}</p>
                  </Card>
                  <Card title={`💡 ${bs(lang, 'whatToDo')}`} tone="border-yellow-300 bg-yellow-50" id="bs-todo">
                    <ol className="mt-1.5 space-y-1.5">
                      {lessons.whatToDo.map((t, i) => (
                        <li key={i} className="flex gap-2 text-sm font-bold text-stone-800">
                          <span aria-hidden className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-yellow-400 text-xs font-black text-stone-900">✓</span>
                          <span className="[overflow-wrap:anywhere]">{tx(t, lang)}</span>
                        </li>
                      ))}
                    </ol>
                  </Card>
                </motion.div>
                <Card title={bs(lang, 'care')} tone="border-stone-200 bg-stone-50" id="bs-care">
                  <p className="mt-1 text-sm font-semibold text-stone-700">{tx(lessons.careNote, lang)}</p>
                </Card>
                <button
                  type="button"
                  onClick={() =>
                    voice.speak(
                      [
                        tx(region.label, lang),
                        tx(lesson.about, lang),
                        ...lesson.safe.map((t) => tx(t, lang)),
                        region.private ? tx(lessons.privateRule, lang) : '',
                        ...lesson.unsafe.map((t) => tx(t, lang)),
                        ...lessons.whatToDo.map((t) => tx(t, lang)),
                        tx(REMEMBER, lang),
                      ]
                        .filter(Boolean)
                        .join('. ')
                    )
                  }
                  className="min-h-[44px] w-full rounded-2xl bg-pink-600 px-4 text-sm font-black text-white"
                >
                  🔊 {bs(lang, 'listen')}
                </button>
              </motion.article>
            )}
          </div>

          {/* remember + trusted adults (with the helplines): always visible */}
          <div className="order-6 flex flex-col gap-4 lg:[grid-area:side]">
            <section id="bs-remember" className="overflow-hidden rounded-3xl border-2 border-pink-200 bg-gradient-to-b from-pink-100 to-violet-100 text-center shadow-sm">
              <h2 className="flex items-center justify-center gap-2 bg-gradient-to-r from-pink-500 to-violet-600 px-3 py-2 text-sm font-black uppercase tracking-wide text-white">
                <ShieldHeartIcon className="h-6 w-6" /> {bs(lang, 'remember')}
              </h2>
              <p className="px-3 pt-3 text-lg font-black leading-snug text-violet-900">{bs(lang, 'sayNo')}</p>
              <GirlWithHeart className="mx-auto h-28 w-28" />
              <p className="px-3 pb-3 text-xs font-bold text-stone-700">💜 {tx(REMEMBER, lang)}</p>
            </section>

            <section id="bs-help" aria-labelledby="bs-help-title" className="rounded-3xl border-2 border-emerald-300 bg-emerald-50 p-3 shadow-sm">
              <h2 id="bs-help-title" className="text-base font-black text-emerald-900">
                🤝 {bs(lang, 'trustedAdults')}
              </h2>
              <p className="mt-1 text-xs font-bold text-stone-700">{bs(lang, 'helpIntro')}</p>
              <ul className="mt-2 space-y-1.5">
                {lessons.whoToTell.map((t, i) => (
                  <li key={i} className="flex items-center gap-2 rounded-2xl bg-white p-2 text-sm font-bold text-stone-800">
                    <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-lg">
                      {ADULT_ICONS[i] || '🧑'}
                    </span>
                    <span className="[overflow-wrap:anywhere]">{tx(t, lang)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 rounded-2xl bg-white p-3">
                <p className="text-xs font-black uppercase text-emerald-800">{bs(lang, 'helplines')}</p>
                <p className="mt-1 text-sm font-black text-stone-900">📞 {bs(lang, 'helpline1098')}</p>
                <p className="text-sm font-black text-stone-900">🚨 {bs(lang, 'helpline112')}</p>
                <p className="mt-1 text-[11px] font-semibold text-stone-500">{bs(lang, 'helplineSource')}</p>
              </div>
              <p className="mt-2 text-[11px] font-bold text-stone-600">{bs(lang, 'appCannot')}</p>
            </section>
          </div>

          <div className="order-4 lg:[grid-area:quiz]">
            <BodySafetyQuiz lang={lang} classNum={classNum!} questions={questions} speak={voice.speak} voiceOn={voice.voiceOn} onSaved={onQuizSaved} />
          </div>

          {/* your learning progress */}
          <section id="bs-progress" aria-labelledby="bs-progress-title" className="order-5 self-start rounded-3xl border-2 border-violet-200 bg-white p-4 shadow-sm lg:[grid-area:prog]">
            <h2 id="bs-progress-title" className="text-base font-black text-stone-900">📈 {bs(lang, 'learningProgress')}</h2>
            <div className="mt-3 flex items-center gap-4">
              <div className="relative h-24 w-24 shrink-0" role="img" aria-label={`${percent}%`}>
                <svg viewBox="0 0 36 36" className="h-24 w-24 -rotate-90" aria-hidden="true">
                  <circle cx="18" cy="18" r="15.5" fill="none" stroke="#ede9fe" strokeWidth="4" />
                  <motion.circle
                    cx="18"
                    cy="18"
                    r="15.5"
                    fill="none"
                    stroke="url(#bs-ring)"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray="97.4 97.4"
                    initial={false}
                    animate={{ strokeDashoffset: 97.4 * (1 - percent / 100) }}
                    transition={{ duration: reduce ? 0 : 0.8, ease: 'easeOut' }}
                  />
                  <defs>
                    <linearGradient id="bs-ring" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0" stopColor="#ec4899" />
                      <stop offset="1" stopColor="#7c3aed" />
                    </linearGradient>
                  </defs>
                </svg>
                <span id="bs-percent" className="absolute inset-0 flex items-center justify-center text-xl font-black text-violet-900">
                  {percent}%
                </span>
              </div>
              <ul id="bs-steps" className="min-w-0 flex-1 space-y-1.5">
                {steps.map((st) => (
                  <li key={st.key} data-done={st.done} className={`flex items-center gap-2 text-sm font-bold ${st.done ? 'text-stone-900' : 'text-stone-500'}`}>
                    <span aria-hidden className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-black ${st.done ? 'bg-emerald-500 text-white' : 'border-2 border-stone-300'}`}>
                      {st.done ? '✓' : ''}
                    </span>
                    <span className="[overflow-wrap:anywhere]">{bs(lang, st.key)}</span>
                    <span className="sr-only">{st.done ? bs(lang, 'done') : bs(lang, 'notYet')}</span>
                  </li>
                ))}
              </ul>
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
              <div className="rounded-xl bg-stone-50 p-2">
                <dt className="text-xs font-bold text-stone-500">{bs(lang, 'progressLesson')}</dt>
                <dd id="bs-lesson-status" className="font-black">{lessonDone ? `✓ ${bs(lang, 'done')}` : bs(lang, 'notYet')}</dd>
              </div>
              <div className="rounded-xl bg-stone-50 p-2">
                <dt className="text-xs font-bold text-stone-500">{bs(lang, 'progressQuiz')}</dt>
                <dd id="bs-quiz-status" className="font-black">
                  {progress?.quizCompleted ? `✓ ${bs(lang, 'bestScore', { n: progress.bestScore ?? 0 })}` : bs(lang, 'notYet')}
                </dd>
              </div>
            </dl>
            {!lessonDone && (
              <button
                type="button"
                id="bs-lesson-done"
                disabled={opened.size < Math.min(3, inView.length)}
                onClick={() => void finishLesson()}
                className="mt-3 min-h-[44px] w-full rounded-2xl bg-emerald-600 px-4 text-sm font-black text-white disabled:opacity-40"
              >
                ✓ {bs(lang, 'lessonDone')}
              </button>
            )}
            {lessonError && <p className="mt-2 text-xs font-bold text-rose-700">{lessonError}</p>}
            <p className="mt-2 text-[11px] font-semibold text-stone-500">{bs(lang, 'notStored')}</p>
          </section>

          <section id="bs-brave" className="order-7 flex flex-col items-center justify-center self-start rounded-3xl border-2 border-yellow-300 bg-gradient-to-b from-yellow-50 to-amber-100 p-4 text-center shadow-sm lg:[grid-area:brave]">
            <BraveStar />
            <p className="mt-1 text-xl font-black text-amber-900">{bs(lang, 'braveTitle')}</p>
            <p className="text-sm font-black text-amber-800">{bs(lang, 'braveText')} ✨</p>
          </section>
        </div>

        <p className="text-center text-[11px] font-semibold text-stone-400">{bs(lang, 'reviewNotice')}</p>
      </div>
    </main>
  );
};

export default BodySafetyPage;
