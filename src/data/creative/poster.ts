// Poster documents: a background and an ordered list of layers (text, shapes, stickers).
// Templates are original designs made for the app from simple shapes and the app's own
// fonts (Plus Jakarta Sans, Lexend, Noto Sans Telugu/Devanagari — all SIL Open Font
// Licence); stickers are emoji drawn by the device. A child can also start from blank.
import { COLOUR_RE, L, type Text } from './types';

export type PosterFont = 'jakarta' | 'lexend' | 'noto';
export type Layer =
  | { id: string; type: 'text'; x: number; y: number; w: number; h: number; rot: number; text: string; color: string; size: number; font: PosterFont; bold: boolean; align: 'left' | 'center' | 'right' }
  | { id: string; type: 'shape'; x: number; y: number; w: number; h: number; rot: number; shape: 'rect' | 'circle' | 'triangle' | 'star' | 'heart'; fill: string; stroke: string; opacity: number }
  | { id: string; type: 'sticker'; x: number; y: number; w: number; h: number; rot: number; emoji: string };
export interface PosterDoc { v: 1; w: number; h: number; bg: string; bg2: string | null; layers: Layer[] }

export const POSTER_W = 600;
export const POSTER_H = 800;
export const MAX_LAYERS = 60;
export const POSTER_FONTS: Record<PosterFont, string> = {
  jakarta: '"Plus Jakarta Sans", "Noto Sans Telugu", "Noto Sans Devanagari", sans-serif',
  lexend: 'Lexend, "Noto Sans Telugu", "Noto Sans Devanagari", sans-serif',
  noto: '"Noto Sans Telugu", "Noto Sans Devanagari", sans-serif',
};
export const STICKERS = ['💧', '🌳', '🌱', '♻️', '🚦', '🚸', '🧼', '🦷', '🍎', '🔬', '🧪', '🚀', '🪐', '🌍', '⭐', '📚', '📖', '🏫', '🎉', '🎨', '🌞', '🌧️', '🐘', '🦋', '🐦', '🌸', '🪔', '🪁', '❤️', '✅'];

let idCounter = 0;
export const layerId = () => `l${Date.now().toString(36)}${(idCounter++).toString(36)}`;
const text = (t: string, y: number, size: number, color: string, extra: Partial<Extract<Layer, { type: 'text' }>> = {}): Layer =>
  ({ id: layerId(), type: 'text', x: 40, y, w: 520, h: size * 1.6, rot: 0, text: t, color, size, font: 'lexend', bold: true, align: 'center', ...extra });
const shape = (s: Extract<Layer, { type: 'shape' }>['shape'], x: number, y: number, w: number, h: number, fill: string, opacity = 1): Layer =>
  ({ id: layerId(), type: 'shape', x, y, w, h, rot: 0, shape: s, fill, stroke: '#000000', opacity });
const sticker = (emoji: string, x: number, y: number, size: number): Layer => ({ id: layerId(), type: 'sticker', x, y, w: size, h: size, rot: 0, emoji });

export interface PosterTemplate { id: string; name: Text; make: () => PosterDoc }
const doc = (bg: string, bg2: string | null, layers: Layer[]): PosterDoc => ({ v: 1, w: POSTER_W, h: POSTER_H, bg, bg2, layers });

