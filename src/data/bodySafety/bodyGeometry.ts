import type { ClassModel, RegionId, View } from './types';
import { REGIONS } from './regions';

// Where the parts of the class's body model are, in the drawing's own units
// (a 200 × 300 picture). The model has no hotspots or labels on it: a child
// touches anywhere on the girl, `regionAt` says which part that was, and
// `regionZones` gives the area to light up. Pure, so it is unit tested.

export const MODEL_W = 200;
export const MODEL_H = 300;

export interface Geometry {
  cx: number;
  top: number;
  headR: number;
  headCy: number;
  shoulderY: number;
  hipY: number;
  kneeY: number;
  footY: number;
  shoulderW: number;
  hipW: number;
  armW: number;
  armX: number;
  handY: number;
  legW: number;
  chestBottom: number;
  privateTop: number;
  privateBottom: number;
  /** Lower edge of the frock / kurta / skirt. */
  hem: number;
  skirtFlare: number;
}

export function bodyGeometry(m: ClassModel): Geometry {
  const total = m.height * 1.5;
  const footY = 292;
  const top = footY - total;
  const headH = m.headRatio * total;
  const headR = headH / 2;
  const neck = total * 0.025;
  const shoulderY = top + headH + neck;
  const rest = footY - shoulderY;
  const hipY = shoulderY + rest * 0.42;
  const kneeY = hipY + (footY - hipY) * 0.5;
  const shoulderW = total * (0.12 + (m.classNum - 1) * 0.002);
  const hipW = total * (0.095 + (m.classNum - 1) * 0.0025);
  const torso = hipY - shoulderY;
  const armW = total * 0.045;
  const skirted = m.outfit === 'frock' || m.outfit === 'pinafore' || m.outfit === 'uniform_skirt';
  const hem = skirted
    ? kneeY + (footY - kneeY) * (m.outfit === 'uniform_skirt' ? 0.25 : 0.05)
    : m.outfit === 'salwar_dupatta'
      ? kneeY
      : hipY + (kneeY - hipY) * 0.55;
  const skirtFlare = m.outfit === 'frock' ? 1.75 : m.outfit === 'pinafore' ? 1.5 : m.outfit === 'uniform_skirt' ? 1.4 : 1.2;
  return {
    cx: MODEL_W / 2,
    top,
    headR,
    headCy: top + headR,
    shoulderY,
    hipY,
    kneeY,
    footY,
    shoulderW,
    hipW,
    armW,
    armX: shoulderW + armW * 0.2,
    handY: hipY + (footY - hipY) * 0.12,
    legW: total * 0.05,
    chestBottom: shoulderY + torso * 0.45,
    privateTop: hipY - torso * 0.12,
    privateBottom: hipY + (footY - hipY) * 0.16,
    hem,
    skirtFlare,
  };
}

/** Half the width of the torso or skirt at height y (0 outside them). */
export function trunkHalfWidth(g: Geometry, y: number): number {
  if (y < g.shoulderY || y > g.hem) return 0;
  if (y <= g.hipY) return g.shoulderW + (g.hipW - g.shoulderW) * ((y - g.shoulderY) / (g.hipY - g.shoulderY));
  return g.hipW + g.hipW * (g.skirtFlare - 1) * ((y - g.hipY) / Math.max(1, g.hem - g.hipY));
}

