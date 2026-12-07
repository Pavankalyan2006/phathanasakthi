import React, { useEffect, useMemo, useState } from 'react';
import type { UiLang } from '../../data/uiStrings';
import { QuizQuestion, scoreQuiz, tx } from '../../data/bodySafety';
import { bs } from '../../data/bodySafety/strings';
import { bodySafetyApi, BodySafetyProgressView } from '../../services/bodySafetyApi';
import { motion, useReducedMotion } from 'motion/react';
import { Confetti, CountUp, WavingGirl } from './Illustrations';

// "Test Your Body Safety Awareness": the class's ten questions, one at a time.
// After each answer the child sees whether it was the best answer and why.
// The server scores the finished quiz and keeps only the score; the answers
// themselves are never stored.

type Phase = 'intro' | 'questions' | 'result';

export const BodySafetyQuiz: React.FC<{
  lang: UiLang;
  classNum: number;
  questions: QuizQuestion[];
  speak: (text: string) => void;
  voiceOn: boolean;
  onSaved: (progress: BodySafetyProgressView, stars: number | null) => void;
}> = ({ lang, classNum, questions, speak, voiceOn, onSaved }) => {
  const [phase, setPhase] = useState<Phase>('intro');
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [starsAdded, setStarsAdded] = useState<number | null>(null);
  const [showReview, setShowReview] = useState(false);

  const reduce = useReducedMotion();
  const q = questions[index];
  const chosen = q ? answers[q.id] : undefined;
  const answered = chosen !== undefined;
  const local = useMemo(() => scoreQuiz(classNum, answers), [classNum, answers]);

  useEffect(() => {
    if (phase === 'questions' && q && voiceOn && !answered) {
      speak(`${tx(q.question, lang)} ${q.options.map((o, i) => `${i + 1}. ${tx(o, lang)}`).join('. ')}`);
    }
    // Read each new question once when the voice is on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, index, lang]);

  const choose = (i: number) => {
    if (answered) return;
    setAnswers({ ...answers, [q.id]: i });
    if (voiceOn) speak(`${i === q.answer ? bs(lang, 'correct') : `${bs(lang, 'notQuite')} ${tx(q.options[q.answer], lang)}.`} ${tx(q.explanation, lang)}`);
  };

  const finish = async () => {
    setPhase('result');
    setSaving(true);
    setSaveError('');
    setStarsAdded(null);
    try {
      const r = await bodySafetyApi.submitQuiz(answers);
      setStarsAdded(r.starsAdded);
      onSaved(r.progress, r.starsAdded ? r.stars : null);
    } catch {
      setSaveError(bs(lang, 'saveFailed'));
    } finally {
      setSaving(false);
    }
  };

  const restart = () => {
    setAnswers({});
    setIndex(0);
    setShowReview(false);
    setStarsAdded(null);
    setPhase('questions');
  };

  const correct = local.correct;
  const encouragement = correct >= 8 ? bs(lang, 'encourageHigh') : correct >= 5 ? bs(lang, 'encourageMid') : bs(lang, 'encourageLow');

  return (
    <section id="bs-quiz" aria-labelledby="bs-quiz-title" className="relative overflow-hidden rounded-3xl border-2 border-violet-200 bg-white shadow-sm">
      {/* purple header: title, question count and progress */}
      <div className="bg-gradient-to-r from-violet-700 to-fuchsia-600 px-4 py-3 text-white">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="bs-quiz-title" className="text-lg font-black">
            🧠 {bs(lang, 'quizTitle')}
          </h2>
          {phase === 'questions' && q && (
            <span id="bs-quiz-counter" className="rounded-full bg-white/20 px-3 py-1 text-xs font-black">
              {bs(lang, 'questionOf', { n: index + 1, total: questions.length })}
            </span>
          )}
        </div>
        {phase === 'questions' && q && (
          <div
            className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/25"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={questions.length}
            aria-valuenow={index + 1}
            aria-label={bs(lang, 'questionOf', { n: index + 1, total: questions.length })}
          >
            <div className="h-full rounded-full bg-yellow-300 transition-all" style={{ width: `${((index + 1) / questions.length) * 100}%` }} />
          </div>
        )}
      </div>
      <div className="flex gap-3 p-4">
        <div className="hidden shrink-0 self-end sm:block">
          <WavingGirl className="h-36 w-24" />
        </div>
        <div className="min-w-0 flex-1">

      {phase === 'intro' && (
        <div className="space-y-3">
          <p className="text-sm font-semibold text-stone-600">{bs(lang, 'quizIntro')}</p>
          <button type="button" id="bs-quiz-start" onClick={() => setPhase('questions')} className="min-h-[48px] w-full rounded-2xl bg-violet-600 px-4 text-base font-black text-white sm:w-auto">
            {bs(lang, 'startQuiz')} →
          </button>
        </div>
      )}

      {phase === 'questions' && q && (
        <div>
          <motion.fieldset
            key={q.id}
            data-question={q.id}
            initial={reduce ? { opacity: 0 } : { opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: reduce ? 0.1 : 0.22 }}
          >
            <legend className="text-base font-black leading-snug text-stone-900 [overflow-wrap:anywhere]">{tx(q.question, lang)}</legend>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {q.options.map((o, i) => {
                const isChosen = chosen === i;
                const isBest = answered && i === q.answer;
                const style = !answered
                  ? 'border-stone-200 bg-white hover:border-violet-400'
                  : isBest
                    ? 'border-emerald-500 bg-emerald-50'
                    : isChosen
                      ? 'border-amber-500 bg-amber-50'
                      : 'border-stone-200 bg-white opacity-70';
                return (
                  <button
                    key={i}
                    type="button"
                    className={`bs-option flex min-h-[48px] items-center gap-3 rounded-2xl border-2 px-3 py-2 text-left text-sm font-bold text-stone-800 ${style}`}
                    aria-pressed={isChosen}
                    disabled={answered && !isChosen && !isBest}
                    onClick={() => choose(i)}
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-600 text-sm font-black text-white">{String.fromCharCode(65 + i)}</span>
                    <span className="flex-1 [overflow-wrap:anywhere]">{tx(o, lang)}</span>
                    {isBest && <span aria-hidden>✅</span>}
                    {answered && isChosen && !isBest && <span aria-hidden>↺</span>}
                  </button>
                );
              })}
            </div>
          </motion.fieldset>
          {answered && (
            <motion.div
              id="bs-feedback"
              role="status"
              initial={reduce ? false : { opacity: 0, scale: 0.94, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 380, damping: 22 }}
              className={`relative mt-3 rounded-2xl p-3 text-sm ${chosen === q.answer ? 'bg-emerald-50 text-emerald-900' : 'bg-amber-50 text-amber-900'}`}
            >
              {chosen === q.answer && !reduce && (
                <span aria-hidden className="pointer-events-none absolute -top-3 right-3 flex gap-1 text-lg">
                  {[0, 1, 2].map((k) => (
                    <motion.span key={k} initial={{ y: 8, opacity: 0, scale: 0.4 }} animate={{ y: -6, opacity: [0, 1, 0], scale: 1.2 }} transition={{ duration: 0.9, delay: k * 0.12 }}>
                      ⭐
                    </motion.span>
                  ))}
                </span>
              )}
              <p className="font-black">{chosen === q.answer ? `✅ ${bs(lang, 'correct')}` : `💡 ${bs(lang, 'notQuite')} ${tx(q.options[q.answer], lang)}`}</p>
              <p className="mt-1 font-semibold">
                <span className="font-black">{bs(lang, 'why')}: </span>
                {tx(q.explanation, lang)}
              </p>
            </motion.div>
          )}
          <div className="mt-3 flex justify-between gap-2">
            <button
              type="button"
              id="bs-quiz-prev"
              disabled={index === 0}
              onClick={() => setIndex(index - 1)}
              className="min-h-[44px] rounded-2xl border-2 border-stone-200 px-4 text-sm font-black text-stone-700 disabled:opacity-40"
            >
              ← {bs(lang, 'previous')}
            </button>
            {index < questions.length - 1 ? (
              <button type="button" id="bs-quiz-next" disabled={!answered} onClick={() => setIndex(index + 1)} className="min-h-[44px] rounded-2xl bg-violet-600 px-4 text-sm font-black text-white disabled:opacity-40">
                {bs(lang, 'next')} ▶
              </button>
            ) : (
              <button
                type="button"
                id="bs-quiz-finish"
                disabled={Object.keys(answers).length < questions.length}
                onClick={() => void finish()}
                className="min-h-[44px] rounded-2xl bg-emerald-600 px-4 text-sm font-black text-white disabled:opacity-40"
              >
                {bs(lang, 'finish')} ✓
              </button>
            )}
          </div>
        </div>
      )}

      {phase === 'result' && (
        <div id="bs-result" className="space-y-3">
          {correct >= 7 && <Confetti />}
          <div className="rounded-2xl bg-gradient-to-r from-violet-50 to-pink-50 p-4 text-center">
            <motion.div
              aria-hidden
              initial={reduce ? false : { scale: 0.5, rotate: -12, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 14 }}
              className="mx-auto mb-1 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-yellow-300 to-amber-400 text-3xl font-black text-amber-900 shadow-lg ring-4 ring-white"
            >
              <CountUp to={correct} />
              <span className="text-base">/10</span>
            </motion.div>
            <p className="text-xs font-black uppercase text-violet-700">{bs(lang, 'result')}</p>
            <p id="bs-score" className="text-3xl font-black text-stone-900">
              {bs(lang, 'scoreOf', { n: correct })}
            </p>
            <p className="mt-1 text-sm font-bold text-emerald-700">✓ {bs(lang, 'completed')}</p>
            <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-white p-2">
                <dt className="text-[11px] font-bold text-stone-500">{bs(lang, 'totalQ')}</dt>
                <dd className="text-lg font-black">{questions.length}</dd>
              </div>
              <div className="rounded-xl bg-white p-2">
                <dt className="text-[11px] font-bold text-stone-500">{bs(lang, 'correctN')}</dt>
                <dd id="bs-correct" className="text-lg font-black text-emerald-700">{correct}</dd>
              </div>
              <div className="rounded-xl bg-white p-2">
                <dt className="text-[11px] font-bold text-stone-500">{bs(lang, 'incorrectN')}</dt>
                <dd id="bs-incorrect" className="text-lg font-black text-amber-700">{questions.length - correct}</dd>
              </div>
            </dl>
            <p className="mt-3 text-sm font-semibold text-stone-700">{encouragement}</p>
            <p className="mt-1 text-[11px] font-semibold text-stone-500">{bs(lang, 'scoreNote')}</p>
            {saving && <p className="mt-2 text-xs font-bold text-stone-500">…</p>}
            {starsAdded !== null && (
              <p id="bs-stars" className="mt-2 text-sm font-black text-amber-700">
                ⭐ {starsAdded > 0 ? bs(lang, 'starsEarned', { n: starsAdded }) : bs(lang, 'starsAlready')}
              </p>
            )}
            {saveError && <p className="mt-2 text-xs font-bold text-rose-700">{saveError}</p>}
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" id="bs-review" aria-expanded={showReview} onClick={() => setShowReview(!showReview)} className="min-h-[44px] rounded-2xl border-2 border-violet-200 px-4 text-sm font-black text-violet-800">
              {showReview ? bs(lang, 'hideReview') : bs(lang, 'review')}
            </button>
            <button type="button" id="bs-retake" onClick={restart} className="min-h-[44px] rounded-2xl bg-violet-600 px-4 text-sm font-black text-white">
              ↻ {bs(lang, 'retake')}
            </button>
          </div>
          {showReview && (
            <ol id="bs-review-list" className="space-y-2">
              {questions.map((qq, i) => {
                const r = local.results[i];
                return (
                  <li key={qq.id} className={`rounded-2xl border-2 p-3 text-sm ${r.right ? 'border-emerald-200 bg-emerald-50/50' : 'border-amber-200 bg-amber-50/50'}`}>
                    <p className="font-black text-stone-900">
                      {r.right ? '✅' : '💡'} {i + 1}. {tx(qq.question, lang)}
                    </p>
                    <p className="mt-1 font-semibold text-stone-700">
                      {bs(lang, 'yourAnswer')}: {r.chosen === null ? bs(lang, 'noAnswer') : tx(qq.options[r.chosen], lang)}
                    </p>
                    {!r.right && (
                      <p className="font-bold text-emerald-800">
                        ✓ {tx(qq.options[qq.answer], lang)}
                      </p>
                    )}
                    <p className="mt-1 text-stone-600">{tx(qq.explanation, lang)}</p>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      )}
        </div>
      </div>
    </section>
  );
};
