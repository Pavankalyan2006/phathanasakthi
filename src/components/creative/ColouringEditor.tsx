// Colouring pages (original outlines, see data/creative/colouring.ts): pick a page, pick a colour,
// tap a part. Every part is a real shape, so a tap fills exactly that part. Undo/redo/start again.
import React, { useState } from 'react';
import { Redo2, RotateCcw, Undo2 } from 'lucide-react';
import type { Student } from '../../types';
import { BASIC, PRIMARY, SECONDARY } from '../../data/creative/canvasDoc';
import { COLOURING_CATEGORIES, COLOURING_PAGES, newColouring, pageById, paint, redoFill, resetFills, undoFill, type ColouringDoc, type ColouringPage } from '../../data/creative/colouring';
import { KIND_INFO } from '../../data/creative/projects';
import { ct } from '../../data/creative/strings';
import { tx, type UiLang } from '../../data/creative/types';
import { downloadDataUrl, svgThumb, svgToPng } from './canvasRender';
import { EditorShell, printImage } from './EditorShell';
import { useProject } from './useProject';

const attrs = (a: Record<string, string | number>) => Object.entries(a).map(([k, v]) => `${k}="${String(v).replace(/"/g, '')}"`).join(' ');
export function colouringSvg(page: ColouringPage, fills: Record<string, string>, size = 600): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 200 200"><rect width="200" height="200" fill="#ffffff"/>` +
    page.regions.map((r) => `<${r.el} ${attrs(r.a)} fill="${fills[r.id] || '#ffffff'}" stroke="#1f2937" stroke-width="1.6" stroke-linejoin="round"/>`).join('') +
    (page.lines || []).map((d) => `<path d="${d}" fill="none" stroke="#1f2937" stroke-width="1.6" stroke-linecap="round"/>`).join('') + '</svg>';
}

