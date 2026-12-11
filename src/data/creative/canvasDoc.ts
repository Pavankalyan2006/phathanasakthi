// The drawing/painting document: a list of operations replayed onto a canvas. Undo and redo
// move a pointer (`n`) through the list; a new operation drops anything redone-able.
// Pure functions here (validation, simplification, symmetry, flood fill, colour mixing)
// are shared with the server and unit tested; drawing onto a real canvas is in
// components/creative/canvasRender.ts.
import { COLOUR_RE } from './types';

export type BrushTool = 'pencil' | 'brush' | 'marker' | 'crayon' | 'watercolour' | 'eraser';
export type ShapeTool = 'line' | 'rect' | 'circle' | 'tri';
export type Op =
  | { t: 's'; tool: BrushTool; c: string; w: number; a: number; pts: number[]; sym?: Symmetry }
  | { t: ShapeTool; c: string; w: number; a: number; fill: boolean; x1: number; y1: number; x2: number; y2: number }
  | { t: 'fill'; c: string; x: number; y: number }
  | { t: 'text'; c: string; s: number; x: number; y: number; text: string }
  | { t: 'clear' };

export interface Symmetry { mode: 'none' | 'mirror' | 'rotate'; n: number }
export interface CanvasDoc { v: 1; w: number; h: number; bg: string; ops: Op[]; n: number; sym?: Symmetry; template?: string }

export const CANVAS_W = 1000;
export const CANVAS_H = 750;
export const MAX_OPS = 4000;
export const MAX_POINTS = 120_000;
export const BRUSH_TOOLS: BrushTool[] = ['pencil', 'brush', 'marker', 'crayon', 'watercolour', 'eraser'];
const SHAPES: ShapeTool[] = ['line', 'rect', 'circle', 'tri'];

export const newCanvasDoc = (bg = '#ffffff', sym?: Symmetry): CanvasDoc => ({ v: 1, w: CANVAS_W, h: CANVAS_H, bg, ops: [], n: 0, ...(sym && sym.mode !== 'none' ? { sym } : {}) });

export const visibleOps = (d: CanvasDoc) => d.ops.slice(0, d.n);
export function pushOp(d: CanvasDoc, op: Op): CanvasDoc {
  const ops = [...d.ops.slice(0, d.n), op].slice(-MAX_OPS);
  return { ...d, ops, n: ops.length };
}
export const canUndo = (d: CanvasDoc) => d.n > 0;
export const canRedo = (d: CanvasDoc) => d.n < d.ops.length;
export const undo = (d: CanvasDoc): CanvasDoc => (canUndo(d) ? { ...d, n: d.n - 1 } : d);
export const redo = (d: CanvasDoc): CanvasDoc => (canRedo(d) ? { ...d, n: d.n + 1 } : d);

/** Keep points at least `minDist` apart (pointer events can fire many per pixel). */
export function simplify(pts: number[], minDist = 1.5): number[] {
  if (pts.length <= 4) return pts.map((v) => Math.round(v));
  const out = [Math.round(pts[0]), Math.round(pts[1])];
  for (let i = 2; i < pts.length; i += 2) {
    const dx = pts[i] - out[out.length - 2], dy = pts[i + 1] - out[out.length - 1];
    if (dx * dx + dy * dy >= minDist * minDist || i === pts.length - 2) out.push(Math.round(pts[i]), Math.round(pts[i + 1]));
  }
  return out;
}

/** Copies of a stroke's points for mirror or rotational (mandala) symmetry around the centre. */
export function symmetricCopies(pts: number[], sym: Symmetry | undefined, cx = CANVAS_W / 2, cy = CANVAS_H / 2): number[][] {
  if (!sym || sym.mode === 'none') return [pts];
  if (sym.mode === 'mirror') return [pts, pts.map((v, i) => (i % 2 === 0 ? 2 * cx - v : v))];
  const n = Math.max(2, Math.min(16, Math.round(sym.n)));
  const out: number[][] = [];
  for (let k = 0; k < n; k++) {
    const a = (2 * Math.PI * k) / n, cos = Math.cos(a), sin = Math.sin(a);
    const copy: number[] = [];
    for (let i = 0; i < pts.length; i += 2) {
      const x = pts[i] - cx, y = pts[i + 1] - cy;
      copy.push(Math.round(cx + x * cos - y * sin), Math.round(cy + x * sin + y * cos));
    }
    out.push(copy);
  }
  return out;
}

const num = (v: any, lo: number, hi: number) => typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi;

