// The 3D girl of "My Body, My Safety", in plain three.js (own lazy chunk).
//
// Built in code from simple toon-shaded shapes, fully clothed, in the class's
// own outfit, hair, colours and proportions (CLASS_MODELS). The proportions are
// the flat drawing's (bodyGeometry), so both models agree on where each part
// is. The trunk is cut into bands with a front and a back half (trunkBands):
// every piece carries the part it belongs to, so a touch names its part
// directly and only that part lights up (glow + outline + ripple).
//
// Nothing is marked on her. The child drags to turn her all the way round and
// touches anywhere; Front / Back buttons glide the camera. Which part she
// touched is reported to the page and never stored. Calls onUnavailable when
// WebGL is missing, so the page falls back to the flat drawing.
import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { ClassModel, RegionId, View } from '../../../data/bodySafety';
import { bodyGeometry, hasTrousers, trunkBands, trunkHalfWidth } from '../../../data/bodySafety/bodyGeometry';

export interface BodyModel3DProps {
  model: ClassModel;
  selected: RegionId | null;
  /** A touch on the girl (never stored). */
  onSelect: (id: RegionId) => void;
  /** A touch beside her. */
  onMiss: () => void;
  /** The side facing the child changed (she was turned). */
  onViewChange: (view: View) => void;
  /** Turn her to this side; a new token each time a button is pressed. */
  turn: { view: View; token: number };
  /** Keyboard choice: ripple at the part's centre (a new token each time). */
  pulse?: { id: RegionId; token: number };
  still?: boolean;
  onUnavailable: () => void;
  label: string;
}

const S = 100; // drawing units per 3D unit
/** The flat drawing is wide at the shoulders; a round body reads better a little slimmer. */
const SLIM = 0.86;
const GLOW = new THREE.Color('#7c3aed');
const OUTLINE = '#a855f7';

let gradientTex: THREE.DataTexture | null = null;
function toonGradient() {
  if (gradientTex) return gradientTex;
  const data = new Uint8Array([150, 150, 150, 255, 210, 210, 210, 255, 255, 255, 255, 255]);
  gradientTex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  gradientTex.minFilter = THREE.NearestFilter;
  gradientTex.magFilter = THREE.NearestFilter;
  gradientTex.needsUpdate = true;
  return gradientTex;
}

const toon = (color: string) => new THREE.MeshToonMaterial({ color, gradientMap: toonGradient(), side: THREE.DoubleSide, emissive: new THREE.Color(0x000000) });

/** A copy of the geometry pushed out along its normals: drawn on its back side, it is an outline. */
function shell(geo: THREE.BufferGeometry, by: number) {
  const g = geo.clone();
  const pos = g.attributes.position as THREE.BufferAttribute;
  const nor = g.attributes.normal as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) pos.setXYZ(i, pos.getX(i) + nor.getX(i) * by, pos.getY(i) + nor.getY(i) * by, pos.getZ(i) + nor.getZ(i) * by);
  pos.needsUpdate = true;
  return g;
}

interface Built {
  root: THREE.Group;
  pieces: THREE.Mesh[];
  height: number;
  eyes: THREE.Mesh[];
  chest: THREE.Object3D[];
}

