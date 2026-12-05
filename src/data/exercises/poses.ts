// Pose library for the cartoon instructors (InstructorFigure.tsx).
// A pose is a handful of joint angles; `skeleton()` turns it into points in a
// 200 x 200 picture (ground at y = 170). Angles of limbs are absolute, in
// degrees measured from "straight down": 0 = down, 90 = toward screen-right,
// 180 = up, -90 = toward screen-left. The torso angle is measured from
// "straight up" (0 = upright, 90 = lying with the head to the right).
// Front view: aL/lL are the screen-left limbs. Side view: the figure faces
// screen-right and aL/lL are the far limbs (drawn behind, a shade darker).
// Pure and shared, so the poses are unit tested (exercises.test.ts).

export type Limb = [number, number];

export interface Pose {
  view: 'front' | 'side';
  /** Hip centre. */
  x: number;
  y: number;
  torso: number;
  /** Spine curve: +1 rounds the back up (cat), -1 lets the belly dip (cow). */
  arch?: number;
  /** Head tilt relative to the torso (+ = chin down / forward). */
  head?: number;
  aL: Limb;
  aR: Limb;
  lL: Limb;
  lR: Limb;
  fist?: boolean;
  eyes?: 'open' | 'closed';
}

export const GROUND_Y = 170;
export const RIG = { torso: 40, neck: 15, upperArm: 22, forearm: 20, thigh: 26, shin: 26, shoulder: 10, hip: 7 } as const;
const STAND_Y = GROUND_Y - RIG.thigh - RIG.shin - 3;

const stand = (over: Partial<Pose> = {}): Pose => ({
  view: 'front',
  x: 100,
  y: STAND_Y,
  torso: 0,
  aL: [-8, -5],
  aR: [8, 5],
  lL: [-4, -2],
  lR: [4, 2],
  ...over,
});
const side = (over: Partial<Pose> = {}): Pose => stand({ view: 'side', aL: [4, 6], aR: [-4, -2], lL: [-3, -2], lR: [3, 2], ...over });

const CHAMBER_FRONT: Limb = [-12, 15];
const CHAMBER_SIDE: Limb = [-40, 52];
const READY_LEGS = { lL: [-10, -6] as Limb, lR: [10, 6] as Limb };
const GUARD_LEGS = { y: STAND_Y + 4, lL: [-30, -30] as Limb, lR: [25, 15] as Limb };
const GUARD_ARMS = { aL: [20, 165] as Limb, aR: [40, 170] as Limb };

