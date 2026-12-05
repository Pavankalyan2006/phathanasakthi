// The cartoon instructor (Tara or Veer) demonstrating one step: start pose →
// action → end pose, looping, with a slow camera (wide / medium / close) and
// a movement arrow. Plain SVG + requestAnimationFrame (no extra library).
// With reduced motion (or `still`) it shows the end pose without moving.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { INSTRUCTORS, Outfit } from '../../data/exercises/characters';
import { GROUND_Y, Pose, Skeleton, lerpPose, poseOf, skeleton } from '../../data/exercises/poses';
import type { ExerciseModule, InstructorId, StepDemo } from '../../data/exercises/types';

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// Phases of one loop, in ms: hold start, move to action, hold, move to end, hold, back to start.
const PHASES = [700, 1000, 900, 700, 1100, 700];
const LOOP_MS = PHASES.reduce((a, b) => a + b, 0);

/** The pose at a moment of the loop, and whether the action is happening (for the arrow). */
function poseAt(demo: StepDemo, ms: number): { pose: Pose; moving: number } {
  const s = poseOf(demo.start);
  const a = poseOf(demo.action);
  const e = poseOf(demo.end);
  let t = ms % LOOP_MS;
  const segs: [Pose, Pose][] = [[s, s], [s, a], [a, a], [a, e], [e, e], [e, s]];
  for (let i = 0; i < PHASES.length; i++) {
    if (t < PHASES[i]) {
      const k = ease(t / PHASES[i]);
      return { pose: lerpPose(segs[i][0], segs[i][1], k), moving: i === 1 || i === 2 ? 1 : i === 3 ? 1 - k : 0 };
    }
    t -= PHASES[i];
  }
  return { pose: e, moving: 0 };
}

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
  );
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    const on = () => setReduced(mq.matches);
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, []);
  return reduced;
}

type VB = [number, number, number, number];
const WIDE: VB = [0, 0, 200, 200];

/** Camera box for a step: wide = whole scene, medium/close = around the figure. */
function cameraFor(demo: StepDemo): VB {
  if (!demo.framing || demo.framing === 'wide') return WIDE;
  const pts = [demo.start, demo.action, demo.end].flatMap((id) => {
    const k = skeleton(poseOf(id));
    return [k.head, k.handL, k.handR, k.footL, k.footR, k.kneeL, k.kneeR, k.hip];
  });
  const pad = demo.framing === 'close' ? 18 : 30;
  // Points are joint centres: leave room for the head, hair and plait too.
  const minX = Math.min(...pts.map((p) => p.x)) - pad - 14;
  const maxX = Math.max(...pts.map((p) => p.x)) + pad + 14;
  const minY = Math.min(...pts.map((p) => p.y)) - pad - 14;
  const maxY = Math.max(GROUND_Y + 8, Math.max(...pts.map((p) => p.y)) + pad / 2);
  const size = Math.min(200, Math.max(maxX - minX, maxY - minY, 110));
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const x = Math.max(0, Math.min(200 - size, cx - size / 2));
  const y = Math.max(0, Math.min(200 - size, cy - size / 2));
  return [x, y, size, size];
}

interface Props {
  demo: StepDemo;
  instructor: InstructorId;
  module: ExerciseModule;
  playing?: boolean;
  /** Show the end pose only (thumbnails, reduced motion). */
  still?: boolean;
  /** Which pose to show when still. */
  stillPose?: 'start' | 'action' | 'end';
  showArrow?: boolean;
  className?: string;
  title?: string;
}

