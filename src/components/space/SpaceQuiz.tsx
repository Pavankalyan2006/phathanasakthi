// Space quiz player: one question at a time, feedback with an explanation after each, then
// the answers go to the server, which rebuilds the quiz and scores it. Review and retry.
import React, { useMemo, useState } from 'react';
import { buildQuiz, isCorrect, type QuizAnswer, type QuizQuestion, type QuizTopic } from '../../data/space/quiz';
import { planetById } from '../../data/space/planets';
import { st } from '../../data/space/strings';
import { tx, type UiLang } from '../../data/space/types';
import { MoonPhaseIcon, PlanetDisc, SunLayersDiagram } from './SpaceSims';

export interface QuizResult { score: number; total: number; starsAdded: number; passed: boolean }

const OptionBtn: React.FC<{ chosen: boolean; state?: 'right' | 'wrong' | null; onClick: () => void; disabled: boolean; children: React.ReactNode }> = ({ chosen, state, onClick, disabled, children }) => (
  <button type="button" disabled={disabled} onClick={onClick} aria-pressed={chosen}
    className={`min-h-12 rounded-2xl border-2 px-3 py-2 text-left text-sm font-bold transition ${state === 'right' ? 'border-emerald-400 bg-emerald-900/60' : state === 'wrong' ? 'border-rose-400 bg-rose-900/50' : chosen ? 'border-amber-300 bg-slate-700' : 'border-slate-600 bg-slate-800 hover:border-slate-400'}`}>
    {children}
  </button>
);

const Visual: React.FC<{ q: QuizQuestion; lang: UiLang; picked: QuizAnswer; setPicked: (a: QuizAnswer) => void; locked: boolean }> = ({ q, lang, picked, setPicked, locked }) => {
  if (q.visual?.planet) { const p = planetById(q.visual.planet)!; return <div className="flex justify-center"><PlanetDisc id={`q-${p.id}`} look={p.look} size={150} label="?" /></div>; }
  if (q.visual?.phase !== undefined) return <div className="flex justify-center"><MoonPhaseIcon phase={q.visual.phase} size={120} label="?" /></div>;
  if (q.visual?.sunLayers) return <div className="mx-auto max-w-[240px]"><SunLayersDiagram lang={lang} selected={typeof picked === 'number' ? ['core', 'radiative', 'convective', 'photosphere', 'chromosphere', 'corona'][picked] : null} onPick={locked ? undefined : (id) => setPicked(['core', 'radiative', 'convective', 'photosphere', 'chromosphere', 'corona'].indexOf(id))} /></div>;
  return null;
};

