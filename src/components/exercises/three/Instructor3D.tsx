// The 3D instructor (Tara or Veer) demonstrating one step, in three.js.
// Skeletal animation: the character is a bone skeleton (skeletalClip.ts) with
// toon-shaded parts on its bones, and an AnimationMixer plays the step's clip
// (start → action → end of the same pose library and timeline as the flat
// cartoon, motion.ts). Both instructors share one clip per step. The figures
// are built in code from simple shapes in the portraits' colours, not
// artist-made models: an artist's skinned GLB on the same bone names can
// replace buildCharacter(); the clips and the player stay the same.
// Loaded lazily (own chunk). Calls onUnavailable when WebGL is missing, so
// the player can fall back to the flat cartoon.
import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { INSTRUCTORS, InstructorCharacter, Outfit } from '../../../data/exercises/characters';
import { BONE_LENGTHS, JointName, LOOP_MS, bodyBetween, demoBounds, momentAt } from '../../../data/exercises/motion';
import { BONE_NAMES, BONE_PARENT, BoneName, TORSO_EXTRA, clipFor } from './skeletalClip';
import { poseOf } from '../../../data/exercises/poses';
import type { ExerciseModule, InstructorId, StepDemo } from '../../../data/exercises/types';

export type CameraView = 'angle' | 'front' | 'side' | 'close';

export interface Instructor3DProps {
  demo: StepDemo;
  instructor: InstructorId;
  module: ExerciseModule;
  playing: boolean;
  speed: number;
  /** Changing this number restarts the step's movement from the start pose. */
  replayToken: number;
  camera: CameraView;
  /** Changes each time a camera button is pressed (pressing the same one again undoes a drag). */
  cameraToken?: number;
  /** Reduced motion: hold the end pose, no camera glides. */
  still?: boolean;
  onUnavailable?: () => void;
  /** Called every frame with the time within the step's loop (ms), for the phase timeline. */
  onTime?: (ms: number) => void;
  /** Jump to this moment of the loop (a new token each time). */
  seek?: { ms: number; token: number };
  className?: string;
  title?: string;
}


/* --------------------------------------------------------------- toon --- */

let gradient: THREE.DataTexture | null = null;
function toonGradient() {
  if (gradient) return gradient;
  const data = new Uint8Array([110, 110, 110, 255, 190, 190, 190, 255, 255, 255, 255, 255]);
  gradient = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  gradient.minFilter = THREE.NearestFilter;
  gradient.magFilter = THREE.NearestFilter;
  gradient.needsUpdate = true;
  return gradient;
}

/* ---------------------------------------------------------- character --- */

/** Unit cylinder from y = 0 to y = 1 (a limb segment along its bone). */
const CYL = new THREE.CylinderGeometry(1, 1, 1, 18, 1, true).translate(0, 0.5, 0);
const BALL = new THREE.SphereGeometry(1, 24, 16);

function torsoGeometry(profile: [number, number][]) {
  // Lathe around Y: [radius, height 0-1] pairs, bottom to top.
  return new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 28);
}
const LOWER_TORSO = torsoGeometry([[0.0, -0.02], [0.92, 0.0], [0.97, 0.25], [0.88, 0.7], [0.84, 1.0], [0.0, 1.02]]);
const UPPER_TORSO = torsoGeometry([[0.0, -0.02], [0.84, 0.0], [0.92, 0.35], [1.0, 0.7], [0.86, 0.9], [0.45, 1.0], [0.0, 1.02]]);

interface Rig {
  group: THREE.Group;
  bones: Record<BoneName, THREE.Bone>;
}

/**
 * The character: a bone skeleton (skeletalClip.ts) with rigid toon-shaded
 * parts hung on its bones. Nothing here moves by itself: an AnimationMixer
 * plays the step's clip on the bones. Built in code; an artist-made GLB
 * skinned on the same bone names can replace this function.
 */
