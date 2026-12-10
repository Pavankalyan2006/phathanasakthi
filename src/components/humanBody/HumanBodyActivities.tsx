// Section-specific interactive educational activities for Human Body Explorer:
// - Skeleton & Muscles: interactive Arm Flex slider showing biceps contraction + joint movement.
// - Body Systems: interactive step-by-step sequence checker.
// - Five Senses: safe everyday scenario cards (never requires physical sensory tests).
// - Health & Body Care: daily healthy habits checklist + medical disclaimer.

import React, { useState } from 'react';
import { CheckCircle2, Sparkles, ShieldAlert, ArrowUp, ArrowDown } from 'lucide-react';
import type { UiLang } from '../../data/uiStrings';
import {
  hb,
  tx,
  type BodySystemInfo,
  type HealthTopic,
  type SenseModule,
} from '../../data/humanBody';

/* --- 1. Skeleton & Muscles: Interactive Arm Movement Demo --- */
export const MuscleMovementDemo: React.FC<{
  armFlex: number;
  onChangeArmFlex: (v: number) => void;
  lang: UiLang;
  onCompleteActivity?: () => void;
}> = ({ armFlex, onChangeArmFlex, lang, onCompleteActivity }) => {
  const isContracted = armFlex >= 0.55;
  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-sm font-extrabold text-amber-950">{hb(lang, 'movementDemo')}</h4>
        <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-amber-800 border border-amber-200">
          {isContracted ? hb(lang, 'contractedState') : hb(lang, 'relaxedState')}
        </span>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <button
          type="button"
          onClick={() => onChangeArmFlex(0)}
          className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
            armFlex < 0.5 ? 'bg-amber-600 text-white' : 'bg-white text-amber-900 border border-amber-200'
          }`}
        >
          0%
        </button>
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(armFlex * 100)}
          aria-label="Arm bend amount"
          onChange={(e) => {
            const v = Number(e.target.value) / 100;
            onChangeArmFlex(v);
            if (v > 0.7) onCompleteActivity?.();
          }}
          className="h-2 flex-1 accent-amber-600"
        />
        <button
          type="button"
          onClick={() => {
            onChangeArmFlex(1);
            onCompleteActivity?.();
          }}
          className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
            armFlex >= 0.5 ? 'bg-amber-600 text-white' : 'bg-white text-amber-900 border border-amber-200'
          }`}
        >
          100%
        </button>
      </div>

      <p className="mt-2.5 text-xs font-medium leading-relaxed text-amber-950">
        {isContracted
          ? lang === 'Telugu'
            ? 'బైసెప్స్ కండరం సంకోచించి చిన్నదిగా, బలంగా మారి ముంజేతి ఎముకను మోచేతి కీలు వద్ద పైకి లాగుతోంది; ట్రైసెప్స్ విశ్రాంతి తీసుకుంటోంది.'
            : lang === 'Hindi'
            ? 'बाइसेप्स मांसपेशी सिकुड़कर छोटी और मजबूत हो गई है, जिससे कोहनी के जोड़ पर अग्रबाहु की हड्डी ऊपर खिंचती है; ट्राइसेप्स शिथिल है।'
            : 'The biceps muscle contracts (shortens & tightens) and pulls the forearm bone upward across the elbow hinge joint, while the triceps relaxes.'
          : lang === 'Telugu'
          ? 'బైసెప్స్ విశ్రాంతి తీసుకుని సాగుతుంది మరియు ట్రైసెప్స్ సంకోచించి చేతిని నిటారుగా చాచుతుంది.'
          : lang === 'Hindi'
          ? 'बाइसेप्स शिथिल होकर लंबी हो गई है और ट्राइसेप्स सिकुड़कर बाँह को सीधा करती है।'
          : 'The biceps relaxes and lengthens while the triceps gently contracts to straighten the arm at the elbow joint.'}
      </p>
    </div>
  );
};

