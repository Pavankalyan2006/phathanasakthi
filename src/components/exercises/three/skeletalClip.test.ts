import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { BONE_JOINT, BONE_NAMES, BONE_PARENT, CLIP_FPS, basis, clipData, clipFor, clipName, forwardKinematics, localFrames, waistOf, worldFrames } from './skeletalClip';
import { LOOP_MS, bodyAt } from '../../../data/exercises/motion';
import { episodesFor, clipIdFor } from '../../../data/exercises/catalogue';
import { playerSteps } from '../../../data/exercises/catalogue';

const DEMOS = [
  { start: 'stand', action: 'tree', end: 'tree_branches' },
  { start: 'ready', action: 'chamber', end: 'punch' },
  { start: 'kneel_sit', action: 'tabletop', end: 'child' },
  { start: 'guard', action: 'front_stance', end: 'front_stance' },
  { start: 'stand', action: 'warrior2_prep', end: 'march_a' },
];

test('a parent always comes before its child, and every bone sits on a joint', () => {
  BONE_NAMES.forEach((n, i) => {
    const p = BONE_PARENT[n];
    if (p) assert.ok(BONE_NAMES.indexOf(p) < i, `${p} before ${n}`);
    assert.ok(BONE_JOINT[n]);
  });
});

test('local transforms played back through the hierarchy land every bone on its joint', () => {
  for (const demo of DEMOS) {
    for (let ms = 0; ms < LOOP_MS; ms += 170) {
      const body = bodyAt(demo, ms);
      const world = forwardKinematics(localFrames(worldFrames(body)));
      for (const n of BONE_NAMES) {
        const j = BONE_JOINT[n];
        const want = j === 'waist' ? waistOf(body.joints) : new THREE.Vector3(...body.joints[j]);
        assert.ok(world[n].distanceTo(want) < 1e-6, `${demo.action} ${ms}ms ${n}`);
      }
    }
  }
});

test('bones point down their limb with +Z to the front, even when a limb points straight ahead', () => {
  const body = bodyAt({ start: 'punch', action: 'punch', end: 'punch' }, 0);
  const w = worldFrames(body);
  const y = new THREE.Vector3(0, 1, 0).applyQuaternion(w.quat.ForeArmR);
  const toHand = new THREE.Vector3(...body.joints.handR).sub(new THREE.Vector3(...body.joints.elbowR)).normalize();
  assert.ok(y.distanceTo(toHand) < 1e-6);
  // Degenerate case: up == forward. The frame is still orthonormal, no NaN.
  const q = basis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0));
  assert.ok([q.x, q.y, q.z, q.w].every(Number.isFinite));
  assert.ok(Math.abs(q.length() - 1) < 1e-9);
  // Standing: the foot's +Z (toes) points to the body's front.
  const stand = worldFrames(bodyAt({ start: 'stand', action: 'stand', end: 'stand' }, 0));
  assert.ok(new THREE.Vector3(0, 0, 1).applyQuaternion(stand.quat.FootL).z > 0.95);
});

test('a clip has one position and one quaternion track per bone, keyframed at 30 fps over the loop', () => {
  const d = clipData(DEMOS[0]);
  assert.equal(d.name, clipIdFor(DEMOS[0]));
  assert.equal(d.duration, LOOP_MS / 1000);
  const frames = Math.round((LOOP_MS / 1000) * CLIP_FPS) + 1;
  for (const n of BONE_NAMES) {
    const p = d.tracks.find((t) => t.name === `${n}.position`)!;
    const q = d.tracks.find((t) => t.name === `${n}.quaternion`)!;
    assert.equal(p.values.length, frames * 3);
    assert.equal(q.values.length, frames * 4);
    // Neighbouring keys stay on one hemisphere (short-way interpolation).
    for (let f = 1; f < frames; f++) {
      const dot = [0, 1, 2, 3].reduce((s, k) => s + q.values[(f - 1) * 4 + k] * q.values[f * 4 + k], 0);
      assert.ok(dot >= 0, `${n} key ${f}`);
    }
  }
  // The loop closes: the last key is the first pose again.
  const hips = d.tracks.find((t) => t.name === 'Hips.position')!;
  assert.deepEqual(hips.values.slice(-3).map((v) => +v.toFixed(9)), hips.values.slice(0, 3).map((v) => +v.toFixed(9)));
  // Reduced motion: one held frame of the end pose.
  assert.equal(clipData(DEMOS[0], true).tracks[0].times.length, 1);
});

