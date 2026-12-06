// Skeletal animation for the 3D instructors.
//
// One humanoid skeleton (bone names below, the common Hips/Spine/Chest/… set
// so a Blender/Mixamo-style GLB with the same names can take its place) and
// one AnimationClip per step demo: start → action → end of motion.ts, sampled
// at CLIP_FPS into position + quaternion keyframes per bone. A clip depends
// only on the demo, never on the character, so Tara and Veer play the very
// same clip (retargeting by shared bone names) and a clip is made once per
// page and reused by every class and episode that uses that step.
//
// Bone frames: each bone sits on its joint; its +Y axis points down the bone
// (to the child joint) and its +Z toward the body's front, so a mesh hung on a
// bone (a foot, the head, a hand) faces the right way. Feet keep +Y along the
// shin's upward direction and +Z toward the toes.
//
// Pure maths + three's math classes: runs in Node for the tests
// (skeletalClip.test.ts checks that playing a clip back through the bone
// hierarchy lands every joint where motion.ts put it).
import * as THREE from 'three';
import { Body3D, JointName, LOOP_MS, bodyAt, bodyBetween } from '../../../data/exercises/motion';
import { poseOf } from '../../../data/exercises/poses';
import type { StepDemo } from '../../../data/exercises/types';

export const CLIP_FPS = 30;
/** How far the lower torso mesh reaches below the hip joint, and the upper one above the neck joint. */
export const TORSO_EXTRA = { lower: 0.08, upper: 0.02 } as const;

export const BONE_NAMES = [
  'Hips', 'Spine', 'Chest', 'Neck', 'Head',
  'UpperArmL', 'ForeArmL', 'HandL', 'UpperArmR', 'ForeArmR', 'HandR',
  'UpperLegL', 'LowerLegL', 'FootL', 'UpperLegR', 'LowerLegR', 'FootR',
] as const;
export type BoneName = (typeof BONE_NAMES)[number];

export const BONE_PARENT: Record<BoneName, BoneName | null> = {
  Hips: null,
  Spine: 'Hips',
  Chest: 'Spine',
  Neck: 'Chest',
  Head: 'Neck',
  UpperArmL: 'Chest',
  ForeArmL: 'UpperArmL',
  HandL: 'ForeArmL',
  UpperArmR: 'Chest',
  ForeArmR: 'UpperArmR',
  HandR: 'ForeArmR',
  UpperLegL: 'Hips',
  LowerLegL: 'UpperLegL',
  FootL: 'LowerLegL',
  UpperLegR: 'Hips',
  LowerLegR: 'UpperLegR',
  FootR: 'LowerLegR',
};

/** The motion.ts joint each bone sits on. */
export const BONE_JOINT: Record<BoneName, JointName | 'waist'> = {
  Hips: 'hip',
  Spine: 'hip',
  Chest: 'waist',
  Neck: 'neck',
  Head: 'head',
  UpperArmL: 'shoulderL',
  ForeArmL: 'elbowL',
  HandL: 'handL',
  UpperArmR: 'shoulderR',
  ForeArmR: 'elbowR',
  HandR: 'handR',
  UpperLegL: 'hipL',
  LowerLegL: 'kneeL',
  FootL: 'footL',
  UpperLegR: 'hipR',
  LowerLegR: 'kneeR',
  FootR: 'footR',
};

const V = (p: [number, number, number]) => new THREE.Vector3(p[0], p[1], p[2]);

/**
 * Orientation whose +Y is `up` and +Z is as close to `fwd` as possible. When
 * `up` nearly lines up with `fwd` (a punch straight ahead, shins flat on the
 * floor), the body's side direction decides instead, so the bone never flips.
 */
export function basis(up: THREE.Vector3, fwd: THREE.Vector3, lateral: THREE.Vector3): THREE.Quaternion {
  const y = up.clone().normalize();
  let z = fwd.clone().sub(y.clone().multiplyScalar(fwd.dot(y)));
  if (z.lengthSq() < 0.02) {
    // x along the body's side, z completes the frame.
    const x = lateral.clone().sub(y.clone().multiplyScalar(lateral.dot(y)));
    if (x.lengthSq() < 1e-6) x.set(1, 0, 0);
    x.normalize();
    z = new THREE.Vector3().crossVectors(x, y);
  }
  z.normalize();
  const x = new THREE.Vector3().crossVectors(y, z).normalize();
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
}