export const POSES: Record<string, Pose> = {
  /* ---------- warm-up, cool-down ---------- */
  stand: stand(),
  stand_breathe: stand({ eyes: 'closed' }),
  reach_up: stand({ aL: [-172, -176], aR: [172, 176] }),
  arms_side: stand({ aL: [-90, -90], aR: [90, 90] }),
  march_a: side({ lR: [70, 0], aR: [-30, 20], aL: [30, 40] }),
  march_b: side({ lL: [70, 0], aL: [-30, 20], aR: [30, 40] }),
  sit: { view: 'front', x: 100, y: 158, torso: 0, aL: [-25, -10], aR: [25, 10], lL: [-80, 75], lR: [80, -75] },
  sit_breathe: { view: 'front', x: 100, y: 158, torso: 0, aL: [-25, -10], aR: [25, 10], lL: [-80, 75], lR: [80, -75], eyes: 'closed' },

  /* ---------- yoga ---------- */
  namaste: stand({ aL: [-35, 120], aR: [35, -120] }),
  tree_low: stand({ lL: [-20, 30], aL: [-35, 120], aR: [35, -120] }),
  tree: stand({ lL: [-60, 70], aL: [-35, 120], aR: [35, -120] }),
  tree_branches: stand({ lL: [-60, 70], aL: [-160, -168], aR: [160, 168] }),
  tree_low_branches: stand({ lL: [-20, 30], aL: [-160, -168], aR: [160, 168] }),
  butterfly: { view: 'front', x: 100, y: 158, torso: 0, aL: [-25, -10], aR: [25, 10], lL: [-78, 62], lR: [78, -62] },
  butterfly_flap: { view: 'front', x: 100, y: 158, torso: 0, aL: [-22, -8], aR: [22, 8], lL: [-66, 62], lR: [66, -62] },
  prone: { view: 'side', x: 80, y: 163, torso: 90, aL: [-90, 90], aR: [-88, 88], lL: [-90, -90], lR: [-92, -90] },
  baby_cobra: { view: 'side', x: 80, y: 163, torso: 70, head: -10, aL: [2, 90], aR: [0, 90], lL: [-90, -90], lR: [-92, -90] },
  cobra: { view: 'side', x: 80, y: 163, torso: 55, head: -10, aL: [-8, 62], aR: [-10, 60], lL: [-90, -90], lR: [-92, -90] },
  tabletop: { view: 'side', x: 70, y: 141, torso: 66, aL: [2, 2], aR: [0, 0], lL: [2, -90], lR: [0, -90] },
  cat: { view: 'side', x: 70, y: 141, torso: 66, arch: 1, head: 30, aL: [2, 2], aR: [0, 0], lL: [2, -90], lR: [0, -90] },
  cow: { view: 'side', x: 70, y: 141, torso: 66, arch: -1, head: -20, aL: [2, 2], aR: [0, 0], lL: [2, -90], lR: [0, -90] },
  kneel_sit: { view: 'side', x: 70, y: 157, torso: 0, aL: [10, 40], aR: [8, 40], lL: [82, -92], lR: [80, -92] },
  child: { view: 'side', x: 70, y: 151, torso: 106, head: 10, eyes: 'closed', aL: [90, 92], aR: [88, 92], lL: [58, -96], lR: [56, -96] },
  child_arms_back: { view: 'side', x: 70, y: 151, torso: 106, head: 10, eyes: 'closed', aL: [-80, -88], aR: [-82, -90], lL: [58, -96], lR: [56, -96] },
  wide_stand: stand({ y: GROUND_Y - 3 - 2 * 26 * Math.cos((28 * Math.PI) / 180), lL: [-28, -28], lR: [28, 28] }),
  wide_arms: stand({ y: GROUND_Y - 3 - 2 * 26 * Math.cos((28 * Math.PI) / 180), lL: [-28, -28], lR: [28, 28], aL: [-90, -90], aR: [90, 90] }),
  triangle_low: stand({ y: GROUND_Y - 3 - 2 * 26 * Math.cos((28 * Math.PI) / 180), lL: [-28, -28], lR: [28, 28], torso: 25, aL: [-140, -140], aR: [30, 25] }),
  triangle: stand({ y: GROUND_Y - 3 - 2 * 26 * Math.cos((28 * Math.PI) / 180), lL: [-28, -28], lR: [28, 28], torso: 42, aL: [222, 222], aR: [42, 30] }),
  hook_lying: { view: 'side', x: 110, y: 163, torso: -90, aL: [90, 90], aR: [92, 90], lL: [140, 15], lR: [142, 15] },
  bridge_low: { view: 'side', x: 110, y: 154, torso: -103, aL: [90, 90], aR: [92, 90], lL: [137, 10], lR: [139, 10] },
  bridge: { view: 'side', x: 110, y: 145, torso: -114, aL: [90, 90], aR: [92, 90], lL: [133, 7], lR: [135, 7] },
  sit_long: { view: 'side', x: 60, y: 162, torso: 0, aL: [32, 80], aR: [30, 80], lL: [88, 90], lR: [90, 90] },
  sit_long_reach: { view: 'side', x: 60, y: 162, torso: 0, aL: [176, 178], aR: [174, 176], lL: [88, 90], lR: [90, 90] },
  forward_fold_low: { view: 'side', x: 60, y: 162, torso: 30, head: 10, aL: [52, 70], aR: [50, 70], lL: [88, 90], lR: [90, 90] },
  forward_fold: { view: 'side', x: 60, y: 162, torso: 50, head: 10, aL: [62, 45], aR: [60, 45], lL: [88, 90], lR: [90, 90] },
  corpse: { view: 'side', x: 100, y: 163, torso: -90, eyes: 'closed', aL: [82, 90], aR: [80, 90], lL: [88, 90], lR: [92, 90] },
  corpse_breath: { view: 'side', x: 100, y: 163, torso: -90, arch: -0.3, eyes: 'closed', aL: [82, 90], aR: [80, 90], lL: [88, 90], lR: [92, 90] },

  /* ---------- karate ---------- */
  attention: side(),
  bow: side({ torso: 25, head: 10, aL: [8, 8], aR: [6, 6] }),
  ready: stand({ ...READY_LEGS, fist: true, aL: [-15, 35], aR: [15, -35] }),
  ready_open: stand({ ...READY_LEGS, aL: [-10, -6], aR: [10, 6] }),
  guard: side({ ...GUARD_LEGS, ...GUARD_ARMS, fist: true }),
  guard_feet_together: side({ x: 110, fist: true, ...GUARD_ARMS, lL: [-5, 0], lR: [8, 0] }),
  guard_forward: side({ ...GUARD_LEGS, ...GUARD_ARMS, x: 120, fist: true }),
  guard_back: side({ ...GUARD_LEGS, ...GUARD_ARMS, x: 88, fist: true }),
  chamber: side({ fist: true, lL: [-12, -8], lR: [12, 8], aR: CHAMBER_SIDE, aL: [90, 90] }),
  punch: side({ fist: true, lL: [-12, -8], lR: [12, 8], aR: [90, 90], aL: CHAMBER_SIDE }),
  punch_slow: side({ fist: true, lL: [-12, -8], lR: [12, 8], aR: [60, 80], aL: CHAMBER_SIDE }),
  chamber_front: stand({ ...READY_LEGS, fist: true, aL: CHAMBER_FRONT, aR: [12, -15] }),
  upper_block: stand({ ...READY_LEGS, fist: true, aL: CHAMBER_FRONT, aR: [175, -78] }),
  upper_block_prep: stand({ ...READY_LEGS, fist: true, aL: CHAMBER_FRONT, aR: [-30, -150] }),
  lower_block: stand({ ...READY_LEGS, fist: true, aL: CHAMBER_FRONT, aR: [35, 30] }),
  lower_block_prep: stand({ ...READY_LEGS, fist: true, aL: CHAMBER_FRONT, aR: [-40, 175] }),
  middle_block: stand({ ...READY_LEGS, fist: true, aL: CHAMBER_FRONT, aR: [60, 175] }),
  middle_block_prep: stand({ ...READY_LEGS, fist: true, aL: CHAMBER_FRONT, aR: [-60, -100] }),
  knee_lift: side({ ...GUARD_ARMS, fist: true, lR: [70, 0], lL: [0, 0] }),
  kick_chamber: side({ ...GUARD_ARMS, fist: true, lR: [90, 5], lL: [0, 0], torso: -5 }),
  kick_low: side({ ...GUARD_ARMS, fist: true, lR: [55, 70], lL: [0, 0], torso: -6 }),
  kick: side({ ...GUARD_ARMS, fist: true, lR: [75, 82], lL: [0, 0], torso: -8 }),
  side_step: stand({ ...GUARD_ARMS, fist: true, x: 112, lL: [-14, -10], lR: [10, 6] }),

  /* ---------- yoga, added for the 50-episode classes ----------
   * Hip heights are worked out from the bone lengths so the feet reach the
   * floor (feet at y = GROUND_Y - 3); knees always bend forward (thigh
   * down-forward, shin down-back), never backward. */
  chair_low: side({ y: 117.5, torso: 12, lR: [25, -5], lL: [23, -5], aR: [90, 90], aL: [88, 88] }),
  chair: side({ y: 123, torso: 22, lR: [45, -10], lL: [43, -10], aR: [140, 145], aL: [138, 143] }),
  star: stand({ y: 119.9, lL: [-25, -25], lR: [25, 25], aL: [-120, -120], aR: [120, 120] }),
  warrior2_prep: stand({ y: 122, lL: [-30, -30], lR: [30, 30], aL: [-90, -90], aR: [90, 90] }),
  warrior2: stand({ y: 126.1, lL: [-40, -40], lR: [55, 0], aL: [-90, -90], aR: [90, 90] }),
  side_bend: stand({ torso: -14, aR: [-168, -152], aL: [-10, -4] }),
  side_bend_other: stand({ torso: 14, aL: [168, 152], aR: [10, 4] }),
  stork: side({ lR: [75, 0], lL: [0, 0], aR: [90, 90], aL: [88, 88] }),
  stork_low: side({ lR: [40, -10], lL: [0, 0], aR: [90, 90], aL: [88, 88] }),
  low_lunge_hands: side({ x: 90, y: 141, lR: [90, 0], lL: [-15, -90], aR: [55, 10], aL: [53, 10] }),
  low_lunge_reach: side({ x: 90, y: 141, lR: [90, 0], lL: [-15, -90], aR: [172, 176], aL: [170, 174] }),
  plank_knees: { view: 'side', x: 80, y: 141, torso: 66, aL: [4, 4], aR: [2, 2], lL: [-35, -90], lR: [-37, -90] },
  plank: { view: 'side', x: 80, y: 142.5, torso: 62, aL: [2, 2], aR: [0, 0], lL: [-62, -62], lR: [-63, -63] },
  boat_supported: { view: 'side', x: 70, y: 162, torso: -15, aL: [92, 92], aR: [90, 90], lL: [127, 35], lR: [125, 35] },
  boat: { view: 'side', x: 70, y: 162, torso: -25, aL: [92, 92], aR: [90, 90], lL: [132, 75], lR: [130, 75] },
  half_fold: side({ torso: 70, head: 5, aL: [12, 12], aR: [10, 10], lL: [-2, -2], lR: [2, 2] }),
  bee: { view: 'front', x: 100, y: 158, torso: 0, aL: [-120, 140], aR: [120, -140], lL: [-80, 75], lR: [80, -75], eyes: 'closed' },
  belly_hands: { view: 'front', x: 100, y: 158, torso: 0, aL: [-15, 65], aR: [15, -65], lL: [-80, 75], lR: [80, -75] },
  belly_hands_breathe: { view: 'front', x: 100, y: 158, torso: 0, arch: 0, aL: [-17, 63], aR: [17, -63], lL: [-80, 75], lR: [80, -75], eyes: 'closed' },
  arm_circle_front: stand({ aL: [-150, -150], aR: [150, 150] }),

  /* ---------- karate, added for the 50-episode classes ---------- */
  front_stance: side({ y: 122.6, x: 95, lR: [45, 0], lL: [-35, -35], ...GUARD_ARMS, fist: true }),
  front_stance_chamber: side({ y: 122.6, x: 95, lR: [45, 0], lL: [-35, -35], fist: true, aR: CHAMBER_SIDE, aL: CHAMBER_SIDE }),
  step_punch: side({ y: 122.6, x: 95, lR: [45, 0], lL: [-35, -35], fist: true, aR: [90, 90], aL: CHAMBER_SIDE }),
  reverse_punch: side({ y: 122.6, x: 95, lR: [45, 0], lL: [-35, -35], fist: true, aL: [90, 90], aR: CHAMBER_SIDE }),
  horse_stance: stand({ y: 126.2, lL: [-55, -5], lR: [55, 5], fist: true, aL: CHAMBER_FRONT, aR: [12, -15] }),
  horse_block: stand({ y: 126.2, lL: [-55, -5], lR: [55, 5], fist: true, aL: CHAMBER_FRONT, aR: [60, 175] }),
  back_stance: side({ y: 118.1, lL: [20, -20], lR: [35, 35], ...GUARD_ARMS, fist: true }),
  back_stance_block: side({ y: 118.1, lL: [20, -20], lR: [35, 35], fist: true, aR: [120, 175], aL: CHAMBER_SIDE }),
  knife_block_prep: stand({ ...READY_LEGS, aL: CHAMBER_FRONT, aR: [-60, -100] }),
  knife_block: stand({ ...READY_LEGS, aL: CHAMBER_FRONT, aR: [60, 175] }),
  side_knee: stand({ ...GUARD_ARMS, fist: true, torso: -6, lR: [80, -10], lL: [-2, -2] }),
  side_kick_low: stand({ ...GUARD_ARMS, fist: true, torso: -14, lR: [62, 66], lL: [-4, -4] }),
  crane: side({ lR: [80, 0], lL: [0, 0], aR: [150, 165], aL: [148, 163] }),
  stop_hand: side({ lL: [-10, -6], lR: [10, 6], aR: [90, 92], aL: [6, 6] }),
  calm_step_back: side({ x: 88, lL: [-18, -12], lR: [8, 4], aR: [60, 70], aL: [6, 6] }),
  ready_breathe: stand({ ...READY_LEGS, aL: [-10, -6], aR: [10, 6], eyes: 'closed' }),
};