/** Check a document from the browser. Returns an error message or null. */
export function validateCanvasDoc(d: any): string | null {
  if (!d || d.v !== 1 || d.w !== CANVAS_W || d.h !== CANVAS_H) return 'Unknown drawing format.';
  if (!COLOUR_RE.test(d.bg)) return 'Bad background colour.';
  if (!Array.isArray(d.ops) || d.ops.length > MAX_OPS) return 'Too many drawing steps.';
  if (!Number.isInteger(d.n) || d.n < 0 || d.n > d.ops.length) return 'Bad undo position.';
  if (d.sym && !(['none', 'mirror', 'rotate'].includes(d.sym.mode) && num(d.sym.n, 1, 16))) return 'Bad symmetry.';
  let points = 0;
  for (const op of d.ops) {
    if (!op || typeof op !== 'object') return 'Bad step.';
    if (op.t === 'clear') continue;
    if (!COLOUR_RE.test(op.c)) return 'Bad colour.';
    if (op.sym !== undefined && !(op.t === 's' && ['mirror', 'rotate'].includes(op.sym?.mode) && num(op.sym?.n, 2, 16))) return 'Bad symmetry.';
    if (op.t === 's') {
      if (!BRUSH_TOOLS.includes(op.tool) || !num(op.w, 0.5, 120) || !num(op.a, 0.05, 1) || !Array.isArray(op.pts) || op.pts.length % 2 || op.pts.length < 2) return 'Bad stroke.';
      points += (op.pts.length / 2) * (op.sym ? op.sym.n : 1);
      if (!op.pts.every((v: any) => num(v, -2000, 3000))) return 'Bad stroke point.';
    } else if (SHAPES.includes(op.t)) {
      if (!num(op.w, 0.5, 120) || !num(op.a, 0.05, 1) || typeof op.fill !== 'boolean' || ![op.x1, op.y1, op.x2, op.y2].every((v) => num(v, -2000, 3000))) return 'Bad shape.';
    } else if (op.t === 'fill') {
      if (!num(op.x, 0, CANVAS_W) || !num(op.y, 0, CANVAS_H)) return 'Bad fill.';
    } else if (op.t === 'text') {
      if (typeof op.text !== 'string' || op.text.length > 200 || !num(op.s, 8, 200) || !num(op.x, -500, 1500) || !num(op.y, -500, 1500)) return 'Bad text.';
    } else return 'Unknown step.';
  }
  if (points > MAX_POINTS) return 'The drawing is too big to save.';
  return null;
}

/** Real effort, not an empty page: used before a "finished" project earns stars. */
export const canvasEffort = (d: CanvasDoc) => visibleOps(d).filter((o) => o.t !== 'clear').length;

// ---------- colours ----------
export const PRIMARY = ['#e53935', '#fdd835', '#1e88e5'];
export const SECONDARY = ['#43a047', '#fb8c00', '#8e24aa'];
export const BASIC = ['#000000', '#ffffff', '#795548', '#9e9e9e', '#ec407a', '#26c6da', '#c0ca33', '#5d4037'];
const hex = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
export const toRgb = (c: string): [number, number, number] => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
export const toHex = ([r, g, b]: number[]) => `#${hex(r)}${hex(g)}${hex(b)}`;
/**
 * Screen colour mixing: a weighted average of red, green and blue. It is NOT how paint
 * mixes (blue + yellow paint makes green; on screen this gives grey) — the studio says so.
 */
export const mixColours = (a: string, b: string, t = 0.5) => { const x = toRgb(a), y = toRgb(b); return toHex(x.map((v, i) => v * (1 - t) + y[i] * t)); };

// ---------- flood fill on raw pixels ----------
/** Fill the area around (x, y) whose colour is within `tolerance` of the start pixel. Returns pixels changed. */
export function floodFill(data: Uint8ClampedArray, width: number, height: number, x: number, y: number, rgba: [number, number, number, number], tolerance = 32): number {
  x = Math.floor(x); y = Math.floor(y);
  if (x < 0 || y < 0 || x >= width || y >= height) return 0;
  const start = (y * width + x) * 4;
  const sr = data[start], sg = data[start + 1], sb = data[start + 2], sa = data[start + 3];
  if (Math.abs(sr - rgba[0]) + Math.abs(sg - rgba[1]) + Math.abs(sb - rgba[2]) + Math.abs(sa - rgba[3]) === 0) return 0;
  const match = (i: number) => Math.abs(data[i] - sr) + Math.abs(data[i + 1] - sg) + Math.abs(data[i + 2] - sb) + Math.abs(data[i + 3] - sa) <= tolerance;
  const seen = new Uint8Array(width * height);
  const stack = [x, y];
  let changed = 0;
  while (stack.length) {
    const py = stack.pop()!, px = stack.pop()!;
    let lx = px;
    while (lx >= 0 && !seen[py * width + lx] && match((py * width + lx) * 4)) lx--;
    lx++;
    let up = false, down = false;
    for (let cx = lx; cx < width; cx++) {
      const idx = py * width + cx;
      if (seen[idx] || !match(idx * 4)) break;
      seen[idx] = 1;
      data.set(rgba, idx * 4);
      changed++;
      if (py > 0) { const u = idx - width; if (!seen[u] && match(u * 4)) { if (!up) { stack.push(cx, py - 1); up = true; } } else up = false; }
      if (py < height - 1) { const d = idx + width; if (!seen[d] && match(d * 4)) { if (!down) { stack.push(cx, py + 1); down = true; } } else down = false; }
    }
  }
  return changed;
}