/** The waist point the two torso halves meet at (shows the cat/cow arch). */
export const waistOf = (j: Body3D['joints']) => V(j.spine).lerp(V(j.hip).lerp(V(j.neck), 0.5), 0.35);

export interface WorldFrames {
  pos: Record<BoneName, THREE.Vector3>;
  quat: Record<BoneName, THREE.Quaternion>;
  /** Torso halves vary a little in length as the spine arches: their meshes are scaled to fit. */
  lowerTorso: number;
  upperTorso: number;
  eyesClosed: boolean;
  fist: boolean;
}

export function worldFrames(b: Body3D): WorldFrames {
  const J = {} as Record<JointName | 'waist', THREE.Vector3>;
  for (const k of Object.keys(b.joints) as JointName[]) J[k] = V(b.joints[k]);
  J.waist = waistOf(b.joints);
  const fwd = V(b.forward);
  const lat = V(b.lateral);
  const dir = (a: JointName | 'waist', c: JointName | 'waist') => J[c].clone().sub(J[a]);
  const pos = {} as Record<BoneName, THREE.Vector3>;
  for (const n of BONE_NAMES) pos[n] = J[BONE_JOINT[n]].clone();
  const q = (up: THREE.Vector3) => basis(up, fwd, lat);
  const torsoUp = dir('hip', 'neck');
  const quat: Record<BoneName, THREE.Quaternion> = {
    Hips: q(torsoUp),
    Spine: q(dir('hip', 'waist')),
    Chest: q(dir('waist', 'neck')),
    Neck: q(dir('neck', 'head')),
    Head: q(dir('neck', 'head')),
    UpperArmL: q(dir('shoulderL', 'elbowL')),
    ForeArmL: q(dir('elbowL', 'handL')),
    HandL: q(dir('elbowL', 'handL')),
    UpperArmR: q(dir('shoulderR', 'elbowR')),
    ForeArmR: q(dir('elbowR', 'handR')),
    HandR: q(dir('elbowR', 'handR')),
    UpperLegL: q(dir('hipL', 'kneeL')),
    LowerLegL: q(dir('kneeL', 'footL')),
    FootL: q(dir('footL', 'kneeL')),
    UpperLegR: q(dir('hipR', 'kneeR')),
    LowerLegR: q(dir('kneeR', 'footR')),
    FootR: q(dir('footR', 'kneeR')),
  };
  return {
    pos,
    quat,
    lowerTorso: dir('hip', 'waist').length(),
    upperTorso: dir('waist', 'neck').length(),
    eyesClosed: b.eyesClosed,
    fist: b.fist,
  };
}

/** Each bone's transform relative to its parent (what a skeleton stores). */
export function localFrames(w: WorldFrames): { pos: Record<BoneName, THREE.Vector3>; quat: Record<BoneName, THREE.Quaternion> } {
  const pos = {} as Record<BoneName, THREE.Vector3>;
  const quat = {} as Record<BoneName, THREE.Quaternion>;
  for (const n of BONE_NAMES) {
    const parent = BONE_PARENT[n];
    if (!parent) {
      pos[n] = w.pos[n].clone();
      quat[n] = w.quat[n].clone();
      continue;
    }
    const inv = w.quat[parent].clone().invert();
    pos[n] = w.pos[n].clone().sub(w.pos[parent]).applyQuaternion(inv);
    quat[n] = inv.multiply(w.quat[n]);
  }
  return { pos, quat };
}

/** Forward kinematics: world positions of the bones from local transforms (used by the tests). */
export function forwardKinematics(local: ReturnType<typeof localFrames>): Record<BoneName, THREE.Vector3> {
  const wPos = {} as Record<BoneName, THREE.Vector3>;
  const wQuat = {} as Record<BoneName, THREE.Quaternion>;
  for (const n of BONE_NAMES) {
    const parent = BONE_PARENT[n];
    if (!parent) {
      wPos[n] = local.pos[n].clone();
      wQuat[n] = local.quat[n].clone();
    } else {
      wPos[n] = local.pos[n].clone().applyQuaternion(wQuat[parent]).add(wPos[parent]);
      wQuat[n] = wQuat[parent].clone().multiply(local.quat[n]);
    }
  }
  return wPos;
}