export const InstructorFigure: React.FC<Props> = ({
  demo,
  instructor,
  module,
  playing = true,
  still = false,
  stillPose = 'end',
  showArrow = true,
  className = '',
  title,
}) => {
  const reduced = usePrefersReducedMotion();
  const frozen = still || reduced;
  const [ms, setMs] = useState(0);
  const target = useMemo(() => cameraFor(demo), [demo]);
  const [vb, setVb] = useState<VB>(target);
  const camFrom = useRef<{ from: VB; at: number }>({ from: target, at: 0 });
  const vbRef = useRef<VB>(target);
  vbRef.current = vb;

  // New step: restart the loop and glide the camera to the new framing.
  useEffect(() => {
    setMs(0);
    if (frozen) {
      setVb(target);
      return;
    }
    camFrom.current = { from: vbRef.current, at: performance.now() };
  }, [target, frozen]);

  useEffect(() => {
    if (frozen) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      if (playing) setMs((m) => m + dt);
      const k = Math.min(1, (now - camFrom.current.at) / 650);
      if (k < 1 || vbRef.current !== target) {
        const e = ease(k);
        const f = camFrom.current.from;
        setVb(k >= 1 ? target : [0, 1, 2, 3].map((i) => f[i] + (target[i] - f[i]) * e) as VB);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, frozen, target]);

  const { pose, moving } = frozen
    ? { pose: poseOf(demo[stillPose]), moving: stillPose === 'action' ? 1 : 0 }
    : poseAt(demo, ms);
  const character = INSTRUCTORS[instructor] || INSTRUCTORS.tara;
  const outfit = character.outfits[module];
  const bone = skeleton(pose);
  const uid = `${module}-${instructor}`;

  return (
    <svg
      viewBox={vb.join(' ')}
      className={className}
      role="img"
      aria-label={title || `${character.name.English} demonstrating the step`}
      preserveAspectRatio="xMidYMid meet"
    >
      <Scene module={module} uid={uid} />
      {showArrow && demo.arrow && (
        <g opacity={frozen ? 0.9 : 0.25 + 0.75 * moving}>
          <defs>
            <marker id={`arrow-${uid}`} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" fill={module === 'yoga' ? '#7b5cc6' : '#d9480f'} />
            </marker>
          </defs>
          <path
            d={`M${demo.arrow.from[0]},${demo.arrow.from[1]} Q${(demo.arrow.from[0] + demo.arrow.to[0]) / 2 + 8},${Math.min(demo.arrow.from[1], demo.arrow.to[1]) - 10} ${demo.arrow.to[0]},${demo.arrow.to[1]}`}
            fill="none"
            stroke={module === 'yoga' ? '#7b5cc6' : '#d9480f'}
            strokeWidth={2.2}
            strokeDasharray="5 4"
            strokeLinecap="round"
            markerEnd={`url(#arrow-${uid})`}
          />
        </g>
      )}
      {/* soft contact shadow */}
      <ellipse cx={bone.hip.x + (bone.view === 'side' ? 6 : 0)} cy={GROUND_Y + 2} rx={36} ry={4} fill="#000" opacity={0.12} />
      <defs>
        {/* A thin outline keeps the figure readable on any background (white gi on a cream wall). */}
        <filter id={`ink-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
          <feMorphology in="SourceAlpha" operator="dilate" radius="0.9" result="grown" />
          <feFlood floodColor="#5b4636" floodOpacity="0.75" />
          <feComposite in2="grown" operator="in" result="edge" />
          <feMerge>
            <feMergeNode in="edge" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g filter={`url(#ink-${uid})`}>
        <Figure bone={bone} pose={pose} outfit={outfit} character={character} module={module} />
      </g>
    </svg>
  );
};

/* ---------------- background ---------------- */

const Scene: React.FC<{ module: ExerciseModule; uid: string }> = ({ module, uid }) =>
  module === 'yoga' ? (
    <g aria-hidden>
      <defs>
        <linearGradient id={`sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#efe9fb" />
          <stop offset="1" stopColor="#fbf4ea" />
        </linearGradient>
      </defs>
      <rect x="-200" y="-200" width="600" height="600" fill={`url(#sky-${uid})`} />
      <circle cx="160" cy="42" r="16" fill="#ffd98a" opacity="0.85" />
      <path d="M-20 150 Q40 128 100 146 T220 140 V220 H-20 Z" fill="#cfe5c4" />
      <g opacity="0.8">
        <rect x="22" y="104" width="5" height="42" rx="2" fill="#8a6a4f" />
        <circle cx="24.5" cy="98" r="15" fill="#8cc084" />
        <rect x="176" y="112" width="4" height="34" rx="2" fill="#8a6a4f" />
        <circle cx="178" cy="106" r="12" fill="#9fcb92" />
      </g>
      <rect x="-20" y={GROUND_Y} width="240" height="60" fill="#b9d8ad" />
      <rect x="30" y={GROUND_Y - 1} width="140" height="6" rx="3" fill="#a58bd8" opacity="0.85" />
    </g>
  ) : (
    <g aria-hidden>
      <rect x="-200" y="-200" width="600" height="600" fill="#f6ead9" />
      {Array.from({ length: 9 }, (_, i) => (
        <rect key={i} x={-20 + i * 30} y="0" width="28" height={GROUND_Y} fill={i % 2 ? '#f2e2cc' : '#f6ead9'} />
      ))}
      <rect x="128" y="28" width="46" height="40" rx="3" fill="#dcebf5" stroke="#c9a37a" strokeWidth="3" />
      <line x1="151" y1="28" x2="151" y2="68" stroke="#c9a37a" strokeWidth="2" />
      <rect x="-20" y={GROUND_Y} width="240" height="60" fill="#e3c99a" />
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1={-20 + i * 70} y1={GROUND_Y} x2={-20 + i * 70} y2={GROUND_Y + 40} stroke="#cfae78" strokeWidth="1.5" />
      ))}
    </g>
  );

/* ---------------- the character ---------------- */

const seg = (a: { x: number; y: number }, b: { x: number; y: number }, color: string, w: number, key?: string) => (
  <line key={key} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={color} strokeWidth={w} strokeLinecap="round" />
);
const mid = (a: { x: number; y: number }, b: { x: number; y: number }, k: number) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });

