// Interactive 10-Question Human Body Quiz Engine.
// Supports mcq, identify, match, label (drag-and-drop AND tap/keyboard alternative), and true_false.
// Prevents duplicate submissions, shows explanations for every question, displays final score & full review,
// and lets students retry without erasing earlier quiz history.

import React, { Suspense, lazy, useMemo, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  Award,
  ArrowRight,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import type { UiLang } from '../../data/uiStrings';
import {
  hb,
  LAYER_LABELS,
  tx,
  type QuizQuestion,
  type SectionId,
} from '../../data/humanBody';
import { buildQuizFor, scoreHumanBodyQuiz } from '../../data/humanBody/quizzes';
import { QUIZ_PASS_SCORE } from '../../data/humanBody/progress';
import { HumanAnatomy2D } from './HumanAnatomy2D';

const HumanAnatomy3D = lazy(() => import('./three/HumanAnatomy3D'));

function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

const NO_CAMERA_COMMAND = { type: 'reset' as const, seq: 0 };
const noop = () => {};

/**
 * The body with the asked-about part lit up, for "which part is glowing?" questions. Hidden from screen
 * readers (the drawing's regions carry their names); the question's visualDescription says where the part is.
 */
const QuizModel: React.FC<{ question: QuizQuestion; lang: UiLang }> = ({ question, lang }) => {
  const [use3D, setUse3D] = useState(() => hasWebGL());
  const layer = question.targetLayer ?? 'external';
  const view = question.cameraView ?? 'front';
  return (
    <div
      aria-hidden="true"
      data-testid="quiz-model"
      data-part={question.targetPartId}
      className="mb-4 h-64 overflow-hidden rounded-2xl border border-sky-100 bg-gradient-to-b from-sky-50 to-white sm:h-72"
    >
      {use3D ? (
        <Suspense fallback={<div className="flex h-full items-center justify-center text-sm font-bold text-slate-500">{hb(lang, 'loading3d')}</div>}>
          <HumanAnatomy3D
            layer={layer}
            selectedPartId={question.targetPartId ?? null}
            onSelectPart={noop}
            cameraView={view}
            cameraCommand={NO_CAMERA_COMMAND}
            animationMode="idle"
            playing={false}
            speed={1}
            stepIndex={0}
            restartToken={0}
            onUnavailable={() => setUse3D(false)}
          />
        </Suspense>
      ) : (
        <div className="pointer-events-none h-full">
          <HumanAnatomy2D
            layer={layer}
            selectedPartId={question.targetPartId ?? null}
            onSelectPart={noop}
            cameraView={view}
            animationMode="idle"
            playing={false}
            lang={lang}
          />
        </div>
      )}
    </div>
  );
};

interface HumanBodyQuizProps {
  category: SectionId;
  categoryTitle: string;
  classNum: number;
  lang: UiLang;
  alreadyRewarded: boolean;
  onComplete: (result: {
    category: SectionId;
    classNum: number;
    attempt: number;
    score: number;
    total: number;
    answers: Record<string, number>;
    questionIds: string[];
  }) => Promise<{ starsAdded: number } | void>;
  onClose: () => void;
}

export const HumanBodyQuiz: React.FC<HumanBodyQuizProps> = ({
  category,
  categoryTitle,
  classNum,
  lang,
  alreadyRewarded,
  onComplete,
  onClose,
}) => {
  // A different quiz on every retake (also after closing and reopening); the server rebuilds it from this number.
  const [attemptSeed, setAttemptSeed] = useState(() => Math.floor(Math.random() * 1_000_000));
  const questions = useMemo<QuizQuestion[]>(
    () => buildQuizFor(category, classNum, attemptSeed),
    [category, classNum, attemptSeed]
  );

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});
  const [finished, setFinished] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedLock, setSubmittedLock] = useState(false);
  const [starsAwarded, setStarsAwarded] = useState<number>(0);
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);
  const [showReview, setShowReview] = useState(false);

  const currentQ = questions[currentIdx];
  const selectedForCurrent = currentQ ? answers[currentQ.id] : undefined;
  const isCurrentChecked = currentQ ? Boolean(checkedMap[currentQ.id]) : false;

  const selectOption = (optIdx: number) => {
    if (!currentQ || isCurrentChecked) return;
    setAnswers((prev) => ({ ...prev, [currentQ.id]: optIdx }));
  };

  const checkCurrent = () => {
    if (!currentQ || typeof selectedForCurrent !== 'number') return;
    setCheckedMap((prev) => ({ ...prev, [currentQ.id]: true }));
  };

  const handleNextOrFinish = async () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx((i) => i + 1);
      return;
    }
    if (submittedLock || submitting) return;
    setSubmitting(true);
    setSubmittedLock(true);
    const scored = scoreHumanBodyQuiz(questions, answers);
    try {
      const res = await onComplete({
        category,
        classNum,
        attempt: attemptSeed,
        score: scored.score,
        total: scored.total,
        answers,
        questionIds: questions.map((q) => q.id),
      });
      if (res && typeof res.starsAdded === 'number') {
        setStarsAwarded(res.starsAdded);
      }
    } finally {
      setSubmitting(false);
      setFinished(true);
    }
  };

  const handleRetry = () => {
    setAttemptSeed((n) => (n + 1) % 1_000_000);
    setCurrentIdx(0);
    setAnswers({});
    setCheckedMap({});
    setFinished(false);
    setSubmitting(false);
    setSubmittedLock(false);
    setStarsAwarded(0);
    setShowReview(false);
  };

  if (finished) {
    const scored = scoreHumanBodyQuiz(questions, answers);
    const passed = scored.score >= QUIZ_PASS_SCORE;
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm" data-testid="human-body-quiz-result">
        <div className="flex flex-col items-center text-center">
          <div
            className={`mb-3 flex h-16 w-16 items-center justify-center rounded-2xl ${
              passed ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
            }`}
          >
            <Award className="h-9 w-9" />
          </div>
          <h3 className="text-xl font-extrabold text-slate-900">
            {categoryTitle} — {hb(lang, 'quizTitle')}
          </h3>
          <p className="mt-1 text-3xl font-black text-sky-700" data-testid="quiz-final-score">
            {scored.score} / {scored.total} ({scored.percentage}%)
          </p>

          {starsAwarded > 0 ? (
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-4 py-1.5 text-sm font-extrabold text-amber-900">
              <Sparkles className="h-4 w-4" />
              {hb(lang, 'starsEarned', { n: starsAwarded })}
            </div>
          ) : passed && alreadyRewarded ? (
            <p className="mt-2 text-xs font-semibold text-slate-600">{hb(lang, 'alreadyRewarded')}</p>
          ) : null}

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setShowReview((v) => !v)}
              className="inline-flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-4 py-2.5 text-sm font-bold text-sky-900 hover:bg-sky-100"
            >
              <BookOpen className="h-4 w-4" />
              {hb(lang, 'reviewAnswers')}
            </button>
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-sky-700"
            >
              <RotateCcw className="h-4 w-4" />
              {hb(lang, 'retryQuiz')}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              {hb(lang, 'back')}
            </button>
          </div>
        </div>

        {showReview && (
          <div className="mt-6 space-y-3 border-t border-slate-200 pt-5">
            {questions.map((item, idx) => {
              const picked = answers[item.id];
              const ok = picked === item.correctIndex;
              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border p-4 ${
                    ok ? 'border-emerald-200 bg-emerald-50/60' : 'border-rose-200 bg-rose-50/60'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    {ok ? (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                    ) : (
                      <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-slate-900">
                        {idx + 1}. {tx(item.prompt, lang)}
                      </p>
                      <p className="mt-1 text-xs font-semibold text-slate-700">
                        {hb(lang, 'correct')}: <span className="text-emerald-800">{tx(item.options[item.correctIndex], lang)}</span>
                      </p>
                      <p className="mt-1 text-xs text-slate-600">{tx(item.explanation, lang)}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  if (!currentQ) return null;

  const isLabelQuestion = currentQ.kind === 'label';
  const kindBadgeLabel: Record<QuizQuestion['kind'], string> = {
    mcq: 'Multiple Choice',
    identify: 'Identify Body Part',
    match: 'Match Function',
    label: 'Label Placement',
    true_false: 'True / False',
  };

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6" data-testid="human-body-quiz">
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-sky-700">
            {categoryTitle} · {kindBadgeLabel[currentQ.kind]}
          </p>
          <h3 className="text-base font-extrabold text-slate-900">
            {hb(lang, 'questionOf', { n: currentIdx + 1, total: questions.length })}
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
        >
          {hb(lang, 'back')}
        </button>
      </div>

      {/* Progress bar */}
      <div className="mb-4 h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-sky-600 transition-all"
          style={{ width: `${((currentIdx + (isCurrentChecked ? 1 : 0)) / questions.length) * 100}%` }}
        />
      </div>

      {/* Visual context for identify / label questions (accessible text alternative always included) */}
      {(currentQ.visualDescription || currentQ.targetLayer) && (
        <div className="mb-4 rounded-2xl border border-sky-100 bg-sky-50/70 px-4 py-3 text-xs font-semibold text-sky-950">
          {currentQ.targetLayer && (
            <span className="mr-2 inline-block rounded bg-sky-200/80 px-2 py-0.5 font-bold text-sky-900">
              {LAYER_LABELS[currentQ.targetLayer][lang]}
            </span>
          )}
          {currentQ.visualDescription
            ? tx(currentQ.visualDescription, lang)
            : isLabelQuestion
            ? hb(lang, 'dragOrTapHint')
            : null}
        </div>
      )}

      {currentQ.showModel && currentQ.targetPartId && <QuizModel key={currentQ.id} question={currentQ} lang={lang} />}

      {/* Question prompt */}
      <p className="mb-4 whitespace-pre-line text-base font-bold leading-snug text-slate-900 sm:text-lg">
        {tx(currentQ.prompt, lang)}
      </p>

      {/* Drag-and-drop drop target for label questions (with full click/tap keyboard support) */}
      {isLabelQuestion && (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (draggedIdx !== null) selectOption(draggedIdx);
            setDraggedIdx(null);
          }}
          className="mb-4 flex min-h-[56px] items-center justify-center rounded-2xl border-2 border-dashed border-sky-300 bg-sky-50/50 px-4 py-3 text-sm font-bold text-sky-900"
        >
          {typeof selectedForCurrent === 'number'
            ? tx(currentQ.options[selectedForCurrent], lang)
            : hb(lang, 'dragOrTapHint')}
        </div>
      )}

      {/* Options */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {currentQ.options.map((opt, idx) => {
          const isSelected = selectedForCurrent === idx;
          const isRight = idx === currentQ.correctIndex;
          let tone = 'border-slate-200 bg-white text-slate-800 hover:border-sky-300 hover:bg-sky-50/60';
          if (isCurrentChecked) {
            if (isRight) tone = 'border-emerald-500 bg-emerald-50 text-emerald-950';
            else if (isSelected) tone = 'border-rose-400 bg-rose-50 text-rose-950';
            else tone = 'border-slate-200 bg-slate-50 text-slate-500';
          } else if (isSelected) {
            tone = 'border-sky-600 bg-sky-50 text-sky-950 ring-2 ring-sky-200';
          }

          return (
            <button
              key={idx}
              type="button"
              draggable={isLabelQuestion && !isCurrentChecked}
              onDragStart={() => setDraggedIdx(idx)}
              onClick={() => selectOption(idx)}
              disabled={isCurrentChecked}
              data-testid={`quiz-option-${idx}`}
              className={`flex items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-left text-sm font-bold transition-all ${tone}`}
            >
              <span>{tx(opt, lang)}</span>
              {isCurrentChecked && isRight && <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />}
              {isCurrentChecked && isSelected && !isRight && <XCircle className="h-5 w-5 shrink-0 text-rose-600" />}
            </button>
          );
        })}
      </div>

      {/* Feedback & explanation */}
      {isCurrentChecked && (
        <div
          className={`mt-4 rounded-2xl border p-4 ${
            selectedForCurrent === currentQ.correctIndex
              ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
              : 'border-amber-200 bg-amber-50 text-amber-950'
          }`}
        >
          <p className="text-sm font-extrabold">
            {selectedForCurrent === currentQ.correctIndex ? hb(lang, 'correct') : hb(lang, 'incorrect')}
          </p>
          <p className="mt-1 text-xs font-medium leading-relaxed">{tx(currentQ.explanation, lang)}</p>
        </div>
      )}

      {/* Action footer */}
      <div className="mt-5 flex items-center justify-end gap-3">
        {!isCurrentChecked ? (
          <button
            type="button"
            disabled={typeof selectedForCurrent !== 'number'}
            onClick={checkCurrent}
            data-testid="quiz-check-btn"
            className="rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-45"
          >
            {hb(lang, 'submitAnswer')}
          </button>
        ) : (
          <button
            type="button"
            disabled={submitting}
            onClick={handleNextOrFinish}
            data-testid="quiz-next-btn"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-emerald-700 disabled:opacity-50"
          >
            {currentIdx < questions.length - 1 ? hb(lang, 'nextQuestion') : hb(lang, 'finishQuiz')}
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
};
