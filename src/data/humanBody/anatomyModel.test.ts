import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  ADDED_MESHES,
  ALL_MESHES,
  EXCLUDED_MESHES,
  ITEM_MESHES,
  JOINT_ANCHORS,
  LAYER_MESHES,
  MODEL_MESHES,
  SKIN_REGIONS,
  STRUCTURES,
  itemForMesh,
  skinRegionAt,
} from './anatomyModel';
import { EXTERNAL_BODY_PARTS, INTERNAL_ORGANS, SKELETON_MUSCLE_ITEMS, BODY_SYSTEMS, FIVE_SENSES } from './index';
import { ANATOMY_LAYERS } from './types';

/** Node names in the GLB's JSON chunk, by their group node. */
function glbGroups(): Record<string, string[]> {
  const b = readFileSync(new URL('../../../public/anatomy/anatomy-body.glb', import.meta.url));
  const json = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString('utf8')) as {
    scenes: { nodes: number[] }[];
    nodes: { name: string; children?: number[] }[];
  };
  const out: Record<string, string[]> = {};
  for (const i of json.scenes[0].nodes) {
    const n = json.nodes[i];
    out[n.name] = (n.children || []).map((c) => json.nodes[c].name);
  }
  return out;
}

test('Anatomy model: the GLB holds exactly the listed meshes, and no reproductive structures', () => {
  const groups = glbGroups();
  assert.deepEqual(Object.keys(groups).sort(), Object.keys(MODEL_MESHES).sort());
  for (const [g, list] of Object.entries(MODEL_MESHES)) {
    assert.deepEqual([...groups[g]].sort(), [...list].sort(), `group ${g}`);
  }
  const all = Object.values(groups).flat();
  for (const x of EXCLUDED_MESHES) assert.ok(!all.includes(x), `${x} must not be in the model`);
  assert.equal(new Set(ALL_MESHES).size, ALL_MESHES.length, 'mesh keys are unique');
});

test('Anatomy model: every lesson item lights up something real on the model', () => {
  const ids = [
    ...EXTERNAL_BODY_PARTS.map((p) => p.id),
    ...INTERNAL_ORGANS.map((o) => o.id),
    ...SKELETON_MUSCLE_ITEMS.map((s) => s.id),
    ...BODY_SYSTEMS.map((s) => s.id),
    ...FIVE_SENSES.map((s) => s.organPartId),
  ];
  for (const id of ids) {
    const keys = ITEM_MESHES[id];
    assert.ok(keys && keys.length, `${id} has meshes`);
    for (const k of keys) {
      if (k.startsWith('skin:')) assert.ok(k === 'skin:*' || SKIN_REGIONS.includes(k.slice(5) as never), `${id}: ${k}`);
      else if (k.startsWith('joint:')) assert.equal(k, 'joint:*');
      else assert.ok(ALL_MESHES.includes(k), `${id}: unknown mesh ${k}`);
    }
  }
  // all 23 outside parts are regions of the skin (teeth: the teeth mesh)
  for (const p of EXTERNAL_BODY_PARTS) {
    if (p.id === 'teeth') continue;
    assert.ok(ITEM_MESHES[p.id].some((k) => k.startsWith('skin:')), p.id);
    assert.ok(ITEM_MESHES[p.id].every((k) => k.startsWith('skin:') || k === 'eye_l' || k === 'eye_r'), p.id);
  }
});

test('Anatomy model: every mesh a child can tap names a lesson or a structure card', () => {
  for (const k of ALL_MESHES) {
    if (k === 'skin') continue;
    const id = itemForMesh(k);
    assert.ok(id, `${k} names nothing`);
    if (id!.startsWith('s:')) assert.ok(STRUCTURES.some((s) => s.id === id!.slice(2)), `${k} → ${id}`);
  }
  assert.equal(itemForMesh('skin:none'), null, 'the painted shorts are not a part');
  assert.equal(itemForMesh('skin:knees'), 'knees');
  assert.equal(itemForMesh('femur_l'), 'leg_bones');
  assert.equal(itemForMesh('patella_r'), 's:patella');
  assert.equal(itemForMesh('joint:knee_l'), 'joints_overview');
});

test('Anatomy model: layers list only real meshes, and every layer shows something', () => {
  for (const l of ANATOMY_LAYERS) {
    const { main, context } = LAYER_MESHES[l];
    assert.ok(main.length > 0, l);
    for (const k of [...main, ...context]) assert.ok(ALL_MESHES.includes(k), `${l}: ${k}`);
  }
  for (const k of ADDED_MESHES) assert.ok(Object.values(LAYER_MESHES).some((x) => x.main.includes(k)), `${k} is shown somewhere`);
  // the urinary layer has kidneys, ureters, bladder and urethra
  for (const k of ['kidney_l', 'kidney_r', 'ureter_l', 'ureter_r', 'bladder', 'urethra']) assert.ok(LAYER_MESHES.urinary.main.includes(k));
});

test('Anatomy model: skin regions at known points of this body', () => {
  const at = (x: number, y: number, z: number) => skinRegionAt([x, y, z]);
  assert.equal(at(0, 1.57, 0.1), 'nose');
  assert.equal(at(0.03, 1.59, 0.07), 'eyes');
  assert.equal(at(0.072, 1.6, -0.01), 'ears');
  assert.equal(at(0, 1.525, 0.08), 'mouth');
  assert.equal(at(0, 1.71, 0), 'hair');
  assert.equal(at(0.03, 1.47, 0.03), 'neck');
  assert.equal(at(0.05, 1.3, 0.11), 'chest');
  assert.equal(at(0.03, 1.05, 0.1), 'abdomen');
  assert.equal(at(0.05, 1.2, -0.12), 'back');
  assert.equal(at(0, 0.85, 0.08), 'none');
  assert.equal(at(0.05, 0.8, -0.12), 'none');
  const k = JOINT_ANCHORS.knee_l;
  assert.equal(at(k[0], k[1], 0.04), 'knees');
  const e = JOINT_ANCHORS.elbow_r;
  assert.equal(at(e[0] - 0.02, e[1], e[2]), 'elbows');
  const w = JOINT_ANCHORS.wrist_l;
  assert.equal(at(w[0] + 0.02, w[1], w[2]), 'wrists');
  assert.equal(at(0.27, 0.84, 0.04), 'hands');
  assert.equal(at(0.285, 0.75, 0.05), 'fingers');
  assert.equal(at(0.22, 1.2, -0.03), 'arms');
  assert.equal(at(0.08, 0.25, 0.04), 'legs');
  assert.equal(at(0.09, 0.09, -0.05), 'ankles');
  assert.equal(at(0.1, 0.04, 0.03), 'feet');
  assert.equal(at(0.12, 0.02, 0.12), 'toes');
});

test('Anatomy model: structure cards in three languages and scripts', () => {
  const ids = new Set<string>();
  for (const s of STRUCTURES) {
    assert.ok(!ids.has(s.id), `duplicate ${s.id}`);
    ids.add(s.id);
    for (const m of s.meshes) assert.ok(ALL_MESHES.includes(m), `${s.id}: ${m}`);
    for (const t of [s.name, s.about]) {
      assert.ok(t.English.length > 2);
      assert.match(t.Telugu, /[ఀ-౿]/, `${s.id} Telugu`);
      assert.match(t.Hindi, /[ऀ-ॿ]/, `${s.id} Hindi`);
    }
  }
});