const ColouringEditor: React.FC<{ student: Student; lang: UiLang; projectId: string | null; challengeId?: string | null; onBack: () => void; onSaved?: (id: string) => void; onStudentChanged?: () => void }> = ({ student, lang, projectId, challengeId, onBack, onSaved, onStudentChanged }) => {
  const L = lang;
  const p = useProject<ColouringDoc>({ student, kind: 'colouring', projectId, challengeId, makeDoc: () => newColouring(''), onStudentChanged });
  const [colour, setColour] = useState('#e53935');
  const [cat, setCat] = useState('all');
  const page = pageById(p.doc.page);
  const title = p.title || (page ? tx(page.title, L) : tx(KIND_INFO.colouring.name, L));

  const save = async (finish: boolean) => {
    if (!page) return;
    let thumb: string | null = null;
    try { thumb = await svgThumb(colouringSvg(page, p.doc.fills), 600, 600, 240); } catch { /* optional */ }
    const r = await p.save(finish, thumb);
    if (r) onSaved?.(r.project.id);
  };

  if (p.state === 'missing') return <div className="p-8 text-center text-lg font-bold text-slate-600">{ct(L, 'loadFailed')}</div>;
  if (p.state === 'loading') return <div className="p-10 text-center text-slate-500">{ct(L, 'loading')}</div>;
  if (!page) return (
    <div className="p-4" data-testid="colouring-pages">
      <h2 className="mb-2 text-2xl font-black text-violet-900">{ct(L, 'pickPage')}</h2>
      <div className="mb-3 flex flex-wrap gap-2">
        {[{ id: 'all', name: null }, ...COLOURING_CATEGORIES].map((c) => (
          <button key={c.id} onClick={() => setCat(c.id)} aria-pressed={cat === c.id} className={`rounded-full px-3 py-1.5 text-sm font-bold ${cat === c.id ? 'bg-violet-600 text-white' : 'bg-white text-slate-700 shadow-sm'}`}>{c.name ? tx(c.name, L) : ct(L, 'all')}</button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {COLOURING_PAGES.filter((pg) => cat === 'all' || pg.category === cat).map((pg) => (
          <button key={pg.id} onClick={() => { p.setDoc(newColouring(pg.id)); if (!p.title) p.setTitle(tx(pg.title, L)); }} className="card-3d overflow-hidden rounded-2xl border-2 border-slate-200 bg-white hover:border-violet-400" data-testid={`page-${pg.id}`}>
            <img src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(colouringSvg(pg, {}, 200))}`} alt="" className="aspect-square w-full" />
            <div className="p-2 text-sm font-bold">{tx(pg.title, L)}</div>
          </button>
        ))}
      </div>
      <p className="mt-3 text-xs text-slate-500">{ct(L, 'originalArt')}</p>
      <button onClick={onBack} className="mt-3 rounded-xl bg-slate-100 px-4 py-2 font-bold">{ct(L, 'back')}</button>
    </div>
  );

  const swatches = [...PRIMARY, ...SECONDARY, ...BASIC, '#f48fb1', '#80deea', '#a5d6a7', '#ffcc80', '#b39ddb'];
  return (
    <EditorShell lang={L} kindLabel={tx(KIND_INFO.colouring.name, L)} emoji={KIND_INFO.colouring.emoji} title={p.title} onTitle={p.setTitle}
      state={p.state} message={p.message} starsAdded={p.starsAdded} onStarsSeen={p.clearStars} onBack={onBack} onSave={() => save(false)} onFinish={() => save(true)} onReload={p.reloadFromServer}
      onDownload={async () => downloadDataUrl(await svgToPng(colouringSvg(page, p.doc.fills), 600, 600, 2), `${title}.png`)} onPrint={async () => printImage(await svgToPng(colouringSvg(page, p.doc.fills), 600, 600, 2), title)}>
      <div className="grid gap-3 lg:grid-cols-[1fr_16rem]">
        <div className="flex justify-center rounded-2xl bg-slate-100 p-2">
          <svg viewBox="0 0 200 200" className="h-auto max-h-[75vh] w-full max-w-[640px] bg-white shadow" role="group" aria-label={`${title}. ${ct(L, 'colourHint')}`} data-testid="colouring-canvas">
            {page.regions.map((r) => {
              const El = r.el as any;
              return <El key={r.id} {...r.a} fill={p.doc.fills[r.id] || '#ffffff'} stroke="#1f2937" strokeWidth={1.6} strokeLinejoin="round" style={{ cursor: 'pointer' }}
                onClick={() => p.setDoc(paint(p.doc, r.id, colour))} tabIndex={0} role="button" aria-label={r.id.replace(/_/g, ' ')}
                onKeyDown={(e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); p.setDoc(paint(p.doc, r.id, colour)); } }} data-testid={`region-${r.id}`} />;
            })}
            {(page.lines || []).map((d, i) => <path key={i} d={d} fill="none" stroke="#1f2937" strokeWidth={1.6} strokeLinecap="round" pointerEvents="none" />)}
          </svg>
        </div>
        <aside className="flex flex-col gap-3 rounded-2xl bg-slate-50 p-3">
          <p className="text-sm font-semibold text-slate-600">{ct(L, 'colourHint')}</p>
          <div className="grid grid-cols-6 gap-1.5" role="radiogroup" aria-label={ct(L, 'colours')}>
            {swatches.map((c) => <button key={c} role="radio" aria-checked={colour === c} aria-label={c} onClick={() => setColour(c)} style={{ background: c }} className={`h-9 w-9 rounded-full border-2 ${colour === c ? 'border-violet-600 ring-2 ring-violet-300' : 'border-slate-300'}`} />)}
          </div>
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-600">{ct(L, 'custom')}<input type="color" value={colour} onChange={(e) => setColour(e.target.value)} className="h-9 w-14" /></label>
          <div className="flex gap-2">
            <button onClick={() => p.setDoc(undoFill(p.doc))} disabled={p.doc.n === 0} className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-white p-2 font-bold shadow-sm disabled:opacity-40" data-testid="undo"><Undo2 size={16} />{ct(L, 'undo')}</button>
            <button onClick={() => p.setDoc(redoFill(p.doc))} disabled={p.doc.n >= p.doc.history.length - 1} className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-white p-2 font-bold shadow-sm disabled:opacity-40" data-testid="redo"><Redo2 size={16} />{ct(L, 'redo')}</button>
          </div>
          <button onClick={() => p.setDoc(resetFills(p.doc))} className="flex items-center justify-center gap-1 rounded-xl bg-white p-2 font-bold text-rose-600 shadow-sm"><RotateCcw size={16} />{ct(L, 'reset')}</button>
          <p className="mt-auto text-xs text-slate-500">{ct(L, 'originalArt')}</p>
        </aside>
      </div>
    </EditorShell>
  );
};
export default ColouringEditor;
