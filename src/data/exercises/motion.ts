// Shared movement timeline and 3D joint positions for the instructors.
// The same pose library (poses.ts) drives both the flat SVG cartoon
// (InstructorFigure.tsx) and the 3D figure (three/Instructor3D.tsx), so a
// step always shows the same movement in either view. Pure and unit tested
// (motion.test.ts): bone lengths, ground contact and finite numbers for
// every pose.
import { GROUND_Y, Pose, RIG, lerpPose, poseOf, skeleton } from './poses';
import type { StepDemo } from './types';

export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Phases of one loop, in ms: hold start, move to action, hold, move to end, hold, back to start. */
export const PHASES = [700, 1000, 900, 700, 1100, 700];
export const LOOP_MS = PHASES.reduce((a, b) => a + b, 0);

/**
 * The parts of one step's movement, as the player's timeline names them:
 * start position → get ready → halfway → main move → into the final pose →
 * final pose → slowly back. [from, to) in ms of the loop.
 */
export const TIMELINE_PHASES = (() => {
  const [hold0, move1, hold1, move2, hold2] = PHASES;
  const a = hold0;
  const b = a + move1;
  const c = b + hold1;
  const d = c + move2;
  const e = d + hold2;
  return [
    { id: 'start', from: 0, to: a },
    { id: 'prepare', from: a, to: a + move1 / 2 },
    { id: 'halfway', from: a + move1 / 2, to: b },
    { id: 'main', from: b, to: c },
    { id: 'toFinal', from: c, to: d },
    { id: 'final', from: d, to: e },
    { id: 'return', from: e, to: LOOP_MS },
  ] as const;
})();
export type TimelinePhaseId = (typeof TIMELINE_PHASES)[number]['id'];
export const timelinePhaseAt = (ms: number): number => {
  const t = ((ms % LOOP_MS) + LOOP_MS) % LOOP_MS;
  const i = TIMELINE_PHASES.findIndex((p) => t >= p.from && t < p.to);
  return i < 0 ? TIMELINE_PHASES.length - 1 : i;
};

export interface Moment {
  /** The two key poses this moment sits between, and how far along (eased). */
  from: Pose;
  to: Pose;
  k: number;
  /** 0-1: how much the main action is happening (for arrows and highlights). */
  moving: number;
  /** Which phase of the loop (0-5). */
  phase: number;
}

/** Where a step's loop is at `ms` (any number of loops in). */
export function momentAt(demo: StepDemo, ms: number): Moment {
  const s = poseOf(demo.start);
  const a = poseOf(demo.action);
  const e = poseOf(demo.end);
  let t = ((ms % LOOP_MS) + LOOP_MS) % LOOP_MS;
  const segs: [Pose, Pose][] = [[s, s], [s, a], [a, a], [a, e], [e, e], [e, s]];
  for (let i = 0; i < PHASES.length; i++) {
    if (t < PHASES[i]) {
      const k = ease(t / PHASES[i]);
      return { from: segs[i][0], to: segs[i][1], k, moving: i === 1 || i === 2 ? 1 : i === 3 ? 1 - k : 0, phase: i };
    }
    t -= PHASES[i];
  }
  return { from: e, to: e, k: 1, moving: 0, phase: 5 };
}

/** The flat (2D) pose at `ms` — what the SVG cartoon draws. */
export function poseAt(demo: StepDemo, ms: number): { pose: Pose; moving: number } {
  const m = momentAt(demo, ms);
  return { pose: lerpPose(m.from, m.to, m.k), moving: m.moving };
}

/* ------------------------------------------------------------------ 3D --- */

export type Vec3 = [number, number, number];

export const JOINTS = [
  'hip', 'spine', 'neck', 'head',
  'shoulderL', 'elbowL', 'handL', 'shoulderR', 'elbowR', 'handR',
  'hipL', 'kneeL', 'footL', 'hipR', 'kneeR', 'footR',
] as const;
export type JointName = (typeof JOINTS)[number];

/** A pose in 3D: joint positions plus the body's facing directions (unit vectors). */
export interface Body3D {
  joints: Record<JointName, Vec3>;
  /** Belly / chest direction (where the face and toes point when upright). */
  forward: Vec3;
  /** Toward the figure's screen-right side in front view (shoulder line). */
  lateral: Vec3;
  eyesClosed: boolean;
  fist: boolean;
}

