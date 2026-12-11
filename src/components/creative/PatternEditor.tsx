// Shapes & Patterns: a repeating tile pattern made from settings, or a drawing with mirror or
// mandala symmetry (the drawing canvas with symmetry on).
import React, { useRef } from 'react';
import type { Student } from '../../types';
import { newCanvasDoc, PRIMARY, SECONDARY, type CanvasDoc } from '../../data/creative/canvasDoc';
import { layoutRepeat, MOTIFS, motifPath, newRepeat, PATTERN_KINDS, type PatternDoc, type RepeatPattern } from '../../data/creative/patterns';
import { KIND_INFO } from '../../data/creative/projects';
import { ct } from '../../data/creative/strings';
import { tx, type UiLang } from '../../data/creative/types';
import { CanvasBoard } from './CanvasBoard';
import { canvasThumb, docToPng, downloadDataUrl, svgThumb, svgToPng } from './canvasRender';
import { EditorShell, printImage } from './EditorShell';
import { useProject } from './useProject';

export function repeatSvg(p: RepeatPattern, W = 600, H = 600): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${p.bg}"/>` +
    layoutRepeat(p, W, H).map((m) => `<path d="${motifPath(p.motif)}" fill="${m.colour}" transform="translate(${m.x.toFixed(1)} ${m.y.toFixed(1)}) rotate(${m.rot}) scale(${(m.flip ? -m.size : m.size).toFixed(2)} ${m.size.toFixed(2)})"/>`).join('') + '</svg>';
}

export type PatternStart = 'repeat' | 'mandala' | 'symmetry' | 'geometric';
export function newPattern(kind: PatternStart): PatternDoc {
  if (kind === 'repeat') return newRepeat();
  return { v: 1, mode: 'draw', canvas: newCanvasDoc('#ffffff', kind === 'mandala' ? { mode: 'rotate', n: 8 } : kind === 'symmetry' ? { mode: 'mirror', n: 2 } : undefined) };
}

