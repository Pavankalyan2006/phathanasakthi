import React, { useMemo } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { UiLang } from '../../data/uiStrings';
import { ClassModel, RegionId, REGIONS, SIMPLE_LABELS, View, tx } from '../../data/bodySafety';

// The class's body model: a simple, fully clothed cartoon girl drawn in code
// from the class's settings (proportions, outfit, hair). It is an educational
// diagram, not anatomy: private areas are never drawn, only shown as a dashed
// "swimsuit" outline on top of the clothes. Each region is a hotspot that
// works with a pointer, touch or the keyboard; the buttons under the drawing
// (in BodySafetyPage) do the same, so the drawing is never the only way in.

interface Geometry {
  top: number;
  headR: number;
  headCx: number;
  headCy: number;
  shoulderY: number;
  hipY: number;
  kneeY: number;
  footY: number;
  shoulderW: number;
  hipW: number;
  armW: number;
  handY: number;
  legW: number;
  chestBottom: number;
  privateTop: number;
  privateBottom: number;
}

const W = 200;
const H = 300;

function geometry(m: ClassModel): Geometry {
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
  return {
    top,
    headR,
    headCx: W / 2,
    headCy: top + headR,
    shoulderY,
    hipY,
    kneeY,
    footY,
    shoulderW,
    hipW,
    armW: total * 0.045,
    handY: hipY + (footY - hipY) * 0.12,
    legW: total * 0.05,
    chestBottom: shoulderY + torso * 0.45,
    privateTop: hipY - torso * 0.12,
    privateBottom: hipY + (footY - hipY) * 0.16,
  };
}

/** Hotspot rectangles per region (x, y, w, h), padded to the class's minimum size. */
function hotspots(g: Geometry, m: ClassModel, view: View): Partial<Record<RegionId, { x: number; y: number; w: number; h: number }[]>> {
  const cx = W / 2;
  const min = m.hotspotMin;
  const pad = (r: { x: number; y: number; w: number; h: number }) => {
    const w = Math.max(r.w, min);
    const h = Math.max(r.h, min * 0.7);
    return { x: r.x - (w - r.w) / 2, y: r.y - (h - r.h) / 2, w, h };
  };
  const armX = g.shoulderW + g.armW * 0.2;
  const arms = [
    pad({ x: cx - armX - g.armW, y: g.shoulderY, w: g.armW * 1.4, h: g.handY - g.shoulderY + g.armW }),
    pad({ x: cx + armX - g.armW * 0.4, y: g.shoulderY, w: g.armW * 1.4, h: g.handY - g.shoulderY + g.armW }),
  ];
  const head = [pad({ x: cx - g.headR * 1.15, y: g.top - 2, w: g.headR * 2.3, h: g.headR * 2.2 })];
  const legs = [{ x: cx - g.hipW, y: g.privateBottom, w: g.hipW * 2, h: g.footY - g.privateBottom + 2 }];
  const privateZone = [{ x: cx - g.hipW * 0.85, y: g.privateTop, w: g.hipW * 1.7, h: g.privateBottom - g.privateTop }];
  if (view === 'front') {
    return {
      head_face: head,
      arms_hands: arms,
      chest: [{ x: cx - g.shoulderW * 0.8, y: g.shoulderY + 2, w: g.shoulderW * 1.6, h: g.chestBottom - g.shoulderY - 2 }],
      tummy: [{ x: cx - g.shoulderW * 0.75, y: g.chestBottom, w: g.shoulderW * 1.5, h: g.privateTop - g.chestBottom }],
      private_front: privateZone,
      legs_feet: legs,
    };
  }
  return {
    head_face: head,
    arms_hands: arms,
    back: [{ x: cx - g.shoulderW * 0.8, y: g.shoulderY + 2, w: g.shoulderW * 1.6, h: g.privateTop - g.shoulderY - 2 }],
    bottom: privateZone,
    legs_feet: legs,
  };
}

