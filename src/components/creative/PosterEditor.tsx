// Poster Maker: templates, text/shape/sticker layers, drag to move, corner handle to resize,
// layer order, background (plain or two-colour gradient). Stored as layers, so it stays editable.
import React, { useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Copy, Plus, Trash2 } from 'lucide-react';
import type { Student } from '../../types';
import { KIND_INFO } from '../../data/creative/projects';
import { layerId, MAX_LAYERS, POSTER_FONTS, POSTER_TEMPLATES, shapePath, STICKERS, type Layer, type PosterDoc } from '../../data/creative/poster';
import { ct } from '../../data/creative/strings';
import { tx, type UiLang } from '../../data/creative/types';
import { downloadDataUrl, svgThumb, svgToPng } from './canvasRender';
import { EditorShell, printImage } from './EditorShell';
import { useProject } from './useProject';

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const POSTER_CATS = ['environment', 'health', 'safety', 'science', 'school', 'festival', 'other'];
const CAT_NAMES: Record<string, [string, string, string]> = { environment: ['Environment', 'పర్యావరణం', 'पर्यावरण'], health: ['Health', 'ఆరోగ్యం', 'स्वास्थ्य'], safety: ['Safety', 'భద్రత', 'सुरक्षा'], science: ['Science', 'విజ్ఞానం', 'विज्ञान'], school: ['School', 'బడి', 'स्कूल'], festival: ['Festival', 'పండుగ', 'त्योहार'], other: ['Other', 'ఇతర', 'अन्य'] };

/** Lines of a text layer: its own line breaks, then wrapped by an estimate of the box width. */
export function textLines(l: Extract<Layer, { type: 'text' }>): string[] {
  const perLine = Math.max(4, Math.floor(l.w / (l.size * 0.55)));
  return l.text.split('\n').flatMap((line) => {
    const words = line.split(/\s+/); const out: string[] = []; let cur = '';
    for (const w of words) { if ((cur + ' ' + w).trim().length > perLine && cur) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }
    out.push(cur); return out;
  });
}
const anchorX = (l: Extract<Layer, { type: 'text' }>) => (l.align === 'left' ? 0 : l.align === 'right' ? l.w : l.w / 2);
const anchor = (l: Extract<Layer, { type: 'text' }>) => (l.align === 'left' ? 'start' : l.align === 'right' ? 'end' : 'middle');