function buildCharacter(c: InstructorCharacter, module: ExerciseModule, track: <T>(m: T) => T): Rig {
  const outfit: Outfit = c.outfits[module];
  const mat = (color: string) => track(new THREE.MeshToonMaterial({ color, gradientMap: toonGradient() }));
  const skin = mat(c.skin);
  const skinShade = mat(c.skinShade);
  const top = mat(outfit.top);
  const sleeve = mat(outfit.sleeve || outfit.top);
  const bottom = mat(outfit.bottom);
  const hair = mat(c.hair);
  const dark = mat('#1d1712');
  const white = mat('#ffffff');
  const cheek = track(new THREE.MeshToonMaterial({ color: '#f28b8b', gradientMap: toonGradient(), transparent: true, opacity: 0.55 }));

  const group = new THREE.Group();
  const bones = {} as Record<BoneName, THREE.Bone>;
  for (const n of BONE_NAMES) {
    const bone = new THREE.Bone();
    bone.name = n;
    bones[n] = bone;
    const parent = BONE_PARENT[n];
    (parent ? bones[parent] : group).add(bone);
  }
  const shadow = <T extends THREE.Object3D>(o: T) => {
    o.traverse((x) => {
      if ((x as THREE.Mesh).isMesh) x.castShadow = true;
    });
    return o;
  };
  /** A limb segment along a bone's +Y, from y0 to y1, radius r → r2. */
  const seg = (on: THREE.Object3D, m: THREE.Material, y0: number, y1: number, r: number, r2 = r) => {
    const mesh = shadow(new THREE.Mesh(CYL, m));
    mesh.position.set(0, y0, 0);
    mesh.scale.set((r + r2) / 2, y1 - y0, (r + r2) / 2);
    on.add(mesh);
    return mesh;
  };
  const ball = (on: THREE.Object3D, m: THREE.Material, r: number, at: [number, number, number] = [0, 0, 0], s: [number, number, number] = [1, 1, 1]) => {
    const mesh = shadow(new THREE.Mesh(BALL, m));
    mesh.position.set(...at);
    mesh.scale.set(r * s[0], r * s[1], r * s[2]);
    on.add(mesh);
    return mesh;
  };
  const named = (on: THREE.Object3D, name: string, y = 0) => {
    const o = new THREE.Group();
    o.name = name;
    o.position.y = y;
    on.add(o);
    return o;
  };

  const len = Object.fromEntries(BONE_LENGTHS.map(([a, b, l]) => [`${a}>${b}`, l])) as Record<string, number>;
  const UA = len['shoulderL>elbowL'];
  const FA = len['elbowL>handL'];
  const TH = len['hipL>kneeL'];
  const SH = len['kneeL>footL'];
  const NK = len['neck>head'];

  // Torso: the two halves are scaled along the bone by the clip (spine arch).
  const lower = named(bones.Spine, 'LowerTorso', -TORSO_EXTRA.lower);
  const lowerMesh = shadow(new THREE.Mesh(LOWER_TORSO, top));
  lowerMesh.scale.set(0.29, 1, 0.19);
  lower.add(lowerMesh);
  const upper = named(bones.Chest, 'UpperTorso');
  const upperMesh = shadow(new THREE.Mesh(UPPER_TORSO, top));
  upperMesh.scale.set(0.31, 1, 0.2);
  upper.add(upperMesh);
  ball(bones.Hips, bottom, 1, [0, -0.02, 0], [0.27, 0.16, 0.18]);
  if (outfit.belt) {
    const belt = shadow(new THREE.Mesh(track(new THREE.TorusGeometry(1, 0.11, 10, 32)), mat(outfit.belt)));
    belt.position.y = 0.2;
    belt.rotation.x = Math.PI / 2;
    belt.scale.set(0.285, 0.3, 0.195);
    bones.Hips.add(belt);
  }
  seg(bones.Neck, skin, -0.05, NK, 0.09);

  // Arms: sleeve (short for the yoga T-shirt, long for the karate gi), skin, hand.
  const karate = module === 'karate';
  for (const side of ['L', 'R'] as const) {
    const up = bones[`UpperArm${side}`];
    const fore = bones[`ForeArm${side}`];
    ball(up, karate ? top : sleeve, 0.115);
    if (karate) {
      seg(up, top, 0, UA, 0.115, 0.105);
      ball(fore, top, 0.105);
      seg(fore, top, 0, FA * 0.55, 0.105, 0.1);
      seg(fore, skin, 0, FA, 0.075, 0.07);
    } else {
      seg(up, sleeve, 0, UA * 0.55, 0.112, 0.108);
      seg(up, skin, 0, UA, 0.08, 0.078);
      ball(fore, skin, 0.078);
      seg(fore, skin, 0, FA, 0.076, 0.068);
    }
    // The clip makes the hand a little bigger when it is a fist.
    ball(named(bones[`Hand${side}`], `Fist${side}`, 0.05), skin, 0.095);

    const thigh = bones[`UpperLeg${side}`];
    const shin = bones[`LowerLeg${side}`];
    seg(thigh, bottom, 0, TH, 0.135, 0.12);
    ball(shin, bottom, 0.12);
    seg(shin, bottom, 0, SH * 0.88, 0.12, 0.115);
    seg(shin, bottom, SH * 0.88 * 0.94, SH * 0.88, 0.125);
    // Foot: sole at the ankle joint, toes along the foot bone's +Z.
    ball(bones[`Foot${side}`], skin, 1, [0, 0, 0.08], [0.085, 0.065, 0.16]);
  }

  // Head: a group on the head bone so the face, hair and ears turn together.
  const R = 0.34;
  const head = named(bones.Head, 'HeadGeo', 0.06);
  const eyesGroup = named(head, 'Eyes');
  const lidsGroup = named(head, 'Lids');
  const part = (m: THREE.Material, p: [number, number, number], s: [number, number, number], geo: THREE.BufferGeometry = BALL, on: THREE.Object3D = head) => {
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.set(p[0] * R, p[1] * R, p[2] * R);
    mesh.scale.set(s[0] * R, s[1] * R, s[2] * R);
    mesh.castShadow = true;
    on.add(mesh);
    return mesh;
  };
  part(skin, [0, 0, 0], [1, 1, 1]);
  part(skin, [-0.98, -0.02, 0], [0.2, 0.26, 0.16]);
  part(skin, [0.98, -0.02, 0], [0.2, 0.26, 0.16]);
  part(skinShade, [0, -0.12, 0.97], [0.09, 0.07, 0.07]);
  for (const x of [-0.34, 0.34]) {
    part(dark, [x, 0.06, 0.9], [0.16, 0.19, 0.1], BALL, eyesGroup);
    part(white, [x + 0.05, 0.13, 0.98], [0.05, 0.05, 0.03], BALL, eyesGroup);
  }
  const lidGeo = track(new THREE.TorusGeometry(0.15, 0.03, 6, 12, Math.PI));
  for (const x of [-0.34, 0.34]) {
    const m = part(dark, [x, 0.02, 0.93], [1, 1, 1], lidGeo, lidsGroup);
    m.rotation.z = Math.PI; // ∪ shape: a closed, smiling eye
  }
  lidsGroup.scale.setScalar(0.0001);
  const smile = part(dark, [0, -0.35, 0.89], [1, 1, 1], track(new THREE.TorusGeometry(0.17, 0.035, 6, 14, Math.PI)));
  smile.rotation.z = Math.PI;
  part(cheek, [-0.55, -0.22, 0.78], [0.17, 0.11, 0.06]);
  part(cheek, [0.55, -0.22, 0.78], [0.17, 0.11, 0.06]);
  // Hair: a cap over the top and back, plus a fringe, plus Tara's ponytail.
  const cap = part(hair, [0, 0.02, -0.04], [1.07, 1.07, 1.07], track(new THREE.SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.52)));
  cap.rotation.x = -0.42;
  if (c.hairStyle === 'plait') {
    part(hair, [-0.42, 0.62, 0.62], [0.42, 0.22, 0.2]);
    part(hair, [0.36, 0.66, 0.6], [0.38, 0.2, 0.2]);
    const band = part(mat(c.ribbon || '#e04a9a'), [0, 0.55, -0.42], [1, 1, 1], track(new THREE.TorusGeometry(0.22, 0.07, 8, 18)));
    band.rotation.x = 0.9;
    part(hair, [0, 0.38, -1.02], [0.3, 0.3, 0.3]);
    const tail = part(hair, [0, -0.12, -1.22], [0.24, 0.62, 0.24]);
    tail.rotation.x = 0.35;
  } else {
    for (const [x, y, z, s] of [[-0.45, 0.7, 0.62, 0.3], [0, 0.82, 0.6, 0.32], [0.45, 0.7, 0.6, 0.3], [0.2, 0.95, 0.25, 0.3], [-0.25, 0.95, 0.25, 0.3]] as const) {
      part(hair, [x, y, z], [s, s * 0.7, s]);
    }
  }
  return { group, bones };
}