const PatternEditor: React.FC<{ student: Student; lang: UiLang; projectId: string | null; start?: PatternStart; challengeId?: string | null; onBack: () => void; onSaved?: (id: string) => void; onStudentChanged?: () => void }> = ({ student, lang, projectId, start = 'repeat', challengeId, onBack, onSaved, onStudentChanged }) => {
  const L = lang;
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const p = useProject<PatternDoc>({ student, kind: 'pattern', projectId, challengeId, makeDoc: () => newPattern(start), onStudentChanged });
  const d = p.doc;
  const title = p.title || tx(KIND_INFO.pattern.name, L);
  const set = (patch: Partial<RepeatPattern>) => d.mode === 'repeat' && p.setDoc({ ...d, ...patch });

  const png = async () => (d.mode === 'repeat' ? svgToPng(repeatSvg(d), 600, 600, 2) : docToPng(d.canvas, 2));
  const save = async (finish: boolean) => {
    let thumb: string | null = null;
    try { thumb = d.mode === 'repeat' ? await svgThumb(repeatSvg(d), 600, 600, 240) : canvas.current ? canvasThumb(canvas.current) : null; } catch { /* optional */ }
    const r = await p.save(finish, thumb);
    if (r) onSaved?.(r.project.id);
  };
  if (p.state === 'missing') return <div className="p-8 text-center text-lg font-bold text-slate-600">{ct(L, 'loadFailed')}</div>;

  return (
    <EditorShell lang={L} kindLabel={tx(KIND_INFO.pattern.name, L)} emoji={KIND_INFO.pattern.emoji} title={p.title} onTitle={p.setTitle}
      categories={PATTERN_KINDS.map((k) => ({ id: k.id, label: tx(k.name, L) }))} category={p.category || start} onCategory={p.setCategory}
      state={p.state} message={p.message} starsAdded={p.starsAdded} onStarsSeen={p.clearStars} onBack={onBack} onSave={() => save(false)} onFinish={() => save(true)} onReload={p.reloadFromServer}
      onDownload={async () => downloadDataUrl(await png(), `${title}.png`)} onPrint={async () => printImage(await png(), title)}>
      {p.state === 'loading' ? <div className="p-10 text-center text-slate-500">{ct(L, 'loading')}</div> : d.mode === 'draw' ? (
        <CanvasBoard lang={L} doc={d.canvas} onChange={(c: CanvasDoc) => p.setDoc({ ...d, canvas: c })} canvasRef={canvas} />
      ) : (
        <div className="grid gap-3 lg:grid-cols-[1fr_18rem]" data-testid="repeat-pattern">
          <div className="flex justify-center rounded-2xl bg-slate-100 p-2">
            <img src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(repeatSvg(d))}`} alt={title} className="aspect-square w-full max-w-[600px] bg-white shadow" data-testid="pattern-preview" />
          </div>
          <aside className="flex flex-col gap-3 rounded-2xl bg-slate-50 p-3">
            <div>
              <div className="mb-1 text-sm font-bold text-slate-700">{ct(L, 'motif')}</div>
              <div className="grid grid-cols-4 gap-1">
                {MOTIFS.map((m) => (
                  <button key={m} onClick={() => set({ motif: m })} aria-pressed={d.motif === m} aria-label={m} className={`flex h-11 items-center justify-center rounded-xl ${d.motif === m ? 'bg-violet-600' : 'bg-white shadow-sm'}`} data-testid={`motif-${m}`}>
                    <svg width="26" height="26" viewBox="-0.6 -0.6 1.2 1.2"><path d={motifPath(m)} fill={d.motif === m ? '#fff' : '#7c3aed'} /></svg>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="mb-1 text-sm font-bold text-slate-700">{ct(L, 'colours')} ({d.colours.length})</div>
              <div className="flex flex-wrap items-center gap-1">
                {d.colours.map((c, i) => <input key={i} type="color" value={c} onChange={(e) => { const cs = [...d.colours]; cs[i] = e.target.value; set({ colours: cs }); }} className="h-9 w-10" aria-label={`${ct(L, 'colours')} ${i + 1}`} />)}
                {d.colours.length < 6 && <button onClick={() => set({ colours: [...d.colours, [...PRIMARY, ...SECONDARY][d.colours.length % 6]] })} className="h-9 w-9 rounded-lg bg-white font-bold shadow-sm" aria-label="+">+</button>}
                {d.colours.length > 1 && <button onClick={() => set({ colours: d.colours.slice(0, -1) })} className="h-9 w-9 rounded-lg bg-white font-bold shadow-sm" aria-label="−">−</button>}
              </div>
              <label className="mt-2 flex items-center gap-2 text-sm font-semibold text-slate-600">{ct(L, 'background')}<input type="color" value={d.bg} onChange={(e) => set({ bg: e.target.value })} className="h-9 w-12" /></label>
            </div>
            <label className="text-sm font-semibold text-slate-600">{ct(L, 'columns')}: {d.cols}<input type="range" min={1} max={16} value={d.cols} onChange={(e) => set({ cols: Number(e.target.value) })} className="w-full accent-violet-600" data-testid="cols" /></label>
            <label className="text-sm font-semibold text-slate-600">{ct(L, 'rows')}: {d.rows}<input type="range" min={1} max={16} value={d.rows} onChange={(e) => set({ rows: Number(e.target.value) })} className="w-full accent-violet-600" /></label>
            <label className="text-sm font-semibold text-slate-600">{ct(L, 'size')}: {Math.round(d.scale * 100)}%<input type="range" min={20} max={120} value={d.scale * 100} onChange={(e) => set({ scale: Number(e.target.value) / 100 })} className="w-full accent-violet-600" /></label>
            <label className="text-sm font-semibold text-slate-600">{ct(L, 'turn')}: {d.rotateStep}°<input type="range" min={0} max={180} step={15} value={d.rotateStep} onChange={(e) => set({ rotateStep: Number(e.target.value) })} className="w-full accent-violet-600" /></label>
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-600"><input type="checkbox" checked={d.alternate} onChange={(e) => set({ alternate: e.target.checked })} className="h-5 w-5 accent-violet-600" />{ct(L, 'alternate')}</label>
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-600"><input type="checkbox" checked={d.mirror} onChange={(e) => set({ mirror: e.target.checked })} className="h-5 w-5 accent-violet-600" />{ct(L, 'mirror')}</label>
          </aside>
        </div>
      )}
    </EditorShell>
  );
};
export default PatternEditor;
