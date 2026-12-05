import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BONE_LENGTHS, FLOOR_MIN, JOINTS, LOOP_MS, PHASES, body3D, bodyAt, bodyBetween, demoBounds, length3, momentAt, poseAt } from './motion';
import { POSES, POSE_IDS, poseOf } from './poses';
import { buildEpisodes } from './catalogue';

const close = (a: number, b: number, eps = 1e-6) => Math.abs(a - b) < eps;
const dist = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

test('every pose becomes a finite 3D body with true bone lengths', () => {
  for (const id of POSE_IDS) {
    const b = body3D(POSES[id]);
    for (const j of JOINTS) assert.ok(b.joints[j].every(Number.isFinite), `${id}.${j} finite`);
    for (const [parent, child, len] of BONE_LENGTHS) {
      assert.ok(close(dist(b.joints[parent], b.joints[child]), len, 1e-9), `${id}: ${parent}→${child} is ${len}`);
    }
    assert.ok(close(length3(b.forward), 1) && close(length3(b.lateral), 1), `${id}: unit directions`);
  }
});

test('no pose puts a foot, knee, hand or the head under the floor', () => {
  for (const id of POSE_IDS) {
    const b = body3D(POSES[id]);
    for (const [j, min] of Object.entries(FLOOR_MIN) as [keyof typeof b.joints, number][]) {
      assert.ok(b.joints[j][1] >= min - 1e-9, `${id}: ${j} at y=${b.joints[j][1].toFixed(3)} is below the floor`);
    }
    assert.ok(b.joints.hip[1] > 0, `${id}: hips above the floor`);
  }
});

test('standing feet rest on the floor (y = 0) and side poses put far limbs behind', () => {
  const s = body3D(POSES.stand);
  assert.ok(Math.abs(s.joints.footL[1]) < 0.02 && Math.abs(s.joints.footR[1]) < 0.02);
  assert.deepEqual(s.forward, [0, 0, 1]);
  const side = POSE_IDS.find((id) => POSES[id].view === 'side' && POSES[id].torso === 0)!;
  const b = body3D(POSES[side]);
  assert.ok(b.joints.handL[2] < 0 && b.joints.handR[2] > 0, 'far arm behind, near arm in front');
  assert.ok(close(b.forward[0], 1), 'an upright side pose faces +X');
});

test('front-view hands and elbows are in front of the chest, never inside it', () => {
  for (const id of ['namaste', 'chamber_front', 'stand']) {
    const b = body3D(POSES[id]);
    for (const j of ['handL', 'handR'] as const) {
      const p = b.joints[j];
      const insideWidth = Math.abs(p[0] - b.joints.hip[0]) < 0.3 && p[1] > b.joints.hip[1] - 0.1 && p[1] < b.joints.neck[1];
      if (insideWidth) assert.ok(p[2] >= 0.27 - 1e-9, `${id}: ${j} is inside the body (z=${p[2].toFixed(2)})`);
      const hipZone = p[1] > b.joints.hip[1] - 0.25 && p[1] < b.joints.hip[1] + 0.25;
      if (hipZone) assert.ok(Math.abs(p[0] - b.joints.hip[0]) >= 0.3 || p[2] >= 0.27 - 1e-9, `${id}: ${j} inside the hips`);
    }
  }
  const n = body3D(POSES.namaste).joints;
  assert.ok(n.handL[2] > 0.2, 'namaste hands come forward');
  assert.ok(Math.abs(n.handL[0] - n.handR[0]) < 0.3, 'namaste palms meet in front of the chest');
});

test('hands move smoothly while arms sweep across the body (no jumps)', () => {
  for (const demo of [{ start: 'stand', action: 'namaste', end: 'stand' }, { start: 'ready', action: 'chamber_front', end: 'ready' }]) {
    let prev = bodyAt(demo, 0).joints;
    for (let ms = 10; ms < LOOP_MS; ms += 10) {
      const now = bodyAt(demo, ms).joints;
      for (const j of ['handL', 'handR', 'elbowL', 'elbowR'] as const) {
        assert.ok(dist(prev[j], now[j]) < 0.08, `${demo.action} at ${ms} ms: ${j} jumped ${dist(prev[j], now[j]).toFixed(3)}`);
      }
      prev = now;
    }
  }
});

test('turning between a front and a side pose keeps every bone its length', () => {
  const front = poseOf('stand');
  const side = POSE_IDS.map((id) => POSES[id]).find((p) => p.view === 'side')!;
  for (let k = 0.05; k < 1; k += 0.15) {
    const b = bodyBetween(front, side, k);
    for (const [parent, child, len] of BONE_LENGTHS) {
      assert.ok(close(dist(b.joints[parent], b.joints[child]), len, 1e-9), `k=${k}: ${parent}→${child}`);
    }
  }
});

test('the loop starts and ends on the start pose and holds the action', () => {
  const demo = { start: 'stand', action: 'reach_up', end: 'arms_side' };
  assert.equal(LOOP_MS, PHASES.reduce((a, b) => a + b, 0));
  assert.deepEqual(poseAt(demo, 0).pose.aL, POSES.stand.aL);
  const holdAction = PHASES[0] + PHASES[1] + 1;
  assert.deepEqual(poseAt(demo, holdAction).pose.aR, POSES.reach_up.aR);
  assert.equal(momentAt(demo, holdAction).moving, 1);
  assert.equal(momentAt(demo, 10).moving, 0);
  // Any number of loops later is the same moment; negative time never breaks it.
  assert.deepEqual(poseAt(demo, 123 + 7 * LOOP_MS).pose, poseAt(demo, 123).pose);
  assert.ok(poseAt(demo, -50).pose);
});

test('every step of every episode animates in 3D without breaking a bone', () => {
  let checked = 0;
  for (const module of ['yoga', 'karate'] as const) {
    for (let grade = 1; grade <= 10; grade++) {
      for (const e of buildEpisodes(module, grade)) {
        for (const s of [e.warmup, ...e.steps, e.cooldown]) {
          for (const demo of [s.demo]) {
            for (const id of [demo.start, demo.action, demo.end]) assert.ok(POSES[id], `${e.id}: unknown pose ${id}`);
            for (let ms = 0; ms < LOOP_MS; ms += 450) {
              const b = bodyAt(demo, ms);
              for (const [parent, child, len] of BONE_LENGTHS) assert.ok(close(dist(b.joints[parent], b.joints[child]), len, 1e-6));
            }
            const { min, max } = demoBounds(demo);
            assert.ok(Math.max(max[0] - min[0], max[1] - min[1]) > 0.3, `${e.id}: framing box has a size`);
            checked++;
          }
        }
      }
    }
  }
  assert.ok(checked > 1000, `checked ${checked} step demos`);
});
