// The drawing surface: brushes, shapes, fill, text, eraser, symmetry, undo/redo, zoom and pan.
// Mouse, touch and stylus all use Pointer Events (stylus pressure changes the width).
// The document is a list of operations (CanvasDoc); this component only adds to it.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Brush, Circle, Eraser, Hand, Highlighter, Minus, PaintBucket, Pencil, Redo2, RotateCcw, Square, Trash2, Triangle, Type, Undo2, ZoomIn, ZoomOut, Droplets, PenTool } from 'lucide-react';
import { BASIC, BRUSH_TOOLS, canRedo, canUndo, mixColours, PRIMARY, pushOp, redo, SECONDARY, simplify, undo, type BrushTool, type CanvasDoc, type Op, type ShapeTool, type Symmetry } from '../../data/creative/canvasDoc';
import { ct, type CreativeStringKey } from '../../data/creative/strings';
import type { UiLang } from '../../data/creative/types';
import { drawOp, renderDoc } from './canvasRender';

type Tool = BrushTool | ShapeTool | 'fill' | 'text' | 'pan';
const TOOL_ICONS: Record<Tool, React.ReactNode> = {
  pencil: <Pencil size={20} />, brush: <Brush size={20} />, marker: <Highlighter size={20} />, crayon: <PenTool size={20} />,
  watercolour: <Droplets size={20} />, eraser: <Eraser size={20} />, line: <Minus size={20} className="-rotate-45" />, rect: <Square size={20} />,
  circle: <Circle size={20} />, tri: <Triangle size={20} />, fill: <PaintBucket size={20} />, text: <Type size={20} />, pan: <Hand size={20} />,
};
const DEFAULT_WIDTH: Record<string, number> = { pencil: 4, brush: 12, marker: 18, crayon: 14, watercolour: 30, eraser: 28, line: 6, rect: 6, circle: 6, tri: 6 };

