// World / India quiz: 10 questions made for the child's class band, one at a
// time, with an explanation after each answer, Previous/Next, a score, review
// and a new quiz. Map questions show the shape on a small map.
import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { geoMercator, geoNaturalEarth1, geoPath } from 'd3-geo';
import type { UiLang } from '../../data/uiStrings';
import type { GeoBundle } from '../../data/geography/geoData';
import { GeoQuestion, makeQuiz, scoreAnswers } from '../../data/geography/quiz';
import { gs } from '../../data/geography/strings';
import type { GeoBand, MapKind } from '../../data/geography/types';
import { continentColour, REGION_COLOURS } from './mapStyle';
import { stateById } from '../../data/geography/indiaStates';

const MiniMap: React.FC<{ bundle: GeoBundle; h: { map: MapKind; id: string }; label: string }> = ({ bundle, h, label }) => {
  const W = 360;
  const H = 240;
  const content = useMemo(() => {
    if (h.map === 'india') {
      const fc = { type: 'FeatureCollection', features: bundle.states } as any;
      const path = geoPath(geoMercator().fitExtent([[6, 6], [W - 6, H - 6]], fc));
      return bundle.states.map((f) => (
        <path key={f.properties.id} d={path(f) || ''} fill={f.properties.id === h.id ? '#a855f7' : REGION_COLOURS[stateById(f.properties.id)!.region]} fillOpacity={f.properties.id === h.id ? 1 : 0.35} stroke="#fff" strokeWidth={0.6} />
      ));
    }
    const target = bundle.countries.find((f) => f.properties.id === h.id)!;
    const near = (bundle.countryNeighbours.get(h.id) || []).map((id) => bundle.countries.find((f) => f.properties.id === id)).filter(Boolean);
    const fit = { type: 'FeatureCollection', features: near.length ? [target, ...near] : [target] } as any;
    const proj = geoNaturalEarth1().fitExtent([[20, 20], [W - 20, H - 20]], fit);
    if (proj.scale() > 3000) proj.scale(3000);
    const path = geoPath(proj);
    return bundle.countries.map((f) => (
      <path key={f.properties.id} d={path(f) || ''} fill={f.properties.id === h.id ? '#a855f7' : continentColour(f.properties.continent)} fillOpacity={f.properties.id === h.id ? 1 : 0.6} stroke="#fff" strokeWidth={0.5} />
    ));
  }, [bundle, h]);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="mx-auto h-auto w-full max-w-sm rounded-2xl bg-sky-200">
      {content}
    </svg>
  );
};

