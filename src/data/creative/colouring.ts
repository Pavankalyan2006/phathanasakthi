// Colouring pages: original outlines drawn for this app from simple shapes (no copied or
// traced artwork). Each page is a set of fillable regions on a 200×200 view box; the
// child's colours are stored as {regionId: colour}, so the page stays editable.
import { COLOUR_RE, L, type Text } from './types';

export type Region = { id: string; el: 'path' | 'circle' | 'ellipse' | 'rect' | 'polygon'; a: Record<string, string | number> };
export interface ColouringPage { id: string; category: string; title: Text; regions: Region[]; lines?: string[] }
export interface ColouringDoc { v: 1; page: string; fills: Record<string, string>; history: Record<string, string>[]; n: number }

const c = (id: string, cx: number, cy: number, r: number): Region => ({ id, el: 'circle', a: { cx, cy, r } });
const e = (id: string, cx: number, cy: number, rx: number, ry: number): Region => ({ id, el: 'ellipse', a: { cx, cy, rx, ry } });
const r = (id: string, x: number, y: number, w: number, h: number, rx = 0): Region => ({ id, el: 'rect', a: { x, y, width: w, height: h, rx } });
const p = (id: string, d: string): Region => ({ id, el: 'path', a: { d } });
const poly = (id: string, points: string): Region => ({ id, el: 'polygon', a: { points } });

export const COLOURING_CATEGORIES: { id: string; name: Text }[] = [
  { id: 'animals', name: L('Animals', 'జంతువులు', 'जानवर') },
  { id: 'birds', name: L('Birds', 'పక్షులు', 'पक्षी') },
  { id: 'nature', name: L('Nature', 'ప్రకృతి', 'प्रकृति') },
  { id: 'flowers', name: L('Flowers', 'పువ్వులు', 'फूल') },
  { id: 'vehicles', name: L('Vehicles', 'వాహనాలు', 'वाहन') },
  { id: 'space', name: L('Space', 'అంతరిక్షం', 'अंतरिक्ष') },
  { id: 'solar', name: L('Solar system', 'సౌరకుటుంబం', 'सौरमंडल') },
  { id: 'body', name: L('Human body', 'మానవ శరీరం', 'मानव शरीर') },
  { id: 'festivals', name: L('Festivals', 'పండుగలు', 'त्योहार') },
  { id: 'objects', name: L('Everyday objects', 'రోజువారీ వస్తువులు', 'रोज़ की चीज़ें') },
];