/* --- 2. Body Systems: Interactive Sequence Order Activity --- */
export const SystemOrderActivity: React.FC<{
  system: BodySystemInfo;
  lang: UiLang;
  onSuccess: () => void;
}> = ({ system, lang, onSuccess }) => {
  // Deterministic initial scrambled order [2, 0, 1]
  const [order, setOrder] = useState<number[]>(() =>
    system.activitySteps.length === 3 ? [2, 0, 1] : system.activitySteps.map((_, i) => i).reverse()
  );
  const [solved, setSolved] = useState(false);
  const [checkedMsg, setCheckedMsg] = useState<string | null>(null);

  // Reset when system changes
  React.useEffect(() => {
    setOrder(system.activitySteps.length === 3 ? [2, 0, 1] : system.activitySteps.map((_, i) => i).reverse());
    setSolved(false);
    setCheckedMsg(null);
  }, [system.id, system.activitySteps.length]);

  const move = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= order.length) return;
    const copy = [...order];
    [copy[idx], copy[nextIdx]] = [copy[nextIdx], copy[idx]];
    setOrder(copy);
    setCheckedMsg(null);
  };

  const checkOrder = () => {
    const isCorrect = order.every((origIdx, pos) => origIdx === pos);
    if (isCorrect) {
      setSolved(true);
      setCheckedMsg(hb(lang, 'correct'));
      onSuccess();
    } else {
      setCheckedMsg(hb(lang, 'incorrect'));
    }
  };

  return (
    <div className="rounded-2xl border border-violet-200 bg-violet-50/70 p-4">
      <h4 className="text-sm font-extrabold text-violet-950">
        {hb(lang, 'interactiveActivity')}: {tx(system.activityTitle, lang)}
      </h4>
      <div className="mt-3 space-y-2">
        {order.map((origIdx, pos) => (
          <div
            key={origIdx}
            className="flex items-center justify-between gap-2 rounded-xl border border-violet-200 bg-white px-3 py-2 text-xs font-bold text-slate-800"
          >
            <span>
              <span className="mr-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-violet-100 text-[11px] font-extrabold text-violet-800">
                {pos + 1}
              </span>
              {tx(system.activitySteps[origIdx], lang)}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={pos === 0 || solved}
                onClick={() => move(pos, -1)}
                aria-label="Move step up"
                className="rounded-lg border border-slate-200 p-1 text-slate-600 hover:bg-slate-50 disabled:opacity-35"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={pos === order.length - 1 || solved}
                onClick={() => move(pos, 1)}
                aria-label="Move step down"
                className="rounded-lg border border-slate-200 p-1 text-slate-600 hover:bg-slate-50 disabled:opacity-35"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={checkOrder}
          disabled={solved}
          className="rounded-xl bg-violet-600 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-violet-700 disabled:opacity-50"
        >
          {hb(lang, 'submitAnswer')}
        </button>
        {checkedMsg && (
          <span
            className={`inline-flex items-center gap-1 text-xs font-extrabold ${
              solved ? 'text-emerald-700' : 'text-rose-700'
            }`}
          >
            {solved && <CheckCircle2 className="h-4 w-4" />}
            {checkedMsg}
          </span>
        )}
      </div>
    </div>
  );
};

/* --- 3. Five Senses: Safe Everyday Scenario Activity --- */
export const SenseScenarioActivity: React.FC<{
  sense: SenseModule;
  lang: UiLang;
  onSuccess: () => void;
}> = ({ sense, lang, onSuccess }) => {
  const scenario = sense.safeScenarios[0];
  const [picked, setPicked] = useState<number | null>(null);

  React.useEffect(() => {
    setPicked(null);
  }, [sense.id]);

  if (!scenario) return null;
  const isCorrect = picked === scenario.correctIndex;

  return (
    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
      <h4 className="text-sm font-extrabold text-emerald-950">{hb(lang, 'interactiveActivity')}</h4>
      <p className="mt-1.5 text-xs font-bold text-slate-800">{tx(scenario.prompt, lang)}</p>
      <div className="mt-3 space-y-2">
        {scenario.choices.map((ch, idx) => {
          const selected = picked === idx;
          const right = idx === scenario.correctIndex;
          const cls =
            picked !== null
              ? right
                ? 'border-emerald-500 bg-emerald-100 text-emerald-950'
                : selected
                ? 'border-rose-400 bg-rose-50 text-rose-950'
                : 'border-slate-200 bg-white text-slate-500'
              : 'border-emerald-200 bg-white text-slate-800 hover:bg-emerald-100/60';
          return (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setPicked(idx);
                if (idx === scenario.correctIndex) onSuccess();
              }}
              className={`block w-full rounded-xl border px-3 py-2 text-left text-xs font-bold transition ${cls}`}
            >
              {tx(ch, lang)}
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <p className={`mt-2.5 text-xs font-semibold ${isCorrect ? 'text-emerald-800' : 'text-amber-900'}`}>
          {isCorrect ? `${hb(lang, 'correct')}! ` : `${hb(lang, 'incorrect')} — `}
          {tx(scenario.feedback, lang)}
        </p>
      )}
    </div>
  );
};

/* --- 4. Health & Body Care: Daily Habit Checklist --- */
export const HealthHabitChecklist: React.FC<{
  topic: HealthTopic;
  lang: UiLang;
  onAllChecked: () => void;
}> = ({ topic, lang, onAllChecked }) => {
  const [checked, setChecked] = useState<Record<number, boolean>>({});

  React.useEffect(() => {
    setChecked({});
  }, [topic.id]);

  const toggle = (idx: number) => {
    setChecked((prev) => {
      const next = { ...prev, [idx]: !prev[idx] };
      const allDone = topic.dailyHabits.every((_, i) => next[i]);
      if (allDone) onAllChecked();
      return next;
    });
  };

  const count = topic.dailyHabits.filter((_, i) => checked[i]).length;

  return (
    <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-4">
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-sm font-extrabold text-teal-950">{hb(lang, 'interactiveActivity')}</h4>
        <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-xs font-extrabold text-teal-800 border border-teal-200">
          <Sparkles className="h-3.5 w-3.5" />
          {count} / {topic.dailyHabits.length}
        </span>
      </div>
      <div className="mt-3 space-y-2">
        {topic.dailyHabits.map((habit, idx) => (
          <label
            key={idx}
            className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-teal-100 bg-white px-3 py-2 text-xs font-bold text-slate-800"
          >
            <input
              type="checkbox"
              checked={Boolean(checked[idx])}
              onChange={() => toggle(idx)}
              className="h-4 w-4 rounded accent-teal-600"
            />
            <span>{tx(habit, lang)}</span>
          </label>
        ))}
      </div>
      <div className="mt-3 flex items-start gap-2 rounded-xl border border-slate-200 bg-white/90 px-3 py-2 text-[11px] font-medium text-slate-600">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
        <span>{hb(lang, 'medicalDisclaimer')}</span>
      </div>
    </div>
  );
};
