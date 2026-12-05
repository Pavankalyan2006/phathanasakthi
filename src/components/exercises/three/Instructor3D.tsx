// The 3D instructor (Tara or Veer) demonstrating one step, in three.js.
// It is driven by the same pose library and timeline as the flat cartoon
// (src/data/exercises/motion.ts): every frame the joints of the step's
// start → action → end loop are computed and the body's parts are placed
// between them, so limbs stay joined and bones keep their length. Built in
// code from simple shapes (toon-shaded) in the portraits' colours. When
// artist-made rigged models (GLB) exist they replace buildCharacter(); the
// player stays the same.
// Loaded lazily (own chunk). Calls onUnavailable when WebGL is missing, so
// the player can fall back to the flat cartoon.
import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { INSTRUCTORS, InstructorCharacter, Outfit } from '../../../data/exercises/characters';
import { Body3D, JointName, Vec3, bodyAt, bodyBetween, demoBounds } from '../../../data/exercises/motion';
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
  className?: string;
  title?: string;
}

const UP = new THREE.Vector3(0, 1, 0);
const v3 = (p: Vec3) => new THREE.Vector3(p[0], p[1], p[2]);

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

interface Rig {
  group: THREE.Group;
  update: (b: Body3D) => void;
}

/** Unit cylinder from y = 0 to y = 1 (placed between two joints each frame). */
const CYL = new THREE.CylinderGeometry(1, 1, 1, 18, 1, true).translate(0, 0.5, 0);
const BALL = new THREE.SphereGeometry(1, 24, 16);