/** Build the class's girl. Y is up, the feet stand on y = 0, she faces +Z. */
function buildGirl(m: ClassModel): Built {
  const g = bodyGeometry(m);
  const root = new THREE.Group();
  const pieces: THREE.Mesh[] = [];
  const eyes: THREE.Mesh[] = [];
  const chest: THREE.Object3D[] = [];
  const Y = (y: number) => (g.footY - y) / S;
  const X = (x: number) => (x - g.cx) / S;
  const R = (r: number) => r / S;
  const c = m.colors;
  const add = (mesh: THREE.Mesh, region: RegionId | null, parent: THREE.Object3D = root) => {
    mesh.userData.region = region;
    parent.add(mesh);
    if (region) pieces.push(mesh);
    return mesh;
  };

  // ---- trunk: bands with front and back halves, a little flatter front-to-back
  const trunk = new THREE.Group();
  trunk.scale.set(SLIM, 1, 0.62);
  root.add(trunk);
  chest.push(trunk);
  const bands = trunkBands(m);
  const trousers = hasTrousers(m);
  bands.forEach((b, bi) => {
    const pts: THREE.Vector2[] = [];
    const steps = 7;
    if (bi === 0) {
      // round the shoulders up to the neck
      pts.push(new THREE.Vector2(R(g.headR * 0.32), Y(g.shoulderY - g.shoulderW * 0.28)));
      pts.push(new THREE.Vector2(R(g.shoulderW * 0.72), Y(g.shoulderY - g.shoulderW * 0.14)));
    }
    for (let i = 0; i <= steps; i++) {
      const y = b.y1 + ((b.y2 - b.y1) * i) / steps;
      pts.push(new THREE.Vector2(R(Math.max(2, trunkHalfWidth(g, Math.min(y, g.hem - 0.01)) || g.hipW)), Y(y)));
    }
    const last = bi === bands.length - 1;
    if (last && trousers) pts.push(new THREE.Vector2(0.001, Y(b.y2) + 0.0005)); // close between the legs
    const color = b.cloth === 'top' ? c.top : c.bottom;
    for (const half of ['front', 'back'] as const) {
      const geo = new THREE.LatheGeometry(pts, 20, half === 'front' ? -Math.PI / 2 : Math.PI / 2, Math.PI);
      const mesh = new THREE.Mesh(geo, toon(color));
      add(mesh, half === 'front' ? b.front : b.back, trunk);
    }
  });
  // a belt / waist line in the accent colour (not touchable on its own: part of the tummy/back)
  {
    const y = Y(g.privateTop);
    const r = R(trunkHalfWidth(g, g.privateTop)) * 1.02;
    const belt = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 6, 40), toon(c.accent));
    belt.rotation.x = Math.PI / 2;
    belt.position.y = y;
    trunk.add(belt);
  }

  // ---- neck and head
  const neckH = Y(g.shoulderY) - Y(g.headCy + g.headR * 0.75) + 0.03;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(R(g.headR * 0.33), R(g.headR * 0.36), neckH, 16), toon(c.skin));
  neck.position.y = Y(g.headCy + g.headR * 0.75) - neckH / 2 + 0.02;
  add(neck, 'head_face');
  const head = new THREE.Group();
  head.position.y = Y(g.headCy);
  root.add(head);
  const hr = R(g.headR);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(hr, 32, 24), toon(c.skin));
  skull.scale.set(0.95, 1.02, 0.95);
  add(skull, 'head_face', head);
  // face: eyes, smile, cheeks, ears (all part of "head and face")
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(hr * 0.11, 12, 10), new THREE.MeshBasicMaterial({ color: '#1c1917' }));
    eye.position.set(sx * hr * 0.33, hr * 0.02, hr * 0.86);
    eye.scale.set(1, 1.25, 0.6);
    add(eye, 'head_face', head);
    eyes.push(eye);
    const shine = new THREE.Mesh(new THREE.SphereGeometry(hr * 0.035, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
    shine.position.set(hr * 0.04, hr * 0.05, hr * 0.06);
    eye.add(shine);
    const cheek = new THREE.Mesh(new THREE.CircleGeometry(hr * 0.13, 16), new THREE.MeshBasicMaterial({ color: '#fb7185', transparent: true, opacity: 0.35 }));
    cheek.position.set(sx * hr * 0.52, -hr * 0.2, hr * 0.79);
    cheek.lookAt(sx * hr * 1.2, -hr * 0.4, hr * 2.2);
    add(cheek, 'head_face', head);
    const ear = new THREE.Mesh(new THREE.SphereGeometry(hr * 0.16, 12, 10), toon(c.skin));
    ear.position.set(sx * hr * 0.94, -hr * 0.05, 0);
    ear.scale.set(0.5, 1, 0.8);
    add(ear, 'head_face', head);
    const ring = new THREE.Mesh(new THREE.SphereGeometry(hr * 0.05, 8, 6), toon('#facc15'));
    ring.position.set(sx * hr * 0.98, -hr * 0.22, 0.01);
    add(ring, 'head_face', head);
  }
  const smile = new THREE.Mesh(new THREE.TorusGeometry(hr * 0.22, hr * 0.03, 6, 20, Math.PI), new THREE.MeshBasicMaterial({ color: '#7f1d1d' }));
  smile.rotation.z = Math.PI;
  smile.position.set(0, -hr * 0.22, hr * 0.9);
  add(smile, 'head_face', head);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(hr * 0.07, 10, 8), toon(c.skin));
  nose.position.set(0, -hr * 0.06, hr * 0.95);
  add(nose, 'head_face', head);

  // ---- hair
  const hairMat = toon(c.hair);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(hr * 1.07, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
  cap.rotation.x = -0.42; // lower at the back, the forehead shows
  cap.position.set(0, hr * 0.04, -hr * 0.03);
  add(cap, 'head_face', head);
  const ball = (r: number, x: number, y: number, z: number) => {
    const b = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), hairMat);
    b.position.set(x, y, z);
    return add(b, 'head_face', head);
  };
  const ribbon = (x: number, y: number, z: number) => {
    const r = new THREE.Mesh(new THREE.SphereGeometry(hr * 0.12, 10, 8), toon(c.accent));
    r.position.set(x, y, z);
    r.scale.set(1.6, 0.8, 0.8);
    return add(r, 'head_face', head);
  };
  const plait = (x: number, z: number, length: number) => {
    const grp = new THREE.Group();
    const n = Math.max(3, Math.round(length / (hr * 0.32)));
    for (let i = 0; i < n; i++) {
      const seg = new THREE.Mesh(new THREE.SphereGeometry(hr * 0.17 * (1 - i / (n * 2.2)), 12, 10), hairMat);
      seg.position.set(x, -hr * 0.55 - i * (length / n), z);
      seg.scale.set(1, 1.3, 1);
      add(seg, 'head_face', grp);
    }
    ribbon(x, -hr * 0.55 - length - hr * 0.05, z);
    head.add(grp);
  };
  switch (m.hair) {
    case 'two_puffs':
      ball(hr * 0.38, -hr * 0.78, hr * 0.62, -hr * 0.1);
      ball(hr * 0.38, hr * 0.78, hr * 0.62, -hr * 0.1);
      ribbon(-hr * 0.62, hr * 0.38, hr * 0.1);
      ribbon(hr * 0.62, hr * 0.38, hr * 0.1);
      break;
    case 'two_plaits':
      plait(-hr * 0.7, -hr * 0.35, hr * 1.4);
      plait(hr * 0.7, -hr * 0.35, hr * 1.4);
      break;
    case 'one_plait':
      plait(0, -hr * 0.85, hr * 1.7);
      break;
    case 'long_plait':
      plait(0, -hr * 0.85, hr * 2.6);
      break;
    case 'ponytail': {
      ball(hr * 0.3, 0, hr * 0.35, -hr * 1.0);
      const tail = new THREE.Mesh(new THREE.CapsuleGeometry(hr * 0.22, hr * 0.9, 6, 12), hairMat);
      tail.position.set(0, -hr * 0.35, -hr * 1.12);
      add(tail, 'head_face', head);
      ribbon(0, hr * 0.35, -hr * 1.22);
      break;
    }
    case 'bun':
      ball(hr * 0.42, 0, hr * 0.25, -hr * 1.02);
      ribbon(0, hr * 0.62, -hr * 0.95);
      break;
  }

  // ---- arms: a sleeve, the skin below it and a hand
  const longSleeves = m.outfit === 'kurta_pyjama' || m.outfit === 'salwar_dupatta';
  const armR = R(g.armW * 0.5);
  for (const side of [-1, 1]) {
    const a = new THREE.Vector3(X(g.cx + side * g.armX) * SLIM, Y(g.shoulderY + 4), 0);
    const b = new THREE.Vector3(X(g.cx + side * (g.armX + 3)) * SLIM, Y(g.handY), 0);
    const len = a.distanceTo(b);
    const arm = new THREE.Group();
    arm.position.copy(a);
    arm.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), b.clone().sub(a).normalize());
    root.add(arm);
    const sleeveLen = longSleeves ? len * 0.85 : len * 0.32;
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(armR * 1.25, armR * 1.15, sleeveLen, 14), toon(c.top));
    sleeve.position.y = -sleeveLen / 2;
    add(sleeve, 'arms_hands', arm);
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(armR * 1.25, 14, 10), toon(c.top));
    add(shoulder, 'arms_hands', arm);
    const skinLen = len - sleeveLen;
    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(armR * 0.95, armR * 0.85, skinLen, 12), toon(c.skin));
    forearm.position.y = -sleeveLen - skinLen / 2;
    add(forearm, 'arms_hands', arm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(armR * 1.35, 14, 10), toon(c.skin));
    hand.position.y = -len - armR * 0.6;
    hand.scale.set(0.9, 1.15, 0.7);
    hand.userData.hand = side;
    add(hand, 'arms_hands', arm);
    const bangle = new THREE.Mesh(new THREE.TorusGeometry(armR * 1.05, armR * 0.22, 6, 16), toon(c.accent));
    bangle.rotation.x = Math.PI / 2;
    bangle.position.y = -len + armR * 0.6;
    add(bangle, 'arms_hands', arm);
  }

  // ---- legs and shoes
  const legR = R(g.legW * 0.55);
  const legTop = Y(g.privateBottom) + 0.02;
  const ankle = 0.07;
  for (const side of [-1, 1]) {
    const x = side * R(g.hipW * 0.45) * SLIM;
    if (trousers) {
      const h = legTop - ankle;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(legR * 1.35, legR * 1.15, h, 14), toon(c.bottom));
      leg.position.set(x, ankle + h / 2, 0);
      leg.userData.leg = side;
      add(leg, 'legs_feet');
      const cuff = new THREE.Mesh(new THREE.TorusGeometry(legR * 1.15, legR * 0.18, 6, 16), toon(c.accent));
      cuff.rotation.x = Math.PI / 2;
      cuff.position.set(x, ankle + 0.005, 0);
      add(cuff, 'legs_feet');
    } else {
      const h = legTop - ankle;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(legR, legR * 0.9, h, 14), toon(c.skin));
      leg.position.set(x, ankle + h / 2, 0);
      leg.userData.leg = side;
      add(leg, 'legs_feet');
      const sock = new THREE.Mesh(new THREE.CylinderGeometry(legR * 1.02, legR * 1.0, 0.12, 14), toon('#ffffff'));
      sock.position.set(x, ankle + 0.06, 0);
      add(sock, 'legs_feet');
    }
    const ankleMesh = new THREE.Mesh(new THREE.CylinderGeometry(legR * 0.9, legR * 0.9, ankle, 12), toon(trousers ? c.skin : '#ffffff'));
    ankleMesh.position.set(x, ankle / 2 + 0.02, 0);
    add(ankleMesh, 'legs_feet');
    const shoe = new THREE.Mesh(new THREE.SphereGeometry(legR * 1.3, 16, 10), toon('#3f3f46'));
    shoe.scale.set(1, 0.55, 1.7);
    shoe.position.set(x, 0.035, legR * 0.6);
    add(shoe, 'legs_feet');
  }

  // a collar for the uniform, a dupatta (stole) round the shoulders for Class 9-10
  if (m.outfit === 'uniform_skirt' || m.outfit === 'pinafore') {
    const collar = new THREE.Mesh(new THREE.TorusGeometry(R(g.headR * 0.42), 0.018, 6, 24), toon('#ffffff'));
    collar.rotation.x = Math.PI / 2;
    collar.position.y = Y(g.shoulderY) + 0.01;
    add(collar, null, trunk); // decoration: a touch passes through to the part below
  }
  if (m.outfit === 'salwar_dupatta') {
    const stole = new THREE.Mesh(new THREE.TorusGeometry(R(g.shoulderW * 0.78), 0.028, 8, 40, Math.PI * 1.15), toon(c.accent));
    stole.rotation.set(Math.PI / 2.4, 0, Math.PI * 0.92);
    stole.position.set(0, Y(g.shoulderY) - 0.03, -0.02);
    add(stole, null, trunk);
  }

  return { root, pieces, height: Y(g.top - g.headR * 0.8), eyes, chest };
}