export function posterSvg(d: PosterDoc): string {
  const bg = d.bg2 ? `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${d.bg}"/><stop offset="1" stop-color="${d.bg2}"/></linearGradient></defs><rect width="${d.w}" height="${d.h}" fill="url(#g)"/>` : `<rect width="${d.w}" height="${d.h}" fill="${d.bg}"/>`;
  const layers = d.layers.map((l) => {
    const t = `translate(${l.x} ${l.y}) rotate(${l.rot} ${l.w / 2} ${l.h / 2})`;
    if (l.type === 'shape') return `<path transform="${t}" d="${shapePath(l.shape, l.w, l.h)}" fill="${l.fill}" fill-opacity="${l.opacity}"/>`;
    if (l.type === 'sticker') return `<text transform="${t}" x="${l.w / 2}" y="${l.h * 0.85}" font-size="${l.h * 0.9}" text-anchor="middle">${esc(l.emoji)}</text>`;
    return `<g transform="${t}">${textLines(l).map((line, i) => `<text x="${anchorX(l)}" y="${l.size * (1 + i * 1.2)}" font-family='${POSTER_FONTS[l.font]}' font-size="${l.size}" font-weight="${l.bold ? 800 : 500}" fill="${l.color}" text-anchor="${anchor(l)}">${esc(line)}</text>`).join('')}</g>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${d.w}" height="${d.h}" viewBox="0 0 ${d.w} ${d.h}">${bg}${layers}</svg>`;
}

const PosterEditor: React.FC<{ student: Student; lang: UiLang; projectId: string | null; challengeId?: string | null; onBack: () => void; onSaved?: (id: string) => void; onStudentChanged?: () => void }> = ({ student, lang, projectId, challengeId, onBack, onSaved, onStudentChanged }) => {
  const L = lang;
  const p = useProject<PosterDoc>({ student, kind: 'poster', projectId, challengeId, makeDoc: () => POSTER_TEMPLATES[0].make(), onStudentChanged });
  const [sel, setSel] = useState<string | null>(null);
  const [picking, setPicking] = useState(!projectId);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const drag = useRef<{ id: string; mode: 'move' | 'size'; sx: number; sy: number; ox: number; oy: number; ow: number; oh: number } | null>(null);
  const d = p.doc;
  const layer = d.layers.find((l) => l.id === sel) || null;
  const title = p.title || tx(KIND_INFO.poster.name, L);

  const update = (id: string, patch: Partial<Layer>) => p.setDoc({ ...d, layers: d.layers.map((l) => (l.id === id ? ({ ...l, ...patch } as Layer) : l)) });
  const add = (l: Layer) => { if (d.layers.length >= MAX_LAYERS) return; p.setDoc({ ...d, layers: [...d.layers, l] }); setSel(l.id); };
  const move = (dir: -1 | 1) => {
    if (!layer) return; const i = d.layers.indexOf(layer), j = i + dir; if (j < 0 || j >= d.layers.length) return;
    const ls = [...d.layers]; [ls[i], ls[j]] = [ls[j], ls[i]]; p.setDoc({ ...d, layers: ls });
  };
  const pt = (e: React.PointerEvent) => { const r = svgRef.current!.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * d.w, y: ((e.clientY - r.top) / r.height) * d.h }; };
  const startDrag = (e: React.PointerEvent, l: Layer, mode: 'move' | 'size') => {
    e.stopPropagation(); try { (e.target as Element).setPointerCapture?.(e.pointerId); } catch { /* ignore */ } setSel(l.id);
    const q = pt(e); drag.current = { id: l.id, mode, sx: q.x, sy: q.y, ox: l.x, oy: l.y, ow: l.w, oh: l.h };
  };
  const onMove = (e: React.PointerEvent) => {
    const g = drag.current; if (!g) return; const q = pt(e); const dx = q.x - g.sx, dy = q.y - g.sy;
    if (g.mode === 'move') update(g.id, { x: Math.round(g.ox + dx), y: Math.round(g.oy + dy) });
    else {
      const l = d.layers.find((x) => x.id === g.id); if (!l) return;
      const w = Math.max(20, Math.round(g.ow + dx)), h = l.type === 'sticker' ? w : Math.max(20, Math.round(g.oh + dy));
      update(g.id, l.type === 'text' ? { w, h, size: Math.max(8, Math.min(200, Math.round((l.size * h) / g.oh))) } as any : { w, h });
    }
  };
  const save = async (finish: boolean) => {
    let thumb: string | null = null;
    try { thumb = await svgThumb(posterSvg(d), d.w, d.h, 240); } catch { /* optional */ }
    const r = await p.save(finish, thumb);
    if (r) onSaved?.(r.project.id);
  };

  if (p.state === 'missing') return <div className="p-8 text-center text-lg font-bold text-slate-600">{ct(L, 'loadFailed')}</div>;
  if (picking) return (
    <div className="p-4" data-testid="poster-templates">
      <h2 className="mb-3 text-2xl font-black text-violet-900">{ct(L, 'templates')}</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {POSTER_TEMPLATES.map((t) => {
          const doc = t.make();
          return (
            <button key={t.id} onClick={() => { p.setDoc(doc); setPicking(false); }} className="card-3d overflow-hidden rounded-2xl border-2 border-slate-200 bg-white text-left hover:border-violet-400" data-testid={`template-${t.id}`}>
              <img src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(posterSvg(doc))}`} alt="" className="aspect-[3/4] w-full object-cover" />
              <div className="p-2 text-sm font-bold">{tx(t.name, L)}</div>
            </button>
          );
        })}
      </div>
      <button onClick={onBack} className="mt-4 rounded-xl bg-slate-100 px-4 py-2 font-bold">{ct(L, 'back')}</button>
    </div>
  );

  return (
    <EditorShell lang={L} kindLabel={tx(KIND_INFO.poster.name, L)} emoji={KIND_INFO.poster.emoji} title={p.title} onTitle={p.setTitle}
      categories={POSTER_CATS.map((id) => ({ id, label: CAT_NAMES[id][L === 'Telugu' ? 1 : L === 'Hindi' ? 2 : 0] }))} category={p.category} onCategory={p.setCategory}
      state={p.state} message={p.message} starsAdded={p.starsAdded} onStarsSeen={p.clearStars} onBack={onBack} onSave={() => save(false)} onFinish={() => save(true)} onReload={p.reloadFromServer}
      onDownload={async () => downloadDataUrl(await svgToPng(posterSvg(d), d.w, d.h, 2), `${title}.png`)} onPrint={async () => printImage(await svgToPng(posterSvg(d), d.w, d.h, 2), title)}>
      <div className="grid gap-3 lg:grid-cols-[14rem_1fr_16rem]">
        <aside className="flex flex-col gap-2 rounded-2xl bg-slate-50 p-3">
          <button onClick={() => add({ id: layerId(), type: 'text', x: 60, y: 300, w: 480, h: 60, rot: 0, text: ct(L, 'typeText'), color: '#1f2937', size: 40, font: 'lexend', bold: true, align: 'center' })} className="flex h-11 items-center gap-1 rounded-xl bg-white px-3 font-bold shadow-sm" data-testid="add-text"><Plus size={16} />{ct(L, 'addText')}</button>
          <div className="text-sm font-bold text-slate-600">{ct(L, 'addShape')}</div>
          <div className="grid grid-cols-5 gap-1">
            {(['rect', 'circle', 'triangle', 'star', 'heart'] as const).map((s) => (
              <button key={s} onClick={() => add({ id: layerId(), type: 'shape', x: 220, y: 320, w: 160, h: 160, rot: 0, shape: s, fill: '#f59e0b', stroke: '#000000', opacity: 1 })} className="flex h-10 items-center justify-center rounded-lg bg-white shadow-sm" aria-label={s}>
                <svg width="22" height="22" viewBox="0 0 22 22"><path d={shapePath(s, 22, 22)} fill="#7c3aed" /></svg>
              </button>
            ))}
          </div>
          <div className="text-sm font-bold text-slate-600">{ct(L, 'stickers')}</div>
          <div className="grid max-h-48 grid-cols-6 gap-1 overflow-y-auto">
            {STICKERS.map((s) => <button key={s} onClick={() => add({ id: layerId(), type: 'sticker', x: 250, y: 330, w: 100, h: 100, rot: 0, emoji: s })} className="h-9 rounded-lg bg-white text-xl shadow-sm" aria-label={s}>{s}</button>)}
          </div>
          <div className="text-sm font-bold text-slate-600">{ct(L, 'background')}</div>
          <div className="flex items-center gap-2">
            <input type="color" value={d.bg} onChange={(e) => p.setDoc({ ...d, bg: e.target.value })} className="h-9 w-12" aria-label={ct(L, 'background')} />
            <label className="flex items-center gap-1 text-xs"><input type="checkbox" checked={!!d.bg2} onChange={(e) => p.setDoc({ ...d, bg2: e.target.checked ? '#ffffff' : null })} /> ↧</label>
            {d.bg2 && <input type="color" value={d.bg2} onChange={(e) => p.setDoc({ ...d, bg2: e.target.value })} className="h-9 w-12" aria-label="2" />}
          </div>
          <button onClick={() => setPicking(true)} className="mt-1 rounded-xl bg-violet-100 px-3 py-2 text-sm font-bold text-violet-800">{ct(L, 'templates')}</button>
          <p className="text-xs text-slate-500">{ct(L, 'posterHint')}</p>
        </aside>

        <div className="flex justify-center rounded-2xl bg-slate-200 p-2">
          <svg ref={svgRef} viewBox={`0 0 ${d.w} ${d.h}`} className="h-auto max-h-[78vh] w-full max-w-[600px] touch-none select-none bg-white shadow" onPointerMove={onMove} onPointerUp={() => (drag.current = null)} onPointerDown={() => setSel(null)} data-testid="poster-canvas" role="img" aria-label={title}>
            <defs><linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={d.bg} /><stop offset="1" stopColor={d.bg2 || d.bg} /></linearGradient></defs>
            <rect width={d.w} height={d.h} fill="url(#pg)" />
            {d.layers.map((l) => {
              const t = `translate(${l.x} ${l.y}) rotate(${l.rot} ${l.w / 2} ${l.h / 2})`;
              const selected = l.id === sel;
              return (
                <g key={l.id} transform={t} onPointerDown={(e) => startDrag(e, l, 'move')} style={{ cursor: 'move' }} data-testid={`layer-${l.type}`}>
                  {l.type === 'shape' && <path d={shapePath(l.shape, l.w, l.h)} fill={l.fill} fillOpacity={l.opacity} />}
                  {l.type === 'sticker' && <text x={l.w / 2} y={l.h * 0.85} fontSize={l.h * 0.9} textAnchor="middle">{l.emoji}</text>}
                  {l.type === 'text' && textLines(l).map((line, i) => <text key={i} x={anchorX(l)} y={l.size * (1 + i * 1.2)} fontFamily={POSTER_FONTS[l.font]} fontSize={l.size} fontWeight={l.bold ? 800 : 500} fill={l.color} textAnchor={anchor(l)}>{line}</text>)}
                  <rect width={l.w} height={l.h} fill="transparent" stroke={selected ? '#7c3aed' : 'none'} strokeDasharray="8 6" strokeWidth={3} />
                  {selected && <rect x={l.w - 14} y={l.h - 14} width={28} height={28} rx={6} fill="#7c3aed" onPointerDown={(e) => startDrag(e, l, 'size')} style={{ cursor: 'nwse-resize' }} data-testid="resize-handle" />}
                </g>
              );
            })}
          </svg>
        </div>

        <aside className="flex flex-col gap-2 rounded-2xl bg-slate-50 p-3" aria-label={ct(L, 'layers')}>
          <div className="font-bold text-slate-700">{ct(L, 'layers')} ({d.layers.length})</div>
          <ol className="flex max-h-44 flex-col-reverse gap-1 overflow-y-auto">
            {d.layers.map((l) => (
              <li key={l.id}><button onClick={() => setSel(l.id)} className={`w-full truncate rounded-lg px-2 py-1 text-left text-sm ${l.id === sel ? 'bg-violet-600 text-white' : 'bg-white'}`}>
                {l.type === 'text' ? `T · ${l.text.slice(0, 20)}` : l.type === 'sticker' ? l.emoji : `◆ ${l.shape}`}
              </button></li>
            ))}
          </ol>
          {layer && (
            <div className="flex flex-col gap-2 rounded-xl bg-white p-2" data-testid="layer-props">
              <div className="flex gap-1">
                <button onClick={() => move(1)} className="flex-1 rounded-lg bg-slate-100 p-2" aria-label={ct(L, 'bringForward')} title={ct(L, 'bringForward')}><ArrowUp size={16} className="mx-auto" /></button>
                <button onClick={() => move(-1)} className="flex-1 rounded-lg bg-slate-100 p-2" aria-label={ct(L, 'sendBack')} title={ct(L, 'sendBack')}><ArrowDown size={16} className="mx-auto" /></button>
                <button onClick={() => add({ ...layer, id: layerId(), x: layer.x + 20, y: layer.y + 20 } as Layer)} className="flex-1 rounded-lg bg-slate-100 p-2" aria-label={ct(L, 'duplicate')}><Copy size={16} className="mx-auto" /></button>
                <button onClick={() => { p.setDoc({ ...d, layers: d.layers.filter((x) => x.id !== layer.id) }); setSel(null); }} className="flex-1 rounded-lg bg-rose-50 p-2 text-rose-600" aria-label={ct(L, 'delete')} data-testid="delete-layer"><Trash2 size={16} className="mx-auto" /></button>
              </div>
              <label className="text-xs font-semibold">{ct(L, 'rotate')}: {layer.rot}°<input type="range" min={-180} max={180} value={layer.rot} onChange={(e) => update(layer.id, { rot: Number(e.target.value) })} className="w-full accent-violet-600" /></label>
              {layer.type === 'text' && <>
                <textarea value={layer.text} maxLength={300} onChange={(e) => update(layer.id, { text: e.target.value })} rows={3} className="rounded-lg border-2 border-slate-200 p-2" aria-label={ct(L, 'typeText')} data-testid="layer-text-input" />
                <div className="flex items-center gap-2">
                  <input type="color" value={layer.color} onChange={(e) => update(layer.id, { color: e.target.value })} className="h-9 w-12" aria-label={ct(L, 'colours')} />
                  <select value={layer.font} onChange={(e) => update(layer.id, { font: e.target.value as any })} className="h-9 flex-1 rounded-lg border" aria-label={ct(L, 'font')}>
                    <option value="lexend">Lexend</option><option value="jakarta">Plus Jakarta Sans</option><option value="noto">Noto Sans</option>
                  </select>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => update(layer.id, { bold: !layer.bold })} aria-pressed={layer.bold} className={`flex-1 rounded-lg p-1 font-black ${layer.bold ? 'bg-violet-600 text-white' : 'bg-slate-100'}`}>B</button>
                  {(['left', 'center', 'right'] as const).map((a) => <button key={a} onClick={() => update(layer.id, { align: a })} aria-pressed={layer.align === a} className={`flex-1 rounded-lg p-1 ${layer.align === a ? 'bg-violet-600 text-white' : 'bg-slate-100'}`}>{a === 'left' ? '⇤' : a === 'center' ? '↔' : '⇥'}</button>)}
                </div>
                <label className="text-xs font-semibold">{ct(L, 'size')}: {layer.size}<input type="range" min={10} max={160} value={layer.size} onChange={(e) => update(layer.id, { size: Number(e.target.value), h: Math.max(layer.h, Number(e.target.value) * 1.4) })} className="w-full accent-violet-600" /></label>
              </>}
              {layer.type === 'shape' && <>
                <input type="color" value={layer.fill} onChange={(e) => update(layer.id, { fill: e.target.value })} className="h-9 w-full" aria-label={ct(L, 'colours')} />
                <label className="text-xs font-semibold">{ct(L, 'opacity')}<input type="range" min={10} max={100} value={layer.opacity * 100} onChange={(e) => update(layer.id, { opacity: Number(e.target.value) / 100 })} className="w-full accent-violet-600" /></label>
              </>}
            </div>
          )}
          <p className="mt-auto text-[11px] text-slate-400">Fonts: Lexend, Plus Jakarta Sans, Noto Sans (SIL Open Font License).</p>
        </aside>
      </div>
    </EditorShell>
  );
};
export default PosterEditor;