export interface TrackData {
  name: string;
  kind: 'vector' | 'quaternion';
  times: number[];
  values: number[];
  discrete?: boolean;
}
export interface ClipData {
  /** Same id as the catalogue's animation asset (clipIdFor in catalogue.ts). */
  name: string;
  duration: number;
  tracks: TrackData[];
}

export const clipName = (demo: StepDemo, still = false) => `clip:${demo.start}>${demo.action}>${demo.end}${still ? ':still' : ''}`;

/**
 * Keyframes for one step demo. `still` (reduced motion) is a single held frame
 * of the end pose. Quaternions are kept on the same hemisphere frame to frame,
 * so interpolation always takes the short way round.
 */
export function clipData(demo: StepDemo, still = false): ClipData {
  const frames = still ? 1 : Math.round((LOOP_MS / 1000) * CLIP_FPS) + 1;
  const times: number[] = [];
  const pos: Record<string, number[]> = {};
  const quat: Record<string, number[]> = {};
  const extra: Record<string, number[]> = { 'LowerTorso.scale': [], 'UpperTorso.scale': [], 'Eyes.scale': [], 'Lids.scale': [], 'FistL.scale': [], 'FistR.scale': [] };
  for (const n of BONE_NAMES) {
    pos[n] = [];
    quat[n] = [];
  }
  const prev = {} as Record<BoneName, THREE.Quaternion>;
  for (let f = 0; f < frames; f++) {
    const t = still ? 0 : Math.min(LOOP_MS, (f * 1000) / CLIP_FPS);
    times.push(t / 1000);
    const body = still ? bodyBetween(poseOf(demo.end), poseOf(demo.end), 1) : bodyAt(demo, t === LOOP_MS ? 0 : t);
    const w = worldFrames(body);
    const l = localFrames(w);
    for (const n of BONE_NAMES) {
      const qn = l.quat[n];
      if (prev[n] && prev[n].dot(qn) < 0) qn.set(-qn.x, -qn.y, -qn.z, -qn.w);
      prev[n] = qn;
      pos[n].push(l.pos[n].x, l.pos[n].y, l.pos[n].z);
      quat[n].push(qn.x, qn.y, qn.z, qn.w);
    }
    // The torso meshes start a little below the hips / end a little above the shoulders line.
    extra['LowerTorso.scale'].push(1, w.lowerTorso + TORSO_EXTRA.lower, 1);
    extra['UpperTorso.scale'].push(1, w.upperTorso + TORSO_EXTRA.upper, 1);
    const open = w.eyesClosed ? 0.0001 : 1;
    extra['Eyes.scale'].push(open, open, open);
    const lid = w.eyesClosed ? 1 : 0.0001;
    extra['Lids.scale'].push(lid, lid, lid);
    const fist = w.fist ? 1.1 : 1;
    extra['FistL.scale'].push(fist, fist, fist);
    extra['FistR.scale'].push(fist, fist, fist);
  }
  const tracks: TrackData[] = [];
  for (const n of BONE_NAMES) {
    tracks.push({ name: `${n}.position`, kind: 'vector', times, values: pos[n] });
    tracks.push({ name: `${n}.quaternion`, kind: 'quaternion', times, values: quat[n] });
  }
  for (const [name, values] of Object.entries(extra)) {
    tracks.push({ name, kind: 'vector', times, values, discrete: name === 'Eyes.scale' || name === 'Lids.scale' });
  }
  return { name: clipName(demo, still), duration: still ? 0 : LOOP_MS / 1000, tracks };
}

const clips = new Map<string, THREE.AnimationClip>();

/** The three.js AnimationClip for a step (made once per page, shared by both instructors). */
export function clipFor(demo: StepDemo, still = false): THREE.AnimationClip {
  const name = clipName(demo, still);
  let clip = clips.get(name);
  if (!clip) {
    const data = clipData(demo, still);
    clip = new THREE.AnimationClip(
      data.name,
      data.duration || 0.001,
      data.tracks.map((t) => {
        const Track = t.kind === 'quaternion' ? THREE.QuaternionKeyframeTrack : THREE.VectorKeyframeTrack;
        return new Track(t.name, t.times, t.values, t.discrete ? THREE.InterpolateDiscrete : undefined);
      }),
    );
    clips.set(name, clip);
    if (clips.size > 200) clips.delete(clips.keys().next().value as string);
  }
  return clip;
}

/** Number of clips built so far on this page (shared cache; for diagnostics/tests). */
export const clipCacheSize = () => clips.size;
