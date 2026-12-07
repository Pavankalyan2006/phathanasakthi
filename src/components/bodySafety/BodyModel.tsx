import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { UiLang } from '../../data/uiStrings';
import { ClassModel, RegionId, REGIONS, SIMPLE_LABELS, View, tx } from '../../data/bodySafety';
import { bodyGeometry, Geometry, MODEL_H as H, MODEL_W as W, regionAt, regionZones } from '../../data/bodySafety/bodyGeometry';
import { bs } from '../../data/bodySafety/strings';

// The class's body model: a simple, fully clothed cartoon girl drawn in code
// from the class's settings (proportions, outfit, hair). It is an educational
// diagram, not anatomy. Nothing is marked on it: the child touches anywhere on
// the girl, `regionAt` says which part that was, a ripple shows where the
// finger landed and that part lights up (only the body glows, through a mask
// of her outline). The swimsuit outline appears only when a private part is
// chosen. Keyboard: focus the picture and use the arrow keys; a list of the
// parts appears for keyboard and screen-reader users (BodySafetyPage).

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
    <g style={{ pointerEvents: 'none' }} stroke="#7c3aed" strokeWidth="1.3" strokeDasharray="3 2.2" fill="url(#bs-swimsuit)" opacity="0.9">
      {view === 'front' && <rect x={cx - g.shoulderW * 0.75} y={g.shoulderY + 6} width={g.shoulderW * 1.5} height={g.chestBottom - g.shoulderY - 6} rx={6} />}
      <path d={briefs} />
    </g>
  );
};

const PRIVATE: RegionId[] = ['chest', 'private_front', 'bottom'];

export const BodyModel: React.FC<{
  model: ClassModel;
  view: View;
  lang: UiLang;
  selected: RegionId | null;
  onSelect: (id: RegionId) => void;
  label: string;
}> = ({ model, view, lang, selected, onSelect, label }) => {
  const reduce = useReducedMotion();
  const g = useMemo(() => bodyGeometry(model), [model]);
  const visible = regionsInView(model, view);
  const [tap, setTap] = useState<{ x: number; y: number; n: number } | null>(null);
  const [missed, setMissed] = useState(false);
  const count = useRef(0);
  const nameOf = (id: RegionId) => tx(model.labelDetail === 'simple' ? SIMPLE_LABELS[id] : REGIONS.find((r) => r.id === id)!.label, lang);
  const shown = selected && visible.some((r) => r.id === selected) ? selected : null;
  const zones = shown ? regionZones(model, view, shown).zones : [];

  const choose = (id: RegionId, at?: { x: number; y: number }) => {
    const p = at ?? regionZones(model, view, id).center;
    count.current += 1;
    setTap({ ...p, n: count.current });
    setMissed(false);
    onSelect(id);
  };

  const onPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = e.currentTarget;
    const ctm = svg.getScreenCTM();
    if (!ctm) return;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    const onGirl = (e.target as Element).closest?.('[data-figure]');
    const id = onGirl ? regionAt(model, view, pt.x, pt.y) : null;
    if (id) choose(id, { x: pt.x, y: pt.y });
    else setMissed(true);
  };

  const onKeyDown = (e: React.KeyboardEvent<SVGSVGElement>) => {
    if (!visible.length) return;
    const i = visible.findIndex((r) => r.id === shown);
    let next = -1;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = i < 0 ? 0 : (i + 1) % visible.length;
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = i < 0 ? visible.length - 1 : (i - 1 + visible.length) % visible.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = visible.length - 1;
    else if ((e.key === 'Enter' || e.key === ' ') && i < 0) next = 0;
    if (next < 0) return;
    e.preventDefault();
    choose(visible[next].id);
  };

  return (
    <div className="relative mx-auto w-full max-w-[340px]" style={{ perspective: 800 }}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.svg
          key={view}
          id="bs-model"
          data-view={view}
          data-class={model.classNum}
          data-selected={shown ?? ''}
          viewBox={`0 0 ${W} ${H}`}
          role="application"
          tabIndex={0}
          aria-label={`${label}. ${bs(lang, 'keysHint')}`}
          aria-describedby="bs-model-status"
          className="mx-auto h-auto max-h-[62vh] w-full cursor-pointer touch-manipulation select-none rounded-3xl outline-none focus-visible:ring-4 focus-visible:ring-violet-400"
          onPointerDown={onPointerDown}
          onKeyDown={onKeyDown}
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
            <filter id="bs-white">
              <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0" />
            </filter>
            <mask id={`bs-girl-${view}`} maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
              <g filter="url(#bs-white)">
                <Figure m={model} g={g} view={view} />
              </g>
            </mask>
            <radialGradient id="bs-stage-glow">
              <stop offset="0" stopColor="#c084fc" stopOpacity="0.55" />
              <stop offset="1" stopColor="#c084fc" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="bs-glow">
              <stop offset="0" stopColor="#f0abfc" stopOpacity="0.9" />
              <stop offset="1" stopColor="#a855f7" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* a round, softly glowing stage under her feet */}
          <ellipse cx={W / 2} cy={g.footY + 2} rx={70} ry={11} fill="url(#bs-stage-glow)" />
          <ellipse cx={W / 2} cy={g.footY + 1} rx={56} ry={7.5} fill="#f5f3ff" stroke="#c4b5fd" strokeWidth="2" />
          <ellipse cx={W / 2} cy={g.footY + 1} rx={44} ry={5} fill="none" stroke="#e9d5ff" strokeWidth="1.2" />
          <g data-figure="">
            <Figure m={model} g={g} view={view} />
          </g>
          {/* the touched part glows, inside her outline only */}
          {shown && (
            <motion.g
              key={`${shown}-${view}`}
              mask={`url(#bs-girl-${view})`}
              style={{ pointerEvents: 'none' }}
              initial={{ opacity: 0 }}
              animate={reduce ? { opacity: 1 } : { opacity: [0, 1, 0.75, 1] }}
              transition={{ duration: reduce ? 0.1 : 0.6 }}
            >
              {zones.map((z, j) => (
                <rect key={j} className="bs-glow" x={z.x} y={z.y} width={z.w} height={z.h} fill="#a855f7" opacity="0.38" />
              ))}
            </motion.g>
          )}
          {shown && PRIVATE.includes(shown) && <SwimsuitOutline g={g} view={view} />}
          {tap && shown && (
            <g key={tap.n} style={{ pointerEvents: 'none' }}>
              {!reduce && (
                <motion.circle
                  cx={tap.x}
                  cy={tap.y}
                  fill="none"
                  stroke="#7e22ce"
                  strokeWidth="1.6"
                  initial={{ r: 2, opacity: 0.9 }}
                  animate={{ r: model.hotspotMin * 0.7, opacity: 0 }}
                  transition={{ duration: 0.7, ease: 'easeOut' }}
                />
              )}
              <circle id="bs-touch-point" cx={tap.x} cy={tap.y} r={3.2} fill="#ffffff" stroke="#7e22ce" strokeWidth="1.6" />
            </g>
          )}
        </motion.svg>
      </AnimatePresence>
      <p
        id="bs-model-status"
        role="status"
        className={`mx-auto mt-1 w-fit max-w-full rounded-full px-4 py-1.5 text-center text-sm font-black ${missed ? 'bg-rose-50 text-rose-700' : shown ? 'bg-violet-600 text-white' : 'bg-violet-50 text-violet-800'}`}
      >
        {missed ? bs(lang, 'touchBody') : shown ? bs(lang, 'youTouched', { part: nameOf(shown) }) : bs(lang, 'chooseHint')}
      </p>
    </div>
  );
};

