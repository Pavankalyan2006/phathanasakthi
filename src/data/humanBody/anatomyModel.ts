// The real 3D anatomy model used by the Human Body Explorer, and how its meshes map to the lessons.
//
// Model: public/anatomy/anatomy-body.glb — open-anatomy-3d 0.1.0 (male body), adapted from BodyParts3D
// © The Database Center for Life Science (CC BY 4.0), modified by open-anatomy-3d (CC BY 4.0). This app
// removed the two reproductive meshes ("reproductive", "prostate") from the file. Metres, Y up, the body
// faces +Z, its left side is +X. Every mesh is named by a structure key (below).
//
// The skin is one mesh, so the outside parts (head, eyes, knees…) are regions of it: skinRegionAt()
// classifies each skin vertex once when the model loads, and the region of a tapped triangle names it.

import type { AnatomyLayer, LocalizedText } from './types';

export const ANATOMY_MODEL_URL = '/anatomy/anatomy-body.glb';

export const ANATOMY_ATTRIBUTION =
  'Anatomy: BodyParts3D © The Database Center for Life Science (CC BY 4.0), modified by open-anatomy-3d ' +
  '(github.com/MervinR07/open-anatomy-3d, CC BY 4.0); reproductive structures removed and simplified nerve ' +
  'pathways added by Pathana Shakthi.';

export type MeshGroup = 'skin' | 'skeleton' | 'muscles' | 'organs' | 'vessels' | 'nerves' | 'added';

/** Every mesh in the model file, by the group node it sits under. */
export const MODEL_MESHES: Record<Exclude<MeshGroup, 'added'>, string[]> = {
  skin: ['skin'],
  skeleton: [
    'skull', 'mandible', 'teeth', 'spine_cervical', 'spine_thoracic', 'spine_lumbar', 'sternum', 'ribs_l', 'ribs_r',
    'clavicle_l', 'clavicle_r', 'scapula_l', 'scapula_r', 'humerus_l', 'humerus_r', 'forearm_l', 'forearm_r',
    'hand_l', 'hand_r', 'pelvis', 'femur_l', 'femur_r', 'patella_l', 'patella_r', 'lower_leg_l', 'lower_leg_r',
    'foot_l', 'foot_r',
  ],
  muscles: [
    'neck_muscles_l', 'neck_muscles_r', 'trapezius_l', 'trapezius_r', 'deltoid_l', 'deltoid_r', 'rotator_cuff_l',
    'rotator_cuff_r', 'shoulder_muscles_l', 'shoulder_muscles_r', 'chest_muscles_l', 'chest_muscles_r',
    'intercostals_l', 'intercostals_r', 'diaphragm', 'upper_arm_muscles_l', 'upper_arm_muscles_r',
    'forearm_muscles_l', 'forearm_muscles_r', 'hand_muscles_l', 'hand_muscles_r', 'abdominal_muscles',
    'back_muscles_l', 'back_muscles_r', 'iliopsoas_l', 'iliopsoas_r', 'pelvic_floor', 'gluteal_l', 'gluteal_r',
    'quadriceps_l', 'quadriceps_r', 'hamstrings_l', 'hamstrings_r', 'adductors_l', 'adductors_r', 'calf_l', 'calf_r',
    'shin_muscles_l', 'shin_muscles_r', 'foot_muscles_l', 'foot_muscles_r',
  ],
  organs: [
    'brain', 'cerebellum', 'brainstem', 'pituitary', 'eye_l', 'eye_r', 'tongue', 'salivary_glands', 'pharynx',
    'larynx', 'trachea', 'bronchi', 'lung_l', 'lung_r', 'thymus', 'heart', 'esophagus', 'stomach', 'liver',
    'gallbladder', 'pancreas', 'spleen', 'small_intestine', 'colon', 'appendix', 'kidney_l', 'kidney_r', 'adrenal_l',
    'adrenal_r', 'ureter_l', 'ureter_r', 'bladder',
  ],
  vessels: [
    'aorta', 'coronary_arteries', 'pulmonary_vessels', 'vena_cava_superior', 'vena_cava_inferior', 'carotid_l',
    'carotid_r', 'arteries_head', 'arteries_thorax', 'arteries_abdomen', 'arteries_pelvis', 'arteries_arm_l',
    'arteries_arm_r', 'arteries_leg_l', 'arteries_leg_r', 'veins_thorax', 'veins_abdomen', 'veins_pelvis',
    'veins_arm_l', 'veins_arm_r', 'veins_leg_l', 'veins_leg_r',
  ],
  nerves: ['spinal_cord', 'cranial_nerves'],
};

/**
 * Shapes this app draws itself because the model lacks them (a simple tube each, labelled as simplified):
 * the spinal cord below the neck (the model has only its top 3.5 cm), the main nerves of the arms and legs,
 * and the start of the urethra.
 */
export const ADDED_MESHES = ['spinal_cord_tube', 'nerves_arm_l', 'nerves_arm_r', 'nerves_leg_l', 'nerves_leg_r', 'urethra'] as const;

/** Never part of this app's model (removed from the file; also refused if a future file had them). */
export const EXCLUDED_MESHES = ['reproductive', 'prostate', 'uterus', 'ovary_l', 'ovary_r', 'fallopian_tubes', 'vagina', 'breast_l', 'breast_r'];

export const ALL_MESHES: string[] = [
  ...Object.values(MODEL_MESHES).flat(),
  ...ADDED_MESHES,
];

export function meshGroupOf(key: string): MeshGroup | null {
  for (const [g, list] of Object.entries(MODEL_MESHES)) if (list.includes(key)) return g as MeshGroup;
  if ((ADDED_MESHES as readonly string[]).includes(key)) return 'added';
  return null;
}

const ARTERIES = ['aorta', 'coronary_arteries', 'carotid_l', 'carotid_r', 'arteries_head', 'arteries_thorax', 'arteries_abdomen', 'arteries_pelvis', 'arteries_arm_l', 'arteries_arm_r', 'arteries_leg_l', 'arteries_leg_r'];
const VEINS = ['vena_cava_superior', 'vena_cava_inferior', 'veins_thorax', 'veins_abdomen', 'veins_pelvis', 'veins_arm_l', 'veins_arm_r', 'veins_leg_l', 'veins_leg_r'];
export const isArtery = (k: string) => ARTERIES.includes(k);
export const isVein = (k: string) => VEINS.includes(k);