export const CanvasBoard: React.FC<{
  lang: UiLang; doc: CanvasDoc; onChange: (d: CanvasDoc) => void; painting?: boolean; allowSymmetry?: boolean;
  canvasRef?: React.MutableRefObject<HTMLCanvasElement | null>; tools?: Tool[];
}> = ({ lang, doc, onChange, painting, allowSymmetry = true, canvasRef, tools }) => {
  const L = lang;
  const toolList: Tool[] = tools || (painting ? ['brush', 'watercolour', 'crayon', 'marker', 'pencil', 'fill', 'eraser', 'pan'] : [...BRUSH_TOOLS, 'line', 'rect', 'circle', 'tri', 'fill', 'text', 'pan']);
  const [tool, setTool] = useState<Tool>(toolList[0]);
  const [colour, setColour] = useState(painting ? '#1e88e5' : '#000000');
  const [width, setWidth] = useState(DEFAULT_WIDTH[toolList[0]] || 8);
  const [opacity, setOpacity] = useState(1);
  const [fillShape, setFillShape] = useState(false);
  const [sym, setSym] = useState<Symmetry>(doc.sym || { mode: 'none', n: 8 });
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [mixA, setMixA] = useState('#1e88e5');
  const [mixB, setMixB] = useState('#fdd835');
  const [textDraft, setTextDraft] = useState<{ x: number; y: number; text: string } | null>(null);
  const local = useRef<HTMLCanvasElement | null>(null);
  const base = useRef<HTMLCanvasElement | null>(null);
  const live = useRef<{ op: Op; id: number } | null>(null);
  const panStart = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ d: number; z: number } | null>(null);
  const docRef = useRef(doc); docRef.current = doc;

  const setCanvas = (el: HTMLCanvasElement | null) => { local.current = el; if (canvasRef) canvasRef.current = el; };
  const ctx = () => local.current?.getContext('2d', { willReadFrequently: true }) || null;

  // full redraw into the visible canvas and a cached copy (used while a stroke is in progress)
  const redraw = useCallback(() => {
    const c = ctx(); if (!c || !local.current) return;
    renderDoc(c, docRef.current, 1);
    if (!base.current) base.current = document.createElement('canvas');
    base.current.width = local.current.width; base.current.height = local.current.height;
    base.current.getContext('2d')!.drawImage(local.current, 0, 0);
  }, []);
  useEffect(() => { redraw(); }, [doc, redraw]);
  useEffect(() => { if (DEFAULT_WIDTH[tool]) setWidth(DEFAULT_WIDTH[tool]); }, [tool]);

  const toDoc = (e: React.PointerEvent) => {
    const r = local.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * doc.w, y: ((e.clientY - r.top) / r.height) * doc.h };
  };
  const paintLive = () => {
    const c = ctx(); if (!c || !base.current || !live.current) return;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
    c.drawImage(base.current, 0, 0);
    drawOp(c, live.current.op, docRef.current, 1);
  };

  const commit = (op: Op) => onChange(pushOp(docRef.current, op));

  const down = (e: React.PointerEvent<HTMLCanvasElement>) => {
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) { // two fingers: pinch zoom + pan, cancel any stroke
      live.current = null; redraw();
      const [a, b] = [...pointers.current.values()];
      pinch.current = { d: Math.hypot(a.x - b.x, a.y - b.y), z: zoom };
      panStart.current = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, px: pan.x, py: pan.y };
      return;
    }
    if (pointers.current.size > 2) return;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
    const p = toDoc(e);
    if (tool === 'pan') { panStart.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y }; return; }
    if (tool === 'fill') { commit({ t: 'fill', c: colour, x: Math.max(0, Math.min(doc.w, Math.round(p.x))), y: Math.max(0, Math.min(doc.h, Math.round(p.y))) }); return; }
    if (tool === 'text') { setTextDraft({ x: Math.round(p.x), y: Math.round(p.y), text: '' }); return; }
    const pressure = e.pointerType === 'pen' && e.pressure > 0 ? 0.4 + e.pressure * 1.2 : 1;
    if ((BRUSH_TOOLS as string[]).includes(tool)) {
      live.current = { id: e.pointerId, op: { t: 's', tool: tool as BrushTool, c: colour, w: Math.max(0.5, Math.min(120, width * pressure)), a: opacity, pts: [p.x, p.y], ...(allowSymmetry && sym.mode !== 'none' ? { sym: { mode: sym.mode, n: sym.mode === 'mirror' ? 2 : sym.n } } : {}) } };
    } else {
      live.current = { id: e.pointerId, op: { t: tool as ShapeTool, c: colour, w: width, a: opacity, fill: fillShape && tool !== 'line', x1: p.x, y1: p.y, x2: p.x, y2: p.y } };
    }
    paintLive();
  };
  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (pointers.current.has(e.pointerId)) pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch.current && pointers.current.size === 2 && panStart.current) {
      const [a, b] = [...pointers.current.values()];
      setZoom(Math.max(1, Math.min(4, pinch.current.z * (Math.hypot(a.x - b.x, a.y - b.y) / pinch.current.d))));
      setPan({ x: panStart.current.px + (a.x + b.x) / 2 - panStart.current.x, y: panStart.current.py + (a.y + b.y) / 2 - panStart.current.y });
      return;
    }
    if (tool === 'pan' && panStart.current) { setPan({ x: panStart.current.px + e.clientX - panStart.current.x, y: panStart.current.py + e.clientY - panStart.current.y }); return; }
    const l = live.current; if (!l || l.id !== e.pointerId) return;
    const events = typeof e.nativeEvent.getCoalescedEvents === 'function' ? e.nativeEvent.getCoalescedEvents() : [e.nativeEvent];
    const r = local.current!.getBoundingClientRect();
    if (l.op.t === 's') {
      for (const ev of events.length ? events : [e.nativeEvent]) l.op.pts.push(((ev.clientX - r.left) / r.width) * doc.w, ((ev.clientY - r.top) / r.height) * doc.h);
    } else if (l.op.t !== 'fill' && l.op.t !== 'text' && l.op.t !== 'clear') {
      const p = toDoc(e); l.op.x2 = p.x; l.op.y2 = p.y;
    }
    paintLive();
  };
  const up = (e: React.PointerEvent<HTMLCanvasElement>) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
    if (pointers.current.size === 0) panStart.current = null;
    const l = live.current; if (!l || l.id !== e.pointerId) return;
    live.current = null;
    if (l.op.t === 's') {
      const pts = simplify(l.op.pts);
      commit({ ...l.op, pts: pts.length >= 2 ? pts : [Math.round(l.op.pts[0]), Math.round(l.op.pts[1])] });
    } else if (l.op.t !== 'fill' && l.op.t !== 'text' && l.op.t !== 'clear') {
      const o = l.op;
      if (Math.hypot(o.x2 - o.x1, o.y2 - o.y1) < 3) { redraw(); return; }
      commit({ ...o, x1: Math.round(o.x1), y1: Math.round(o.y1), x2: Math.round(o.x2), y2: Math.round(o.y2) });
    }
  };

  const placeText = () => {
    if (textDraft && textDraft.text.trim()) commit({ t: 'text', c: colour, s: Math.max(12, Math.min(120, width * 3)), x: textDraft.x, y: textDraft.y, text: textDraft.text.slice(0, 200) });
    setTextDraft(null);
  };

  // keyboard: Ctrl+Z / Ctrl+Shift+Z / Ctrl+Y
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || (e.target as HTMLElement)?.tagName === 'INPUT' || (e.target as HTMLElement)?.tagName === 'TEXTAREA') return;
      const k = e.key.toLowerCase();
      if (k === 'z' && !e.shiftKey) { e.preventDefault(); onChange(undo(docRef.current)); }
      else if ((k === 'z' && e.shiftKey) || k === 'y') { e.preventDefault(); onChange(redo(docRef.current)); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onChange]);

  const swatches = painting ? [...PRIMARY, ...SECONDARY, ...BASIC] : [...BASIC.slice(0, 2), ...PRIMARY, ...SECONDARY, ...BASIC.slice(2)];
  const btn = (active: boolean) => `flex h-11 w-11 items-center justify-center rounded-xl border-2 ${active ? 'border-violet-500 bg-violet-100 text-violet-800' : 'border-transparent bg-white text-slate-700 hover:bg-slate-100'}`;
  const toolLabel = (t: Tool) => ct(L, (t === 'pan' ? 'pan' : `t_${t}`) as CreativeStringKey);

  return (
    <div className="grid gap-3 lg:grid-cols-[auto_1fr_16rem]">
      <div role="toolbar" aria-label="Tools" className="max-lg:order-2 flex flex-wrap gap-1 rounded-2xl bg-slate-50 p-2 lg:w-[6.5rem] lg:flex-col lg:flex-nowrap lg:content-start" data-testid="tools">
        <div className="flex flex-wrap gap-1 lg:grid lg:grid-cols-2">
          {toolList.map((t) => (
            <button key={t} onClick={() => setTool(t)} className={btn(tool === t)} aria-pressed={tool === t} title={toolLabel(t)} aria-label={toolLabel(t)} data-testid={`tool-${t}`}>{TOOL_ICONS[t]}</button>
          ))}
        </div>
        <div className="mx-1 h-px w-full bg-slate-200 max-lg:hidden" />
        <div className="flex flex-wrap gap-1 lg:grid lg:grid-cols-2">
          <button onClick={() => onChange(undo(doc))} disabled={!canUndo(doc)} className={btn(false) + ' disabled:opacity-40'} title={ct(L, 'undo')} aria-label={ct(L, 'undo')} data-testid="undo"><Undo2 size={20} /></button>
          <button onClick={() => onChange(redo(doc))} disabled={!canRedo(doc)} className={btn(false) + ' disabled:opacity-40'} title={ct(L, 'redo')} aria-label={ct(L, 'redo')} data-testid="redo"><Redo2 size={20} /></button>
          <button onClick={() => setZoom((z) => Math.min(4, z + 0.5))} className={btn(false)} title={ct(L, 'zoomIn')} aria-label={ct(L, 'zoomIn')}><ZoomIn size={20} /></button>
          <button onClick={() => { setZoom((z) => Math.max(1, z - 0.5)); if (zoom <= 1.5) setPan({ x: 0, y: 0 }); }} className={btn(false)} title={ct(L, 'zoomOut')} aria-label={ct(L, 'zoomOut')}><ZoomOut size={20} /></button>
          <button onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }} className={btn(false)} title="100%" aria-label="Reset zoom"><RotateCcw size={18} /></button>
          <button onClick={() => { if (window.confirm(ct(L, 'clearConfirm'))) commit({ t: 'clear' }); }} className={btn(false) + ' text-rose-600'} title={ct(L, 'clear')} aria-label={ct(L, 'clear')} data-testid="clear"><Trash2 size={20} /></button>
        </div>
      </div>

      <div className="relative max-lg:order-1 overflow-hidden rounded-2xl border-2 border-slate-200 bg-slate-200" style={{ touchAction: 'none' }}>
        <div style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`, transformOrigin: 'center center', transition: live.current ? 'none' : 'transform 120ms' }}>
          <canvas ref={setCanvas} width={doc.w} height={doc.h} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
            className={`block h-auto w-full bg-white ${tool === 'pan' ? 'cursor-grab' : 'cursor-crosshair'}`} style={{ touchAction: 'none', aspectRatio: `${doc.w} / ${doc.h}` }}
            role="img" aria-label={ct(L, 's_drawing')} data-testid="draw-canvas" />
        </div>
        {textDraft && (
          <div className="absolute inset-x-2 bottom-2 flex gap-2 rounded-2xl bg-white p-2 shadow-lg">
            <input autoFocus value={textDraft.text} maxLength={200} onChange={(e) => setTextDraft({ ...textDraft, text: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter') placeText(); if (e.key === 'Escape') setTextDraft(null); }}
              placeholder={ct(L, 'typeText')} className="h-11 flex-1 rounded-xl border-2 border-slate-200 px-3" aria-label={ct(L, 'typeText')} data-testid="text-input" />
            <button onClick={placeText} className="rounded-xl bg-violet-600 px-4 font-bold text-white">OK</button>
          </div>
        )}
        {allowSymmetry && sym.mode !== 'none' && <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center"><div className="h-full w-px bg-violet-400/40" />{sym.mode === 'rotate' && <div className="absolute h-px w-full bg-violet-400/40" />}</div>}
      </div>

      <aside className="max-lg:order-3 flex flex-col gap-3 rounded-2xl bg-slate-50 p-3">
        <div>
          <div className="mb-1 text-sm font-bold text-slate-700">{ct(L, 'colours')}</div>
          <div className="grid grid-cols-7 gap-1.5" role="radiogroup" aria-label={ct(L, 'colours')}>
            {swatches.map((c) => (
              <button key={c} role="radio" aria-checked={colour === c} aria-label={c} onClick={() => setColour(c)} style={{ background: c }}
                className={`h-8 w-8 rounded-full border-2 ${colour === c ? 'border-violet-600 ring-2 ring-violet-300' : 'border-slate-300'}`} />
            ))}
          </div>
          <label className="mt-2 flex items-center gap-2 text-sm font-semibold text-slate-600">{ct(L, 'custom')}
            <input type="color" value={colour} onChange={(e) => setColour(e.target.value)} className="h-9 w-14 cursor-pointer rounded border" data-testid="custom-colour" />
          </label>
        </div>
        <label className="text-sm font-semibold text-slate-600">{ct(L, 'size')}: {Math.round(width)}
          <input type="range" min={1} max={80} value={width} onChange={(e) => setWidth(Number(e.target.value))} className="w-full accent-violet-600" />
        </label>
        <label className="text-sm font-semibold text-slate-600">{ct(L, 'opacity')}: {Math.round(opacity * 100)}%
          <input type="range" min={10} max={100} value={opacity * 100} onChange={(e) => setOpacity(Number(e.target.value) / 100)} className="w-full accent-violet-600" />
        </label>
        {['rect', 'circle', 'tri'].includes(tool) && (
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-600"><input type="checkbox" checked={fillShape} onChange={(e) => setFillShape(e.target.checked)} className="h-5 w-5 accent-violet-600" /> {ct(L, 'fillShape')}</label>
        )}
        {allowSymmetry && (
          <fieldset className="text-sm font-semibold text-slate-600">
            <legend className="mb-1">{ct(L, 'symmetry')}</legend>
            <div className="flex gap-1">
              {(['none', 'mirror', 'rotate'] as const).map((m) => (
                <button key={m} onClick={() => setSym({ ...sym, mode: m })} aria-pressed={sym.mode === m} className={`flex-1 rounded-xl px-2 py-2 ${sym.mode === m ? 'bg-violet-600 text-white' : 'bg-white'}`} data-testid={`sym-${m}`}>
                  {m === 'none' ? '—' : m === 'mirror' ? '⇋' : '✺'}
                </button>
              ))}
            </div>
            {sym.mode === 'rotate' && <input type="range" min={3} max={16} value={sym.n} onChange={(e) => setSym({ ...sym, n: Number(e.target.value) })} className="mt-2 w-full accent-violet-600" aria-label="Copies" />}
            {sym.mode === 'rotate' && <div className="text-xs">× {sym.n}</div>}
          </fieldset>
        )}
        {painting && (
          <div className="rounded-xl bg-white p-2">
            <div className="mb-1 text-sm font-bold text-slate-700">{ct(L, 'mix')}</div>
            <div className="flex items-center gap-2">
              <input type="color" value={mixA} onChange={(e) => setMixA(e.target.value)} className="h-9 w-10" aria-label="A" />
              <span>+</span>
              <input type="color" value={mixB} onChange={(e) => setMixB(e.target.value)} className="h-9 w-10" aria-label="B" />
              <span>=</span>
              <button onClick={() => setColour(mixColours(mixA, mixB))} style={{ background: mixColours(mixA, mixB) }} className="h-9 w-12 rounded-lg border-2 border-slate-300" aria-label={`${ct(L, 'mix')}: ${mixColours(mixA, mixB)}`} data-testid="mix-result" />
            </div>
            <p className="mt-1 text-xs text-slate-500">{ct(L, 'mixNote')}</p>
          </div>
        )}
      </aside>
    </div>
  );
};