const Figure: React.FC<{
  bone: Skeleton;
  pose: Pose;
  outfit: Outfit;
  character: (typeof INSTRUCTORS)['tara'];
  module: ExerciseModule;
}> = ({ bone, pose, outfit, character, module }) => {
  const side = bone.view === 'side';
  const far = side ? 0.82 : 1;
  const shade = (c: string, cShade: string) => (side ? cShade : c);

  const arm = (s: typeof bone.shoulderL, e: typeof bone.elbowL, h: typeof bone.handL, back: boolean, key: string) => {
    const sleeve = module === 'karate' ? mid(e, h, 0.55) : mid(s, e, 0.7);
    const top = back ? shade(outfit.top, outfit.topShade) : outfit.top;
    const skin = back ? character.skinShade : character.skin;
    return (
      <g key={key} opacity={back ? far : 1}>
        {seg(s, e, skin, 7)}
        {seg(e, h, skin, 6.5)}
        {module === 'karate' ? (
          <>
            {seg(s, e, top, 9)}
            {seg(e, sleeve, top, 8.5)}
          </>
        ) : (
          seg(s, sleeve, (back ? outfit.sleeveShade : outfit.sleeve) || top, 9)
        )}
        <circle cx={h.x} cy={h.y} r={pose.fist ? 5 : 4.2} fill={skin} stroke={pose.fist ? character.skinShade : 'none'} strokeWidth={1} />
      </g>
    );
  };

  const leg = (hp: typeof bone.hipL, k: typeof bone.kneeL, f: typeof bone.footL, back: boolean, key: string) => {
    const bottom = back ? outfit.bottomShade : outfit.bottom;
    const skin = back ? character.skinShade : character.skin;
    const ankle = mid(k, f, 0.86);
    // Feet point the way the figure faces (side) or slightly out (front).
    const footDx = side ? (bone.torsoAngle < -45 ? -1 : 1) * 6 : 0;
    return (
      <g key={key} opacity={back ? far : 1}>
        {seg(hp, k, bottom, 11)}
        {seg(k, ankle, bottom, 10)}
        <ellipse cx={f.x + footDx * 0.6} cy={f.y} rx={side ? 6.5 : 4.5} ry={3.4} fill={skin} />
      </g>
    );
  };

  // Spine as a curve so the cat/cow arch shows.
  const torsoPath = `M${bone.hip.x},${bone.hip.y} Q${bone.spine.x},${bone.spine.y} ${bone.neck.x},${bone.neck.y}`;
  const perp = { x: Math.cos((bone.torsoAngle * Math.PI) / 180), y: Math.sin((bone.torsoAngle * Math.PI) / 180) };
  const beltA = { x: bone.hip.x - perp.x * 9 + (bone.neck.x - bone.hip.x) * 0.1, y: bone.hip.y - perp.y * 9 + (bone.neck.y - bone.hip.y) * 0.1 };
  const beltB = { x: bone.hip.x + perp.x * 9 + (bone.neck.x - bone.hip.x) * 0.1, y: bone.hip.y + perp.y * 9 + (bone.neck.y - bone.hip.y) * 0.1 };

  const farArm = arm(bone.shoulderL, bone.elbowL, bone.handL, side, 'aL');
  const nearArm = arm(bone.shoulderR, bone.elbowR, bone.handR, false, 'aR');
  const farLeg = leg(bone.hipL, bone.kneeL, bone.footL, side, 'lL');
  const nearLeg = leg(bone.hipR, bone.kneeR, bone.footR, false, 'lR');

  return (
    <g>
      {side && farArm}
      {side ? farLeg : [farLeg, nearLeg]}
      {character.hairStyle === 'plait' && <Plait bone={bone} character={character} />}
      <path d={torsoPath} fill="none" stroke={outfit.top} strokeWidth={21} strokeLinecap="round" />
      {module === 'karate' && !side && (
        <path
          d={`M${bone.neck.x - 7 * perp.x},${bone.neck.y - 7 * perp.y} L${mid(bone.neck, bone.hip, 0.45).x},${mid(bone.neck, bone.hip, 0.45).y} L${bone.neck.x + 7 * perp.x},${bone.neck.y + 7 * perp.y}`}
          fill="none"
          stroke={outfit.topShade}
          strokeWidth={1.6}
        />
      )}
      {outfit.belt && seg(beltA, beltB, outfit.belt, 4.5)}
      {side && nearLeg}
      {side ? nearArm : [farArm, nearArm]}
      <Head bone={bone} pose={pose} character={character} />
    </g>
  );
};

