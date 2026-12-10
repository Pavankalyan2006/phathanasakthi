// "Find it on the body": the child hears a part's name and taps it on the 3D body (or the drawing).
// A wrong tap names what was tapped (that is learning too); two wrong taps light the right part up.

import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Eye, RotateCcw, Volume2, X, ZoomIn, ZoomOut } from 'lucide-react';
import type { UiLang } from '../../data/uiStrings';
import { tx } from '../../data/humanBody';
import { buildFindRounds, EXPLORER_TEXT as T, fill, findRound, isFound } from '../../data/humanBody/explorer';
import { kidSpeech } from '../../services/speechSynthesis';
import { HumanAnatomy2D } from './HumanAnatomy2D';

const HumanAnatomy3D = lazy(() => import('./three/HumanAnatomy3D'));

export const FindOnModelGame: React.FC<{
  classNum: number;
  lang: UiLang;
  use3D: boolean;
  labels: Record<string, string>;
  onFinish: (firstTry: number, total: number) => void;
  onClose: () => void;
}> = ({ classNum, lang, use3D: want3D, labels, onFinish, onClose }) => {
  const [game, setGame] = useState(() => Math.floor(Math.random() * 100000));
  const rounds = useMemo(() => buildFindRounds(classNum, game), [classNum, game]);
  const [idx, setIdx] = useState(0);
  const [misses, setMisses] = useState(0);
  const [found, setFound] = useState(false);
  const [firstTry, setFirstTry] = useState(0);
  const [message, setMessage] = useState<{ tone: 'ok' | 'no' | 'hint'; text: string } | null>(null);
  const [use3D, setUse3D] = useState(want3D);
  const [finished, setFinished] = useState(false);
  const [cameraCommand, setCameraCommand] = useState<{ type: 'view' | 'zoomIn' | 'zoomOut' | 'reset'; seq: number }>({ type: 'view', seq: 0 });
  const zoom = (type: 'zoomIn' | 'zoomOut') => setCameraCommand((c) => ({ type, seq: c.seq + 1 }));

  const round = rounds[idx];
  const say = (text: string) => void kidSpeech.speakText(text, lang).catch(() => undefined);
  const prompt = round ? fill(T.findPrompt[lang], { name: tx(round.name, lang) }) : '';

  useEffect(() => {
    if (!round || finished) return;
    setCameraCommand((c) => ({ type: 'view', seq: c.seq + 1 }));
    say(prompt);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, game, finished]);

  useEffect(() => () => kidSpeech.stop(), []);

  const onTap = (partId: string) => {
    if (!round || found) return;
    if (isFound(round.id, partId)) {
      setFound(true);
      if (misses === 0) setFirstTry((n) => n + 1);
      const text = fill(T.findRight[lang], { name: tx(round.name, lang) });
      setMessage({ tone: 'ok', text });
      say(text);
      return;
    }
    const tapped = findRound(partId)?.name;
    const tappedName = tapped ? tx(tapped, lang) : labels[partId];
    const next = misses + 1;
    setMisses(next);
    const text = next >= 2 ? T.findHint[lang] : tappedName ? fill(T.findWrong[lang], { name: tappedName }) : T.findHint[lang];
    setMessage({ tone: next >= 2 ? 'hint' : 'no', text });
    say(text);
  };

  const next = () => {
    if (idx + 1 >= rounds.length) {
      setFinished(true);
      onFinish(firstTry, rounds.length);
      return;
    }
    setIdx((i) => i + 1);
    setMisses(0);
    setFound(false);
    setMessage(null);
  };

  const restart = () => {
    setGame((g) => g + 1);
    setIdx(0);
    setMisses(0);
    setFound(false);
    setFirstTry(0);
    setMessage(null);
    setFinished(false);
  };

  // After two misses the right part glows; once found it stays lit.
  const highlight = round && (found || misses >= 2) ? round.id : null;

  return (
    <section className="rounded-3xl border border-violet-200 bg-white p-4 shadow-sm sm:p-5" data-testid="find-game">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wide text-violet-700">{T.playFind[lang]}</p>
          {!finished && round && (
            <p className="text-xs font-bold text-slate-500">{fill(T.findRound[lang], { n: idx + 1, total: rounds.length })}</p>
          )}
        </div>
        <button type="button" onClick={onClose} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50">
          <X className="h-3.5 w-3.5" /> {T.close[lang]}
        </button>
      </div>

      {finished ? (
        <div className="flex flex-col items-center gap-3 py-8 text-center" data-testid="find-game-done">
          <CheckCircle2 className="h-12 w-12 text-emerald-600" />
          <p className="text-lg font-black text-slate-900">{fill(T.findDone[lang], { n: firstTry, total: rounds.length })}</p>
          <button type="button" onClick={restart} className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-extrabold text-white hover:bg-violet-700">
            <RotateCcw className="h-4 w-4" /> {T.playAgain[lang]}
          </button>
        </div>
      ) : (
        round && (
          <>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <h3 className="text-xl font-black text-slate-900 sm:text-2xl" data-testid="find-target" data-part={round.id}>
                {prompt}
              </h3>
              <button type="button" onClick={() => say(prompt)} aria-label={T.listen[lang]} className="rounded-full bg-violet-100 p-2 text-violet-700 hover:bg-violet-200">
                <Volume2 className="h-4 w-4" />
              </button>
            </div>

            <div className="relative h-[420px] overflow-hidden rounded-2xl border border-slate-200 sm:h-[480px]">
              {use3D ? (
                <Suspense fallback={<div className="flex h-full items-center justify-center text-sm font-bold text-slate-500">…</div>}>
                  <HumanAnatomy3D
                    layer={round.layer}
                    selectedPartId={highlight}
                    onSelectPart={onTap}
                    cameraView={round.view}
                    cameraCommand={cameraCommand}
                    animationMode="idle"
                    playing={false}
                    speed={1}
                    stepIndex={0}
                    restartToken={0}
                    labels={found ? labels : undefined}
                    labelMode={found ? 'selected' : 'off'}
                    onUnavailable={() => setUse3D(false)}
                  />
                  <div className="absolute right-2 top-2 flex flex-col gap-1.5">
                    <button type="button" aria-label="Zoom in" onClick={() => zoom('zoomIn')} className="rounded-xl bg-white/95 p-2.5 text-slate-700 shadow ring-1 ring-slate-200 hover:bg-sky-50">
                      <ZoomIn className="h-5 w-5" />
                    </button>
                    <button type="button" aria-label="Zoom out" onClick={() => zoom('zoomOut')} className="rounded-xl bg-white/95 p-2.5 text-slate-700 shadow ring-1 ring-slate-200 hover:bg-sky-50">
                      <ZoomOut className="h-5 w-5" />
                    </button>
                  </div>
                </Suspense>
              ) : (
                <HumanAnatomy2D
                  layer={round.layer}
                  selectedPartId={highlight}
                  onSelectPart={onTap}
                  cameraView={round.view}
                  animationMode="idle"
                  playing={false}
                  lang={lang}
                />
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2" aria-live="polite">
              <p
                data-testid="find-message"
                className={`min-h-[1.5rem] text-sm font-extrabold ${
                  message?.tone === 'ok' ? 'text-emerald-700' : message?.tone === 'hint' ? 'text-amber-700' : 'text-rose-700'
                }`}
              >
                {message?.text}
              </p>
              <div className="flex gap-2">
                {!found && (
                  <button
                    type="button"
                    onClick={() => {
                      setMisses(2);
                      setMessage({ tone: 'hint', text: T.findHint[lang] });
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-50"
                  >
                    <Eye className="h-4 w-4" /> {T.findSkip[lang]}
                  </button>
                )}
                {found && (
                  <button type="button" data-testid="find-next" onClick={next} className="rounded-xl bg-violet-600 px-5 py-2 text-sm font-extrabold text-white hover:bg-violet-700">
                    {T.findNext[lang]}
                  </button>
                )}
              </div>
            </div>
          </>
        )
      )}
    </section>
  );
};

export default FindOnModelGame;