export const COLOURING_PAGES: ColouringPage[] = [
  { id: 'cat', category: 'animals', title: L('Cat', 'పిల్లి', 'बिल्ली'), regions: [
    e('body', 100, 145, 45, 38), poly('ear_l', '62,62 72,30 92,55'), poly('ear_r', '138,62 128,30 108,55'), c('head', 100, 80, 38),
    e('eye_l', 86, 76, 7, 9), e('eye_r', 114, 76, 7, 9), poly('nose', '95,90 105,90 100,97'), p('tail', 'M140 165 C175 160 180 120 165 105 C160 112 168 140 138 150 Z')],
    lines: ['M100 97 Q92 106 84 100', 'M100 97 Q108 106 116 100', 'M70 92 L50 88', 'M70 97 L50 100', 'M130 92 L150 88', 'M130 97 L150 100'] },
  { id: 'elephant', category: 'animals', title: L('Elephant', 'ఏనుగు', 'हाथी'), regions: [
    e('body', 110, 115, 60, 42), r('leg1', 68, 140, 18, 40, 4), r('leg2', 96, 145, 18, 35, 4), r('leg3', 126, 145, 18, 35, 4), r('leg4', 150, 140, 18, 40, 4),
    c('head', 60, 90, 30), e('ear', 78, 88, 18, 24), p('trunk', 'M40 100 C28 120 30 150 42 160 L50 156 C42 145 42 125 52 108 Z'), c('eye', 52, 82, 4)] },
  { id: 'parrot', category: 'birds', title: L('Parrot', 'చిలుక', 'तोता'), regions: [
    e('body', 100, 115, 30, 45), c('head', 100, 62, 24), poly('beak', '118,58 134,66 118,74'), p('wing', 'M84 100 C70 130 80 150 98 160 C96 130 96 115 84 100 Z'),
    poly('tail', '92,155 108,155 115,195 85,195'), c('eye', 106, 58, 4), r('branch', 40, 160, 120, 8, 4)] },
  { id: 'tree_sun', category: 'nature', title: L('Tree and Sun', 'చెట్టు, సూర్యుడు', 'पेड़ और सूरज'), regions: [
    r('ground', 0, 165, 200, 35), r('trunk', 88, 105, 24, 62, 3), c('crown1', 100, 80, 34), c('crown2', 72, 98, 24), c('crown3', 128, 98, 24), c('sun', 165, 32, 18),
    c('apple1', 90, 75, 5), c('apple2', 115, 90, 5), e('cloud', 45, 30, 26, 11)] },
  { id: 'flower', category: 'flowers', title: L('Flower', 'పువ్వు', 'फूल'), regions: [
    ...Array.from({ length: 6 }, (_, i) => c(`petal${i + 1}`, 100 + Math.cos((i * Math.PI) / 3) * 26, 70 + Math.sin((i * Math.PI) / 3) * 26, 17)),
    c('centre', 100, 70, 15), r('stem', 96, 95, 8, 90, 3), p('leaf_l', 'M96 140 C70 125 60 140 62 150 C75 152 88 148 96 140 Z'), p('leaf_r', 'M104 160 C130 145 140 160 138 170 C125 172 112 168 104 160 Z'), r('pot', 70, 180, 60, 20, 3)] },
  { id: 'bus', category: 'vehicles', title: L('School bus', 'బడి బస్సు', 'स्कूल बस'), regions: [
    r('body', 20, 70, 160, 75, 10), r('win1', 32, 82, 28, 24, 3), r('win2', 68, 82, 28, 24, 3), r('win3', 104, 82, 28, 24, 3), r('door', 142, 82, 26, 50, 3),
    r('stripe', 20, 118, 120, 8), c('wheel1', 55, 148, 16), c('wheel2', 145, 148, 16), c('hub1', 55, 148, 6), c('hub2', 145, 148, 6), r('road', 0, 166, 200, 34)] },
  { id: 'rocket', category: 'space', title: L('Rocket', 'రాకెట్', 'रॉकेट'), regions: [
    p('body', 'M100 20 C120 45 125 80 122 140 L78 140 C75 80 80 45 100 20 Z'), c('window', 100, 75, 12), poly('fin_l', '78,110 55,150 78,140'), poly('fin_r', '122,110 145,150 122,140'),
    p('flame', 'M84 142 L116 142 L108 175 L100 162 L92 175 Z'), poly('star1', '30,30 34,40 44,40 36,46 39,56 30,50 21,56 24,46 16,40 26,40'), c('planet', 165, 55, 16)] },
  { id: 'solar', category: 'solar', title: L('Sun and planets', 'సూర్యుడు, గ్రహాలు', 'सूर्य और ग्रह'), regions: [
    c('sun', 30, 100, 26), c('mercury', 70, 100, 5), c('venus', 88, 100, 8), c('earth', 110, 100, 9), c('mars', 130, 100, 7), c('jupiter', 160, 100, 16), e('rings', 160, 100, 26, 5)],
    lines: ['M50 60 A 70 70 0 0 1 50 140'] },
  { id: 'child', category: 'body', title: L('Me!', 'నేను!', 'मैं!'), regions: [
    c('head', 100, 45, 22), p('hair', 'M78 42 C80 15 120 15 122 42 C112 30 90 30 78 42 Z'), r('shirt', 75, 68, 50, 55, 8), r('arm_l', 55, 72, 18, 48, 8), r('arm_r', 127, 72, 18, 48, 8),
    r('shorts', 75, 120, 50, 28, 5), r('leg_l', 80, 146, 16, 38, 6), r('leg_r', 104, 146, 16, 38, 6), e('shoe_l', 86, 188, 12, 6), e('shoe_r', 114, 188, 12, 6)],
    lines: ['M92 50 Q100 57 108 50'] },
  { id: 'kite', category: 'festivals', title: L('Sankranti kite', 'సంక్రాంతి గాలిపటం', 'संक्रांति पतंग'), regions: [
    poly('kite_t', '100,20 150,80 100,80'), poly('kite_l', '100,20 50,80 100,80'), poly('kite_b', '50,80 150,80 100,150'), poly('bow1', '96,165 104,165 112,175 88,175'), poly('bow2', '104,190 112,182 120,196'), c('sun', 165, 30, 15)],
    lines: ['M100 150 Q110 170 100 182 Q90 192 108 198'] },
  { id: 'diya', category: 'festivals', title: L('Diya', 'దీపం', 'दीया'), regions: [
    p('lamp', 'M40 120 C60 165 140 165 160 120 Z'), r('base', 85, 155, 30, 18, 4), p('flame', 'M100 70 C115 90 112 110 100 118 C88 110 85 90 100 70 Z'), c('glow', 100, 100, 45), p('pattern', 'M60 128 L140 128 L135 138 L65 138 Z')] },
  { id: 'house', category: 'objects', title: L('My house', 'మా ఇల్లు', 'मेरा घर'), regions: [
    poly('roof', '30,90 100,35 170,90'), r('wall', 45, 90, 110, 80), r('door', 88, 125, 26, 45, 3), r('win_l', 58, 105, 22, 20, 2), r('win_r', 122, 105, 22, 20, 2), r('path', 90, 170, 22, 30), r('ground', 0, 170, 200, 30)] },
  { id: 'cup_book', category: 'objects', title: L('Book and cup', 'పుస్తకం, కప్పు', 'किताब और कप'), regions: [
    r('book', 25, 110, 95, 60, 4), r('book_spine', 25, 110, 12, 60), r('cup', 135, 105, 40, 55, 6), p('handle', 'M175 118 C195 118 195 148 175 148 L175 140 C186 140 186 126 175 126 Z'), e('saucer', 155, 162, 32, 7), p('steam', 'M148 98 C140 88 156 80 148 70 L152 70 C160 80 144 88 152 98 Z')] },
];