const Plait: React.FC<{ bone: Skeleton; character: (typeof INSTRUCTORS)['tara'] }> = ({ bone, character }) => {
  // Hangs from the back of the head, following gravity a little.
  const a = (bone.headAngle * Math.PI) / 180;
  const backDir = bone.view === 'side' ? { x: -Math.cos(a), y: -Math.sin(a) } : { x: 0, y: 0 };
  const start = { x: bone.head.x + backDir.x * 10, y: bone.head.y + backDir.y * 10 + (bone.view === 'side' ? 2 : 8) };
  const lying = Math.abs(bone.torsoAngle) > 60;
  const end = lying ? { x: start.x + backDir.x * 6, y: Math.min(GROUND_Y - 2, start.y + 10) } : { x: start.x + backDir.x * 4, y: start.y + 22 };
  if (bone.view === 'front' && !lying) {
    // Front view: plait over the shoulder.
    const s = { x: bone.head.x + 10, y: bone.head.y + 6 };
    const e = { x: bone.head.x + 14, y: bone.head.y + 28 };
    return (
      <g>
        {seg(s, e, character.hair, 5.5)}
        <circle cx={e.x} cy={e.y} r={2.6} fill={character.ribbon} />
      </g>
    );
  }
  return (
    <g>
      {seg(start, end, character.hair, 5.5)}
      <circle cx={end.x} cy={end.y} r={2.6} fill={character.ribbon} />
    </g>
  );
};

const Head: React.FC<{ bone: Skeleton; pose: Pose; character: (typeof INSTRUCTORS)['tara'] }> = ({ bone, pose, character }) => {
  const { head } = bone;
  const side = bone.view === 'side';
  const closed = pose.eyes === 'closed';
  const eye = (x: number) =>
    closed ? (
      <path key={x} d={`M${x - 2.2},${-1} Q${x},${1.3} ${x + 2.2},${-1}`} stroke="#2b1b14" strokeWidth={1.2} fill="none" strokeLinecap="round" />
    ) : (
      <g key={x}>
        <ellipse cx={x} cy={-1} rx={1.7} ry={2.1} fill="#2b1b14" />
        <circle cx={x + 0.6} cy={-1.8} r={0.6} fill="#fff" />
      </g>
    );
  return (
    <g transform={`translate(${head.x} ${head.y}) rotate(${side ? bone.headAngle : bone.torsoAngle})`}>
      <circle r={13} fill={character.skin} />
      {/* hair cap */}
      {side ? (
        <path d="M-13,1 A13,13 0 0 1 8,-10 Q2,-6 -2,-2 Q-6,4 -13,3 Z" fill={character.hair} />
      ) : character.hairStyle === 'plait' ? (
        <path d="M-13.3,1 A13.3,13.3 0 0 1 13.3,1 Q12,-6 4,-8 Q-2,-4 -8,-5 Q-12,-2 -13.3,1 Z" fill={character.hair} />
      ) : (
        <path d="M-13.3,0 A13.3,13.3 0 0 1 13.3,0 Q10,-7 3,-6 Q-3,-9 -8,-5 Q-12,-4 -13.3,0 Z" fill={character.hair} />
      )}
      {side ? (
        <>
          {eye(6)}
          <path d="M12.6,1 Q14.6,2.6 12.4,4" stroke={character.skinShade} strokeWidth={1.2} fill="none" />
          <path d="M6,6 Q8.5,7.6 10.5,6" stroke="#7a3b2a" strokeWidth={1.2} fill="none" strokeLinecap="round" />
          <circle cx={1} cy={3} r={2.2} fill="#e98b7a" opacity={0.35} />
        </>
      ) : (
        <>
          {eye(-4.6)}
          {eye(4.6)}
          <circle cx={-7.5} cy={4} r={2.2} fill="#e98b7a" opacity={0.35} />
          <circle cx={7.5} cy={4} r={2.2} fill="#e98b7a" opacity={0.35} />
          <path d="M-3.6,5.2 Q0,8.4 3.6,5.2" stroke="#7a3b2a" strokeWidth={1.3} fill="none" strokeLinecap="round" />
        </>
      )}
    </g>
  );
};

export default InstructorFigure;