export const POSE_IDS = Object.keys(POSES);
export const poseOf = (id: string): Pose => POSES[id] || POSES.stand;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpLimb = (a: Limb, b: Limb, t: number): Limb => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

/** In-between pose (the view, fists and eyes switch half way). */
export function lerpPose(a: Pose, b: Pose, t: number): Pose {
  const late = t >= 0.5 ? b : a;
  return {
    view: late.view,
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    torso: lerp(a.torso, b.torso, t),
    arch: lerp(a.arch || 0, b.arch || 0, t),
    head: lerp(a.head || 0, b.head || 0, t),
    aL: lerpLimb(a.aL, b.aL, t),
    aR: lerpLimb(a.aR, b.aR, t),
    lL: lerpLimb(a.lL, b.lL, t),
    lR: lerpLimb(a.lR, b.lR, t),
    fist: late.fist,
    eyes: late.eyes,
  };
}

export type Point = { x: number; y: number };
const rad = (deg: number) => (deg * Math.PI) / 180;
/** A segment of `len` from p at an absolute limb angle (0 = down). */
const limbTo = (p: Point, deg: number, len: number): Point => ({ x: p.x + Math.sin(rad(deg)) * len, y: p.y + Math.cos(rad(deg)) * len });

export interface Skeleton {
  view: 'front' | 'side';
  hip: Point;
  neck: Point;
  /** Control point of the spine curve (arch). */
  spine: Point;
  head: Point;
  headAngle: number;
  torsoAngle: number;
  shoulderL: Point;
  shoulderR: Point;
  elbowL: Point;
  elbowR: Point;
  handL: Point;
  handR: Point;
  hipL: Point;
  hipR: Point;
  kneeL: Point;
  kneeR: Point;
  footL: Point;
  footR: Point;
}