/** 2D picture units → metres-ish 3D units (the torso is 1 unit long). */
export const SCALE = 1 / RIG.torso;
/** Standing feet are this far above the 2D ground line; the 3D floor sits there. */
const FLOOR_Y = GROUND_Y - 3;
const SHOULDER_DEPTH = RIG.shoulder * SCALE;
const HIP_DEPTH = RIG.hip * SCALE;

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a: Vec3, k: number): Vec3 => [a[0] * k, a[1] * k, a[2] * k];
export const length3 = (a: Vec3) => Math.hypot(a[0], a[1], a[2]);
const norm = (a: Vec3): Vec3 => {
  const l = length3(a);
  return l > 1e-9 ? mul(a, 1 / l) : [0, 1, 0];
};
const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => add(a, mul(sub(b, a), t));

/**
 * A 2D pose as a 3D body. Front-view poses stand in the picture plane facing
 * the viewer (+Z). Side-view poses face +X (screen-right, as drawn) with the
 * far limbs (aL/lL) behind (-Z) and the near ones in front (+Z), so the 3D
 * camera can walk around a side pose and see both arms and legs.
 */
export function body3D(p: Pose): Body3D {
  const k = skeleton(p);
  const side = p.view === 'side';
  const at = (pt: { x: number; y: number }, depth = 0): Vec3 => [(pt.x - 100) * SCALE, (FLOOR_Y - pt.y) * SCALE, depth];
  const t = (p.torso * Math.PI) / 180;
  // In skeleton(): perp = (cos t, sin t) in picture coordinates (y down).
  const perp: Vec3 = [Math.cos(t), -Math.sin(t), 0];
  const forward: Vec3 = side ? perp : [0, 0, 1];
  const lateral: Vec3 = side ? [0, 0, 1] : perp;
  const dS = side ? SHOULDER_DEPTH : 0;
  const dH = side ? HIP_DEPTH : 0;
  const joints: Record<JointName, Vec3> = {
      hip: at(k.hip),
      spine: at(k.spine),
      neck: at(k.neck),
      head: at(k.head),
      shoulderL: at(k.shoulderL, -dS),
      elbowL: at(k.elbowL, -dS),
      handL: at(k.handL, -dS),
      shoulderR: at(k.shoulderR, dS),
      elbowR: at(k.elbowR, dS),
      handR: at(k.handR, dS),
      hipL: at(k.hipL, -dH),
      kneeL: at(k.kneeL, -dH),
      footL: at(k.footL, -dH),
      hipR: at(k.hipR, dH),
      kneeR: at(k.kneeR, dH),
      footR: at(k.footR, dH),
  };
  if (!side) clearOfBody(joints, lateral);
  onTheFloor(joints, p.view);
  return {
    joints,
    forward,
    lateral,
    eyesClosed: p.eyes === 'closed',
    fist: !!p.fist,
  };
}

/**
 * Lowest height each joint may reach (its centre), so feet, knees and hands
 * rest on the floor and the head stays above it. The flat drawings use
 * "lower on the screen" for "nearer to you" (feet tucked in front in
 * butterfly, palms beside the chest in cobra); in 3D a joint that would go
 * under the floor is lifted to it and swung forward instead, keeping its bone
 * length, and everything below it in the chain moves with it.
 */
export const FLOOR_MIN: Partial<Record<JointName, number>> = {
  footL: 0, footR: 0, kneeL: 0.02, kneeR: 0.02, handL: 0, handR: 0, elbowL: 0.03, elbowR: 0.03, head: 0.22,
};
const CHAINS: JointName[][] = [
  ['neck', 'head'],
  ['shoulderL', 'elbowL', 'handL'],
  ['shoulderR', 'elbowR', 'handR'],
  ['hipL', 'kneeL', 'footL'],
  ['hipR', 'kneeR', 'footR'],
];