/** What each layer shows: `main` meshes can be tapped; `context` meshes are drawn faintly to show where they sit. */
export const LAYER_MESHES: Record<AnatomyLayer, { main: string[]; context: string[] }> = {
  // The skin has openings at the eyes: the eyeballs are shown with it.
  external: { main: ['skin', 'eye_l', 'eye_r'], context: [] },
  skeleton: { main: MODEL_MESHES.skeleton, context: [] },
  muscular: { main: MODEL_MESHES.muscles, context: MODEL_MESHES.skeleton },
  nervous: {
    main: ['brain', 'cerebellum', 'brainstem', 'pituitary', 'spinal_cord', 'cranial_nerves', 'eye_l', 'eye_r', 'spinal_cord_tube', 'nerves_arm_l', 'nerves_arm_r', 'nerves_leg_l', 'nerves_leg_r'],
    context: ['skull', 'spine_cervical', 'spine_thoracic', 'spine_lumbar', 'pelvis'],
  },
  circulatory: { main: ['heart', 'pulmonary_vessels', ...ARTERIES, ...VEINS], context: ['lung_l', 'lung_r'] },
  respiratory: {
    main: ['pharynx', 'larynx', 'trachea', 'bronchi', 'lung_l', 'lung_r', 'diaphragm'],
    context: ['ribs_l', 'ribs_r', 'sternum', 'spine_thoracic', 'heart'],
  },
  digestive: {
    main: ['teeth', 'tongue', 'salivary_glands', 'pharynx', 'esophagus', 'stomach', 'liver', 'gallbladder', 'pancreas', 'small_intestine', 'colon', 'appendix'],
    context: ['ribs_l', 'ribs_r', 'pelvis', 'spine_lumbar'],
  },
  urinary: {
    main: ['kidney_l', 'kidney_r', 'ureter_l', 'ureter_r', 'bladder', 'urethra'],
    context: ['adrenal_l', 'adrenal_r', 'aorta', 'vena_cava_inferior', 'pelvis', 'spine_lumbar', 'ribs_l', 'ribs_r'],
  },
  organs: {
    main: [...MODEL_MESHES.organs],
    context: ['ribs_l', 'ribs_r', 'sternum', 'spine_thoracic', 'spine_lumbar', 'pelvis', 'skull'],
  },
};

// ---------------------------------------------------------------------------------------------
// Outside parts = regions of the skin mesh
// ---------------------------------------------------------------------------------------------

/** Region 0 is "no part" (the painted swim shorts); the others are external-part ids. */
export const SKIN_REGIONS = [
  'none', 'head', 'hair', 'eyes', 'ears', 'nose', 'mouth', 'neck', 'shoulders', 'chest', 'abdomen', 'back',
  'arms', 'elbows', 'wrists', 'hands', 'fingers', 'legs', 'knees', 'ankles', 'feet', 'toes',
] as const;
export type SkinRegion = (typeof SKIN_REGIONS)[number];
export const SHORTS_REGION = 0;

/** Joint centres of the model (from the open-anatomy-3d catalog, computed from the adjoining bone ends). */
export const JOINT_ANCHORS: Record<string, [number, number, number]> = {
  shoulder_l: [0.1669, 1.3958, -0.0212], shoulder_r: [-0.1648, 1.394, -0.0181],
  elbow_l: [0.2106, 1.1238, -0.0315], elbow_r: [-0.2098, 1.1239, -0.0319],
  wrist_l: [0.2519, 0.8912, 0.0137], wrist_r: [-0.2533, 0.8911, 0.014],
  hip_l: [0.0966, 0.8944, -0.024], hip_r: [-0.0948, 0.8943, -0.0244],
  knee_l: [0.0765, 0.4495, -0.025], knee_r: [-0.074, 0.4496, -0.025],
  ankle_l: [0.0877, 0.0658, -0.0368], ankle_r: [-0.0867, 0.0658, -0.0374],
};

type V3 = [number, number, number];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a: V3) => Math.sqrt(dot(a, a));
/** Distance from p to segment ab, and how far along it (0..1). */
function segDist(p: V3, a: V3, b: V3): { d: number; t: number } {
  const ab = sub(b, a);
  const t = Math.max(0, Math.min(1, dot(sub(p, a), ab) / dot(ab, ab)));
  const c: V3 = [a[0] + ab[0] * t, a[1] + ab[1] * t, a[2] + ab[2] * t];
  return { d: len(sub(p, c)), t };
}

function armOf(side: 'l' | 'r') {
  const s = JOINT_ANCHORS[`shoulder_${side}`];
  const e = JOINT_ANCHORS[`elbow_${side}`];
  const w = JOINT_ANCHORS[`wrist_${side}`];
  const dir = sub(w, e);
  const n = len(dir);
  const tip: V3 = [w[0] + (dir[0] / n) * 0.17, w[1] + (dir[1] / n) * 0.17, w[2] + (dir[2] / n) * 0.17];
  return { s, e, w, tip };
}
const ARMS = { l: armOf('l'), r: armOf('r') };

/**
 * Which outside part a point on the skin belongs to (model coordinates). Tuned on this model's skin:
 * chin ≈ 1.50 m, nose tip z ≈ 0.104 at 1.57 m, ears |x| > 0.066, hands end at 0.725 m.
 */