function distToSegment(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

function onArm(g: Geometry, x: number, y: number): boolean {
  if (Math.abs(x - g.cx) <= trunkHalfWidth(g, y)) return false; // the clothes are in front of the arm
  return [-1, 1].some((side) => {
    const ax = g.cx + side * g.armX;
    return distToSegment(x, y, ax, g.shoulderY + 4, ax + side * 3, g.handY + g.armW * 0.3) <= g.armW * 0.9;
  });
}

/**
 * The part of the body at a point of the drawing, or null when the point is
 * not on the girl (the page then asks the child to touch the body). Front:
 * head and face, arms and hands, chest, tummy, between the legs, legs and
 * feet; back: the same with back and bottom.
 */
export function regionAt(m: ClassModel, view: View, x: number, y: number): RegionId | null {
  const g = bodyGeometry(m);
  const dx = Math.abs(x - g.cx);
  const hairTop = g.top - g.headR * 0.7;
  if (y < hairTop || y > g.footY + 4) return null;
  const pick = (id: RegionId) => (m.regions.includes(id) && REGIONS.find((r) => r.id === id)?.views.includes(view) ? id : null);
  if (y < g.shoulderY) return dx <= g.headR * 1.5 ? pick('head_face') : null;
  if (onArm(g, x, y)) return pick('arms_hands');
  const trunk = trunkHalfWidth(g, y);
  const legsHalf = g.hipW * 0.85 + 2;
  if (y < g.privateTop) {
    if (dx > trunk + 1) return null;
    if (view === 'back') return pick('back');
    return pick(y < g.chestBottom ? 'chest' : 'tummy');
  }
  if (y < g.privateBottom) {
    if (dx > Math.max(trunk, legsHalf) + 1) return null;
    return pick(view === 'front' ? 'private_front' : 'bottom');
  }
  if (dx > Math.max(trunk, legsHalf) + 1) return null;
  return pick('legs_feet');
}

export interface Zone {
  kind: 'rect' | 'circle';
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * The area to light up for a part (drawn under a mask of the girl's outline,
 * so only the body itself glows), and the point a keyboard choice ripples from.
 */
export function regionZones(m: ClassModel, view: View, id: RegionId): { zones: Zone[]; center: { x: number; y: number } } {
  const g = bodyGeometry(m);
  const wide = g.hipW * g.skirtFlare + g.armW * 3 + g.shoulderW;
  const band = (y1: number, y2: number, half = wide): Zone => ({ kind: 'rect', x: g.cx - half, y: y1, w: half * 2, h: y2 - y1 });
  switch (id) {
    case 'head_face':
      return { zones: [band(g.top - g.headR * 0.8, g.shoulderY - 0.5, g.headR * 1.6)], center: { x: g.cx, y: g.headCy } };
    case 'arms_hands': {
      const inner = g.shoulderW * 0.97;
      const outer = g.armX + g.armW * 2;
      const r = (side: number): Zone => ({ kind: 'rect', x: side < 0 ? g.cx - outer : g.cx + inner, y: g.shoulderY - 2, w: outer - inner, h: g.handY + g.armW * 1.2 - g.shoulderY + 2 });
      return { zones: [r(-1), r(1)], center: { x: g.cx + g.armX + 1.5, y: (g.shoulderY + g.handY) / 2 } };
    }
    case 'chest':
      return { zones: [band(g.shoulderY, g.chestBottom, g.shoulderW * 0.97)], center: { x: g.cx, y: (g.shoulderY + g.chestBottom) / 2 } };
    case 'tummy':
      return { zones: [band(g.chestBottom, g.privateTop, g.shoulderW * 0.97)], center: { x: g.cx, y: (g.chestBottom + g.privateTop) / 2 } };
    case 'back':
      return { zones: [band(g.shoulderY, g.privateTop, g.shoulderW * 0.97)], center: { x: g.cx, y: (g.shoulderY + g.privateTop) / 2 } };
    case 'private_front':
    case 'bottom':
      return { zones: [band(g.privateTop, g.privateBottom, g.hipW * g.skirtFlare)], center: { x: g.cx, y: (g.privateTop + g.privateBottom) / 2 } };
    case 'legs_feet':
    default:
      return { zones: [band(g.privateBottom, g.footY + 6, g.hipW * g.skirtFlare + 2)], center: { x: g.cx - g.hipW * 0.55, y: (g.kneeY + g.footY) / 2 } };
  }
}

/* ------------------------------------------------------------- 3D bands --- */

/**
 * The 3D girl's trunk is cut into horizontal bands, each split into a front
 * and a back half, so a touch on a piece names its part directly and only
 * that piece lights up. Heights are the drawing's (y grows downwards), so the
 * flat drawing and the 3D model agree on where every part is.
 */
export interface TrunkBand {
  y1: number;
  y2: number;
  front: RegionId;
  back: RegionId;
  /** Which outfit colour covers the band. */
  cloth: 'top' | 'bottom';
}

export function trunkBands(m: ClassModel): TrunkBand[] {
  const g = bodyGeometry(m);
  // Frock, pinafore, kurta and kameez cover the hips with the top garment; a school skirt with the bottom one.
  const hipCloth: TrunkBand['cloth'] = m.outfit === 'uniform_skirt' ? 'bottom' : 'top';
  const bands: TrunkBand[] = [
    { y1: g.shoulderY, y2: g.chestBottom, front: 'chest', back: 'back', cloth: 'top' },
    { y1: g.chestBottom, y2: g.privateTop, front: 'tummy', back: 'back', cloth: 'top' },
    { y1: g.privateTop, y2: g.privateBottom, front: 'private_front', back: 'bottom', cloth: hipCloth },
  ];
  if (g.hem > g.privateBottom + 1) bands.push({ y1: g.privateBottom, y2: g.hem, front: 'legs_feet', back: 'legs_feet', cloth: hipCloth });
  return bands;
}

/** Whether the outfit has trousers (legs in the bottom colour) rather than bare legs under a skirt. */
export const hasTrousers = (m: ClassModel) => m.outfit === 'kurta_pyjama' || m.outfit === 'salwar_dupatta';
