// Shapes & patterns. A pattern project is either a repeating tile pattern made from settings
// (motif, colours, grid, rotation, alternation, mirror) or a free drawing with mirror or
// rotational (mandala) symmetry, which uses the drawing document.
import { COLOUR_RE, L, type Text } from './types';
import { validateCanvasDoc, type CanvasDoc } from './canvasDoc';

export type Motif = 'circle' | 'square' | 'triangle' | 'star' | 'heart' | 'diamond' | 'hexagon' | 'leaf';
export const MOTIFS: Motif[] = ['circle', 'square', 'triangle', 'star', 'heart', 'diamond', 'hexagon', 'leaf'];
export interface RepeatPattern { v: 1; mode: 'repeat'; motif: Motif; colours: string[]; bg: string; cols: number; rows: number; rotateStep: number; alternate: boolean; mirror: boolean; scale: number }
export interface DrawnPattern { v: 1; mode: 'draw'; canvas: CanvasDoc }
export type PatternDoc = RepeatPattern | DrawnPattern;

export const PATTERN_KINDS: { id: 'repeat' | 'mandala' | 'symmetry' | 'geometric'; name: Text; about: Text }[] = [
  { id: 'repeat', name: L('Repeating pattern', 'పునరావృత నమూనా', 'दोहराता पैटर्न'), about: L('Pick a shape and colours; it repeats in rows.', 'ఒక ఆకారం, రంగులు ఎంచుకో; అది వరుసల్లో పునరావృతమవుతుంది.', 'एक आकार और रंग चुनो; वह पंक्तियों में दोहराता है।') },
  { id: 'mandala', name: L('Mandala', 'మండలం', 'मंडल'), about: L('Draw once — it repeats around the centre 8 times.', 'ఒకసారి గీయి — మధ్య చుట్టూ 8 సార్లు వస్తుంది.', 'एक बार बनाओ — केंद्र के चारों ओर 8 बार दोहराता है।') },
  { id: 'symmetry', name: L('Mirror symmetry', 'అద్దం సౌష్ఠవం', 'दर्पण सममिति'), about: L('Draw on one side — the other side is the mirror image.', 'ఒక వైపు గీయి — మరో వైపు అద్దం బొమ్మ.', 'एक तरफ़ बनाओ — दूसरी तरफ़ दर्पण छवि।') },
  { id: 'geometric', name: L('Geometric shapes', 'జ్యామితీయ ఆకారాలు', 'ज्यामितीय आकार'), about: L('Combine lines, circles, squares and triangles.', 'గీతలు, వృత్తాలు, చతురస్రాలు, త్రిభుజాలు కలుపు.', 'रेखाएँ, वृत्त, वर्ग, त्रिभुज मिलाओ।') },
];

export const newRepeat = (): RepeatPattern => ({ v: 1, mode: 'repeat', motif: 'star', colours: ['#e53935', '#fdd835', '#1e88e5'], bg: '#ffffff', cols: 6, rows: 6, rotateStep: 0, alternate: true, mirror: false, scale: 0.7 });

/** SVG path of a motif in a 1×1 box centred at (0,0). */
export function motifPath(m: Motif): string {
  const pts = (n: number, inner?: number) => Array.from({ length: inner ? n * 2 : n }, (_, i) => { const r = inner && i % 2 ? inner : 0.5; const a = -Math.PI / 2 + (i * Math.PI * 2) / (inner ? n * 2 : n); return `${(Math.cos(a) * r).toFixed(3)} ${(Math.sin(a) * r).toFixed(3)}`; });
  switch (m) {
    case 'circle': return 'M-0.5 0A0.5 0.5 0 1 0 0.5 0A0.5 0.5 0 1 0 -0.5 0Z';
    case 'square': return 'M-0.45 -0.45H0.45V0.45H-0.45Z';
    case 'triangle': return `M${pts(3).join('L')}Z`;
    case 'star': return `M${pts(5, 0.2).join('L')}Z`;
    case 'diamond': return 'M0 -0.5L0.35 0L0 0.5L-0.35 0Z';
    case 'hexagon': return `M${pts(6).join('L')}Z`;
    case 'heart': return 'M0 0.45C-0.6 0.05 -0.35 -0.5 0 -0.2C0.35 -0.5 0.6 0.05 0 0.45Z';
    case 'leaf': return 'M0 -0.5C0.4 -0.2 0.4 0.2 0 0.5C-0.4 0.2 -0.4 -0.2 0 -0.5Z';
  }
}

export interface PlacedMotif { x: number; y: number; size: number; rot: number; colour: string; flip: boolean }
/** Where every motif goes in a W×H tile area. */
export function layoutRepeat(p: RepeatPattern, W: number, H: number): PlacedMotif[] {
  const out: PlacedMotif[] = [];
  const cw = W / p.cols, ch = H / p.rows;
  for (let row = 0; row < p.rows; row++) for (let col = 0; col < p.cols; col++) {
    const k = p.alternate ? (row + col) : col;
    out.push({ x: cw * (col + 0.5), y: ch * (row + 0.5), size: Math.min(cw, ch) * p.scale, rot: ((row * p.cols + col) * p.rotateStep) % 360, colour: p.colours[k % p.colours.length], flip: p.mirror && col % 2 === 1 });
  }
  return out;
}

export function validatePattern(d: any): string | null {
  if (!d || d.v !== 1) return 'Unknown pattern format.';
  if (d.mode === 'draw') return validateCanvasDoc(d.canvas);
  if (d.mode !== 'repeat' || !MOTIFS.includes(d.motif) || !Array.isArray(d.colours) || d.colours.length < 1 || d.colours.length > 6 || !d.colours.every((c: any) => COLOUR_RE.test(c)) || !COLOUR_RE.test(d.bg)) return 'Bad pattern.';
  if (![d.cols, d.rows].every((n) => Number.isInteger(n) && n >= 1 && n <= 16) || typeof d.alternate !== 'boolean' || typeof d.mirror !== 'boolean' || !(d.rotateStep >= 0 && d.rotateStep <= 180) || !(d.scale >= 0.2 && d.scale <= 1.2)) return 'Bad pattern settings.';
  return null;
}