export function skinRegionAt(p: V3): SkinRegion {
  const [x, y, z] = p;
  const ax = Math.abs(x);
  const side = x >= 0 ? 'l' : 'r';

  // Arms first: they hang beside the hips and the chest.
  if (ax > 0.15 && y < 1.43 && y > 0.69) {
    const arm = ARMS[side];
    const up = segDist(p, arm.s, arm.e);
    const fore = segDist(p, arm.e, arm.w);
    const hand = segDist(p, arm.w, arm.tip);
    const best = Math.min(up.d, fore.d, hand.d);
    const radius = hand.d === best ? 0.07 : fore.d === best ? 0.065 : 0.07;
    const isArm = best < radius && (up.d !== best || up.t > 0.18 || ax > 0.175);
    if (isArm) {
      if (len(sub(p, arm.w)) < 0.032) return 'wrists';
      if (len(sub(p, arm.e)) < 0.05) return 'elbows';
      if (hand.d === best && hand.t > 0.05) return hand.t > 0.5 ? 'fingers' : 'hands';
      if (up.d === best && up.t < 0.2) return 'shoulders';
      return 'arms';
    }
    // The thumb sticks out from the hand; the back of the upper arm is wider than the line through the joints.
    if (ax > 0.2 && y < 0.95) return 'fingers';
    if (ax > 0.175 && y > 0.95 && y < 1.36) return len(sub(p, arm.e)) < 0.06 ? 'elbows' : 'arms';
  }

  // Head (above the jaw line; the skull base sits a little higher at the back).
  const headLine = z < -0.02 ? 1.535 : 1.502;
  if (y > headLine) {
    if (ax > 0.064 && y > 1.553 && y < 1.64 && z > -0.04 && z < 0.025) return 'ears';
    if (y > 1.668 || (z < -0.05 && y > 1.6)) return 'hair';
    if (ax < 0.019 && y > 1.545 && y < 1.6 && z > 0.084) return 'nose';
    if (ax > 0.012 && ax < 0.05 && y > 1.574 && y < 1.608 && z > 0.055) return 'eyes';
    if (ax < 0.027 && y > 1.512 && y < 1.543 && z > 0.07) return 'mouth';
    return 'head';
  }
  if (y > 1.43) return ax < 0.08 ? 'neck' : 'shoulders';
  if (y > 1.3 && ax > 0.1) {
    const sh = JOINT_ANCHORS[`shoulder_${side}`];
    if (len(sub(p, sh)) < 0.085) return 'shoulders';
  }
  if (y >= 0.97) {
    if (z < -0.03) return 'back';
    return y >= 1.17 ? 'chest' : 'abdomen';
  }
  // Swim shorts: hips to the top of the thighs carry no part (painted as clothing).
  if (y >= 0.7) return 'none';
  const knee = JOINT_ANCHORS[`knee_${side}`];
  if (Math.abs(y - knee[1]) < 0.055) return 'knees';
  if (y < 0.12) {
    if (z > 0.085 && y < 0.07) return 'toes';
    if (y > 0.062 && z < 0.025) return 'ankles';
    return 'feet';
  }
  return 'legs';
}

// ---------------------------------------------------------------------------------------------
// Lesson items ↔ meshes
// ---------------------------------------------------------------------------------------------

/** What lights up on the model for each lesson item. Skin regions are written `skin:<region>`. */
export const ITEM_MESHES: Record<string, string[]> = {
  // outside parts
  head: ['skin:head', 'skin:hair', 'skin:eyes', 'skin:ears', 'skin:nose', 'skin:mouth', 'eye_l', 'eye_r'],
  hair: ['skin:hair'], eyes: ['skin:eyes', 'eye_l', 'eye_r'], ears: ['skin:ears'], nose: ['skin:nose'], mouth: ['skin:mouth'],
  teeth: ['teeth'], neck: ['skin:neck'], shoulders: ['skin:shoulders'], arms: ['skin:arms'],
  elbows: ['skin:elbows'], wrists: ['skin:wrists'], hands: ['skin:hands', 'skin:fingers'], fingers: ['skin:fingers'],
  chest: ['skin:chest'], abdomen: ['skin:abdomen'], back: ['skin:back'], legs: ['skin:legs'], knees: ['skin:knees'],
  ankles: ['skin:ankles'], feet: ['skin:feet', 'skin:toes'], toes: ['skin:toes'], skin: ['skin:*'],
  // organs
  brain: ['brain', 'cerebellum', 'brainstem'], heart: ['heart', 'coronary_arteries'], lungs: ['lung_l', 'lung_r'],
  liver: ['liver'], stomach: ['stomach'], kidneys: ['kidney_l', 'kidney_r'], small_intestine: ['small_intestine'],
  large_intestine: ['colon', 'appendix'], pancreas: ['pancreas'], bladder: ['bladder'],
  // bones, muscles, joints
  skeleton_overview: MODEL_MESHES.skeleton.filter((k) => k !== 'teeth'),
  skull: ['skull', 'mandible'], spine: ['spine_cervical', 'spine_thoracic', 'spine_lumbar'],
  rib_cage: ['ribs_l', 'ribs_r', 'sternum'], pelvis: ['pelvis'],
  arm_bones: ['humerus_l', 'humerus_r', 'forearm_l', 'forearm_r', 'hand_l', 'hand_r'],
  leg_bones: ['femur_l', 'femur_r', 'lower_leg_l', 'lower_leg_r', 'foot_l', 'foot_r'],
  biceps_triceps: ['upper_arm_muscles_l', 'upper_arm_muscles_r'],
  quadriceps_hamstrings: ['quadriceps_l', 'quadriceps_r', 'hamstrings_l', 'hamstrings_r'],
  core_muscles: ['abdominal_muscles', 'back_muscles_l', 'back_muscles_r'],
  joints_overview: ['joint:*'],
  // systems
  skeletal: MODEL_MESHES.skeleton.filter((k) => k !== 'teeth'), muscular: MODEL_MESHES.muscles,
  nervous: ['brain', 'cerebellum', 'brainstem', 'spinal_cord', 'spinal_cord_tube', 'cranial_nerves', 'nerves_arm_l', 'nerves_arm_r', 'nerves_leg_l', 'nerves_leg_r'],
  circulatory: ['heart', 'aorta', 'vena_cava_superior', 'vena_cava_inferior', 'pulmonary_vessels'],
  respiratory: ['trachea', 'bronchi', 'lung_l', 'lung_r', 'diaphragm'],
  digestive: ['esophagus', 'stomach', 'liver', 'pancreas', 'small_intestine', 'colon'],
  urinary: ['kidney_l', 'kidney_r', 'ureter_l', 'ureter_r', 'bladder', 'urethra'],
};

/** Strip the side: "femur_l" → "femur". */
export const baseKey = (k: string) => k.replace(/_(l|r)$/, '');