/** The parts the class's model has in a view, top to bottom. */
const TOP_TO_BOTTOM: RegionId[] = ['head_face', 'arms_hands', 'chest', 'tummy', 'back', 'private_front', 'bottom', 'legs_feet'];
export const regionsInView = (model: ClassModel, view: View) =>
  REGIONS.filter((r) => r.views.includes(view) && model.regions.includes(r.id)).sort((a, b) => TOP_TO_BOTTOM.indexOf(a.id) - TOP_TO_BOTTOM.indexOf(b.id));

/**
 * A small picture of the part that was touched (the class's own model, cut to
 * that part and lit up), for the "Selected area" panel.
 */
export const RegionThumb: React.FC<{ model: ClassModel; view: View; id: RegionId; className?: string }> = ({ model, view, id, className = 'h-20 w-20' }) => {
  const g = useMemo(() => bodyGeometry(model), [model]);
  const { zones } = regionZones(model, view, id);
  const x1 = Math.max(0, Math.min(...zones.map((z) => z.x)));
  const y1 = Math.max(0, Math.min(...zones.map((z) => z.y)));
  const x2 = Math.min(W, Math.max(...zones.map((z) => z.x + z.w)));
  const y2 = Math.min(H, Math.max(...zones.map((z) => z.y + z.h)));
  const size = Math.max(x2 - x1, y2 - y1) + 16;
  const cx = (x1 + x2) / 2;
  const cy = (y1 + y2) / 2;
  const maskId = `bs-thumb-${view}`;
  return (
    <svg viewBox={`${cx - size / 2} ${cy - size / 2} ${size} ${size}`} className={`${className} shrink-0 rounded-2xl bg-gradient-to-b from-violet-50 to-pink-50 ring-2 ring-violet-200`} aria-hidden="true">
      <defs>
        <filter id="bs-thumb-white">
          <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0" />
        </filter>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
          <g filter="url(#bs-thumb-white)">
            <Figure m={model} g={g} view={view} />
          </g>
        </mask>
      </defs>
      <Figure m={model} g={g} view={view} />
      <g mask={`url(#${maskId})`}>
        {zones.map((z, j) => (
          <rect key={j} x={z.x} y={z.y} width={z.w} height={z.h} fill="#a855f7" opacity="0.38" />
        ))}
      </g>
      {PRIVATE.includes(id) && <SwimsuitOutline g={g} view={view} />}
    </svg>
  );
};