const Figure: React.FC<{ m: ClassModel; g: Geometry; view: View }> = ({ m, g, view }) => {
  const cx = W / 2;
  const c = m.colors;
  const front = view === 'front';
  const torsoPath = `M ${cx - g.shoulderW} ${g.shoulderY + 4} Q ${cx} ${g.shoulderY - 4} ${cx + g.shoulderW} ${g.shoulderY + 4} L ${cx + g.hipW} ${g.hipY} L ${cx - g.hipW} ${g.hipY} Z`;
  const armX = g.shoulderW + g.armW * 0.2;
  const longSleeves = m.classNum >= 5;
  const sleeveEnd = longSleeves ? g.handY - g.armW * 0.8 : g.shoulderY + (g.handY - g.shoulderY) * 0.35;
  const sleeveColor = m.outfit === 'pinafore' || m.outfit === 'uniform_skirt' ? c.top : m.outfit === 'frock' ? c.top : c.top;
  // How far the top garment goes down.
  const hem =
    m.outfit === 'frock' || m.outfit === 'pinafore' || m.outfit === 'uniform_skirt'
      ? g.kneeY + (g.footY - g.kneeY) * (m.outfit === 'uniform_skirt' ? 0.25 : 0.05)
      : m.outfit === 'salwar_dupatta'
        ? g.kneeY
        : g.hipY + (g.kneeY - g.hipY) * 0.55;
  const skirtFlare = m.outfit === 'frock' ? 1.75 : m.outfit === 'pinafore' ? 1.5 : m.outfit === 'uniform_skirt' ? 1.4 : 1.2;
  const lowerColor = m.outfit === 'kurta_pyjama' || m.outfit === 'salwar_dupatta' ? c.bottom : m.outfit === 'frock' ? c.accent : '#f5f5f4';
  return (
    <g>
      {/* hair behind the head (back-hanging styles) */}
      {!front && (m.hair === 'one_plait' || m.hair === 'long_plait') && (
        <path
          d={`M ${cx - 4} ${g.headCy} Q ${cx - 6} ${g.shoulderY + (g.hipY - g.shoulderY) * (m.hair === 'long_plait' ? 0.95 : 0.6)} ${cx} ${g.shoulderY + (g.hipY - g.shoulderY) * (m.hair === 'long_plait' ? 1.0 : 0.65)} Q ${cx + 6} ${g.shoulderY} ${cx + 4} ${g.headCy}`}
          fill={c.hair}
        />
      )}
      {!front && m.hair === 'ponytail' && (
        <path d={`M ${cx - 5} ${g.headCy - g.headR * 0.3} Q ${cx - 9} ${g.shoulderY + 14} ${cx} ${g.shoulderY + 22} Q ${cx + 9} ${g.shoulderY + 14} ${cx + 5} ${g.headCy - g.headR * 0.3}`} fill={c.hair} />
      )}
      {(m.hair === 'two_plaits') && (
        <>
          <path d={`M ${cx - g.headR * 0.85} ${g.headCy} q -4 ${g.headR * 1.6} 0 ${g.headR * 2.1}`} stroke={c.hair} strokeWidth={g.headR * 0.35} strokeLinecap="round" fill="none" />
          <path d={`M ${cx + g.headR * 0.85} ${g.headCy} q 4 ${g.headR * 1.6} 0 ${g.headR * 2.1}`} stroke={c.hair} strokeWidth={g.headR * 0.35} strokeLinecap="round" fill="none" />
          <circle cx={cx - g.headR * 0.85} cy={g.headCy + g.headR * 2.1} r={g.headR * 0.18} fill={c.accent} />
          <circle cx={cx + g.headR * 0.85} cy={g.headCy + g.headR * 2.1} r={g.headR * 0.18} fill={c.accent} />
        </>
      )}

      {/* legs (always covered: leggings, pyjama, salwar or socks) */}
      <rect x={cx - g.hipW * 0.85} y={g.hipY - 2} width={g.legW * 1.1} height={g.footY - g.hipY - 4} rx={g.legW * 0.5} fill={lowerColor} stroke="#57534e" strokeWidth="0.6" />
      <rect x={cx + g.hipW * 0.85 - g.legW * 1.1} y={g.hipY - 2} width={g.legW * 1.1} height={g.footY - g.hipY - 4} rx={g.legW * 0.5} fill={lowerColor} stroke="#57534e" strokeWidth="0.6" />
      {/* shoes */}
      <ellipse cx={cx - g.hipW * 0.85 + g.legW * 0.55} cy={g.footY - 2} rx={g.legW * 0.85} ry={3.5} fill="#44403c" />
      <ellipse cx={cx + g.hipW * 0.85 - g.legW * 0.55} cy={g.footY - 2} rx={g.legW * 0.85} ry={3.5} fill="#44403c" />

      {/* arms: sleeve then skin, hands */}
      {[-1, 1].map((side) => {
        const x = cx + side * armX;
        return (
          <g key={side}>
            <line x1={x} y1={g.shoulderY + 4} x2={x + side * 3} y2={g.handY} stroke={m.colors.skin} strokeWidth={g.armW} strokeLinecap="round" />
            <line x1={x} y1={g.shoulderY + 4} x2={x + side * 3 * ((sleeveEnd - g.shoulderY) / (g.handY - g.shoulderY))} y2={sleeveEnd} stroke={sleeveColor} strokeWidth={g.armW + 2} strokeLinecap="round" />
            <circle cx={x + side * 3} cy={g.handY + g.armW * 0.3} r={g.armW * 0.62} fill={m.colors.skin} />
          </g>
        );
      })}

      {/* neck */}
      <rect x={cx - g.headR * 0.28} y={g.headCy + g.headR * 0.7} width={g.headR * 0.56} height={g.shoulderY - g.headCy - g.headR * 0.5} fill={m.colors.skin} />

      {/* torso garment and skirt/kurta */}
      <path d={torsoPath} fill={m.outfit === 'pinafore' || m.outfit === 'uniform_skirt' ? c.top : c.top} stroke="#57534e" strokeWidth="0.6" />
      <path
        d={`M ${cx - g.hipW} ${g.hipY - 1} L ${cx + g.hipW} ${g.hipY - 1} L ${cx + g.hipW * skirtFlare} ${hem} Q ${cx} ${hem + 4} ${cx - g.hipW * skirtFlare} ${hem} Z`}
        fill={m.outfit === 'uniform_skirt' || m.outfit === 'pinafore' ? c.bottom : c.top}
        stroke="#57534e"
        strokeWidth="0.6"
      />
      {m.outfit === 'pinafore' && (
        <path d={`M ${cx - g.shoulderW * 0.6} ${g.shoulderY + 6} L ${cx + g.shoulderW * 0.6} ${g.shoulderY + 6} L ${cx + g.hipW} ${g.hipY} L ${cx - g.hipW} ${g.hipY} Z`} fill={c.bottom} />
      )}
      {m.outfit === 'uniform_skirt' && front && (
        <path d={`M ${cx - 2.5} ${g.shoulderY + 2} L ${cx + 2.5} ${g.shoulderY + 2} L ${cx + 3.5} ${g.chestBottom} L ${cx} ${g.chestBottom + 5} L ${cx - 3.5} ${g.chestBottom} Z`} fill={c.accent} />
      )}
      {m.outfit === 'salwar_dupatta' && (
        <path
          d={`M ${cx - g.shoulderW - 2} ${g.shoulderY + 6} Q ${cx} ${g.chestBottom + 8} ${cx + g.shoulderW + 2} ${g.shoulderY + 6} L ${cx + g.shoulderW + 4} ${g.hipY + 10} L ${cx + g.shoulderW - 3} ${g.hipY + 12} L ${cx + g.shoulderW - 4} ${g.shoulderY + 14} Q ${cx} ${g.chestBottom + 16} ${cx - g.shoulderW + 4} ${g.shoulderY + 14} L ${cx - g.shoulderW + 3} ${g.hipY + 12} L ${cx - g.shoulderW - 4} ${g.hipY + 10} Z`}
          fill={c.accent}
          opacity="0.85"
        />
      )}
      {(m.outfit === 'kurta_pyjama' || m.outfit === 'frock') && front && (
        <path d={`M ${cx - g.shoulderW * 0.35} ${g.shoulderY + 1} Q ${cx} ${g.shoulderY + 9} ${cx + g.shoulderW * 0.35} ${g.shoulderY + 1}`} stroke={c.accent} strokeWidth="2" fill="none" />
      )}

      {/* head */}
      <circle cx={cx} cy={g.headCy} r={g.headR} fill={m.colors.skin} stroke="#57534e" strokeWidth="0.6" />
      {front ? (
        <>
          {/* hair cap */}
          <path d={`M ${cx - g.headR * 1.02} ${g.headCy + g.headR * 0.1} Q ${cx - g.headR} ${g.top - g.headR * 0.15} ${cx} ${g.top - 1} Q ${cx + g.headR} ${g.top - g.headR * 0.15} ${cx + g.headR * 1.02} ${g.headCy + g.headR * 0.1} Q ${cx + g.headR * 0.6} ${g.headCy - g.headR * 0.55} ${cx} ${g.headCy - g.headR * 0.5} Q ${cx - g.headR * 0.6} ${g.headCy - g.headR * 0.55} ${cx - g.headR * 1.02} ${g.headCy + g.headR * 0.1} Z`} fill={c.hair} />
          {/* friendly face */}
          <circle cx={cx - g.headR * 0.35} cy={g.headCy + g.headR * 0.05} r={g.headR * 0.09} fill="#1c1917" />
          <circle cx={cx + g.headR * 0.35} cy={g.headCy + g.headR * 0.05} r={g.headR * 0.09} fill="#1c1917" />
          <path d={`M ${cx - g.headR * 0.3} ${g.headCy + g.headR * 0.4} Q ${cx} ${g.headCy + g.headR * 0.62} ${cx + g.headR * 0.3} ${g.headCy + g.headR * 0.4}`} stroke="#7f1d1d" strokeWidth="1.2" fill="none" strokeLinecap="round" />
          <circle cx={cx - g.headR * 0.55} cy={g.headCy + g.headR * 0.32} r={g.headR * 0.1} fill="#fb7185" opacity="0.35" />
          <circle cx={cx + g.headR * 0.55} cy={g.headCy + g.headR * 0.32} r={g.headR * 0.1} fill="#fb7185" opacity="0.35" />
        </>
      ) : (
        <path d={`M ${cx - g.headR * 1.02} ${g.headCy + g.headR * 0.35} A ${g.headR} ${g.headR} 0 1 1 ${cx + g.headR * 1.02} ${g.headCy + g.headR * 0.35} Q ${cx} ${g.headCy + g.headR * 0.9} ${cx - g.headR * 1.02} ${g.headCy + g.headR * 0.35} Z`} fill={c.hair} />
      )}
      {m.hair === 'two_puffs' && (
        <>
          <circle cx={cx - g.headR * 0.95} cy={g.top + g.headR * 0.35} r={g.headR * 0.42} fill={c.hair} />
          <circle cx={cx + g.headR * 0.95} cy={g.top + g.headR * 0.35} r={g.headR * 0.42} fill={c.hair} />
          <circle cx={cx - g.headR * 0.7} cy={g.top + g.headR * 0.55} r={g.headR * 0.12} fill={c.accent} />
          <circle cx={cx + g.headR * 0.7} cy={g.top + g.headR * 0.55} r={g.headR * 0.12} fill={c.accent} />
        </>
      )}
      {m.hair === 'bun' && <circle cx={cx} cy={g.top + (front ? -g.headR * 0.05 : g.headR * 0.45)} r={g.headR * 0.42} fill={c.hair} />}
      {front && (m.hair === 'one_plait' || m.hair === 'long_plait' || m.hair === 'ponytail') && (
        <circle cx={cx + g.headR * 0.75} cy={g.headCy - g.headR * 0.6} r={g.headR * 0.14} fill={c.accent} />
      )}
    </g>
  );
};