const MESH_ITEM: Record<string, string> = {
  heart: 'heart', coronary_arteries: 'heart', lung: 'lungs', liver: 'liver', stomach: 'stomach', kidney: 'kidneys',
  small_intestine: 'small_intestine', colon: 'large_intestine', brain: 'brain', pancreas: 'pancreas', bladder: 'bladder',
  skull: 'skull', mandible: 'skull', spine_cervical: 'spine', spine_thoracic: 'spine', spine_lumbar: 'spine',
  ribs: 'rib_cage', sternum: 'rib_cage', pelvis: 'pelvis', humerus: 'arm_bones', forearm: 'arm_bones', hand: 'arm_bones',
  femur: 'leg_bones', lower_leg: 'leg_bones', foot: 'leg_bones', upper_arm_muscles: 'biceps_triceps',
  quadriceps: 'quadriceps_hamstrings', hamstrings: 'quadriceps_hamstrings', abdominal_muscles: 'core_muscles',
  back_muscles: 'core_muscles', eye: 'eyes', teeth: 'teeth',
};

/** The id a tap on a mesh selects: a lesson item, or `s:<structure>` for a structure with its own card. */
export function itemForMesh(key: string): string | null {
  if (key.startsWith('skin:')) {
    const r = key.slice(5);
    return r === 'none' ? null : r;
  }
  if (key.startsWith('joint:')) return 'joints_overview';
  const b = baseKey(key);
  if (MESH_ITEM[b]) return MESH_ITEM[b];
  const s = STRUCTURE_OF[key] ?? STRUCTURE_OF[b];
  return s ? `s:${s}` : null;
}

// ---------------------------------------------------------------------------------------------
// Structures without a lesson of their own: a name and one sentence each
// ---------------------------------------------------------------------------------------------

export interface AnatomyStructure {
  id: string;
  layer: AnatomyLayer;
  name: LocalizedText;
  about: LocalizedText;
  meshes: string[];
}

const L = (en: string, te: string, hi: string): LocalizedText => ({ English: en, Telugu: te, Hindi: hi });