/** Joint positions of a pose (forward kinematics). */
export function skeleton(p: Pose): Skeleton {
  const t = rad(p.torso);
  const dir = { x: Math.sin(t), y: -Math.cos(t) };
  const perp = { x: Math.cos(t), y: Math.sin(t) }; // screen-right when upright
  const hip = { x: p.x, y: p.y };
  const neck = { x: hip.x + dir.x * RIG.torso, y: hip.y + dir.y * RIG.torso };
  // In side view (figure faces right) `perp` always points to the belly
  // (down when lying on the belly, up when lying on the back), so +arch
  // rounds the back away from it and -arch lets the belly side bulge.
  const bulge = p.view === 'side' ? (p.arch || 0) * 12 : 0;
  const spine = { x: (hip.x + neck.x) / 2 - perp.x * bulge, y: (hip.y + neck.y) / 2 - perp.y * bulge };
  const headDeg = p.torso + (p.view === 'side' ? (p.torso >= 0 ? 1 : -1) * (p.head || 0) : 0);
  const h = rad(headDeg);
  const head = { x: neck.x + Math.sin(h) * RIG.neck, y: neck.y - Math.cos(h) * RIG.neck };
  const shoulderAt = (sideSign: number) =>
    p.view === 'front'
      ? { x: neck.x + perp.x * RIG.shoulder * sideSign - dir.x * 4, y: neck.y + perp.y * RIG.shoulder * sideSign - dir.y * 4 }
      : { x: neck.x - dir.x * 4, y: neck.y - dir.y * 4 };
  const hipAt = (sideSign: number) =>
    p.view === 'front' ? { x: hip.x + perp.x * RIG.hip * sideSign, y: hip.y + perp.y * RIG.hip * sideSign } : { ...hip };
  const shoulderL = shoulderAt(-1);
  const shoulderR = shoulderAt(1);
  const elbowL = limbTo(shoulderL, p.aL[0], RIG.upperArm);
  const elbowR = limbTo(shoulderR, p.aR[0], RIG.upperArm);
  const hipL = hipAt(-1);
  const hipR = hipAt(1);
  const kneeL = limbTo(hipL, p.lL[0], RIG.thigh);
  const kneeR = limbTo(hipR, p.lR[0], RIG.thigh);
  return {
    view: p.view,
    hip,
    neck,
    spine,
    head,
    headAngle: headDeg,
    torsoAngle: p.torso,
    shoulderL,
    shoulderR,
    elbowL,
    elbowR,
    handL: limbTo(elbowL, p.aL[1], RIG.forearm),
    handR: limbTo(elbowR, p.aR[1], RIG.forearm),
    hipL,
    hipR,
    kneeL,
    kneeR,
    footL: limbTo(kneeL, p.lL[1], RIG.shin),
    footR: limbTo(kneeR, p.lR[1], RIG.shin),
  };
}