const GeoQuiz: React.FC<{
  map: MapKind; band: GeoBand; lang: UiLang; bundle: GeoBundle;
  onFinish: (score: number) => Promise<{ starsAdded: number } | null>;
}> = ({ map, band, lang, bundle, onFinish }) => {
  const reduced = useReducedMotion();
  const [seed, setSeed] = useState(() => String(Date.now()));
  const questions: GeoQuestion[] = useMemo(() => makeQuiz(map, band, lang, bundle, seed), [map, band, lang, bundle, seed]);
  const [answers, setAnswers] = useState<(number | null)[]>(() => Array(10).fill(null));
  const [i, setI] = useState(0);
  const [stage, setStage] = useState<'intro' | 'asking' | 'result' | 'review'>('intro');
  const [result, setResult] = useState<{ score: number; starsAdded: number; saveFailed: boolean } | null>(null);
  const q = questions[i];
  const chosen = answers[i];
  const prefix = `geo-quiz-${map}`;

  const start = () => { setSeed(String(Date.now())); setAnswers(Array(10).fill(null)); setI(0); setResult(null); setStage('asking'); };
  const finish = async () => {
    const score = scoreAnswers(questions, answers);
    setResult({ score, starsAdded: 0, saveFailed: false });
    setStage('result');
    const saved = await onFinish(score);
    setResult({ score, starsAdded: saved?.starsAdded || 0, saveFailed: !saved });
  };

  if (stage === 'intro') {
    return (
      <div id={prefix} className="rounded-3xl border-2 border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50 p-4">
        <h3 className="text-lg font-black text-amber-900">🧭 {gs(lang, map === 'world' ? 'worldQuiz' : 'indiaQuiz')}</h3>
        <p className="mt-1 text-sm font-semibold text-amber-900/80">{gs(lang, 'starsOnce')}</p>
        <button type="button" id={`${prefix}-start`} onClick={start} className="mt-3 rounded-2xl bg-amber-500 px-4 py-2.5 text-sm font-black text-white shadow hover:bg-amber-600">{gs(lang, 'startQuiz')}</button>
      </div>
    );
  }

  if (stage === 'result' && result) {
    return (
      <div id={prefix} className="rounded-3xl border-2 border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50 p-4 text-center">
        <p className="text-5xl" aria-hidden>{result.score >= 7 ? '🏆' : result.score >= 4 ? '🌟' : '🌱'}</p>
        <p id={`${prefix}-score`} className="mt-1 text-xl font-black text-amber-900">{gs(lang, 'score', { n: result.score, total: questions.length })}</p>
        {result.starsAdded > 0 && <p className="mt-1 text-lg font-black text-violet-700">⭐ {gs(lang, 'starsAdded', { n: result.starsAdded })}</p>}
        {result.saveFailed && <p className="mt-1 text-xs font-bold text-rose-700">{gs(lang, 'saveFailed')}</p>}
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <button type="button" id={`${prefix}-review`} onClick={() => setStage('review')} className="rounded-2xl bg-white px-4 py-2 text-sm font-black text-amber-800 ring-1 ring-amber-300">{gs(lang, 'review')}</button>
          <button type="button" id={`${prefix}-retake`} onClick={start} className="rounded-2xl bg-amber-500 px-4 py-2 text-sm font-black text-white">{gs(lang, 'retake')}</button>
        </div>
      </div>
    );
  }

  if (stage === 'review') {
    return (
      <div id={prefix} className="rounded-3xl border-2 border-amber-200 bg-amber-50 p-4">
        <ol className="space-y-2">
          {questions.map((x, n) => {
            const right = answers[n] === x.answer;
            return (
              <li key={x.id} className={`rounded-2xl p-3 text-sm font-semibold ${right ? 'bg-emerald-50 ring-1 ring-emerald-200' : 'bg-rose-50 ring-1 ring-rose-200'}`}>
                <p className="font-black">{n + 1}. {x.prompt}</p>
                <p>{right ? '✅' : '❌'} {gs(lang, 'yourAnswer', { a: answers[n] === null ? '—' : x.options[answers[n]!] })}</p>
                {!right && <p>{gs(lang, 'answerWas', { a: x.options[x.answer] })}</p>}
                <p className="text-xs text-stone-600">{x.explanation}</p>
              </li>
            );
          })}
        </ol>
        <button type="button" id={`${prefix}-retake-review`} onClick={start} className="mt-3 rounded-2xl bg-amber-500 px-4 py-2 text-sm font-black text-white">{gs(lang, 'retake')}</button>
      </div>
    );
  }

  return (
    <div id={prefix} className="rounded-3xl border-2 border-amber-200 bg-white p-4">
      <div className="flex items-center gap-2">
        <p className="text-xs font-black text-amber-800">{gs(lang, 'question', { n: i + 1, total: questions.length })}</p>
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-amber-100" role="progressbar" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={answers.filter((a) => a !== null).length}>
          <div className="h-full bg-amber-500 transition-all" style={{ width: `${(answers.filter((a) => a !== null).length / questions.length) * 100}%` }} />
        </div>
      </div>
      <motion.fieldset key={q.id} initial={reduced ? false : { opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} className="mt-3" data-kind={q.kind}>
        <legend className="text-base font-black text-stone-900">{q.prompt}</legend>
        {q.highlight && <div className="mt-2"><MiniMap bundle={bundle} h={q.highlight} label={gs(lang, 'whichHighlighted')} /></div>}
        {q.flagIso2 && <img src={`/geo/flags/${q.flagIso2.toLowerCase()}.svg`} alt={gs(lang, 'flag')} className="mx-auto mt-2 h-24 w-auto rounded shadow ring-1 ring-black/10" />}
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {q.options.map((o, n) => {
            const picked = chosen === n;
            const show = chosen !== null;
            const tone = !show ? 'bg-stone-50 ring-stone-200 hover:bg-amber-50' : n === q.answer ? 'bg-emerald-100 ring-emerald-400' : picked ? 'bg-rose-100 ring-rose-400' : 'bg-stone-50 ring-stone-200 opacity-70';
            return (
              <button key={n} type="button" disabled={show} aria-pressed={picked} onClick={() => setAnswers((a) => a.map((x, k) => (k === i ? n : x)))} className={`geo-quiz-option rounded-2xl px-3 py-2.5 text-left text-sm font-bold ring-2 ${tone}`}>
                {o}
              </button>
            );
          })}
        </div>
        {chosen !== null && (
          <div role="status" className={`mt-3 rounded-2xl p-3 text-sm font-semibold ${chosen === q.answer ? 'bg-emerald-50 text-emerald-900' : 'bg-rose-50 text-rose-900'}`}>
            <p className="font-black">{chosen === q.answer ? '⭐ ' + gs(lang, 'correct') : gs(lang, 'incorrect') + ' ' + gs(lang, 'answerWas', { a: q.options[q.answer] })}</p>
            <p>{q.explanation}</p>
          </div>
        )}
      </motion.fieldset>
      <div className="mt-3 flex justify-between gap-2">
        <button type="button" onClick={() => setI((n) => Math.max(0, n - 1))} disabled={i === 0} className="rounded-2xl bg-stone-100 px-4 py-2 text-sm font-black text-stone-700 disabled:opacity-40">{gs(lang, 'previous')}</button>
        {i < questions.length - 1 ? (
          <button type="button" id={`${prefix}-next`} onClick={() => setI((n) => n + 1)} disabled={chosen === null} className="rounded-2xl bg-amber-500 px-4 py-2 text-sm font-black text-white disabled:opacity-40">{gs(lang, 'next')}</button>
        ) : (
          <button type="button" id={`${prefix}-finish`} onClick={finish} disabled={answers.some((a) => a === null)} className="rounded-2xl bg-violet-600 px-4 py-2 text-sm font-black text-white disabled:opacity-40">{gs(lang, 'finish')}</button>
        )}
      </div>
    </div>
  );
};

export default GeoQuiz;