function onTheFloor(joints: Record<JointName, Vec3>, view: 'front' | 'side'): void {
  for (const chain of CHAINS) {
    for (let i = 1; i < chain.length; i++) {
      const parent = joints[chain[i - 1]];
      const child = joints[chain[i]];
      const min = FLOOR_MIN[chain[i]] ?? -Infinity;
      if (child[1] >= min) continue;
      const len = length3(sub(child, parent));
      const dy = Math.max(-len, Math.min(len, min - parent[1]));
      const flat = Math.sqrt(Math.max(0, len * len - dy * dy));
      let next: Vec3;
      if (view === 'front') {
        // Keep the sideways (x) reach; the rest goes forward, toward the viewer (+z).
        const dx = Math.max(-flat, Math.min(flat, child[0] - parent[0]));
        next = [parent[0] + dx, parent[1] + dy, parent[2] + Math.sqrt(Math.max(0, flat * flat - dx * dx))];
      } else {
        // Side view: keep the left/right depth (z); reach along the facing axis (x).
        const dz = child[2] - parent[2];
        const along = Math.sqrt(Math.max(0, flat * flat - dz * dz));
        const sign = child[0] - parent[0] < 0 ? -1 : 1;
        next = [parent[0] + sign * along, parent[1] + dy, parent[2] + dz];
      }
      const shift = sub(next, child);
      for (let j = i; j < chain.length; j++) joints[chain[j]] = add(joints[chain[j]], shift);
    }
  }
}

/**
 * Front-view drawings put hands "on" the body (namaste at the chest, fists
 * at the hips in karate): flat, that reads as in front of it; in 3D it is
 * inside it. Elbows and hands that fall within the torso's outline are
 * brought forward of the chest, keeping each bone's length.
 */
export const BODY_CLEAR = { halfWidth: 0.3, elbow: 0.2, hand: 0.27, hipSide: 0.38 } as const;

function clearOfBody(joints: Record<JointName, Vec3>, lateral: Vec3): void {
  const hip = joints.hip;
  const axis = sub(joints.neck, hip);
  const axisLen = length3(axis);
  const up = mul(axis, 1 / axisLen);
  const alongOf = (p: Vec3) => {
    const rel = sub(p, hip);
    return rel[0] * up[0] + rel[1] * up[1] + rel[2] * up[2];
  };
  const acrossOf = (p: Vec3) => {
    const rel = sub(p, hip);
    return rel[0] * lateral[0] + rel[1] * lateral[1] + rel[2] * lateral[2];
  };
  // 1 well inside the torso's outline, easing to 0 over its last 0.1 — so a
  // hand moving across the edge glides forward instead of jumping.
  const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
  const depth = (p: Vec3) => {
    const along = alongOf(p);
    return (
      clamp01((BODY_CLEAR.halfWidth - Math.abs(acrossOf(p))) / 0.1) *
      clamp01((along + 0.25) / 0.1) *
      clamp01((axisLen + 0.05 - along) / 0.1)
    );
  };
  const inside = (p: Vec3, zMin: number) => depth(p) > 0 && p[2] < zMin * depth(p);
  for (const side of ['L', 'R'] as const) {
    const S = joints[`shoulder${side}`];
    const E = joints[`elbow${side}`];
    const H = joints[`hand${side}`];
    const l1 = length3(sub(E, S));
    const l2 = length3(sub(H, E));
    if (inside(H, BODY_CLEAR.hand)) {
      // Two-bone reach: the hand goes to the same spot, just in front of the
      // chest (namaste palms still meet), or beside the hip at waist height
      // (a karate chamber: fists rest at the sides); the elbow bends out the
      // way it was.
      const across = acrossOf(H);
      const sideSign = side === 'L' ? -1 : 1;
      const f = depth(H);
      const besideHip = add(H, mul(lateral, (sideSign * BODY_CLEAR.hipSide - across) * f));
      const inFront: Vec3 = [H[0], H[1], Math.max(H[2], BODY_CLEAR.hand * f)];
      // Hip height → beside the hip; chest height → in front; blended between.
      const w = Math.max(0, Math.min(1, (alongOf(H) - 0.1) / 0.35));
      let T: Vec3 = lerp3(besideHip, inFront, w);
      let toT = sub(T, S);
      let c = length3(toT);
      const reach = (l1 + l2) * 0.999;
      if (c > reach) {
        T = add(S, mul(toT, reach / c));
        toT = sub(T, S);
        c = reach;
      }
      const u = mul(toT, 1 / c);
      const e0 = sub(E, S);
      let v = sub(e0, mul(u, e0[0] * u[0] + e0[1] * u[1] + e0[2] * u[2]));
      if (length3(v) < 1e-6) v = [0, -1, 0];
      v = mul(v, 1 / length3(v));
      const cosA = Math.max(-1, Math.min(1, (l1 * l1 + c * c - l2 * l2) / (2 * l1 * c)));
      const elbow = add(S, add(mul(u, l1 * cosA), mul(v, l1 * Math.sqrt(1 - cosA * cosA))));
      joints[`elbow${side}`] = elbow;
      joints[`hand${side}`] = add(elbow, mul(norm(sub(T, elbow)), l2));
    } else if (inside(E, BODY_CLEAR.elbow)) {
      // Elbow alone inside: swing the upper arm forward, the forearm follows.
      const d = sub(E, S);
      const dz = Math.min(l1, BODY_CLEAR.elbow * depth(E) - S[2]);
      const flatNow = Math.hypot(d[0], d[1]);
      const k = flatNow > 1e-9 ? Math.sqrt(Math.max(0, l1 * l1 - dz * dz)) / flatNow : 0;
      const next: Vec3 = [S[0] + d[0] * k, S[1] + d[1] * k, S[2] + dz];
      const shift = sub(next, E);
      joints[`elbow${side}`] = next;
      joints[`hand${side}`] = add(H, shift);
    }
  }
}