export const POSTER_TEMPLATES: PosterTemplate[] = [
  { id: 'blank', name: L('Blank poster', 'ఖాళీ పోస్టర్', 'खाली पोस्टर'), make: () => doc('#ffffff', null, []) },
  { id: 'save_water', name: L('Save Water', 'నీటిని కాపాడు', 'पानी बचाओ'), make: () => doc('#e0f2fe', '#7dd3fc', [shape('circle', 180, 230, 240, 240, '#38bdf8', 0.6), sticker('💧', 230, 270, 140), text('SAVE WATER', 60, 56, '#075985'), text('Every drop counts!', 520, 32, '#0c4a6e'), text('Close the tap while brushing.', 600, 24, '#0c4a6e', { bold: false })]) },
  { id: 'plant_trees', name: L('Plant Trees', 'చెట్లు నాటు', 'पेड़ लगाओ'), make: () => doc('#ecfccb', '#bef264', [shape('rect', 0, 640, 600, 160, '#65a30d'), sticker('🌳', 190, 220, 220), sticker('🌱', 80, 560, 80), sticker('🌱', 440, 560, 80), text('PLANT A TREE', 60, 54, '#365314'), text('Trees give us shade, air and fruit.', 480, 26, '#365314', { bold: false })]) },
  { id: 'clean_environment', name: L('Clean Environment', 'పరిశుభ్ర పర్యావరణం', 'स्वच्छ पर्यावरण'), make: () => doc('#f0fdf4', '#86efac', [sticker('♻️', 210, 200, 180), text('KEEP OUR SCHOOL CLEAN', 60, 44, '#14532d'), text('Use the dustbin. Reduce, reuse, recycle.', 470, 26, '#166534', { bold: false })]) },
  { id: 'road_safety', name: L('Road Safety', 'రహదారి భద్రత', 'सड़क सुरक्षा'), make: () => doc('#fef9c3', '#fde047', [shape('rect', 120, 230, 360, 70, '#1f2937'), shape('rect', 150, 255, 60, 20, '#ffffff'), shape('rect', 270, 255, 60, 20, '#ffffff'), shape('rect', 390, 255, 60, 20, '#ffffff'), sticker('🚦', 240, 340, 120), text('ROAD SAFETY', 60, 56, '#7c2d12'), text('Stop. Look left and right. Then cross.', 520, 26, '#7c2d12', { bold: false })]) },
  { id: 'health_hygiene', name: L('Health & Hygiene', 'ఆరోగ్యం & పరిశుభ్రత', 'स्वास्थ्य और स्वच्छता'), make: () => doc('#fdf2f8', '#f9a8d4', [sticker('🧼', 120, 220, 150), sticker('🦷', 330, 220, 150), text('STAY HEALTHY', 60, 54, '#831843'), text('Wash hands with soap for 20 seconds.', 460, 26, '#831843', { bold: false }), text('Brush twice a day.', 520, 26, '#831843', { bold: false })]) },
  { id: 'science_day', name: L('Science Day', 'సైన్స్ దినోత్సవం', 'विज्ञान दिवस'), make: () => doc('#eef2ff', '#a5b4fc', [sticker('🔬', 120, 230, 150), sticker('🧪', 330, 230, 150), text('NATIONAL SCIENCE DAY', 60, 42, '#312e81'), text('28 February', 140, 30, '#3730a3', { bold: false }), text('Ask questions. Test ideas.', 480, 28, '#312e81')]) },
  { id: 'space_exploration', name: L('Space Exploration', 'అంతరిక్ష అన్వేషణ', 'अंतरिक्ष अन्वेषण'), make: () => doc('#0f172a', '#312e81', [shape('star', 70, 160, 40, 40, '#fde047'), shape('star', 480, 120, 30, 30, '#fde047'), shape('circle', 380, 420, 160, 160, '#f59e0b'), sticker('🚀', 150, 280, 180), text('EXPLORE SPACE', 60, 54, '#fde68a'), text('Dream big. Reach for the stars.', 640, 28, '#e0e7ff', { bold: false })]) },
  { id: 'school_event', name: L('School Event', 'బడి వేడుక', 'स्कूल कार्यक्रम'), make: () => doc('#fff7ed', '#fdba74', [sticker('🎉', 230, 200, 140), text('ANNUAL DAY', 60, 56, '#7c2d12'), text('Date: ______', 420, 30, '#9a3412', { bold: false }), text('Place: School ground', 480, 30, '#9a3412', { bold: false }), text('Everyone is welcome!', 580, 30, '#7c2d12')]) },
  { id: 'reading', name: L('Reading Awareness', 'చదువు అవగాహన', 'पढ़ने के लिए जागरूकता'), make: () => doc('#fefce8', '#fde68a', [sticker('📚', 210, 210, 180), text('READ EVERY DAY', 60, 52, '#713f12'), text('A book is a friend that never leaves.', 480, 26, '#713f12', { bold: false })]) },
];

const num = (v: any, lo: number, hi: number) => typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi;
export function validatePoster(d: any): string | null {
  if (!d || d.v !== 1 || d.w !== POSTER_W || d.h !== POSTER_H || !COLOUR_RE.test(d.bg) || !(d.bg2 === null || COLOUR_RE.test(d.bg2))) return 'Unknown poster format.';
  if (!Array.isArray(d.layers) || d.layers.length > MAX_LAYERS) return 'Too many layers.';
  for (const l of d.layers) {
    if (!l || typeof l.id !== 'string' || l.id.length > 40 || ![l.x, l.y].every((v) => num(v, -1000, 2000)) || !num(l.w, 1, 2000) || !num(l.h, 1, 2000) || !num(l.rot, -360, 360)) return 'Bad layer.';
    if (l.type === 'text') { if (typeof l.text !== 'string' || l.text.length > 300 || !COLOUR_RE.test(l.color) || !num(l.size, 8, 200) || !['jakarta', 'lexend', 'noto'].includes(l.font) || !['left', 'center', 'right'].includes(l.align)) return 'Bad text layer.'; }
    else if (l.type === 'shape') { if (!['rect', 'circle', 'triangle', 'star', 'heart'].includes(l.shape) || !COLOUR_RE.test(l.fill) || !num(l.opacity, 0, 1)) return 'Bad shape layer.'; }
    else if (l.type === 'sticker') { if (!STICKERS.includes(l.emoji)) return 'Unknown sticker.'; }
    else return 'Unknown layer.';
  }
  return null;
}

/** SVG path for a shape filling the box (0,0)-(w,h). */
export function shapePath(s: Extract<Layer, { type: 'shape' }>['shape'], w: number, h: number): string {
  if (s === 'rect') return `M0 0H${w}V${h}H0Z`;
  if (s === 'triangle') return `M${w / 2} 0L${w} ${h}L0 ${h}Z`;
  if (s === 'circle') return `M0 ${h / 2}A${w / 2} ${h / 2} 0 1 0 ${w} ${h / 2}A${w / 2} ${h / 2} 0 1 0 0 ${h / 2}Z`;
  if (s === 'heart') return `M${w / 2} ${h}C${-w * 0.2} ${h * 0.45} ${w * 0.15} ${-h * 0.15} ${w / 2} ${h * 0.25}C${w * 0.85} ${-h * 0.15} ${w * 1.2} ${h * 0.45} ${w / 2} ${h}Z`;
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.4 : 1, a = -Math.PI / 2 + (i * Math.PI) / 5; pts.push(`${(w / 2 + Math.cos(a) * r * w / 2).toFixed(1)} ${(h / 2 + Math.sin(a) * r * h / 2).toFixed(1)}`); }
  return `M${pts.join('L')}Z`;
}