/** Dashed "swimsuit" outlines over the clothes: where the private parts are, never what they look like. */
const SwimsuitOutline: React.FC<{ g: Geometry; view: View }> = ({ g, view }) => {
  const cx = W / 2;
  const briefs = `M ${cx - g.hipW * 0.95} ${g.privateTop} L ${cx + g.hipW * 0.95} ${g.privateTop} L ${cx + g.hipW * 0.55} ${g.privateBottom} Q ${cx} ${g.privateBottom + 4} ${cx - g.hipW * 0.55} ${g.privateBottom} Z`;
  return (
    <g pointerEvents="none" stroke="#7c3aed" strokeWidth="1.3" strokeDasharray="3 2.2" fill="url(#bs-swimsuit)" opacity="0.9">
      {view === 'front' && <rect x={cx - g.shoulderW * 0.75} y={g.shoulderY + 6} width={g.shoulderW * 1.5} height={g.chestBottom - g.shoulderY - 6} rx={6} />}
      <path d={briefs} />
    </g>
  );
};

export const BodyModel: React.FC<{
  model: ClassModel;
  view: View;
  lang: UiLang;
  selected: RegionId | null;
  onSelect: (id: RegionId) => void;
  label: string;
}> = ({ model, view, lang, selected, onSelect, label }) => {
  const reduce = useReducedMotion();
  const g = useMemo(() => geometry(model), [model]);
  const spots = useMemo(() => hotspots(g, model, view), [g, model, view]);
  const visible = REGIONS.filter((r) => r.views.includes(view) && model.regions.includes(r.id));
  const nameOf = (id: RegionId) => tx(model.labelDetail === 'simple' ? SIMPLE_LABELS[id] : REGIONS.find((r) => r.id === id)!.label, lang);

  return (
    <div className="relative mx-auto w-full max-w-[340px]" style={{ perspective: 800 }}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.svg
          key={view}
          id="bs-model"
          data-view={view}
          data-class={model.classNum}
          viewBox={`0 0 ${W} ${H}`}
          role="group"
          aria-label={label}
          className="h-auto w-full select-none"
          initial={reduce ? { opacity: 0 } : { rotateY: 90, opacity: 0.4 }}
          animate={reduce ? { opacity: 1 } : { rotateY: 0, opacity: 1 }}
          exit={reduce ? { opacity: 0 } : { rotateY: -90, opacity: 0.4 }}
          transition={{ duration: reduce ? 0.12 : 0.32, ease: 'easeInOut' }}
        >
          <defs>
            <pattern id="bs-swimsuit" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="6" height="6" fill="#ede9fe" opacity="0.35" />
              <line x1="0" y1="0" x2="0" y2="6" stroke="#a78bfa" strokeWidth="1.2" opacity="0.45" />
            </pattern>
          </defs>
          <ellipse cx={W / 2} cy={g.footY + 2} rx={48} ry={5} fill="#e7e5e4" />
          <Figure m={model} g={g} view={view} />
          <SwimsuitOutline g={g} view={view} />
          {visible.map((r, i) => {
            const rects = spots[r.id] || [];
            const isSel = selected === r.id;
            const first = rects[0];
            if (!first) return null;
            return (
              <g
                key={r.id}
                role="button"
                tabIndex={0}
                aria-pressed={isSel}
                aria-label={`${i + 1}. ${tx(r.label, lang)}`}
                data-region={r.id}
                className="bs-hotspot cursor-pointer outline-none"
                onClick={() => onSelect(r.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelect(r.id);
                  }
                }}
              >
                {rects.map((s, j) => (
                  <rect
                    key={j}
                    x={s.x}
                    y={s.y}
                    width={s.w}
                    height={s.h}
                    rx={6}
                    className="bs-spot"
                    fill={isSel ? 'rgba(168,85,247,0.18)' : 'rgba(255,255,255,0.001)'}
                    stroke={isSel ? '#7e22ce' : 'transparent'}
                    strokeWidth={isSel ? 2.2 : 0}
                    strokeDasharray={isSel ? '0' : undefined}
                  />
                ))}
                {/* number badge, so labels in the list below match the drawing */}
                <g pointerEvents="none">
                  <circle cx={first.x + first.w - 3} cy={first.y + 4} r={6.2} fill={isSel ? '#7e22ce' : '#ffffff'} stroke="#7e22ce" strokeWidth="1.2" />
                  <text x={first.x + first.w - 3} y={first.y + 6.6} textAnchor="middle" fontSize="7.5" fontWeight="800" fill={isSel ? '#ffffff' : '#6b21a8'}>
                    {i + 1}
                  </text>
                </g>
                {isSel && (
                  <g pointerEvents="none">
                    <rect x={4} y={4} width={W - 8} height={16} rx={8} fill="#7e22ce" />
                    <text x={W / 2} y={15} textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#ffffff">
                      {nameOf(r.id)}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </motion.svg>
      </AnimatePresence>
    </div>
  );
};

/** The regions shown in a view, numbered as on the drawing. */
export const regionsInView = (model: ClassModel, view: View) => REGIONS.filter((r) => r.views.includes(view) && model.regions.includes(r.id));