/** Parent of each joint and the bone length to it (the FK chains from the hip). */
const BONES: [JointName, JointName, number][] = [
  ['hip', 'neck', RIG.torso],
  ['neck', 'head', RIG.neck],
  ['shoulderL', 'elbowL', RIG.upperArm],
  ['elbowL', 'handL', RIG.forearm],
  ['shoulderR', 'elbowR', RIG.upperArm],
  ['elbowR', 'handR', RIG.forearm],
  ['hipL', 'kneeL', RIG.thigh],
  ['kneeL', 'footL', RIG.shin],
  ['hipR', 'kneeR', RIG.thigh],
  ['kneeR', 'footR', RIG.shin],
].map(([a, b, l]) => [a as JointName, b as JointName, (l as number) * SCALE]);
export const BONE_LENGTHS = BONES;

/**
 * The 3D body between two key poses. Same view: the joint angles are blended
 * (limbs sweep round in arcs, like the cartoon). A front ↔ side change: the
 * joint positions are blended and every bone is put back to its true length,
 * so limbs never stretch, shrink or come apart while the body turns.
 */
export function bodyBetween(a: Pose, b: Pose, k: number): Body3D {
  if (a.view === b.view || k <= 0 || k >= 1) return body3D(k >= 1 ? b : k <= 0 ? a : lerpPose(a, b, k));
  const A = body3D(a);
  const B = body3D(b);
  const joints = {} as Record<JointName, Vec3>;
  for (const j of JOINTS) joints[j] = lerp3(A.joints[j], B.joints[j], k);
  for (const [parent, child, len] of BONES) {
    joints[child] = add(joints[parent], mul(norm(sub(joints[child], joints[parent])), len));
  }
  const late = k >= 0.5 ? B : A;
  onTheFloor(joints, late === B ? b.view : a.view);
  return {
    joints,
    forward: norm(lerp3(A.forward, B.forward, k)),
    lateral: norm(lerp3(A.lateral, B.lateral, k)),
    eyesClosed: late.eyesClosed,
    fist: late.fist,
  };
}

/** The 3D body of a step at `ms`. */
export function bodyAt(demo: StepDemo, ms: number): Body3D & { moving: number } {
  const m = momentAt(demo, ms);
  return { ...bodyBetween(m.from, m.to, m.k), moving: m.moving };
}

/** Box around every joint of a step's three key poses (for camera framing). */
export function demoBounds(demo: StepDemo): { min: Vec3; max: Vec3 } {
  const min: Vec3 = [Infinity, Infinity, Infinity];
  const max: Vec3 = [-Infinity, -Infinity, -Infinity];
  for (const id of [demo.start, demo.action, demo.end]) {
    const b = body3D(poseOf(id));
    for (const j of JOINTS) {
      for (let i = 0; i < 3; i++) {
        min[i] = Math.min(min[i], b.joints[j][i]);
        max[i] = Math.max(max[i], b.joints[j][i]);
      }
    }
  }
  return { min, max };
}