const BodyModel3D: React.FC<BodyModel3DProps> = ({ model, selected, onSelect, onMiss, onViewChange, turn, pulse, still, onUnavailable, label }) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const api = useRef<{
    setSelected: (id: RegionId | null) => void;
    turnTo: (v: View, instant?: boolean) => void;
    ripple: (id: RegionId) => void;
  } | null>(null);
  const cb = useRef({ onSelect, onMiss, onViewChange, onUnavailable });
  cb.current = { onSelect, onMiss, onViewChange, onUnavailable };
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const host = hostRef.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      cb.current.onUnavailable();
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.display = 'block';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight('#ffffff', '#f5d0fe', 1.5));
    const key = new THREE.DirectionalLight('#ffffff', 1.6);
    key.position.set(2, 4, 3);
    scene.add(key);
    const rim = new THREE.DirectionalLight('#e9d5ff', 0.9);
    rim.position.set(-2, 2, -3);
    scene.add(rim);

    const girl = buildGirl(model);
    scene.add(girl.root);
    const H = girl.height;

    // stage: a round platform with a soft, pulsing glow
    const stage = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.66, 0.06, 48), new THREE.MeshToonMaterial({ color: '#f5f3ff', gradientMap: toonGradient() }));
    stage.position.y = -0.03;
    scene.add(stage);
    const ringMat = new THREE.MeshBasicMaterial({ color: '#c084fc', transparent: true, opacity: 0.55, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.66, 0.84, 64), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = -0.055;
    scene.add(ring);
    const rim2 = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.012, 6, 64), new THREE.MeshBasicMaterial({ color: '#a78bfa' }));
    rim2.rotation.x = Math.PI / 2;
    rim2.position.y = 0.002;
    scene.add(rim2);

    const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 50);
    const target = new THREE.Vector3(0, H * 0.47, 0);
    const dist = H * 1.95;
    camera.position.set(0, H * 0.55, dist);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(target);
    controls.enablePan = false;
    controls.enableDamping = !still;
    controls.dampingFactor = 0.12;
    controls.minDistance = dist * 0.55;
    controls.maxDistance = dist * 1.15;
    controls.minPolarAngle = Math.PI * 0.32;
    controls.maxPolarAngle = Math.PI * 0.56;
    controls.rotateSpeed = 0.8;
    // On phones a vertical swipe still scrolls the page; a sideways swipe turns her.
    renderer.domElement.style.touchAction = 'pan-y';
    controls.update();

    // outlines (inverted hulls) for every piece, shown for the touched part only
    const outlineMat = new THREE.MeshBasicMaterial({ color: OUTLINE, side: THREE.BackSide, transparent: true, opacity: 0.9 });
    const outlines = new Map<THREE.Mesh, THREE.Mesh>();
    for (const p of girl.pieces) {
      if (!(p.material instanceof THREE.MeshToonMaterial)) continue;
      const o = new THREE.Mesh(shell(p.geometry, 0.018), outlineMat);
      o.visible = false;
      o.raycast = () => undefined;
      p.add(o);
      outlines.set(p, o);
    }

    // The touched part is tinted towards violet (its own colour mixed with it, so
    // it shows on every outfit and skin tone), outlined and gently pulsing.
    for (const p of girl.pieces) {
      const mat = p.material as THREE.MeshToonMaterial | THREE.MeshBasicMaterial;
      p.userData.base = mat.color.clone();
    }
    let current: RegionId | null = null;
    const tint = (amount: number) => {
      for (const p of girl.pieces) {
        const mat = p.material as THREE.MeshToonMaterial;
        const on = current !== null && p.userData.region === current;
        mat.color.copy(p.userData.base as THREE.Color);
        if (on && mat instanceof THREE.MeshToonMaterial) mat.color.lerp(GLOW, amount);
      }
    };
    const setSelected = (id: RegionId | null) => {
      current = id;
      tint(0.5);
      for (const p of girl.pieces) {
        const o = outlines.get(p);
        if (o) o.visible = id !== null && p.userData.region === id;
      }
    };

    // ripple where she was touched
    const ripples: { mesh: THREE.Mesh; born: number }[] = [];
    const rippleGeo = new THREE.RingGeometry(0.02, 0.032, 32);
    const addRipple = (point: THREE.Vector3, normal: THREE.Vector3) => {
      const mesh = new THREE.Mesh(rippleGeo, new THREE.MeshBasicMaterial({ color: '#7e22ce', transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthTest: false }));
      mesh.position.copy(point).addScaledVector(normal, 0.01);
      mesh.lookAt(point.clone().add(normal));
      mesh.renderOrder = 10;
      scene.add(mesh);
      ripples.push({ mesh, born: performance.now() });
      const dot = new THREE.Mesh(new THREE.CircleGeometry(0.014, 20), new THREE.MeshBasicMaterial({ color: '#ffffff', depthTest: false }));
      dot.position.copy(mesh.position);
      dot.quaternion.copy(mesh.quaternion);
      dot.renderOrder = 11;
      dot.name = 'bs-touch-dot';
      const old = scene.getObjectByName('bs-touch-dot');
      if (old) scene.remove(old);
      scene.add(dot);
    };

    // the part's centre on its visible side (for keyboard choices and tests)
    const centreOf = (id: RegionId) => {
      const box = new THREE.Box3();
      girl.pieces.filter((p) => p.userData.region === id).forEach((p) => box.expandByObject(p));
      if (box.isEmpty()) return null;
      const c = box.getCenter(new THREE.Vector3());
      const front = !['back', 'bottom'].includes(id);
      const point = new THREE.Vector3(c.x, c.y, front ? box.max.z : box.min.z);
      if (id === 'arms_hands') {
        const hand = girl.pieces.find((p) => p.userData.hand === 1);
        if (hand) hand.getWorldPosition(point);
      }
      if (id === 'legs_feet') {
        const leg = girl.pieces.find((p) => p.userData.leg === 1);
        if (leg) {
          leg.getWorldPosition(point);
          point.y = 0.18;
        }
      }
      return point;
    };
    const ripple = (id: RegionId) => {
      const p = centreOf(id);
      if (!p) return;
      addRipple(p, new THREE.Vector3(0, 0, ['back', 'bottom'].includes(id) ? -1 : 1));
    };

    // turning: Front / Back glide the camera round her
    let goal: number | null = null;
    const azimuth = () => Math.atan2(camera.position.x - target.x, camera.position.z - target.z);
    const setAzimuth = (a: number) => {
      const off = camera.position.clone().sub(controls.target);
      const sph = new THREE.Spherical().setFromVector3(off);
      sph.theta = a;
      off.setFromSpherical(sph);
      camera.position.copy(controls.target).add(off);
      camera.lookAt(controls.target);
    };
    const turnTo = (v: View, instant?: boolean) => {
      const want = v === 'front' ? 0 : Math.PI;
      if (instant || still) {
        setAzimuth(want);
        controls.update();
        goal = null;
      } else goal = want;
    };
    controls.addEventListener('start', () => (goal = null));

    // touch: a short press without dragging is a touch
    const ray = new THREE.Raycaster();
    let down: { x: number; y: number; t: number } | null = null;
    const el = renderer.domElement;
    const onDown = (e: PointerEvent) => (down = { x: e.clientX, y: e.clientY, t: performance.now() });
    const onUp = (e: PointerEvent) => {
      if (!down) return;
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      down = null;
      if (moved > 8) return;
      const r = el.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
      const hit = ray.intersectObjects(girl.pieces, false)[0];
      if (!hit) {
        cb.current.onMiss();
        return;
      }
      const id = hit.object.userData.region as RegionId;
      const normal = hit.face ? hit.face.normal.clone().transformDirection(hit.object.matrixWorld) : new THREE.Vector3(0, 0, 1);
      if (normal.dot(camera.position.clone().sub(hit.point)) < 0) normal.negate();
      addRipple(hit.point, normal);
      cb.current.onSelect(id);
    };
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointerup', onUp);

    // size
    const resize = () => {
      const w = host.clientWidth || 300;
      const h = host.clientHeight || 400;
      renderer.setSize(w, h, false);
      el.style.width = `${w}px`;
      el.style.height = `${h}px`;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    // for tests and the keyboard: where a part is on screen
    (host as any).__bsProject = (id: RegionId) => {
      const p = centreOf(id);
      if (!p) return null;
      const v = p.project(camera);
      const r = el.getBoundingClientRect();
      return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height };
    };

    let lastView: View = 'front';
    let raf = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(host);
    const t0 = performance.now();
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const now = performance.now();
      if (goal !== null) {
        const a = azimuth();
        let d = goal - a;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        if (Math.abs(d) < 0.01) {
          setAzimuth(goal);
          goal = null;
        } else setAzimuth(a + Math.sign(d) * Math.min(Math.abs(d), Math.max(0.012, Math.abs(d) * 0.08)));
      }
      controls.update();
      host.dataset.turning = goal !== null ? '1' : '0';
      const v: View = Math.cos(azimuth()) >= 0 ? 'front' : 'back';
      if (v !== lastView) {
        lastView = v;
        host.dataset.view = v;
        cb.current.onViewChange(v);
      }
      if (!visible) return;
      const t = (now - t0) / 1000;
      if (!still) {
        // breathing, a gentle sway and blinking
        girl.chest.forEach((o) => (o.scale.x = SLIM * (1 + Math.sin(t * 1.8) * 0.008)));
        girl.root.rotation.z = Math.sin(t * 0.9) * 0.008;
        const blink = t % 4 < 0.12 ? 0.1 : 1;
        girl.eyes.forEach((e) => (e.scale.y = 1.25 * blink));
        ringMat.opacity = 0.45 + Math.sin(t * 2) * 0.15;
        if (current) {
          tint(0.45 + Math.sin(t * 4) * 0.12);
          outlineMat.opacity = 0.65 + Math.sin(t * 4) * 0.3;
        }
      }
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        const age = (now - r.born) / 700;
        if (age >= 1) {
          scene.remove(r.mesh);
          (r.mesh.material as THREE.Material).dispose();
          ripples.splice(i, 1);
        } else {
          r.mesh.scale.setScalar(1 + age * 4);
          (r.mesh.material as THREE.MeshBasicMaterial).opacity = 0.95 * (1 - age);
        }
      }
      renderer.render(scene, camera);
    };
    loop();

    // she turns round once to say hello (not with reduced motion)
    if (!still) {
      setAzimuth(-Math.PI * 0.95);
      goal = 0;
    }
    api.current = { setSelected, turnTo, ripple };
    setReady(true);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointerup', onUp);
      controls.dispose();
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else mat?.dispose();
      });
      renderer.dispose();
      renderer.forceContextLoss?.();
      if (el.parentNode === host) host.removeChild(el);
      delete (host as any).__bsProject;
      api.current = null;
    };
    // The scene is built once per class model.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model.classNum, still]);

  useEffect(() => {
    if (ready) api.current?.setSelected(selected);
  }, [selected, ready]);
  useEffect(() => {
    if (ready && turn.token > 0) api.current?.turnTo(turn.view);
  }, [turn.token, ready]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (ready && pulse) api.current?.ripple(pulse.id);
  }, [pulse?.token, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  return <div ref={hostRef} id="bs-model-3d" data-view="front" data-selected={selected ?? ''} data-ready={ready} role="img" aria-label={label} className="relative h-full w-full cursor-pointer" />;
};

export default BodyModel3D;
