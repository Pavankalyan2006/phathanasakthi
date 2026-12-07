import React, { useEffect, useMemo, useState } from 'react';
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
import { BodyModel, regionsInView } from './BodyModel';
import { EducatorCard, useTeacherVoice, voicePreference } from './Educator';
import { BodySafetyQuiz } from './BodySafetyQuiz';
import { ShieldHeartIcon } from './ShieldHeartIcon';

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
  <section id={id} className={`rounded-2xl border-2 p-3 ${tone}`}>
    <h3 className="text-sm font-black uppercase tracking-wide text-stone-800">{title}</h3>
    {children}
  </section>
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

  const greeting = bs(lang, 'hello', { name: firstName });
  const region = selected ? regionById(selected) : null;
  const lesson = selected ? regionLesson(band, selected) : null;
  const caption = region && lesson ? `${tx(region.label, lang)}. ${tx(lesson.about, lang)}${region.private ? ` ${tx(lessons.privateRule, lang)}` : ''}` : tx(lessons.welcome, lang);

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

  return (
    <main id="body-safety-page" data-class={classNum} data-band={band} className="min-h-screen bg-gradient-to-b from-pink-50 via-white to-violet-50 px-3 py-4 pb-16 sm:px-6">
      <div className="mx-auto max-w-6xl space-y-4">
        {header}

        {/* Two columns on desktop (left: teacher, body, quiz; right: what the
            touched part means, progress, help). On phones the columns dissolve
            (display: contents) and `order` stacks: teacher, body, meaning, quiz, help. */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:items-start">
          <div className="contents lg:col-start-1 lg:flex lg:flex-col lg:gap-4">
          <div className="order-1 lg:order-none">
            <EducatorCard lang={lang} greeting={greeting} caption={caption} voice={voice} />
          </div>

          <section aria-labelledby="bs-model-title" className="order-2 rounded-3xl border-2 border-violet-200 bg-white p-3 shadow-sm lg:order-none">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="bs-model-title" className="text-base font-black text-stone-900">
                {bs(lang, 'chooseRegion')} <span className="text-xs font-bold text-violet-700">· {BAND_LABEL[band]}</span>
              </h2>
              <div role="group" aria-label={`${bs(lang, 'frontView')} / ${bs(lang, 'backView')}`} className="flex rounded-2xl bg-violet-100 p-1">
                {(['front', 'back'] as View[]).map((v) => (
                  <button
                    key={v}
                    type="button"
                    id={`bs-view-${v}`}
                    aria-pressed={view === v}
                    onClick={() => setView(v)}
                    className={`min-h-[40px] rounded-xl px-4 text-sm font-black ${view === v ? 'bg-violet-600 text-white shadow' : 'text-violet-800'}`}
                  >
                    {v === 'front' ? bs(lang, 'frontView') : bs(lang, 'backView')}
                  </button>
                ))}
              </div>
            </div>
            <BodyModel
              model={model}
              view={view}
              lang={lang}
              selected={selected}
              onSelect={select}
              label={bs(lang, 'modelLabel', { n: classNum!, view: view === 'front' ? bs(lang, 'frontView') : bs(lang, 'backView') })}
            />
            {/* Phones: the answer right under the picture, so the picture stays under the child's finger. */}
            {region && lesson && (
              <div id="bs-quick" className="mt-2 rounded-2xl border-2 border-violet-200 bg-violet-50 p-3 lg:hidden">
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
          </section>

          <div className="order-4 lg:order-none">
            <BodySafetyQuiz lang={lang} classNum={classNum!} questions={questions} speak={voice.speak} voiceOn={voice.voiceOn} onSaved={onQuizSaved} />
          </div>
          </div>

          <div className="contents lg:col-start-2 lg:flex lg:flex-col lg:gap-4">
          {/* what the touched part means */}
          <div id="bs-panel" aria-live="polite" className="order-3 space-y-3 lg:order-none">
            {!region || !lesson ? (
              <section className="rounded-3xl border-2 border-pink-200 bg-white p-4">
                <h2 className="text-lg font-black text-stone-900">{tx(lessons.title, lang)}</h2>
                <p className="mt-1 text-xs font-bold uppercase text-pink-700">{bs(lang, 'focus')}</p>
                <div id="bs-focus" className="mt-2 grid gap-2">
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
              <article id="bs-region-panel" data-region={region.id} className="space-y-2.5 rounded-3xl border-2 border-violet-300 bg-white p-4 shadow-sm">
                <h2 className="text-xl font-black text-violet-900">
                  {tx(region.label, lang)}
                  {region.private && <span className="ml-2 rounded-lg bg-violet-100 px-2 py-0.5 align-middle text-xs font-black text-violet-800">🔒 {bs(lang, 'privateMark')}</span>}
                </h2>
                <Card title={`1. ${bs(lang, 'about')}`} tone="border-sky-100 bg-sky-50/60" id="bs-about">
                  <p className="mt-1 text-sm font-semibold text-stone-700">{tx(lesson.about, lang)}</p>
                  <p className="mt-1.5 text-xs font-semibold text-stone-500">{bs(lang, 'contextNote')}</p>
                </Card>
                <Card title={`2. ${bs(lang, 'safeTouch')}`} tone="border-emerald-100 bg-emerald-50/60" id="bs-safe">
                  <List icon="💚" items={lesson.safe.map((t) => tx(t, lang))} />
                </Card>
                <Card title={`3. ${bs(lang, 'unsafeTouch')}`} tone="border-amber-200 bg-amber-50/70" id="bs-unsafe">
                  {region.private && <p className="mt-1 text-sm font-black text-stone-800">🔒 {tx(lessons.privateRule, lang)}</p>}
                  <List icon="✋" items={lesson.unsafe.map((t) => tx(t, lang))} />
                  <p className="mt-2 text-xs font-black text-stone-600">{bs(lang, 'unsafeSigns')}</p>
                  <List icon="•" items={lessons.unsafeSigns.map((t) => tx(t, lang))} />
                </Card>
                <Card title={`4. ${bs(lang, 'affect')}`} tone="border-rose-100 bg-rose-50/60" id="bs-affect">
                  <List icon="💭" items={lessons.feelings.map((t) => tx(t, lang))} />
                  <p className="mt-1.5 text-sm font-black text-rose-900">{bs(lang, 'affectNote')}</p>
                </Card>
                <Card title={`5. ${bs(lang, 'whatToDo')}`} tone="border-violet-100 bg-violet-50/60" id="bs-todo">
                  <ol className="mt-1.5 space-y-1.5">
                    {lessons.whatToDo.map((t, i) => (
                      <li key={i} className="flex gap-2 text-sm font-bold text-stone-800">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violet-600 text-xs font-black text-white">{i + 1}</span>
                        <span className="[overflow-wrap:anywhere]">{tx(t, lang)}</span>
                      </li>
                    ))}
                  </ol>
                  <p className="mt-2 text-xs font-black text-stone-600">{bs(lang, 'whoToTell')}</p>
                  <List icon="🧑‍🏫" items={lessons.whoToTell.map((t) => tx(t, lang))} />
                </Card>
                <Card title={bs(lang, 'care')} tone="border-stone-200 bg-stone-50" id="bs-care">
                  <p className="mt-1 text-sm font-semibold text-stone-700">{tx(lessons.careNote, lang)}</p>
                </Card>
                <Card title={`6. ${bs(lang, 'remember')}`} tone="border-pink-200 bg-gradient-to-r from-pink-100 to-violet-100" id="bs-remember">
                  <p className="mt-1 text-base font-black text-stone-900">💜 {tx(REMEMBER, lang)}</p>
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
              </article>
            )}

            {/* progress */}
            <section id="bs-progress" className="rounded-3xl border-2 border-stone-200 bg-white p-4">
              <h2 className="text-base font-black text-stone-900">📈 {bs(lang, 'progress')}</h2>
              <dl className="mt-2 grid grid-cols-2 gap-2 text-sm">
                <div className="rounded-xl bg-stone-50 p-2">
                  <dt className="text-xs font-bold text-stone-500">{bs(lang, 'progressLesson')}</dt>
                  <dd id="bs-lesson-status" className="font-black">{progress?.lessonDone ? `✓ ${bs(lang, 'done')}` : bs(lang, 'notYet')}</dd>
                </div>
                <div className="rounded-xl bg-stone-50 p-2">
                  <dt className="text-xs font-bold text-stone-500">{bs(lang, 'progressQuiz')}</dt>
                  <dd id="bs-quiz-status" className="font-black">
                    {progress?.quizCompleted ? `✓ ${bs(lang, 'bestScore', { n: progress.bestScore ?? 0 })}` : bs(lang, 'notYet')}
                  </dd>
                </div>
              </dl>
              {!progress?.lessonDone && (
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
          </div>

          {/* trusted adults and help: always visible */}
          <section id="bs-help" aria-labelledby="bs-help-title" className="order-5 rounded-3xl border-2 border-emerald-300 bg-emerald-50 p-4 lg:order-none">
            <h2 id="bs-help-title" className="text-lg font-black text-emerald-900">
              🤝 {bs(lang, 'helpTitle')}
            </h2>
            <p className="mt-1 text-sm font-bold text-stone-800">{bs(lang, 'helpIntro')}</p>
            <List icon="🧑‍🏫" items={lessons.whoToTell.map((t) => tx(t, lang))} />
            <div className="mt-3 rounded-2xl bg-white p-3">
              <p className="text-xs font-black uppercase text-emerald-800">{bs(lang, 'helplines')}</p>
              <p className="mt-1 text-base font-black text-stone-900">📞 {bs(lang, 'helpline1098')}</p>
              <p className="text-base font-black text-stone-900">🚨 {bs(lang, 'helpline112')}</p>
              <p className="mt-1 text-[11px] font-semibold text-stone-500">{bs(lang, 'helplineSource')}</p>
            </div>
            <p className="mt-2 text-xs font-bold text-stone-600">{bs(lang, 'appCannot')}</p>
            <p className="mt-3 rounded-2xl bg-white/70 p-3 text-center text-base font-black text-emerald-900">💜 {tx(REMEMBER, lang)}</p>
          </section>
          </div>
        </div>

        <p className="text-center text-[11px] font-semibold text-stone-400">{bs(lang, 'reviewNotice')}</p>
      </div>
    </main>
  );
};

export default BodySafetyPage;