export const STRUCTURES: AnatomyStructure[] = [
  // bones
  { id: 'clavicle', layer: 'skeleton', meshes: ['clavicle_l', 'clavicle_r'], name: L('Collarbone (clavicle)', 'కాలర్ ఎముక (జత్రుక)', 'हंसली (कॉलरबोन)'), about: L('A long bone across the top of the chest that holds the shoulder out to the side.', 'ఛాతీ పైభాగంలో అడ్డంగా ఉండే పొడవైన ఎముక. ఇది భుజాన్ని పక్కకు నిలిపి ఉంచుతుంది.', 'छाती के ऊपर आड़ी लंबी हड्डी जो कंधे को बगल में थामे रखती है।') },
  { id: 'scapula', layer: 'skeleton', meshes: ['scapula_l', 'scapula_r'], name: L('Shoulder blade (scapula)', 'భుజం పలక ఎముక (స్కాపులా)', 'कंधे की फलक हड्डी (स्कैपुला)'), about: L('A flat, triangle-shaped bone on the upper back where the arm joins the body.', 'పై వీపుపై ఉండే చదునైన త్రిభుజాకార ఎముక. చేయి శరీరానికి ఇక్కడ కలుస్తుంది.', 'ऊपरी पीठ पर चपटी, त्रिकोण जैसी हड्डी, जहाँ बाँह शरीर से जुड़ती है।') },
  { id: 'patella', layer: 'skeleton', meshes: ['patella_l', 'patella_r'], name: L('Kneecap (patella)', 'మోకాలి చిప్ప (పటెల్లా)', 'घुटने की टोपी (पटेला)'), about: L('A small round bone in front of the knee that protects the joint.', 'మోకాలి ముందు ఉండే చిన్న గుండ్రని ఎముక. ఇది కీలును కాపాడుతుంది.', 'घुटने के आगे छोटी गोल हड्डी जो जोड़ की रक्षा करती है।') },
  // muscles
  { id: 'neck_muscles', layer: 'muscular', meshes: ['neck_muscles_l', 'neck_muscles_r'], name: L('Neck muscles', 'మెడ కండరాలు', 'गर्दन की मांसपेशियाँ'), about: L('They hold up the head and turn and nod it.', 'ఇవి తలను నిలబెట్టి, తిప్పడానికి, ఊపడానికి సహాయపడతాయి.', 'ये सिर को थामती हैं और उसे घुमाने व हिलाने में मदद करती हैं।') },
  { id: 'trapezius', layer: 'muscular', meshes: ['trapezius_l', 'trapezius_r'], name: L('Upper back muscle (trapezius)', 'పై వీపు కండరం (ట్రాపీజియస్)', 'ऊपरी पीठ की मांसपेशी (ट्रेपेज़ियस)'), about: L('A large muscle that lifts the shoulders and holds the shoulder blades in place.', 'భుజాలను పైకి ఎత్తే, భుజం పలకలను స్థానంలో ఉంచే పెద్ద కండరం.', 'बड़ी मांसपेशी जो कंधे उठाती है और कंधे की हड्डियों को जगह पर रखती है।') },
  { id: 'deltoid', layer: 'muscular', meshes: ['deltoid_l', 'deltoid_r'], name: L('Shoulder muscle (deltoid)', 'భుజం కండరం (డెల్టాయిడ్)', 'कंधे की मांसपेशी (डेल्टॉइड)'), about: L('The rounded muscle on top of the shoulder that lifts the arm.', 'భుజం పైన ఉండే గుండ్రని కండరం. ఇది చేతిని పైకి ఎత్తుతుంది.', 'कंधे के ऊपर गोल मांसपेशी जो बाँह को ऊपर उठाती है।') },
  { id: 'rotator_cuff', layer: 'muscular', meshes: ['rotator_cuff_l', 'rotator_cuff_r'], name: L('Rotator cuff', 'రొటేటర్ కఫ్ కండరాలు', 'रोटेटर कफ़ मांसपेशियाँ'), about: L('Small muscles around the shoulder joint that keep it steady while the arm turns.', 'చేయి తిరిగేటప్పుడు భుజం కీలును స్థిరంగా ఉంచే చిన్న కండరాలు.', 'कंधे के जोड़ के चारों ओर छोटी मांसपेशियाँ जो बाँह घूमते समय उसे स्थिर रखती हैं।') },
  { id: 'shoulder_muscles', layer: 'muscular', meshes: ['shoulder_muscles_l', 'shoulder_muscles_r'], name: L('Shoulder girdle muscles', 'భుజం చుట్టూ కండరాలు', 'कंधे के आसपास की मांसपेशियाँ'), about: L('Muscles that move the shoulder blades and help the arms push and pull.', 'భుజం పలకలను కదిలించి, చేతులు తోయడానికి, లాగడానికి సహాయపడే కండరాలు.', 'मांसपेशियाँ जो कंधे की हड्डियों को हिलाती हैं और बाँहों को धकेलने-खींचने में मदद करती हैं।') },
  { id: 'chest_muscles', layer: 'muscular', meshes: ['chest_muscles_l', 'chest_muscles_r'], name: L('Chest muscles (pectorals)', 'ఛాతీ కండరాలు', 'छाती की मांसपेशियाँ'), about: L('They pull the arms forward and across the body, as when you hug or push.', 'కౌగిలించుకున్నప్పుడు, తోసినప్పుడు చేతులను ముందుకు లాగుతాయి.', 'ये बाँहों को आगे और शरीर के पार खींचती हैं, जैसे गले लगाते या धकेलते समय।') },
  { id: 'intercostals', layer: 'muscular', meshes: ['intercostals_l', 'intercostals_r'], name: L('Muscles between the ribs', 'పక్కటెముకల మధ్య కండరాలు', 'पसलियों के बीच की मांसपेशियाँ'), about: L('They move the ribs up and out when you breathe in.', 'శ్వాస పీల్చినప్పుడు పక్కటెముకలను పైకి, బయటకు కదిలిస్తాయి.', 'साँस लेते समय ये पसलियों को ऊपर और बाहर ले जाती हैं।') },
  { id: 'diaphragm', layer: 'respiratory', meshes: ['diaphragm'], name: L('Diaphragm', 'ఉదరవితానం (డయాఫ్రమ్)', 'डायाफ्राम (मध्यपट)'), about: L('A dome-shaped muscle under the lungs. It moves down to pull air in and up to push air out.', 'ఊపిరితిత్తుల కింద గుమ్మటం ఆకారపు కండరం. కిందికి దిగి గాలిని లోపలికి, పైకి వెళ్లి బయటకు పంపుతుంది.', 'फेफड़ों के नीचे गुंबद जैसी मांसपेशी। यह नीचे जाकर हवा अंदर खींचती है और ऊपर जाकर बाहर निकालती है।') },
  { id: 'forearm_muscles', layer: 'muscular', meshes: ['forearm_muscles_l', 'forearm_muscles_r'], name: L('Forearm muscles', 'ముంజేయి కండరాలు', 'अग्रबाहु की मांसपेशियाँ'), about: L('They bend the wrist and the fingers, so you can grip and write.', 'మణికట్టు, వేళ్లను వంచుతాయి. అందుకే పట్టుకోగలం, రాయగలం.', 'ये कलाई और उँगलियाँ मोड़ती हैं, जिससे हम पकड़ और लिख पाते हैं।') },
  { id: 'hand_muscles', layer: 'muscular', meshes: ['hand_muscles_l', 'hand_muscles_r'], name: L('Hand muscles', 'చేతి కండరాలు', 'हाथ की मांसपेशियाँ'), about: L('Small muscles in the palm for fine movements like holding a pencil.', 'పెన్సిల్ పట్టుకోవడం వంటి సూక్ష్మ కదలికలకు అరచేతిలోని చిన్న కండరాలు.', 'हथेली की छोटी मांसपेशियाँ, पेंसिल पकड़ने जैसी बारीक हरकतों के लिए।') },
  { id: 'iliopsoas', layer: 'muscular', meshes: ['iliopsoas_l', 'iliopsoas_r'], name: L('Hip flexor (iliopsoas)', 'తుంటి కండరం (ఇలియోప్సోయాస్)', 'कूल्हा मोड़ने वाली मांसपेशी (इलियोप्सोआस)'), about: L('A deep muscle that lifts the thigh when you walk or climb steps.', 'నడిచేటప్పుడు, మెట్లు ఎక్కేటప్పుడు తొడను పైకి ఎత్తే లోతైన కండరం.', 'गहरी मांसपेशी जो चलते या सीढ़ी चढ़ते समय जाँघ को उठाती है।') },
  { id: 'pelvic_floor', layer: 'muscular', meshes: ['pelvic_floor'], name: L('Pelvic floor muscles', 'కటి అడుగు కండరాలు', 'श्रोणि तल की मांसपेशियाँ'), about: L('A sheet of muscle at the bottom of the hip bones that supports the organs above it.', 'తుంటి ఎముకల అడుగున ఉండే కండరపు పొర. పైన ఉన్న అవయవాలకు ఆధారం ఇస్తుంది.', 'कूल्हे की हड्डियों के तल पर मांसपेशी की परत जो ऊपर के अंगों को सहारा देती है।') },
  { id: 'gluteal', layer: 'muscular', meshes: ['gluteal_l', 'gluteal_r'], name: L('Hip muscles (gluteals)', 'పిరుదు కండరాలు', 'नितंब की मांसपेशियाँ'), about: L('Strong muscles behind the hips that help you stand up, climb and run.', 'లేచి నిలబడటానికి, ఎక్కడానికి, పరిగెత్తడానికి సహాయపడే బలమైన కండరాలు.', 'कूल्हों के पीछे मज़बूत मांसपेशियाँ जो खड़े होने, चढ़ने और दौड़ने में मदद करती हैं।') },
  { id: 'adductors', layer: 'muscular', meshes: ['adductors_l', 'adductors_r'], name: L('Inner thigh muscles', 'లోపలి తొడ కండరాలు', 'जाँघ के अंदर की मांसपेशियाँ'), about: L('They pull the legs together and keep you steady when you stand.', 'కాళ్లను దగ్గరకు లాగి, నిలబడినప్పుడు స్థిరంగా ఉంచుతాయి.', 'ये पैरों को पास लाती हैं और खड़े होने पर संतुलन रखती हैं।') },
  { id: 'calf', layer: 'muscular', meshes: ['calf_l', 'calf_r'], name: L('Calf muscles', 'పిక్క కండరాలు', 'पिंडली की मांसपेशियाँ'), about: L('They lift the heel so you can walk, jump and stand on your toes.', 'మడమను ఎత్తుతాయి. అందుకే నడవగలం, దూకగలం, కాలి వేళ్లపై నిలబడగలం.', 'ये एड़ी उठाती हैं, जिससे हम चल, कूद और पंजों पर खड़े हो पाते हैं।') },
  { id: 'shin_muscles', layer: 'muscular', meshes: ['shin_muscles_l', 'shin_muscles_r'], name: L('Shin muscles', 'కాలి ముందు కండరాలు', 'पिंडली के आगे की मांसपेशियाँ'), about: L('They lift the front of the foot so the toes do not drag when you walk.', 'నడిచేటప్పుడు కాలి వేళ్లు నేలకు రాసుకోకుండా పాదం ముందుభాగాన్ని ఎత్తుతాయి.', 'ये पैर का अगला भाग उठाती हैं ताकि चलते समय उँगलियाँ न घिसटें।') },
  { id: 'foot_muscles', layer: 'muscular', meshes: ['foot_muscles_l', 'foot_muscles_r'], name: L('Foot muscles', 'పాదం కండరాలు', 'पैर के तलवे की मांसपेशियाँ'), about: L('Small muscles that hold up the arch of the foot and move the toes.', 'పాదం వంపును నిలిపి, కాలి వేళ్లను కదిలించే చిన్న కండరాలు.', 'छोटी मांसपेशियाँ जो तलवे के मेहराब को थामती हैं और उँगलियाँ हिलाती हैं।') },
  // organs and glands
  { id: 'cerebellum', layer: 'nervous', meshes: ['cerebellum'], name: L('Cerebellum (little brain)', 'చిన్న మెదడు (సెరిబెల్లం)', 'अनुमस्तिष्क (सेरिबैलम)'), about: L('The back part of the brain that keeps your balance and smooths your movements.', 'మెదడు వెనుక భాగం. ఇది సమతుల్యతను కాపాడి కదలికలను సాఫీగా చేస్తుంది.', 'मस्तिष्क का पिछला भाग जो संतुलन बनाए रखता है और हरकतों को सधा बनाता है।') },
  { id: 'brainstem', layer: 'nervous', meshes: ['brainstem'], name: L('Brainstem', 'మెదడు కాండం', 'मस्तिष्क स्तंभ (ब्रेनस्टेम)'), about: L('It joins the brain to the spinal cord and runs breathing and heartbeat without you thinking.', 'మెదడును వెన్నుపాముతో కలుపుతుంది. మనం ఆలోచించకుండానే శ్వాస, గుండె చప్పుడును నడిపిస్తుంది.', 'यह मस्तिष्क को मेरुरज्जु से जोड़ता है और बिना सोचे साँस व धड़कन चलाता है।') },
  { id: 'pituitary', layer: 'nervous', meshes: ['pituitary'], name: L('Pituitary gland', 'పీయూష గ్రంథి', 'पीयूष ग्रंथि'), about: L('A pea-sized gland under the brain that sends hormones, for example for growing.', 'మెదడు కింద బఠాణీ పరిమాణంలో ఉండే గ్రంథి. పెరుగుదల వంటి పనులకు హార్మోన్లు పంపుతుంది.', 'मस्तिष्क के नीचे मटर जितनी ग्रंथि जो हार्मोन भेजती है, जैसे बढ़ने के लिए।') },
  { id: 'cranial_nerves', layer: 'nervous', meshes: ['cranial_nerves'], name: L('Cranial nerves', 'కపాల నాడులు', 'कपाल तंत्रिकाएँ'), about: L('Nerves that leave the brain directly and carry messages for seeing, hearing, tasting and moving the face.', 'మెదడు నుంచి నేరుగా వచ్చే నాడులు. చూపు, వినికిడి, రుచి, ముఖ కదలికల సందేశాలను తీసుకెళ్తాయి.', 'मस्तिष्क से सीधे निकलने वाली तंत्रिकाएँ जो देखने, सुनने, स्वाद और चेहरे की हरकत के संदेश ले जाती हैं।') },
  { id: 'spinal_cord', layer: 'nervous', meshes: ['spinal_cord', 'spinal_cord_tube'], name: L('Spinal cord', 'వెన్నుపాము', 'मेरुरज्जु'), about: L('A thick bundle of nerves inside the backbone that carries messages between the brain and the body. (Below the neck it is drawn simply by this app.)', 'వెన్నెముక లోపల ఉండే నాడుల కట్ట. మెదడు, శరీరం మధ్య సందేశాలను తీసుకెళ్తుంది. (మెడ కింది భాగాన్ని ఈ యాప్ సరళంగా గీసింది.)', 'रीढ़ के अंदर तंत्रिकाओं का मोटा गुच्छा जो मस्तिष्क और शरीर के बीच संदेश ले जाता है। (गर्दन के नीचे का भाग इस ऐप ने सरल रूप में बनाया है।)') },
  { id: 'limb_nerves', layer: 'nervous', meshes: ['nerves_arm_l', 'nerves_arm_r', 'nerves_leg_l', 'nerves_leg_r'], name: L('Nerves of the arms and legs', 'చేతులు, కాళ్ల నాడులు', 'बाँहों और पैरों की तंत्रिकाएँ'), about: L('Nerves branch out from the spinal cord to every muscle and to the skin. These main paths are simplified drawings, not exact anatomy.', 'వెన్నుపాము నుంచి నాడులు ప్రతి కండరానికి, చర్మానికి వెళ్తాయి. ఈ ముఖ్య మార్గాలు సరళమైన బొమ్మలు, ఖచ్చితమైన శరీర నిర్మాణం కాదు.', 'मेरुरज्जु से तंत्रिकाएँ हर मांसपेशी और त्वचा तक जाती हैं। ये मुख्य रास्ते सरल चित्र हैं, सटीक शरीर रचना नहीं।') },
  { id: 'tongue', layer: 'digestive', meshes: ['tongue'], name: L('Tongue', 'నాలుక', 'जीभ'), about: L('A muscle that tastes food, moves it while you chew and helps you speak.', 'ఆహారాన్ని రుచి చూసి, నమిలేటప్పుడు కదిలించి, మాట్లాడటానికి సహాయపడే కండరం.', 'मांसपेशी जो स्वाद लेती है, चबाते समय भोजन घुमाती है और बोलने में मदद करती है।') },
  { id: 'salivary_glands', layer: 'digestive', meshes: ['salivary_glands'], name: L('Salivary glands', 'లాలాజల గ్రంథులు', 'लार ग्रंथियाँ'), about: L('They make saliva, which wets food and starts digesting it in the mouth.', 'లాలాజలాన్ని తయారు చేస్తాయి. ఇది ఆహారాన్ని తడిపి నోటిలోనే జీర్ణం మొదలుపెడుతుంది.', 'ये लार बनाती हैं, जो भोजन को गीला करती है और मुँह में ही पाचन शुरू करती है।') },
  { id: 'pharynx', layer: 'respiratory', meshes: ['pharynx'], name: L('Throat (pharynx)', 'గొంతు (గ్రసని)', 'गला (ग्रसनी)'), about: L('The tube behind the nose and mouth that both air and food pass through.', 'ముక్కు, నోరు వెనుక ఉండే గొట్టం. గాలి, ఆహారం రెండూ దీని ద్వారా వెళ్తాయి.', 'नाक और मुँह के पीछे की नली जिससे हवा और भोजन दोनों गुज़रते हैं।') },
  { id: 'larynx', layer: 'respiratory', meshes: ['larynx'], name: L('Voice box (larynx)', 'స్వరపేటిక', 'स्वरयंत्र'), about: L('At the top of the windpipe. Air passing its vocal cords makes your voice.', 'శ్వాసనాళం పైభాగంలో ఉంటుంది. దీని స్వరతంత్రుల గుండా గాలి వెళ్తే గొంతు వస్తుంది.', 'श्वासनली के ऊपर। इसकी स्वर-रज्जुओं से हवा गुज़रने पर आवाज़ बनती है।') },
  { id: 'trachea', layer: 'respiratory', meshes: ['trachea'], name: L('Windpipe (trachea)', 'శ్వాసనాళం', 'श्वासनली'), about: L('A tube held open by rings of cartilage that carries air down to the lungs.', 'మృదులాస్థి ఉంగరాలతో తెరిచి ఉండే గొట్టం. గాలిని ఊపిరితిత్తులకు తీసుకెళ్తుంది.', 'उपास्थि के छल्लों से खुली रहने वाली नली जो हवा को फेफड़ों तक ले जाती है।') },
  { id: 'bronchi', layer: 'respiratory', meshes: ['bronchi'], name: L('Bronchi', 'శ్వాసనాళికలు', 'श्वसनी (ब्रोंकाई)'), about: L('The windpipe splits into two bronchi, one for each lung, which branch again and again.', 'శ్వాసనాళం రెండు శ్వాసనాళికలుగా విడిపోతుంది, ఒక్కో ఊపిరితిత్తికి ఒకటి. అవి మళ్లీ మళ్లీ శాఖలుగా విడిపోతాయి.', 'श्वासनली दो श्वसनियों में बँटती है, हर फेफड़े के लिए एक, जो बार-बार शाखाओं में बँटती हैं।') },
  { id: 'thymus', layer: 'organs', meshes: ['thymus'], name: L('Thymus', 'థైమస్ గ్రంథి', 'थाइमस ग्रंथि'), about: L('A gland behind the breastbone that trains white blood cells, most active in children.', 'ఛాతీ ఎముక వెనుక ఉండే గ్రంథి. తెల్ల రక్తకణాలకు శిక్షణ ఇస్తుంది, పిల్లల్లో ఎక్కువ చురుకుగా ఉంటుంది.', 'छाती की हड्डी के पीछे की ग्रंथि जो श्वेत रक्त कोशिकाओं को तैयार करती है, बच्चों में अधिक सक्रिय।') },
  { id: 'esophagus', layer: 'digestive', meshes: ['esophagus'], name: L('Food pipe (oesophagus)', 'అన్నవాహిక', 'ग्रासनली (भोजन नली)'), about: L('A muscular tube that squeezes swallowed food down to the stomach.', 'మింగిన ఆహారాన్ని పిండుతూ జీర్ణాశయానికి పంపే కండరపు గొట్టం.', 'मांसपेशियों की नली जो निगले भोजन को दबाकर आमाशय तक पहुँचाती है।') },
  { id: 'gallbladder', layer: 'digestive', meshes: ['gallbladder'], name: L('Gallbladder', 'పిత్తాశయం', 'पित्ताशय'), about: L('A small bag under the liver that stores bile and sends it to help digest fats.', 'కాలేయం కింద ఉండే చిన్న సంచి. పిత్తరసాన్ని నిల్వ చేసి కొవ్వుల జీర్ణానికి పంపుతుంది.', 'यकृत के नीचे छोटी थैली जो पित्त जमा करती है और वसा पचाने के लिए भेजती है।') },
  { id: 'spleen', layer: 'organs', meshes: ['spleen'], name: L('Spleen', 'ప్లీహం', 'तिल्ली (प्लीहा)'), about: L('An organ on the left side that cleans the blood and helps fight germs.', 'ఎడమ వైపున ఉండే అవయవం. రక్తాన్ని శుభ్రం చేసి క్రిములతో పోరాడటానికి సహాయపడుతుంది.', 'बाईं ओर का अंग जो खून साफ़ करता है और कीटाणुओं से लड़ने में मदद करता है।') },
  { id: 'appendix', layer: 'digestive', meshes: ['appendix'], name: L('Appendix', 'అపెండిక్స్ (ఉండూకం)', 'अपेंडिक्स (आंत्रपुच्छ)'), about: L('A small finger-shaped pouch where the small intestine meets the large intestine.', 'చిన్న పేగు పెద్ద పేగును కలిసే చోట ఉండే వేలు ఆకారపు చిన్న సంచి.', 'जहाँ छोटी आँत बड़ी आँत से मिलती है, वहाँ उँगली जैसी छोटी थैली।') },
  { id: 'adrenal', layer: 'urinary', meshes: ['adrenal_l', 'adrenal_r'], name: L('Adrenal glands', 'అధివృక్క గ్రంథులు', 'अधिवृक्क ग्रंथियाँ'), about: L('Small glands on top of the kidneys that make adrenaline when you are excited or scared.', 'మూత్రపిండాల పైన ఉండే చిన్న గ్రంథులు. ఉత్సాహం లేదా భయం కలిగినప్పుడు అడ్రినలిన్ తయారు చేస్తాయి.', 'गुर्दों के ऊपर छोटी ग्रंथियाँ जो उत्साह या डर में एड्रेनालिन बनाती हैं।') },
  { id: 'ureters', layer: 'urinary', meshes: ['ureter_l', 'ureter_r'], name: L('Ureters', 'మూత్ర నాళాలు', 'मूत्रवाहिनियाँ'), about: L('Two thin tubes that carry urine from the kidneys down to the bladder.', 'మూత్రాన్ని మూత్రపిండాల నుంచి మూత్రాశయానికి తీసుకెళ్లే రెండు సన్నని గొట్టాలు.', 'दो पतली नलियाँ जो मूत्र को गुर्दों से मूत्राशय तक ले जाती हैं।') },
  { id: 'urethra', layer: 'urinary', meshes: ['urethra'], name: L('Urethra', 'మూత్ర మార్గం', 'मूत्रमार्ग'), about: L('The tube that carries urine out of the body from the bladder. Only its start is shown, as a simple drawing.', 'మూత్రాశయం నుంచి మూత్రాన్ని శరీరం బయటకు తీసుకెళ్లే గొట్టం. దాని మొదలు మాత్రమే సరళంగా చూపించాం.', 'मूत्राशय से मूत्र को शरीर के बाहर ले जाने वाली नली। केवल उसकी शुरुआत सरल रूप में दिखाई है।') },
  // vessels
  { id: 'aorta', layer: 'circulatory', meshes: ['aorta'], name: L('Aorta', 'మహాధమని', 'महाधमनी'), about: L('The biggest artery. It carries blood full of oxygen from the heart to the whole body.', 'అతి పెద్ద ధమని. ఆక్సిజన్ నిండిన రక్తాన్ని గుండె నుంచి శరీరమంతటికీ తీసుకెళ్తుంది.', 'सबसे बड़ी धमनी। यह ऑक्सीजन भरा खून हृदय से पूरे शरीर में ले जाती है।') },
  { id: 'arteries', layer: 'circulatory', meshes: ['arteries_leg_l', 'arteries_leg_r', 'arteries_arm_l', 'arteries_arm_r', 'carotid_l', 'carotid_r', 'arteries_head', 'arteries_thorax', 'arteries_abdomen', 'arteries_pelvis'], name: L('Arteries (red)', 'ధమనులు (ఎరుపు)', 'धमनियाँ (लाल)'), about: L('Arteries carry blood away from the heart. On this model they are red.', 'ధమనులు రక్తాన్ని గుండె నుంచి దూరంగా తీసుకెళ్తాయి. ఈ నమూనాలో అవి ఎరుపు రంగులో ఉన్నాయి.', 'धमनियाँ खून को हृदय से दूर ले जाती हैं। इस मॉडल में वे लाल हैं।') },
  { id: 'veins', layer: 'circulatory', meshes: ['veins_thorax', 'veins_abdomen', 'veins_pelvis', 'veins_arm_l', 'veins_arm_r', 'veins_leg_l', 'veins_leg_r'], name: L('Veins (blue)', 'సిరలు (నీలం)', 'शिराएँ (नीली)'), about: L('Veins carry blood back to the heart. They are coloured blue on models; real blood is always red.', 'సిరలు రక్తాన్ని తిరిగి గుండెకు తెస్తాయి. నమూనాల్లో నీలంగా చూపిస్తారు; నిజమైన రక్తం ఎప్పుడూ ఎరుపే.', 'शिराएँ खून को वापस हृदय तक लाती हैं। मॉडल में इन्हें नीला दिखाते हैं; असली खून हमेशा लाल होता है।') },
  { id: 'vena_cava', layer: 'circulatory', meshes: ['vena_cava_superior', 'vena_cava_inferior'], name: L('Vena cava', 'మహాసిరలు', 'महाशिराएँ'), about: L('The two biggest veins. They bring blood from the upper and lower body into the heart.', 'రెండు అతి పెద్ద సిరలు. శరీరం పై, కింది భాగాల నుంచి రక్తాన్ని గుండెలోకి తెస్తాయి.', 'दो सबसे बड़ी शिराएँ जो ऊपरी और निचले शरीर से खून हृदय में लाती हैं।') },
  { id: 'pulmonary_vessels', layer: 'circulatory', meshes: ['pulmonary_vessels'], name: L('Lung blood vessels', 'ఊపిరితిత్తుల రక్తనాళాలు', 'फेफड़ों की रक्त वाहिकाएँ'), about: L('They take blood from the heart to the lungs to pick up oxygen, and bring it back.', 'రక్తాన్ని గుండె నుంచి ఊపిరితిత్తులకు తీసుకెళ్లి ఆక్సిజన్ నింపి తిరిగి తెస్తాయి.', 'ये खून को हृदय से फेफड़ों तक ऑक्सीजन लेने ले जाती हैं और वापस लाती हैं।') },
];

const STRUCTURE_OF: Record<string, string> = {};
for (const s of STRUCTURES) for (const m of s.meshes) STRUCTURE_OF[m] = s.id;

export function getStructure(id: string): AnatomyStructure | undefined {
  return STRUCTURES.find((s) => s.id === id);
}

/** Layer that best shows an item (lesson item id or `s:<structure>`). */
export function layerForMesh(key: string): AnatomyLayer {
  const g = meshGroupOf(key);
  if (g === 'skin') return 'external';
  if (g === 'skeleton') return 'skeleton';
  if (g === 'muscles') return key === 'diaphragm' ? 'respiratory' : 'muscular';
  if (g === 'vessels') return 'circulatory';
  if (g === 'nerves') return 'nervous';
  for (const l of ['nervous', 'respiratory', 'digestive', 'urinary', 'circulatory'] as AnatomyLayer[]) {
    if (LAYER_MESHES[l].main.includes(key)) return l;
  }
  return 'organs';
}