const SpaceQuiz: React.FC<{ topic: QuizTopic; classNum: number; attempt: number | string; lang: UiLang; title: string;
  onSubmit: (answers: QuizAnswer[]) => Promise<QuizResult>; onClose: () => void; onRetry?: () => void }> = ({ topic, classNum, attempt, lang, title, onSubmit, onClose, onRetry }) => {
  const questions = useMemo(() => buildQuiz(topic, classNum, attempt), [topic, classNum, attempt]);
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswer[]>(() => questions.map(() => null));
  const [checked, setChecked] = useState<boolean[]>(() => questions.map(() => false));
  const [matchLeft, setMatchLeft] = useState<number | null>(null);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [review, setReview] = useState(false);
  const q = questions[i];
  const a = answers[i];
  const locked = checked[i];
  const setA = (v: QuizAnswer) => setAnswers((arr) => arr.map((x, k) => (k === i ? v : x)));
  const ready = q.kind === 'order' ? Array.isArray(a) && a.length === q.items!.length : q.kind === 'match' ? Array.isArray(a) && (a as number[]).every((x) => x >= 0) : typeof a === 'number';

  const submit = async () => {
    setBusy(true); setError('');
    try { setResult(await onSubmit(answers)); } catch { setError(st(lang, 'saveFailed')); } finally { setBusy(false); }
  };

  if (result && !review) {
    return (
      <div className="rounded-3xl bg-slate-900 p-5 text-center text-slate-100" role="status">
        <p className="text-4xl" aria-hidden>{result.passed ? '🏆' : '🚀'}</p>
        <p className="mt-2 text-xl font-black">{st(lang, 'score', { score: result.score, total: result.total })}</p>
        {result.passed && <p className="font-black text-emerald-300">{st(lang, 'passed')}</p>}
        {result.starsAdded > 0 && <p className="font-black text-amber-300">⭐ {st(lang, 'starsAdded', { n: result.starsAdded })}</p>}
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <button type="button" onClick={() => setReview(true)} className="rounded-2xl bg-slate-700 px-4 py-2 font-black">{st(lang, 'review')}</button>
          {onRetry && <button type="button" onClick={onRetry} className="rounded-2xl bg-amber-400 px-4 py-2 font-black text-slate-900">{st(lang, 'retry')}</button>}
          <button type="button" onClick={onClose} className="rounded-2xl bg-slate-700 px-4 py-2 font-black">{st(lang, 'back')}</button>
        </div>
      </div>
    );
  }
  if (review && result) {
    return (
      <div className="space-y-2 rounded-3xl bg-slate-900 p-4 text-slate-100">
        {questions.map((qq, k) => {
          const ok = isCorrect(qq, answers[k]);
          const right = qq.kind === 'order' ? qq.correctOrder!.map((id) => tx(qq.items!.find((x) => x.id === id)!.label, lang)).join(' → ')
            : qq.kind === 'match' ? qq.left!.map((l, j) => `${tx(l, lang)} = ${tx(qq.right![qq.pairs![j]], lang)}`).join('; ') : tx(qq.options![qq.answer!], lang);
          return (
            <div key={qq.id} className={`rounded-2xl border-2 p-3 ${ok ? 'border-emerald-500/60' : 'border-rose-500/60'}`}>
              <p className="text-sm font-black">{ok ? '✅' : '❌'} {k + 1}. {tx(qq.prompt, lang)}</p>
              <p className="text-xs font-bold text-emerald-300">{right}</p>
              <p className="text-xs text-slate-300">{tx(qq.explanation, lang)}</p>
            </div>
          );
        })}
        <button type="button" onClick={() => setReview(false)} className="rounded-2xl bg-slate-700 px-4 py-2 font-black">{st(lang, 'back')}</button>
      </div>
    );
  }

  const optState = (k: number): 'right' | 'wrong' | null => (!locked ? null : k === q.answer ? 'right' : k === a ? 'wrong' : null);
  return (
    <div className="rounded-3xl bg-slate-900 p-4 text-slate-100" aria-live="polite">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-base font-black text-amber-300">{title}</h3>
        <span className="text-xs font-black text-slate-400">{st(lang, 'question', { n: i + 1, total: questions.length })}</span>
      </div>
      <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-700"><div className="h-full bg-amber-400 transition-all" style={{ width: `${((i + (locked ? 1 : 0)) / questions.length) * 100}%` }} /></div>
      <p className="mt-3 text-lg font-black leading-snug">{tx(q.prompt, lang)}</p>
      <div className="mt-2"><Visual q={q} lang={lang} picked={a} setPicked={setA} locked={locked} /></div>

      {q.kind === 'order' && (
        <div className="mt-3">
          <p className="text-xs font-bold text-slate-400">{st(lang, 'orderHint')}</p>
          <ol className="mt-2 flex min-h-10 flex-wrap gap-2" aria-label="order">
            {((a as string[]) || []).map((id, k) => <li key={id} className="rounded-xl bg-amber-400 px-3 py-1.5 text-sm font-black text-slate-900">{k + 1}. {tx(q.items!.find((x) => x.id === id)!.label, lang)}</li>)}
          </ol>
          <div className="mt-2 flex flex-wrap gap-2">
            {q.items!.map((it) => {
              const list = (a as string[]) || [];
              const inList = list.includes(it.id);
              return <OptionBtn key={it.id} chosen={inList} disabled={locked} onClick={() => setA(inList ? list.filter((x) => x !== it.id) : [...list, it.id])}>{tx(it.label, lang)}</OptionBtn>;
            })}
          </div>
        </div>
      )}

      {q.kind === 'match' && (() => {
        const pairs = (a as number[]) || q.left!.map(() => -1);
        return (
          <div className="mt-3">
            <p className="text-xs font-bold text-slate-400">{st(lang, 'matchHint')}</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <div className="space-y-2">{q.left!.map((l, k) => <OptionBtn key={k} chosen={matchLeft === k} disabled={locked} state={locked ? (pairs[k] === q.pairs![k] ? 'right' : 'wrong') : null} onClick={() => setMatchLeft(k)}>{tx(l, lang)}{pairs[k] >= 0 && <span className="block text-xs text-amber-300">= {tx(q.right![pairs[k]], lang)}</span>}</OptionBtn>)}</div>
              <div className="space-y-2">{q.right!.map((r, k) => <OptionBtn key={k} chosen={pairs.includes(k)} disabled={locked || matchLeft === null} onClick={() => { const next = pairs.map((x) => (x === k ? -1 : x)); next[matchLeft!] = k; setA(next); setMatchLeft(null); }}>{tx(r, lang)}</OptionBtn>)}</div>
            </div>
          </div>
        );
      })()}

      {q.options && q.kind !== 'label_sun' && (
        <div className="mt-3 grid gap-2 sm:grid-cols-2">{q.options.map((o, k) => <OptionBtn key={k} chosen={a === k} state={optState(k)} disabled={locked} onClick={() => setA(k)}>{tx(o, lang)}</OptionBtn>)}</div>
      )}
      {q.kind === 'label_sun' && <div className="mt-3 flex flex-wrap gap-2">{q.options!.map((o, k) => <OptionBtn key={k} chosen={a === k} state={optState(k)} disabled={locked} onClick={() => setA(k)}>{tx(o, lang)}</OptionBtn>)}</div>}

      {locked && (
        <div className={`mt-3 rounded-2xl p-3 ${isCorrect(q, a) ? 'bg-emerald-900/50' : 'bg-rose-900/40'}`}>
          <p className="font-black">{isCorrect(q, a) ? `✅ ${st(lang, 'correct')}` : `❌ ${st(lang, 'wrong')}`}</p>
          <p className="text-sm">{tx(q.explanation, lang)}</p>
        </div>
      )}
      {error && <p className="mt-2 text-sm font-bold text-rose-300" role="alert">{error}</p>}
      <div className="mt-4 flex justify-end gap-2">
        {!locked && <button type="button" disabled={!ready} onClick={() => setChecked((c) => c.map((x, k) => (k === i ? true : x)))} className="rounded-2xl bg-amber-400 px-5 py-2 font-black text-slate-900 disabled:opacity-40">{st(lang, 'check')}</button>}
        {locked && i < questions.length - 1 && <button type="button" onClick={() => { setI(i + 1); setMatchLeft(null); }} className="rounded-2xl bg-amber-400 px-5 py-2 font-black text-slate-900">{st(lang, 'next')}</button>}
        {locked && i === questions.length - 1 && <button type="button" disabled={busy} onClick={submit} className="rounded-2xl bg-emerald-400 px-5 py-2 font-black text-slate-900 disabled:opacity-50">{busy ? '…' : st(lang, 'finish')}</button>}
      </div>
    </div>
  );
};

export default SpaceQuiz;