function torsoGeometry(profile: [number, number][]) {
  // Lathe around Y: [radius, height 0-1] pairs, bottom to top.
  return new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 28);
}
const LOWER_TORSO = torsoGeometry([[0.0, -0.02], [0.92, 0.0], [0.97, 0.25], [0.88, 0.7], [0.84, 1.0], [0.0, 1.02]]);
const UPPER_TORSO = torsoGeometry([[0.0, -0.02], [0.84, 0.0], [0.92, 0.35], [1.0, 0.7], [0.86, 0.9], [0.45, 1.0], [0.0, 1.02]]);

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
  const add = <T extends THREE.Object3D>(o: T) => {
    o.traverse((x) => {
      if ((x as THREE.Mesh).isMesh) x.castShadow = true;
    });
    group.add(o);
    return o;
  };
  const seg = (m: THREE.Material) => add(new THREE.Mesh(CYL, m));
  const ball = (m: THREE.Material) => add(new THREE.Mesh(BALL, m));

  const placeSeg = (mesh: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3, r: number, r2 = r) => {
    const d = b.clone().sub(a);
    const len = d.length();
    mesh.position.copy(a);
    mesh.quaternion.setFromUnitVectors(UP, len > 1e-6 ? d.divideScalar(len) : UP);
    mesh.scale.set((r + r2) / 2, len, (r + r2) / 2);
  };
  const placeBall = (mesh: THREE.Mesh, p: THREE.Vector3, r: number) => {
    mesh.position.copy(p);
    mesh.scale.setScalar(r);
  };
  /** Orientation whose Y is `up` and Z is as close to `fwd` as possible (right-handed). */
  const basis = (up: THREE.Vector3, fwd: THREE.Vector3) => {
    const y = up.clone().normalize();
    let z = fwd.clone().sub(y.clone().multiplyScalar(fwd.dot(y)));
    if (z.lengthSq() < 1e-6) z = new THREE.Vector3(0, 0, 1).sub(y.clone().multiplyScalar(y.z));
    z.normalize();
    const x = new THREE.Vector3().crossVectors(y, z).normalize();
    return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  };

  // Arms: sleeve (short for the yoga T-shirt, long for the karate gi), skin, hand.
  const karate = module === 'karate';
  const arm = () => ({
    shoulder: ball(karate ? top : sleeve),
    upper: seg(karate ? top : sleeve),
    upperSkin: seg(skin),
    elbow: ball(karate ? top : skin),
    fore: seg(skin),
    foreSleeve: karate ? seg(top) : null,
    hand: ball(skin),
  });
  const leg = () => ({
    thigh: seg(bottom),
    knee: ball(bottom),
    shin: seg(bottom),
    cuff: seg(bottom),
    foot: ball(skin),
  });
  const armL = arm();
  const armR = arm();
  const legL = leg();
  const legR = leg();
  const lower = add(new THREE.Mesh(LOWER_TORSO, top));
  const upper = add(new THREE.Mesh(UPPER_TORSO, top));
  const pelvis = ball(bottom);
  const neckMesh = seg(skin);
  const belt = outfit.belt ? add(new THREE.Mesh(track(new THREE.TorusGeometry(1, 0.11, 10, 32)), mat(outfit.belt))) : null;

  // Head: a group so the face, hair and ears turn together.
  const R = 0.34;
  const head = new THREE.Group();
  const part = (m: THREE.Material, p: [number, number, number], s: [number, number, number], geo: THREE.BufferGeometry = BALL) => {
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.set(p[0] * R, p[1] * R, p[2] * R);
    mesh.scale.set(s[0] * R, s[1] * R, s[2] * R);
    mesh.castShadow = true;
    head.add(mesh);
    return mesh;
  };
  part(skin, [0, 0, 0], [1, 1, 1]);
  part(skin, [-0.98, -0.02, 0], [0.2, 0.26, 0.16]);
  part(skin, [0.98, -0.02, 0], [0.2, 0.26, 0.16]);
  part(skinShade, [0, -0.12, 0.97], [0.09, 0.07, 0.07]);
  const eyes = [-0.34, 0.34].map((x) => [part(dark, [x, 0.06, 0.9], [0.16, 0.19, 0.1]), part(white, [x + 0.05, 0.13, 0.98], [0.05, 0.05, 0.03])]);
  const lidGeo = track(new THREE.TorusGeometry(0.15, 0.03, 6, 12, Math.PI));
  const lids = [-0.34, 0.34].map((x) => {
    const m = part(dark, [x, 0.02, 0.93], [1, 1, 1], lidGeo);
    m.rotation.z = Math.PI; // ∪ shape: a closed, smiling eye
    return m;
  });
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
  group.add(head);

  const update = (b: Body3D) => {
    const J = {} as Record<JointName, THREE.Vector3>;
    for (const k of Object.keys(b.joints) as JointName[]) J[k] = v3(b.joints[k]);
    const fwd = v3(b.forward);

    // Torso: hips → waist → shoulders, each half turned its own way (shows the cat/cow arch).
    const waist = J.spine.clone().lerp(J.hip.clone().lerp(J.neck, 0.5), 0.35);
    const fitTorso = (mesh: THREE.Mesh, a: THREE.Vector3, z: THREE.Vector3, width: number, depth: number) => {
      const up = z.clone().sub(a);
      mesh.position.copy(a);
      mesh.quaternion.copy(basis(up, fwd));
      mesh.scale.set(width, up.length(), depth);
    };
    fitTorso(lower, J.hip.clone().sub(J.neck.clone().sub(J.hip).multiplyScalar(0.08)), waist, 0.29, 0.19);
    fitTorso(upper, waist, J.neck.clone().add(J.neck.clone().sub(J.hip).normalize().multiplyScalar(0.02)), 0.31, 0.2);
    const torsoUp = J.neck.clone().sub(J.hip).normalize();
    pelvis.position.copy(J.hip.clone().sub(torsoUp.clone().multiplyScalar(0.02)));
    pelvis.quaternion.copy(basis(torsoUp, fwd));
    pelvis.scale.set(0.27, 0.16, 0.18);
    if (belt) {
      belt.position.copy(J.hip.clone().lerp(J.neck, 0.2));
      belt.quaternion.copy(basis(torsoUp, fwd)).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2));
      belt.scale.set(0.285, 0.195, 0.3);
    }
    placeSeg(neckMesh, J.neck.clone().sub(torsoUp.clone().multiplyScalar(0.05)), J.head, 0.09);

    // Head sits on the neck, facing the body's front (tilting with the chin).
    const headUp = J.head.clone().sub(J.neck).normalize();
    head.position.copy(J.head.clone().add(headUp.clone().multiplyScalar(0.06)));
    head.quaternion.copy(basis(headUp, fwd));
    eyes.forEach((e) => e.forEach((m) => (m.visible = !b.eyesClosed)));
    lids.forEach((m) => (m.visible = b.eyesClosed));

    const placeArm = (a: ReturnType<typeof arm>, s: THREE.Vector3, e: THREE.Vector3, h: THREE.Vector3) => {
      placeBall(a.shoulder, s, 0.115);
      if (karate) {
        placeSeg(a.upper, s, e, 0.115, 0.105);
        a.upperSkin.visible = false;
        placeBall(a.elbow, e, 0.105);
        const cut = e.clone().lerp(h, 0.55);
        placeSeg(a.foreSleeve!, e, cut, 0.105, 0.1);
        placeSeg(a.fore, e, h, 0.075, 0.07);
      } else {
        const cut = s.clone().lerp(e, 0.55);
        placeSeg(a.upper, s, cut, 0.112, 0.108);
        placeSeg(a.upperSkin, s, e, 0.08, 0.078);
        placeBall(a.elbow, e, 0.078);
        placeSeg(a.fore, e, h, 0.076, 0.068);
      }
      placeBall(a.hand, h.clone().add(h.clone().sub(e).normalize().multiplyScalar(0.05)), b.fist ? 0.105 : 0.095);
    };
    placeArm(armL, J.shoulderL, J.elbowL, J.handL);
    placeArm(armR, J.shoulderR, J.elbowR, J.handR);

    const placeLeg = (l: ReturnType<typeof leg>, hp: THREE.Vector3, k: THREE.Vector3, f: THREE.Vector3) => {
      placeSeg(l.thigh, hp, k, 0.135, 0.12);
      placeBall(l.knee, k, 0.12);
      const ankle = k.clone().lerp(f, 0.88);
      placeSeg(l.shin, k, ankle, 0.12, 0.115);
      placeSeg(l.cuff, ankle.clone().lerp(k, 0.06), ankle, 0.125);
      // Foot: points forward (toes), flat to the shin, sole at the ankle joint.
      const shinDir = f.clone().sub(k).normalize();
      const toes = basis(shinDir.clone().negate(), fwd);
      const footFwd = new THREE.Vector3(0, 0, 1).applyQuaternion(toes);
      l.foot.position.copy(f.clone().add(footFwd.multiplyScalar(0.08)));
      l.foot.quaternion.copy(toes);
      l.foot.scale.set(0.085, 0.065, 0.16);
    };
    placeLeg(legL, J.hipL, J.kneeL, J.footL);
    placeLeg(legR, J.hipR, J.kneeR, J.footR);
  };

  return { group, update };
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
  className = '',
  title,
}) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const live = useRef({ demo, playing, speed, camera, still, ms: 0, userTurned: false });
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
      const body = L.still ? { ...bodyBetween(poseOf(L.demo.end), poseOf(L.demo.end), 1), moving: 0 } : bodyAt(L.demo, L.ms);
      rig.update(body);

      // Trail: only while the main action happens; fades from new (orange) to old (pale).
      if (body.moving > 0.05 && L.playing) {
        const p = body.joints[leadJoint];
        trailPos.copyWithin(3, 0, (TRAIL - 1) * 3);
        trailPos[0] = p[0];
        trailPos[1] = p[1];
        trailPos[2] = p[2];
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