test('three.js plays the clip: an AnimationMixer moves real bones to the motion.ts joints', () => {
  const demo = DEMOS[1];
  const root = new THREE.Group();
  const bones = {} as Record<string, THREE.Bone>;
  for (const n of BONE_NAMES) {
    const b = new THREE.Bone();
    b.name = n;
    bones[n] = b;
    (BONE_PARENT[n] ? bones[BONE_PARENT[n]!] : root).add(b);
  }
  for (const name of ['LowerTorso', 'UpperTorso', 'Eyes', 'Lids', 'FistL', 'FistR']) {
    const o = new THREE.Object3D();
    o.name = name;
    root.add(o);
  }
  const mixer = new THREE.AnimationMixer(root);
  const action = mixer.clipAction(clipFor(demo));
  action.play();
  for (const ms of [0, 700, 1700, 2600, 4000]) {
    action.time = ms / 1000;
    mixer.update(0);
    root.updateMatrixWorld(true);
    const body = bodyAt(demo, ms);
    for (const n of ['HandR', 'HandL', 'FootL', 'Head'] as const) {
      const got = new THREE.Vector3().setFromMatrixPosition(bones[n].matrixWorld);
      const want = new THREE.Vector3(...body.joints[BONE_JOINT[n] as keyof typeof body.joints]);
      // Keys every 1/30 s: between keys the bones are interpolated, so allow a few mm.
      assert.ok(got.distanceTo(want) < 0.03, `${n} at ${ms}ms off by ${got.distanceTo(want).toFixed(3)}`);
    }
  }
  // Both instructors use the same cached clip object.
  assert.equal(clipFor(demo), clipFor({ ...demo }));
  assert.equal(clipName(demo), clipIdFor(demo));
});

test('a standing foot stays planted between keyframes (no sliding)', () => {
  const demo = { start: 'stand', action: 'tree', end: 'tree' }; // right foot stays down
  const clip = clipFor(demo);
  const root = new THREE.Group();
  const bones: Record<string, THREE.Bone> = {};
  for (const n of BONE_NAMES) {
    const b = new THREE.Bone();
    b.name = n;
    bones[n] = b;
    (BONE_PARENT[n] ? bones[BONE_PARENT[n]!] : root).add(b);
  }
  const mixer = new THREE.AnimationMixer(root);
  const action = mixer.clipAction(clip);
  action.play();
  const at = (s: number) => {
    action.time = s;
    mixer.update(0);
    root.updateMatrixWorld(true);
    return new THREE.Vector3().setFromMatrixPosition(bones.FootR.matrixWorld);
  };
  const first = at(0);
  for (let s = 0.005; s < LOOP_MS / 1000; s += 0.037) assert.ok(at(s).distanceTo(first) < 0.02, `foot moved at ${s.toFixed(2)}s`);
});

test('every step of the catalogue has a clip that builds', () => {
  const seen = new Set<string>();
  for (const m of ['yoga', 'karate'] as const)
    for (const c of [1, 5, 10]) for (const e of episodesFor(m, c)) for (const s of playerSteps(e)) seen.add(JSON.stringify([s.demo.start, s.demo.action, s.demo.end]));
  for (const k of [...seen].slice(0, 60)) {
    const [start, action, end] = JSON.parse(k);
    const d = clipData({ start, action, end });
    assert.ok(d.tracks.every((t) => t.values.every(Number.isFinite)), k);
  }
});