export const pageById = (id: string) => COLOURING_PAGES.find((p) => p.id === id);
export const newColouring = (page: string): ColouringDoc => ({ v: 1, page, fills: {}, history: [{}], n: 0 });
export function paint(d: ColouringDoc, region: string, colour: string): ColouringDoc {
  const fills = { ...d.fills, [region]: colour };
  const history = [...d.history.slice(0, d.n + 1), fills].slice(-60);
  return { ...d, fills, history, n: history.length - 1 };
}
export const undoFill = (d: ColouringDoc): ColouringDoc => (d.n > 0 ? { ...d, n: d.n - 1, fills: d.history[d.n - 1] } : d);
export const redoFill = (d: ColouringDoc): ColouringDoc => (d.n < d.history.length - 1 ? { ...d, n: d.n + 1, fills: d.history[d.n + 1] } : d);
export const resetFills = (d: ColouringDoc): ColouringDoc => paintAll(d, {});
const paintAll = (d: ColouringDoc, fills: Record<string, string>): ColouringDoc => { const history = [...d.history.slice(0, d.n + 1), fills].slice(-60); return { ...d, fills, history, n: history.length - 1 }; };

export function validateColouring(d: any): string | null {
  const page = d && pageById(d.page);
  if (!d || d.v !== 1 || !page || !d.fills || typeof d.fills !== 'object' || !Array.isArray(d.history) || d.history.length > 61 || !Number.isInteger(d.n) || d.n < 0 || d.n >= Math.max(1, d.history.length)) return 'Unknown colouring format.';
  const ids = new Set(page.regions.map((r) => r.id));
  for (const fills of [d.fills, ...d.history]) {
    if (!fills || typeof fills !== 'object') return 'Bad colours.';
    for (const [k, v] of Object.entries(fills)) if (!ids.has(k) || !COLOUR_RE.test(String(v))) return 'Bad colour.';
  }
  return null;
}