/* ------------------------------------------------------------ the view --- */

const CAMERA_DIRS: Record<Exclude<CameraView, 'close'>, THREE.Vector3> = {
  angle: new THREE.Vector3(0.78, 0.32, 1).normalize(),
  front: new THREE.Vector3(0, 0.14, 1).normalize(),
  side: new THREE.Vector3(1, 0.14, 0.04).normalize(),
};
const FOV = 34;

/** Camera target and distance that keep the whole movement (head to feet) in frame. */
function framing(demo: StepDemo, close: boolean, aspect: number) {
  const { min, max } = demoBounds(demo);
  // Joints are centres: add room for the head, hair, hands and feet.
  // The head joint is the skull's centre: hair reaches ~0.45 above it.
  const pad = 0.42;
  const lo = new THREE.Vector3(min[0] - pad, Math.max(0, min[1] - 0.15), min[2] - pad);
  const hi = new THREE.Vector3(max[0] + pad, max[1] + 0.55, max[2] + pad);
  const center = lo.clone().add(hi).multiplyScalar(0.5);
  const radius = hi.clone().sub(lo).length() / 2;
  // Zoomed in: aim at the upper body, so the head and hands stay in the frame.
  if (close) center.y += (hi.y - center.y) * 0.4;
  const vFov = (FOV * Math.PI) / 180;
  const fit = Math.min(vFov, 2 * Math.atan(Math.tan(vFov / 2) * aspect));
  const distance = (radius / Math.sin(fit / 2)) * (close ? 0.66 : 1.02);
  return { center, distance };
}

