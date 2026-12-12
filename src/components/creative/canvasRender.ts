// Draws a CanvasDoc onto a real 2D canvas. Each brush has its own look; the eraser paints the
// page colour (so a later fill still sees closed shapes). Fills replay in order on the pixels
// drawn so far, the same way they were made.
import { floodFill, symmetricCopies, toRgb, visibleOps, type CanvasDoc, type Op } from '../../data/creative/canvasDoc';

function path(ctx: CanvasRenderingContext2D, pts: number[]) {
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  if (pts.length === 2) { ctx.lineTo(pts[0] + 0.01, pts[1]); return; }
  for (let i = 2; i < pts.length - 2; i += 2) {
    const mx = (pts[i] + pts[i + 2]) / 2, my = (pts[i + 1] + pts[i + 3]) / 2;
    ctx.quadraticCurveTo(pts[i], pts[i + 1], mx, my);
  }
  ctx.lineTo(pts[pts.length - 2], pts[pts.length - 1]);
}

// small deterministic noise so a crayon stroke looks the same every time it is replayed
const noise = (i: number) => { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x) - 0.5; };

export function drawStroke(ctx: CanvasRenderingContext2D, op: Extract<Op, { t: 's' }>, bg: string) {
  for (const pts of symmetricCopies(op.pts, op.sym)) {
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = op.tool === 'eraser' ? bg : op.c;
    ctx.lineWidth = op.w;
    switch (op.tool) {
      case 'pencil':
        ctx.globalAlpha = op.a; ctx.lineWidth = Math.max(1, op.w * 0.6); path(ctx, pts); ctx.stroke(); break;
      case 'marker':
        ctx.globalAlpha = Math.min(op.a, 0.75); ctx.lineCap = 'square'; path(ctx, pts); ctx.stroke(); break;
      case 'crayon':
        ctx.globalAlpha = op.a * 0.35;
        for (let k = 0; k < 4; k++) {
          const j = pts.map((v, i) => v + noise(i * 7 + k * 131) * op.w * 0.45);
          ctx.lineWidth = op.w * (0.55 + k * 0.1); path(ctx, j); ctx.stroke();
        }
        break;
      case 'watercolour':
        ctx.globalAlpha = op.a * 0.18; ctx.shadowColor = op.c; ctx.shadowBlur = op.w * 0.8;
        for (let k = 0; k < 3; k++) { ctx.lineWidth = op.w * (1.25 - k * 0.2); path(ctx, pts); ctx.stroke(); }
        break;
      case 'eraser':
        ctx.globalAlpha = 1; path(ctx, pts); ctx.stroke(); break;
      default: // brush
        ctx.globalAlpha = op.a; path(ctx, pts); ctx.stroke();
    }
    ctx.restore();
  }
}

export function drawShape(ctx: CanvasRenderingContext2D, op: Extract<Op, { t: 'line' | 'rect' | 'circle' | 'tri' }>) {
  ctx.save();
  ctx.globalAlpha = op.a; ctx.strokeStyle = op.c; ctx.fillStyle = op.c; ctx.lineWidth = op.w; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const { x1, y1, x2, y2 } = op;
  ctx.beginPath();
  if (op.t === 'line') { ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore(); return; }
  if (op.t === 'rect') ctx.rect(Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1), Math.abs(y2 - y1));
  if (op.t === 'circle') ctx.ellipse((x1 + x2) / 2, (y1 + y2) / 2, Math.abs(x2 - x1) / 2, Math.abs(y2 - y1) / 2, 0, 0, Math.PI * 2);
  if (op.t === 'tri') { ctx.moveTo((x1 + x2) / 2, Math.min(y1, y2)); ctx.lineTo(Math.max(x1, x2), Math.max(y1, y2)); ctx.lineTo(Math.min(x1, x2), Math.max(y1, y2)); ctx.closePath(); }
  if (op.fill) ctx.fill(); else ctx.stroke();
  ctx.restore();
}

export function drawText(ctx: CanvasRenderingContext2D, op: Extract<Op, { t: 'text' }>) {
  ctx.save();
  ctx.fillStyle = op.c;
  ctx.font = `600 ${op.s}px "Plus Jakarta Sans", "Noto Sans Telugu", "Noto Sans Devanagari", sans-serif`;
  ctx.textBaseline = 'top';
  op.text.split('\n').forEach((line, i) => ctx.fillText(line, op.x, op.y + i * op.s * 1.25));
  ctx.restore();
}

/** Replay the whole document. `scale` = canvas pixels per document unit. */
export function renderDoc(ctx: CanvasRenderingContext2D, doc: CanvasDoc, scale = 1, extra?: Op) {
  const W = Math.round(doc.w * scale), H = Math.round(doc.h * scale);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = doc.bg; ctx.fillRect(0, 0, W, H);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  const ops = extra ? [...visibleOps(doc), extra] : visibleOps(doc);
  for (const op of ops) drawOp(ctx, op, doc, scale);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

export function drawOp(ctx: CanvasRenderingContext2D, op: Op, doc: CanvasDoc, scale = 1) {
  if (op.t === 'clear') {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = doc.bg; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.restore();
  } else if (op.t === 's') drawStroke(ctx, op, doc.bg);
  else if (op.t === 'fill') {
    const W = ctx.canvas.width, H = ctx.canvas.height;
    const img = ctx.getImageData(0, 0, W, H);
    const [r, g, b] = toRgb(op.c);
    floodFill(img.data, W, H, op.x * scale, op.y * scale, [r, g, b, 255], 48);
    ctx.putImageData(img, 0, 0);
  } else if (op.t === 'text') drawText(ctx, op);
  else drawShape(ctx, op);
}

/** A small JPEG preview for lists (≤ ~60 KB). */
export function canvasThumb(source: HTMLCanvasElement, maxW = 320): string {
  const t = document.createElement('canvas');
  const s = Math.min(1, maxW / source.width);
  t.width = Math.round(source.width * s); t.height = Math.round(source.height * s);
  const c = t.getContext('2d')!;
  c.fillStyle = '#ffffff'; c.fillRect(0, 0, t.width, t.height);
  c.drawImage(source, 0, 0, t.width, t.height);
  return t.toDataURL('image/jpeg', 0.72);
}

/** Render a document off-screen and return a PNG data URL (for download/print). */
export function docToPng(doc: CanvasDoc, scale = 1): string {
  const c = document.createElement('canvas');
  c.width = Math.round(doc.w * scale); c.height = Math.round(doc.h * scale);
  renderDoc(c.getContext('2d', { willReadFrequently: true })!, doc, scale);
  return c.toDataURL('image/png');
}

export function downloadDataUrl(url: string, name: string) {
  const a = document.createElement('a');
  a.href = url; a.download = name.replace(/[^\p{L}\p{M}\p{N} _-]/gu, '').trim().slice(0, 60) || 'creation';
  document.body.appendChild(a); a.click(); a.remove();
}

/** SVG markup → PNG data URL via an <img>. */
export function svgToPng(svg: string, w: number, h: number, scale = 2): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = w * scale; c.height = h * scale;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      resolve(c.toDataURL('image/png'));
    };
    img.onerror = () => reject(new Error('Could not draw the picture.'));
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  });
}
export async function svgThumb(svg: string, w: number, h: number, maxW = 320): Promise<string> {
  const png = await svgToPng(svg, w, h, Math.min(1, maxW / w));
  const img = new Image();
  await new Promise((r, j) => { img.onload = r; img.onerror = j; img.src = png; });
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const ctx = c.getContext('2d')!; ctx.drawImage(img, 0, 0);
  return c.toDataURL('image/jpeg', 0.72);
}