export const Instructor3D: React.FC<Instructor3DProps> = ({
  demo,
  instructor,
  module,
  playing,
  speed,
  replayToken,
  camera,
  cameraToken = 0,
  still = false,
  onUnavailable,
  onTime,
  seek,
  className = '',
  title,
}) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const live = useRef({ demo, playing, speed, camera, still, ms: 0, userTurned: false, onTime });
  live.current.onTime = onTime;
  live.current.demo = demo;
  live.current.playing = playing;
  live.current.speed = speed;
  live.current.still = still;
  const api = useRef<{ reframe: (glide: boolean) => void } | null>(null);

  // Scene, character, renderer: made once per guide/module.
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'low-power' });
    } catch {
      onUnavailable?.();
      return;
    }
    const owned: { dispose: () => void }[] = [];
    const track = <T,>(m: T) => {
      owned.push(m as unknown as { dispose: () => void });
      return m;
    };

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const karate = module === 'karate';
    scene.background = new THREE.Color(karate ? '#f6ead8' : '#e6f3fb');
    scene.fog = new THREE.Fog(scene.background, 9, 18);
    scene.add(new THREE.HemisphereLight('#ffffff', karate ? '#c9a77a' : '#b9d9a8', 1.5));
    const sun = new THREE.DirectionalLight('#ffffff', 1.9);
    sun.position.set(2.5, 6, 4);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -3.5, right: 3.5, top: 3.5, bottom: -3.5, near: 1, far: 15 });
    sun.shadow.bias = -0.0008;
    sun.shadow.radius = 4;
    scene.add(sun);
    const fill = new THREE.DirectionalLight('#ffe9d6', 0.5);
    fill.position.set(-4, 3, 2);
    scene.add(fill);

    // Floor (grass outdoors for yoga, a wooden dojo floor for karate) and a mat.
    const floor = new THREE.Mesh(
      track(new THREE.CircleGeometry(9, 48)),
      track(new THREE.MeshToonMaterial({ color: karate ? '#d9b98c' : '#bfe0b0', gradientMap: toonGradient() })),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);
    const matColor = karate ? '#c94f4f' : instructor === 'veer' ? '#3c6fd1' : '#9a6ad6';
    const mat = new THREE.Mesh(
      track(new THREE.BoxGeometry(3.1, 0.03, 1.5)),
      track(new THREE.MeshToonMaterial({ color: matColor, gradientMap: toonGradient() })),
    );
    mat.position.y = 0.015;
    mat.receiveShadow = true;
    scene.add(mat);
    // Foot joints are at y = 0; lift the body by the mat and the sole's thickness.
    const rig = buildCharacter(INSTRUCTORS[instructor] || INSTRUCTORS.tara, module, track);
    rig.group.position.y = 0.03 + 0.065;
    scene.add(rig.group);
    const mixer = new THREE.AnimationMixer(rig.group);
    let action: THREE.AnimationAction | null = null;
    let clipKey = '';
    const useClip = (demo: StepDemo, still: boolean) => {
      const clip = clipFor(demo, still);
      if (clip.name === clipKey) return;
      clipKey = clip.name;
      action?.stop();
      action = mixer.clipAction(clip);
      action.play();
    };
    const JOINT_BONE: Partial<Record<JointName, BoneName>> = { handL: 'HandL', handR: 'HandR', footL: 'FootL', footR: 'FootR' };
    const tmp = new THREE.Vector3();

    // Motion cue: a fading trail behind the hand or foot that moves the most.
    const TRAIL = 28;
    const trailGeo = track(new THREE.BufferGeometry());
    const trailPos = new Float32Array(TRAIL * 3);
    const trailCol = new Float32Array(TRAIL * 3);
    trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3));
    trailGeo.setAttribute('color', new THREE.BufferAttribute(trailCol, 3));
    const trail = new THREE.Line(trailGeo, track(new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.85 })));
    trail.frustumCulled = false;
    trail.position.copy(rig.group.position);
    scene.add(trail);
    let trailN = 0;
    const lead = (d: StepDemo): JointName => {
      const a = bodyBetween(poseOf(d.start), poseOf(d.start), 0).joints;
      const b = bodyBetween(poseOf(d.action), poseOf(d.action), 0).joints;
      let best: JointName = 'handR';
      let far = -1;
      for (const j of ['handL', 'handR', 'footL', 'footR'] as JointName[]) {
        const dist = Math.hypot(a[j][0] - b[j][0], a[j][1] - b[j][1], a[j][2] - b[j][2]);
        if (dist > far) {
          far = dist;
          best = j;
        }
      }
      return best;
    };
    let leadJoint = lead(live.current.demo);
    let leadFor = live.current.demo;

    const cam = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60);
    const controls = new OrbitControls(cam, renderer.domElement);
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.12;
    controls.minDistance = 1.6;
    controls.maxDistance = 12;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.addEventListener('start', () => {
      live.current.userTurned = true;
      glide = null;
    });

    let glide: { fromPos: THREE.Vector3; toPos: THREE.Vector3; fromT: THREE.Vector3; toT: THREE.Vector3; at: number } | null = null;
    const reframe = (smooth: boolean) => {
      const L = live.current;
      const aspect = cam.aspect || 1;
      const close = L.camera === 'close';
      const { center, distance } = framing(L.demo, close, aspect);
      // Keep the child's own angle after they turned the view; presets reset it.
      const dir = L.userTurned
        ? cam.position.clone().sub(controls.target).normalize()
        : CAMERA_DIRS[close ? 'angle' : (L.camera as Exclude<CameraView, 'close'>)].clone();
      const toPos = center.clone().add(dir.multiplyScalar(distance));
      if (!smooth || L.still) {
        cam.position.copy(toPos);
        controls.target.copy(center);
        glide = null;
      } else {
        glide = { fromPos: cam.position.clone(), toPos, fromT: controls.target.clone(), toT: center, at: performance.now() };
      }
      controls.update();
    };
    api.current = { reframe };

    const resize = () => {
      const w = host.clientWidth || 300;
      const h = host.clientHeight || w;
      renderer.setSize(w, h, false);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
    };
    resize();
    reframe(false);
    const ro = new ResizeObserver(() => {
      resize();
      reframe(false);
    });
    ro.observe(host);

    let raf = 0;
    let last = performance.now();
    const easeIO = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
    const tick = (now: number) => {
      const L = live.current;
      const dt = Math.min(100, now - last);
      last = now;
      if (L.playing && !L.still) L.ms += dt * L.speed;
      if (L.demo !== leadFor) {
        leadFor = L.demo;
        leadJoint = lead(L.demo);
        trailN = 0;
      }
      // The mixer poses the skeleton at this moment of the step's clip.
      useClip(L.demo, L.still);
      const loopMs = ((L.ms % LOOP_MS) + LOOP_MS) % LOOP_MS;
      if (action) action.time = L.still ? 0 : loopMs / 1000;
      mixer.update(0);
      rig.group.updateMatrixWorld(true);
      L.onTime?.(L.still ? LOOP_MS - 1 : loopMs);
      const moving = L.still ? 0 : momentAt(L.demo, loopMs).moving;

      // Trail: only while the main action happens; fades from new (orange) to old (pale).
      if (moving > 0.05 && L.playing) {
        rig.bones[JOINT_BONE[leadJoint] || 'HandR'].getWorldPosition(tmp).sub(rig.group.position);
        trailPos.copyWithin(3, 0, (TRAIL - 1) * 3);
        trailPos[0] = tmp.x;
        trailPos[1] = tmp.y;
        trailPos[2] = tmp.z;
        trailN = Math.min(TRAIL, trailN + 1);
      } else if (trailN > 0 && L.playing) {
        trailN = Math.max(0, trailN - 2);
      }
      for (let i = 0; i < TRAIL; i++) {
        const f = i < trailN ? 1 - i / TRAIL : 0;
        trailCol[i * 3] = 1 - (1 - 0.96) * f;
        trailCol[i * 3 + 1] = 1 - (1 - 0.55) * f;
        trailCol[i * 3 + 2] = 1 - (1 - 0.15) * f;
      }
      trailGeo.setDrawRange(0, trailN);
      trailGeo.attributes.position.needsUpdate = true;
      trailGeo.attributes.color.needsUpdate = true;

      if (glide) {
        const k = Math.min(1, (now - glide.at) / 750);
        const e = easeIO(k);
        cam.position.lerpVectors(glide.fromPos, glide.toPos, e);
        controls.target.lerpVectors(glide.fromT, glide.toT, e);
        if (k >= 1) glide = null;
      }
      controls.update();
      renderer.render(scene, cam);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      mixer.stopAllAction();
      mixer.uncacheRoot(rig.group);
      ro.disconnect();
      controls.dispose();
      api.current = null;
      for (const o of owned) o.dispose?.();
      renderer.dispose();
      renderer.domElement.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [instructor, module]);

  // New step: restart its loop and glide the camera to frame it (no hard cut).
  useEffect(() => {
    live.current.ms = 0;
    api.current?.reframe(true);
  }, [demo]);

  // Timeline: jump to a moment of the step (a phase button or the slider).
  useEffect(() => {
    if (seek) live.current.ms = seek.ms;
  }, [seek?.token]); // eslint-disable-line react-hooks/exhaustive-deps

  // Replay: start the movement again from the start pose.
  useEffect(() => {
    live.current.ms = 0;
  }, [replayToken]);

  // A camera preset puts the view back where the preset says.
  useEffect(() => {
    live.current.camera = camera;
    live.current.userTurned = false;
    api.current?.reframe(true);
  }, [camera, cameraToken]);

  return <div ref={hostRef} role="img" aria-label={title} className={`relative overflow-hidden ${className}`} data-instructor-3d={instructor} />;
};

export default Instructor3D;
