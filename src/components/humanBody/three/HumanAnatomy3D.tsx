// The Human Body Explorer's one and only anatomy viewer (three.js, lazy chunk).
//
// It loads the real anatomy model (public/anatomy/anatomy-body.glb, BodyParts3D via open-anatomy-3d,
// CC BY 4.0 — see src/data/humanBody/anatomyModel.ts) once per session, and every viewer on the page
// (landing, sections, quiz, find game) shows its own clone of it. Each structure is its own mesh; the
// outside parts are regions of the skin mesh, classified per vertex when the model first loads. There is
// no 2D fallback: without WebGL, or when the model cannot load, the viewer says so and offers Retry.

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import type { AnatomyLayer, AnimationMode, CameraView } from '../../../data/humanBody/types';
import type { UiLang } from '../../../data/uiStrings';
import {
  ANATOMY_MODEL_URL,
  ADDED_MESHES,
  EXCLUDED_MESHES,
  ITEM_MESHES,
  JOINT_ANCHORS,
  LAYER_MESHES,
  SKIN_REGIONS,
  SHORTS_REGION,
  isArtery,
  isVein,
  itemForMesh,
  meshGroupOf,
  skinRegionAt,
} from '../../../data/humanBody/anatomyModel';

export interface HumanAnatomy3DProps {
  layer: AnatomyLayer;
  selectedPartId: string | null;
  onSelectPart: (partId: string) => void;
  cameraView: CameraView;
  cameraCommand: { type: 'view' | 'zoomIn' | 'zoomOut' | 'reset' | 'focus'; seq: number };
  animationMode: AnimationMode;
  playing: boolean;
  speed: number;
  stepIndex: number;
  /** Number of steps of the current animation (a paused animation shows step stepIndex of stepCount). */
  stepCount?: number;
  restartToken: number;
  armFlex?: number;
  onUnavailable?: () => void;
  labels?: Record<string, string>;
  labelMode?: 'off' | 'selected' | 'all';
  autoRotate?: boolean;
  /** Further layers shown together with `layer` (e.g. skeleton + muscles). */
  extraLayers?: AnatomyLayer[];
  /** Show only the selected structure (and a faint outline of the body). */
  isolate?: boolean;
  lang?: UiLang;
}

const TEXT: Record<string, Record<UiLang, string>> = {
  loading: { English: 'Loading the 3D body…', Telugu: '3D శరీరం లోడ్ అవుతోంది…', Hindi: '3D शरीर लोड हो रहा है…' },
  failed: { English: 'The 3D body could not be loaded.', Telugu: '3D శరీరం లోడ్ కాలేదు.', Hindi: '3D शरीर लोड नहीं हो सका।' },
  failedHelp: {
    English: 'Check the internet connection and try again.',
    Telugu: 'ఇంటర్నెట్ కనెక్షన్ చూసి మళ్లీ ప్రయత్నించండి.',
    Hindi: 'इंटरनेट कनेक्शन जाँचें और फिर से कोशिश करें।',
  },
  noGl: {
    English: '3D viewing is not available on this device or browser.',
    Telugu: 'ఈ పరికరం లేదా బ్రౌజర్‌లో 3D చూడటం సాధ్యం కాదు.',
    Hindi: 'इस डिवाइस या ब्राउज़र पर 3D देखना उपलब्ध नहीं है।',
  },
  noGlHelp: {
    English: 'The Human Body Explorer needs WebGL: use a recent Chrome, Edge, Firefox or Safari and turn on hardware acceleration in the browser settings.',
    Telugu: 'హ్యూమన్ బాడీ ఎక్స్‌ప్లోరర్‌కు WebGL కావాలి: కొత్త Chrome, Edge, Firefox లేదా Safari వాడండి, బ్రౌజర్ సెట్టింగ్స్‌లో హార్డ్‌వేర్ యాక్సిలరేషన్ ఆన్ చేయండి.',
    Hindi: 'ह्यूमन बॉडी एक्सप्लोरर को WebGL चाहिए: नया Chrome, Edge, Firefox या Safari इस्तेमाल करें और ब्राउज़र सेटिंग में हार्डवेयर एक्सेलेरेशन चालू करें।',
  },
  lost: { English: 'The 3D view stopped (the graphics card was reset).', Telugu: '3D చిత్రం ఆగిపోయింది (గ్రాఫిక్స్ రీసెట్ అయింది).', Hindi: '3D दृश्य रुक गया (ग्राफ़िक्स रीसेट हुआ)।' },
  retry: { English: 'Try again', Telugu: 'మళ్లీ ప్రయత్నించండి', Hindi: 'फिर से कोशिश करें' },
};

// ------------------------------------------------------------------------------------------------
// Loading the model once per session
// ------------------------------------------------------------------------------------------------

interface SkinInfo {
  centroid: THREE.Vector3[];
  /** Which way a camera should look at each region from: front, back or side. */
  facing: THREE.Vector3[];
}
interface ModelTemplate {
  root: THREE.Object3D;
  skin: SkinInfo;
}

let templatePromise: Promise<ModelTemplate> | null = null;
const progressListeners = new Set<(p: number) => void>();

function prepareTemplate(root: THREE.Object3D): ModelTemplate {
  root.updateMatrixWorld(true);
  // GLTFLoader makes names unique: the skin mesh sits under a group also called "skin" and arrives as
  // "skin_1". Give every mesh its structure key back.
  const meshesFound: THREE.Mesh[] = [];
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const base = m.name.replace(/_\d+$/, '');
    if (meshGroupOf(m.name) === null && meshGroupOf(base) !== null) m.name = base;
    meshesFound.push(m);
  });
  for (const m of meshesFound) if (EXCLUDED_MESHES.includes(m.name)) m.removeFromParent();
  const skin = meshesFound.find((m) => m.name === 'skin');
  const n = SKIN_REGIONS.length;
  const centroid = Array.from({ length: n }, () => new THREE.Vector3());
  const facing = Array.from({ length: n }, () => new THREE.Vector3(0, 0, 1));
  if (skin && skin.isMesh) {
    const g = skin.geometry as THREE.BufferGeometry;
    const pos = g.getAttribute('position');
    const nor = g.getAttribute('normal');
    const region = new Float32Array(pos.count);
    const counts = new Array(n).fill(0);
    const v = new THREE.Vector3();
    // Paired parts (knees, hands, ears…) are anchored on the body's left side (+x), so a label or a
    // test tap lands on the part, not in the gap between the two.
    const sideCount = new Array(n).fill(0);
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(skin.matrixWorld);
      if (v.x >= -0.004) sideCount[SKIN_REGIONS.indexOf(skinRegionAt([v.x, v.y, v.z]))]++;
    }
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(skin.matrixWorld);
      const r = SKIN_REGIONS.indexOf(skinRegionAt([v.x, v.y, v.z]));
      region[i] = r;
      if (sideCount[r] > 0 && v.x < -0.004) continue;
      centroid[r].add(v);
      counts[r]++;
    }
    for (let r = 0; r < n; r++) if (counts[r]) centroid[r].divideScalar(counts[r]);
    for (let r = 0; r < n; r++) {
      const c = centroid[r];
      if (SKIN_REGIONS[r] === 'ears') facing[r].set(Math.sign(c.x) || 1, 0, 0);
      else if (c.z < -0.04) facing[r].set(c.x * 1.5, 0, -1).normalize();
      else facing[r].set(c.x * 1.5, 0, 1).normalize();
    }
    // The average lies inside the body: anchor each region on its own skin point nearest a spot a little
    // outside that average, on the side the region faces (so the anchor can be seen and tapped).
    const best = new Array(n).fill(Infinity);
    const surface = centroid.map((c) => c.clone());
    const outward = centroid.map((c, r) => c.clone().addScaledVector(facing[r], 0.12));
    for (let i = 0; i < pos.count; i++) {
      const r = region[i];
      v.fromBufferAttribute(pos, i).applyMatrix4(skin.matrixWorld);
      if (sideCount[r] > 0 && v.x < -0.004) continue;
      const d = v.distanceToSquared(outward[r]);
      if (d < best[r]) {
        best[r] = d;
        surface[r].copy(v);
      }
    }
    for (let r = 0; r < n; r++) centroid[r].copy(surface[r]);
    g.setAttribute('aRegion', new THREE.BufferAttribute(region, 1));

    // A children's model: the skin keeps no shape of the external genitals. The front of the pelvis
    // (|x| < 4.6 cm, 0.722–0.872 m) becomes one smooth surface facing forward, level with the thighs
    // around it (z ≈ 6.4 cm, measured on this skin); the painted swim shorts cover it.
    const inv = new THREE.Matrix4().copy(skin.matrixWorld).invert();
    const fwd = new THREE.Vector3(0, 0.05, 1).normalize();
    let flattened = 0;
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(skin.matrixWorld);
      if (Math.abs(v.x) < 0.046 && v.y > 0.722 && v.y < 0.872 && v.z > 0.0) {
        v.z = 0.064 - Math.max(0, Math.abs(v.x) - 0.026) * 0.25;
        v.applyMatrix4(inv);
        pos.setXYZ(i, v.x, v.y, v.z);
        if (nor) nor.setXYZ(i, fwd.x, fwd.y, fwd.z);
        flattened++;
      }
    }
    if (flattened) {
      pos.needsUpdate = true;
      if (nor) nor.needsUpdate = true;
      g.computeBoundingBox();
    }
  }
  for (const o of root.children) o.traverse((m) => {
    const mesh = m as THREE.Mesh;
    if (mesh.isMesh) mesh.geometry.computeBoundingSphere();
  });
  return { root, skin: { centroid, facing } };
}

function loadTemplate(): Promise<ModelTemplate> {
  if (!templatePromise) {
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    templatePromise = new Promise<ModelTemplate>((resolve, reject) => {
      loader.load(
        ANATOMY_MODEL_URL,
        (gltf) => {
          try {
            resolve(prepareTemplate(gltf.scene));
          } catch (e) {
            reject(e);
          }
        },
        (ev) => {
          if (ev.total) progressListeners.forEach((f) => f(ev.loaded / ev.total));
        },
        (err) => reject(err)
      );
    });
    templatePromise.catch(() => {
      templatePromise = null;
    });
  }
  return templatePromise;
}

// ------------------------------------------------------------------------------------------------
// Colours and materials
// ------------------------------------------------------------------------------------------------

const ORGAN_COLORS: Record<string, string> = {
  brain: '#e9a6b4', cerebellum: '#df93a4', brainstem: '#d98c9c', pituitary: '#c97a8c', eye_l: '#f5f2ec', eye_r: '#f5f2ec',
  tongue: '#d4646e', salivary_glands: '#e3b48a', pharynx: '#e0a090', larynx: '#e6c3b0', trachea: '#e8cdb9',
  bronchi: '#e3bfae', lung_l: '#ee9a9a', lung_r: '#ee9a9a', thymus: '#e9b9a0', heart: '#c0392b', esophagus: '#d98c7c',
  stomach: '#e3a27c', liver: '#8e3b2f', gallbladder: '#4f8a3c', pancreas: '#e8c27c', spleen: '#7d2e4c',
  small_intestine: '#e8b48f', colon: '#c98a6c', appendix: '#c98a6c', kidney_l: '#9c3d3d', kidney_r: '#9c3d3d',
  adrenal_l: '#e0b84a', adrenal_r: '#e0b84a', ureter_l: '#e2c072', ureter_r: '#e2c072', bladder: '#e7c37c', urethra: '#e2c072',
};

function baseColorOf(key: string): string {
  const g = meshGroupOf(key);
  if (key === 'teeth') return '#fbf7ea';
  if (g === 'skeleton') return '#eee5d1';
  if (g === 'muscles') return key === 'diaphragm' ? '#cf7a68' : '#c25a4c';
  if (g === 'vessels') return key === 'pulmonary_vessels' ? '#9a5bd6' : isVein(key) ? '#3d6fd8' : '#d63a3a';
  if (g === 'nerves' || key.startsWith('nerves_') || key === 'spinal_cord_tube') return '#f2c94c';
  return ORGAN_COLORS[key] || '#d9a08a';
}

const HIGHLIGHT = new THREE.Color('#8b5cf6');

type FlowUniforms = { uTime: { value: number }; uFlow: { value: number }; uOrigin: { value: THREE.Vector3 }; uDir: { value: number }; uFlowColor: { value: THREE.Color } };

/** A standard material with a travelling glow: blood leaving the heart, signals leaving the brain. */
function makeFlowMaterial(color: string, dir: number, flowColor: string, origin: THREE.Vector3): THREE.MeshStandardMaterial & { userData: { flow: FlowUniforms } } {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.02 });
  const u: FlowUniforms = {
    uTime: { value: 0 },
    uFlow: { value: 0 },
    uOrigin: { value: origin },
    uDir: { value: dir },
    uFlowColor: { value: new THREE.Color(flowColor) },
  };
  m.userData.flow = u;
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, u);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vFlowPos;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvFlowPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vFlowPos;\nuniform float uTime; uniform float uFlow; uniform vec3 uOrigin; uniform float uDir; uniform vec3 uFlowColor;')
      .replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\nif (uFlow > 0.0) { float d = distance(vFlowPos, uOrigin); float w = pow(0.5 + 0.5 * sin(d * 34.0 - uDir * uTime * 5.0), 10.0); totalEmissiveRadiance += uFlowColor * w * uFlow; }'
      );
  };
  return m as THREE.MeshStandardMaterial & { userData: { flow: FlowUniforms } };
}

const ARM_FIRST = SKIN_REGIONS.indexOf('arms');
const ARM_LAST = SKIN_REGIONS.indexOf('fingers');

type SkinUniforms = { uSel: { value: number[] }; uHover: { value: number }; uPulse: { value: number }; uShorts: { value: THREE.Color }; uHighlight: { value: THREE.Color } };

/** The skin: painted swim shorts (region 0) and a glow on the selected regions. */
function makeSkinMaterial(): THREE.MeshStandardMaterial & { userData: { skin: SkinUniforms } } {
  const m = new THREE.MeshStandardMaterial({ color: '#cf9672', roughness: 0.62, metalness: 0 });
  const u: SkinUniforms = {
    uSel: { value: new Array(SKIN_REGIONS.length).fill(0) },
    uHover: { value: -1 },
    uPulse: { value: 0.5 },
    uShorts: { value: new THREE.Color('#2747a8') },
    uHighlight: { value: HIGHLIGHT.clone() },
  };
  m.userData.skin = u;
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, u);
    const n = SKIN_REGIONS.length;
    shader.vertexShader = shader.vertexShader
      // flat: one region per triangle. Interpolated, a triangle between region 0 and 17 passed through 15 (hands) and lit up.
      .replace('#include <common>', '#include <common>\nattribute float aRegion;\nflat varying float vRegion;\nvarying float vWorldY;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRegion = aRegion;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWorldY = (modelMatrix * vec4(transformed, 1.0)).y;');
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>\nflat varying float vRegion;\nvarying float vWorldY;\nuniform float uSel[${n}]; uniform float uHover; uniform float uPulse; uniform vec3 uShorts; uniform vec3 uHighlight;`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>\nint ri = int(vRegion + 0.5);\nfloat sel = 0.0;\nfor (int i = 0; i < ${n}; i++) { if (i == ri) sel = uSel[i]; }\nbool armPart = ri >= ${ARM_FIRST} && ri <= ${ARM_LAST};\nbool shorts = vWorldY > 0.705 && vWorldY < 0.965 && !armPart;\nif (shorts) { diffuseColor.rgb = uShorts; sel = 0.0; }\ndiffuseColor.rgb = mix(diffuseColor.rgb, uHighlight, sel * 0.55);`
      )
      .replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uHighlight * sel * (0.18 + 0.3 * uPulse);\nif (abs(vRegion - uHover) < 0.5 && !shorts) totalEmissiveRadiance += vec3(0.12, 0.1, 0.18);'
      )
      // The shorts are one flat cloth colour (a soft top-to-bottom shade only): no lighting, so no shape underneath can show through.
      .replace(
        '#include <opaque_fragment>',
        'if (shorts) { outgoingLight = uShorts * (0.78 + 0.12 * smoothstep(0.705, 0.965, vWorldY)); }\n#include <opaque_fragment>'
      );
  };
  return m as THREE.MeshStandardMaterial & { userData: { skin: SkinUniforms } };
}

// ------------------------------------------------------------------------------------------------
// Shapes the model lacks (simplified, labelled as such)
// ------------------------------------------------------------------------------------------------

function tube(points: [number, number, number][], radius: number): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return new THREE.TubeGeometry(curve, Math.max(24, points.length * 12), radius, 8, false);
}
const mirror = (pts: [number, number, number][]) => pts.map(([x, y, z]) => [-x, y, z] as [number, number, number]);
const ARM_NERVE: [number, number, number][] = [[0.015, 1.44, -0.042], [0.08, 1.41, -0.03], [0.16, 1.37, -0.015], [0.19, 1.25, -0.012], [0.205, 1.12, -0.012], [0.232, 1.0, -0.002], [0.25, 0.89, 0.02], [0.268, 0.8, 0.045]];
const LEG_NERVE: [number, number, number][] = [[0.012, 1.02, -0.04], [0.05, 0.94, -0.06], [0.08, 0.85, -0.075], [0.08, 0.66, -0.055], [0.077, 0.47, -0.065], [0.085, 0.27, -0.045], [0.09, 0.08, -0.05], [0.1, 0.025, 0.04]];
const ADDED_SHAPES: Record<(typeof ADDED_MESHES)[number], () => THREE.BufferGeometry> = {
  spinal_cord_tube: () => tube([[0, 1.548, -0.042], [0, 1.47, -0.041], [0, 1.4, -0.047], [0, 1.3, -0.058], [0, 1.2, -0.053], [0, 1.11, -0.04]], 0.0055),
  nerves_arm_l: () => tube(ARM_NERVE, 0.0026),
  nerves_arm_r: () => tube(mirror(ARM_NERVE), 0.0026),
  nerves_leg_l: () => tube(LEG_NERVE, 0.0034),
  nerves_leg_r: () => tube(mirror(LEG_NERVE), 0.0034),
  urethra: () => tube([[0, 0.792, 0.012], [0, 0.775, 0.016], [0, 0.758, 0.022]], 0.004),
};

// ------------------------------------------------------------------------------------------------
// Camera presets
// ------------------------------------------------------------------------------------------------

const TARGET = new THREE.Vector3(0, 0.9, 0);
const DIST = 3.05;
const VIEW_DIR: Record<CameraView, THREE.Vector3> = {
  front: new THREE.Vector3(0, 0.06, 1).normalize(),
  back: new THREE.Vector3(0, 0.06, -1).normalize(),
  left: new THREE.Vector3(1, 0.06, 0).normalize(),
  right: new THREE.Vector3(-1, 0.06, 0).normalize(),
};

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

// ------------------------------------------------------------------------------------------------
// Component
// ------------------------------------------------------------------------------------------------

type Status = { kind: 'loading'; progress: number } | { kind: 'ready' } | { kind: 'error'; why: 'failed' | 'noGl' | 'lost' };

export const HumanAnatomy3D: React.FC<HumanAnatomy3DProps> = (props) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const propsRef = useRef(props);
  propsRef.current = props;
  const [status, setStatus] = useState<Status>({ kind: 'loading', progress: 0 });
  const [attempt, setAttempt] = useState(0);
  const apiRef = useRef<{ sync: () => void; camera: (cmd: HumanAnatomy3DProps['cameraCommand'], view: CameraView) => void; restart: () => void } | null>(null);
  const lang: UiLang = props.lang ?? 'English';

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let disposed = false;
    setStatus({ kind: 'loading', progress: 0 });

    // ---- renderer ----
    let renderer: THREE.WebGLRenderer;
    let softwareGl = false;
    try {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2');
      if (!gl) throw new Error('no webgl2');
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      const gpu = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : '';
      softwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      renderer = new THREE.WebGLRenderer({ antialias: !softwareGl, powerPreference: 'high-performance' });
    } catch {
      setStatus({ kind: 'error', why: 'noGl' });
      propsRef.current.onUnavailable?.();
      return;
    }
    const reducedMotion = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    renderer.setPixelRatio(softwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.touchAction = 'none';
    canvas.setAttribute('aria-hidden', 'true');
    host.prepend(canvas);
    const onLost = (e: Event) => {
      e.preventDefault();
      if (!disposed) setStatus({ kind: 'error', why: 'lost' });
    };
    canvas.addEventListener('webglcontextlost', onLost);

    // ---- scene ----
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#f3f7fb');
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.add(new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 0.75));
    const key = new THREE.DirectionalLight(0xfff7ed, 1.5);
    key.position.set(2.5, 4, 3);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xbae6fd, 0.7);
    rim.position.set(-2.5, 2.5, -3);
    scene.add(rim);

    // floor: a soft round shadow
    const shadowTex = (() => {
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const g = c.getContext('2d')!;
      const grd = g.createRadialGradient(64, 64, 4, 64, 64, 64);
      grd.addColorStop(0, 'rgba(15,23,42,0.28)');
      grd.addColorStop(1, 'rgba(15,23,42,0)');
      g.fillStyle = grd;
      g.fillRect(0, 0, 128, 128);
      return new THREE.CanvasTexture(c);
    })();
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0.001;
    scene.add(floor);

    // ---- camera + controls ----
    const camera = new THREE.PerspectiveCamera(34, 1, 0.01, 30);
    camera.position.copy(TARGET).addScaledVector(VIEW_DIR.front, DIST);
    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.09;
    controls.enablePan = true;
    controls.screenSpacePanning = true;
    controls.minDistance = 0.22;
    controls.maxDistance = 6;
    controls.target.copy(TARGET);
    controls.autoRotateSpeed = 1.4;
    controls.update();
    let userTouched = false;
    const rotateUntil = performance.now() + 20000;
    const mayRotate = () => !!propsRef.current.autoRotate && !reducedMotion && !softwareGl && !userTouched && performance.now() < rotateUntil;

    let frames = 2;
    const invalidate = () => {
      frames = Math.max(frames, 2);
    };
    controls.addEventListener('change', invalidate);
    controls.addEventListener('start', () => {
      userTouched = true;
      transition = null;
    });

    const resize = () => {
      const w = Math.max(host.clientWidth, 200);
      const h = Math.max(host.clientHeight, 200);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      invalidate();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    let onScreen = true;
    const io = new IntersectionObserver((es) => {
      onScreen = es.some((e) => e.isIntersecting);
      if (onScreen) invalidate();
    });
    io.observe(host);

    // ---- labels + hover name (HTML over the canvas) ----
    const labelLayer = document.createElement('div');
    labelLayer.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden;';
    host.appendChild(labelLayer);
    const labelEls = new Map<string, HTMLDivElement>();
    const hoverTip = document.createElement('div');
    hoverTip.dataset.testid = 'model-hover-name';
    hoverTip.style.cssText = 'position:absolute;display:none;pointer-events:none;padding:2px 8px;border-radius:9999px;background:rgba(15,23,42,0.85);color:white;font:700 12px system-ui;white-space:nowrap;transform:translate(10px,-24px);';
    host.appendChild(hoverTip);

    // ---- state built once the model arrives ----
    const meshes = new Map<string, THREE.Mesh>();
    // Depth-only copy of the see-through skin, drawn just before it: only the nearest skin surface is blended, so
    // folds (ears, fingers, the flattened hips under the shorts) never stack into darker shapes.
    let skinDepth: THREE.Mesh | null = null;
    const materials: THREE.Material[] = [];
    const geometries: THREE.BufferGeometry[] = [];
    const centers = new Map<string, THREE.Vector3>();
    let skinMat: ReturnType<typeof makeSkinMaterial> | null = null;
    let skinInfo: SkinInfo | null = null;
    let model: THREE.Group | null = null;
    const jointMarkers: THREE.Mesh[] = [];
    const bolus = new THREE.Mesh(new THREE.SphereGeometry(0.011, 16, 12), new THREE.MeshStandardMaterial({ color: '#f59e0b', emissive: '#f59e0b', emissiveIntensity: 0.8 }));
    geometries.push(bolus.geometry);
    materials.push(bolus.material as THREE.Material);
    bolus.visible = false;
    scene.add(bolus);
    const pivots: { elbow?: THREE.Object3D; knee?: THREE.Object3D } = {};
    const baseScale = new Map<string, THREE.Vector3>();
    const basePos = new Map<string, THREE.Vector3>();
    let digestPath: THREE.CatmullRomCurve3 | null = null;
    let pickables: THREE.Object3D[] = [];
    let selectedKeys = new Set<string>();
    let selectedRegions = new Set<number>();
    let hoverRegion = -1;

    const centerOf = (keys: string[]): THREE.Vector3 | null => {
      const box = new THREE.Box3();
      let any = false;
      for (const k of keys) {
        if (k.startsWith('skin:')) {
          const name = k.slice(5);
          const idxs = name === '*' ? SKIN_REGIONS.map((_, i) => i).filter((i) => i !== SHORTS_REGION) : [SKIN_REGIONS.indexOf(name as (typeof SKIN_REGIONS)[number])];
          for (const i of idxs) if (i > 0 && skinInfo) {
            box.expandByPoint(skinInfo.centroid[i]);
            any = true;
          }
        } else if (k === 'joint:*') {
          for (const p of Object.values(JOINT_ANCHORS)) box.expandByPoint(new THREE.Vector3(...p));
          any = true;
        } else if (k.startsWith('joint:')) {
          const p = JOINT_ANCHORS[k.slice(6)];
          if (p) {
            box.expandByPoint(new THREE.Vector3(...p));
            any = true;
          }
        } else {
          const m = meshes.get(k);
          if (m) {
            box.expandByObject(m);
            any = true;
          }
        }
      }
      return any ? box.getCenter(new THREE.Vector3()) : null;
    };
    /** A point on the item itself: its first mesh, or its first skin region. */
    const anchorOf = (keys: string[]): THREE.Vector3 | null => {
      for (const k of keys) {
        const c = k.startsWith('skin:') || k.startsWith('joint:') ? centerOf([k]) : meshes.get(k) ? centerOf([k]) : null;
        if (c) return c;
      }
      return null;
    };
    const boxOf = (keys: string[]): THREE.Box3 | null => {
      const box = new THREE.Box3();
      let any = false;
      for (const k of keys) {
        const m = meshes.get(k);
        if (m) {
          box.expandByObject(m);
          any = true;
        } else if (k.startsWith('skin:') || k.startsWith('joint:')) {
          const c = centerOf([k]);
          if (c) {
            box.expandByPoint(c.clone().addScalar(0.06));
            box.expandByPoint(c.clone().addScalar(-0.06));
            any = true;
          }
        }
      }
      return any ? box : null;
    };

    // ---- what is visible, faint, or hidden ----
    const sync = () => {
      if (!model) return;
      const p = propsRef.current;
      const layers = [p.layer, ...(p.extraLayers || []).filter((l) => l !== p.layer)];
      const itemKeys = p.selectedPartId ? (ITEM_MESHES[p.selectedPartId] || meshKeysOfStructure(p.selectedPartId)) : [];
      selectedKeys = new Set(itemKeys.filter((k) => !k.startsWith('skin:') && !k.startsWith('joint:')));
      selectedRegions = new Set<number>();
      for (const k of itemKeys) if (k.startsWith('skin:')) {
        const r = k.slice(5);
        if (r === '*') SKIN_REGIONS.forEach((_, i) => i !== SHORTS_REGION && selectedRegions.add(i));
        else selectedRegions.add(SKIN_REGIONS.indexOf(r as (typeof SKIN_REGIONS)[number]));
      }
      const isolating = !!p.isolate && (selectedKeys.size > 0 || selectedRegions.size > 0);
      const main = new Set<string>();
      const context = new Set<string>();
      for (const l of layers) LAYER_MESHES[l].main.forEach((k) => main.add(k));
      LAYER_MESHES[p.layer].context.forEach((k) => !main.has(k) && context.add(k));
      const externalPrimary = p.layer === 'external';
      const innerSelected = externalPrimary && selectedKeys.size > 0;
      pickables = [];
      for (const [k, m] of meshes) {
        const mat = m.material as THREE.MeshStandardMaterial;
        let state: 'main' | 'context' | 'ghost' | 'hidden';
        if (k === 'skin') {
          if (isolating) state = selectedRegions.size > 0 ? 'main' : 'ghost';
          else if (externalPrimary) state = layers.length > 1 || innerSelected ? 'context' : 'main';
          else state = layers.includes('external') ? 'context' : 'ghost';
        } else if (isolating) state = selectedKeys.has(k) ? 'main' : 'hidden';
        else if (main.has(k) || (innerSelected && selectedKeys.has(k))) state = 'main';
        else if (context.has(k)) state = 'context';
        else state = 'hidden';
        m.visible = state !== 'hidden';
        const transparent = state === 'context' || state === 'ghost';
        const opacity = state === 'ghost' ? 0.1 : state === 'context' ? (k === 'skin' ? 0.32 : 0.2) : 1;
        if (mat.transparent !== transparent) mat.needsUpdate = true;
        mat.transparent = transparent;
        mat.opacity = opacity;
        mat.depthWrite = !transparent;
        m.renderOrder = k === 'skin' ? 10 : transparent ? 5 : 0;
        const pickable = k === 'skin' ? externalPrimary && state !== 'ghost' : state === 'main';
        if (pickable && m.visible) pickables.push(m);
      }
      const skinNow = meshes.get('skin');
      if (skinDepth && skinNow) skinDepth.visible = skinNow.visible && (skinNow.material as THREE.Material).transparent;
      const jointsOn = !isolating && (layers.includes('skeleton') || layers.includes('muscular')) || (isolating && p.selectedPartId === 'joints_overview');
      for (const j of jointMarkers) {
        j.visible = jointsOn;
        if (jointsOn) pickables.push(j);
      }
      if (skinMat) {
        skinMat.userData.skin.uSel.value = SKIN_REGIONS.map((_, i) => (selectedRegions.has(i) ? 1 : 0));
      }
      updateHighlights(1);
      invalidate();
    };

    const meshKeysOfStructure = (id: string): string[] => {
      if (!id.startsWith('s:')) return [];
      const sid = id.slice(2);
      const out: string[] = [];
      for (const k of meshes.keys()) if (itemForMesh(k) === `s:${sid}`) out.push(k);
      return out;
    };

    const updateHighlights = (pulse: number) => {
      for (const [k, m] of meshes) {
        if (k === 'skin') continue;
        const mat = m.material as THREE.MeshStandardMaterial;
        if (selectedKeys.has(k)) {
          mat.emissive.copy(HIGHLIGHT);
          mat.emissiveIntensity = 0.25 + 0.35 * pulse;
        } else {
          mat.emissive.setRGB(0, 0, 0);
          mat.emissiveIntensity = 1;
        }
      }
      const jointsSelected = propsRef.current.selectedPartId === 'joints_overview';
      for (const j of jointMarkers) (j.material as THREE.MeshStandardMaterial).emissiveIntensity = jointsSelected ? 0.4 + 0.5 * pulse : 0.15;
      if (skinMat) skinMat.userData.skin.uPulse.value = pulse;
    };

    // ---- camera moves ----
    let transition: { fromPos: THREE.Vector3; toPos: THREE.Vector3; fromT: THREE.Vector3; toT: THREE.Vector3; start: number; dur: number } | null = null;
    const moveTo = (pos: THREE.Vector3, target: THREE.Vector3) => {
      transition = { fromPos: camera.position.clone(), toPos: pos, fromT: controls.target.clone(), toT: target, start: performance.now(), dur: reducedMotion ? 1 : 650 };
      invalidate();
    };
    const runCamera = (cmd: HumanAnatomy3DProps['cameraCommand'], view: CameraView) => {
      const dir = camera.position.clone().sub(controls.target);
      if (cmd.type === 'view') moveTo(TARGET.clone().addScaledVector(VIEW_DIR[view], DIST), TARGET.clone());
      else if (cmd.type === 'reset') moveTo(TARGET.clone().addScaledVector(VIEW_DIR.front, DIST), TARGET.clone());
      else if (cmd.type === 'zoomIn' || cmd.type === 'zoomOut') {
        const f = cmd.type === 'zoomIn' ? 0.72 : 1.38;
        const len = THREE.MathUtils.clamp(dir.length() * f, controls.minDistance, controls.maxDistance);
        moveTo(controls.target.clone().addScaledVector(dir.normalize(), len), controls.target.clone());
      } else if (cmd.type === 'focus') {
        const p = propsRef.current;
        const keys = p.selectedPartId ? (ITEM_MESHES[p.selectedPartId] || meshKeysOfStructure(p.selectedPartId)) : [];
        const box = boxOf(keys);
        if (!box) return;
        const c = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3()).length();
        const len = THREE.MathUtils.clamp(size * 1.9 + 0.25, 0.35, 3.4);
        let d = dir.normalize();
        // Outside parts are seen from the side they face.
        const region = keys.find((k) => k.startsWith('skin:') && k !== 'skin:*');
        if (region && skinInfo) {
          const f = skinInfo.facing[SKIN_REGIONS.indexOf(region.slice(5) as (typeof SKIN_REGIONS)[number])];
          if (f) d = f.clone().setY(0.12).normalize();
        }
        moveTo(c.clone().addScaledVector(d, len), c);
      }
    };

    // ---- picking ----
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const pickAt = (clientX: number, clientY: number): string | null => {
      const r = canvas.getBoundingClientRect();
      ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(pickables, false);
      for (const h of hits) {
        const name = h.object.name;
        if (name === 'skin') {
          const g = (h.object as THREE.Mesh).geometry;
          const reg = g.getAttribute('aRegion');
          const r0 = reg && h.face ? Math.round(reg.getX(h.face.a)) : 0;
          const id = itemForMesh(`skin:${SKIN_REGIONS[r0]}`);
          if (id) return id;
          continue; // the painted shorts: look behind
        }
        const id = itemForMesh(name);
        if (id) return id;
      }
      return null;
    };
    let downAt: { x: number; y: number } | null = null;
    const onDown = (e: PointerEvent) => {
      downAt = { x: e.clientX, y: e.clientY };
    };
    const onUp = (e: PointerEvent) => {
      if (!downAt) return;
      const moved = Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y);
      downAt = null;
      if (moved > 8) return;
      const id = pickAt(e.clientX, e.clientY);
      if (id) propsRef.current.onSelectPart(id);
    };
    let hoverPending = false;
    let lastMove: PointerEvent | null = null;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      lastMove = e;
      if (hoverPending) return;
      hoverPending = true;
      setTimeout(() => {
        hoverPending = false;
        if (!lastMove || disposed) return;
        const id = pickAt(lastMove.clientX, lastMove.clientY);
        const names = propsRef.current.labels || {};
        const r = host.getBoundingClientRect();
        if (id && names[id]) {
          hoverTip.textContent = names[id];
          hoverTip.style.left = `${lastMove.clientX - r.left}px`;
          hoverTip.style.top = `${lastMove.clientY - r.top}px`;
          hoverTip.style.display = 'block';
        } else hoverTip.style.display = 'none';
        const region = id && SKIN_REGIONS.includes(id as (typeof SKIN_REGIONS)[number]) && propsRef.current.layer === 'external' ? SKIN_REGIONS.indexOf(id as (typeof SKIN_REGIONS)[number]) : -1;
        if (region !== hoverRegion) {
          hoverRegion = region;
          if (skinMat) skinMat.userData.skin.uHover.value = region;
          invalidate();
        }
      }, 90);
    };
    const onLeave = () => {
      hoverTip.style.display = 'none';
      if (hoverRegion !== -1 && skinMat) {
        hoverRegion = -1;
        skinMat.userData.skin.uHover.value = -1;
        invalidate();
      }
    };
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerleave', onLeave);

    // ---- labels ----
    const tmp = new THREE.Vector3();
    // Is a point on the skin behind the body from where the camera is? (checked at most every 150 ms)
    const occlusion = new Map<string, { at: number; cam: string; hidden: boolean }>();
    const hiddenBehindSkin = (id: string, point: THREE.Vector3): boolean => {
      const skinMesh = meshes.get('skin');
      if (!skinMesh) return false;
      const camKey = camera.position.toArray().map((x) => x.toFixed(2)).join(',');
      const now = performance.now();
      const prev = occlusion.get(id);
      if (prev && (prev.cam === camKey || now - prev.at < 150)) return prev.hidden;
      const dir = point.clone().sub(camera.position);
      const dist = dir.length();
      raycaster.set(camera.position, dir.normalize());
      const hit = raycaster.intersectObject(skinMesh, false)[0];
      const hidden = !!hit && hit.distance < dist - 0.03;
      occlusion.set(id, { at: now, cam: camKey, hidden });
      return hidden;
    };
    const placeLabels = () => {
      const p = propsRef.current;
      const names = p.labels || {};
      const want: string[] = [];
      if (p.labelMode === 'selected' && p.selectedPartId && names[p.selectedPartId]) want.push(p.selectedPartId);
      if (p.labelMode === 'all') {
        for (const id of Object.keys(names)) {
          const keys = ITEM_MESHES[id];
          if (!keys) continue;
          const shown = keys.some((k) => (k.startsWith('skin:') ? p.layer === 'external' && k !== 'skin:*' : meshes.get(k)?.visible && pickables.includes(meshes.get(k)!)));
          if (shown && id !== 'skin' && id !== 'skeleton_overview') want.push(id);
        }
      }
      const r = host.getBoundingClientRect();
      const seen = new Set<string>();
      for (const id of want) {
        const keys = ITEM_MESHES[id] || meshKeysOfStructure(id);
        const c = anchorOf(keys.filter((k) => !k.startsWith('skin:') || p.layer === 'external' || keys.every((x) => x.startsWith('skin:'))));
        if (!c) continue;
        // On the outside layer, hide names on the far side of the body.
        const region = keys.length && keys.every((k) => k.startsWith('skin:')) && keys[0] !== 'skin:*' ? SKIN_REGIONS.indexOf(keys[0].slice(5) as (typeof SKIN_REGIONS)[number]) : -1;
        if (region > 0 && p.layer === 'external' && hiddenBehindSkin(id, c)) continue;
        tmp.copy(c).project(camera);
        if (tmp.z > 1) continue;
        let el = labelEls.get(id);
        if (!el) {
          el = document.createElement('div');
          el.dataset.testid = `model-label-${id}`;
          el.style.cssText = 'position:absolute;transform:translate(-50%,-130%);padding:2px 8px;border-radius:9999px;background:rgba(255,255,255,0.92);border:1px solid #c4b5fd;color:#3b0764;font:800 11px system-ui;white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,0.12);';
          labelLayer.appendChild(el);
          labelEls.set(id, el);
        }
        el.textContent = names[id];
        el.style.left = `${((tmp.x + 1) / 2) * r.width}px`;
        el.style.top = `${((1 - tmp.y) / 2) * r.height}px`;
        el.style.display = 'block';
        seen.add(id);
      }
      for (const [id, el] of labelEls) if (!seen.has(id)) el.style.display = 'none';
    };

    // ---- animations ----
    let t = 0;
    let lastNow = performance.now();
    const restart = () => {
      t = 0;
      invalidate();
    };
    const setScale = (k: string, sx: number, sy = sx, sz = sx) => {
      const m = meshes.get(k);
      const b = baseScale.get(k);
      if (m && b) m.scale.set(b.x * sx, b.y * sy, b.z * sz);
    };
    const setOffsetY = (k: string, dy: number) => {
      const m = meshes.get(k);
      const b = basePos.get(k);
      if (m && b) m.position.set(b.x, b.y + dy, b.z);
    };
    const resetPose = () => {
      for (const k of ['heart', 'coronary_arteries', 'lung_l', 'lung_r', 'upper_arm_muscles_l', 'calf_r']) setScale(k, 1);
      setOffsetY('diaphragm', 0);
      if (pivots.elbow) pivots.elbow.rotation.x = 0;
      if (pivots.knee) pivots.knee.rotation.x = 0;
      bolus.visible = false;
      for (const m of materials) {
        const f = (m.userData as { flow?: FlowUniforms }).flow;
        if (f) f.uFlow.value = 0;
      }
    };

    const animate = (dt: number): boolean => {
      const p = propsRef.current;
      const mode = p.animationMode;
      if (p.playing) t += dt * p.speed;
      const steps = Math.max(1, p.stepCount || 4);
      // A paused animation shows the step the child picked.
      const phase = (period: number) => (p.playing ? (t % period) / period : (p.stepIndex % steps) / steps + 0.5 / steps);
      resetPose();
      const flow = (on: boolean, keys: (k: string) => boolean) => {
        for (const [k, m] of meshes) {
          const f = (m.material as THREE.Material).userData.flow as FlowUniforms | undefined;
          if (f && keys(k)) {
            f.uFlow.value = on ? 1.2 : 0;
            f.uTime.value = t;
          }
        }
      };
      if (mode === 'heartbeat') {
        const ph = phase(0.85);
        const beat = Math.max(Math.exp(-Math.pow((ph - 0.12) / 0.06, 2)), 0.7 * Math.exp(-Math.pow((ph - 0.32) / 0.06, 2)));
        setScale('heart', 1 + 0.07 * beat);
        setScale('coronary_arteries', 1 + 0.07 * beat);
        flow(true, (k) => meshGroupOf(k) === 'vessels');
      } else if (mode === 'breathing') {
        const s = 0.5 - 0.5 * Math.cos(phase(4.2) * Math.PI * 2);
        setScale('lung_l', 1 + 0.07 * s, 1 + 0.04 * s, 1 + 0.07 * s);
        setScale('lung_r', 1 + 0.07 * s, 1 + 0.04 * s, 1 + 0.07 * s);
        setOffsetY('diaphragm', -0.016 * s);
      } else if (mode === 'digestion' && digestPath) {
        bolus.visible = true;
        bolus.position.copy(digestPath.getPointAt(phase(11)));
      } else if (mode === 'nervous') {
        flow(true, (k) => meshGroupOf(k) === 'nerves' || k.startsWith('nerves_') || k === 'spinal_cord_tube' || k === 'brain');
      } else if (mode === 'muscle' || mode === 'skeleton') {
        const s = p.playing ? 0.5 - 0.5 * Math.cos(phase(3.2) * Math.PI * 2) : Math.max(p.armFlex ?? 0, phase(3.2) < 0.5 ? phase(3.2) * 2 : 2 - phase(3.2) * 2);
        if (pivots.elbow) pivots.elbow.rotation.x = -1.9 * s;
        setScale('upper_arm_muscles_l', 1 + 0.1 * s, 1 - 0.04 * s, 1 + 0.14 * s);
        if (mode === 'skeleton' && pivots.knee) {
          const k2 = p.playing ? 0.5 - 0.5 * Math.cos(phase(3.2) * Math.PI * 2 + Math.PI) : s;
          pivots.knee.rotation.x = 1.25 * k2;
          setScale('calf_r', 1 + 0.08 * k2);
        }
      } else if ((p.armFlex ?? 0) > 0 && pivots.elbow) {
        pivots.elbow.rotation.x = -1.9 * (p.armFlex ?? 0);
      }
      if (p.layer === 'circulatory' && mode !== 'heartbeat') flow(true, (k) => meshGroupOf(k) === 'vessels');
      return mode !== 'idle' && p.playing;
    };

    // ---- the model ----
    const onProgress = (f: number) => {
      if (!disposed) setStatus({ kind: 'loading', progress: Math.round(f * 100) });
    };
    progressListeners.add(onProgress);
    loadTemplate()
      .then((tpl) => {
        if (disposed) return;
        skinInfo = tpl.skin;
        model = tpl.root.clone(true) as THREE.Group;
        scene.add(model);
        model.updateMatrixWorld(true);
        const heartC = new THREE.Vector3(0.022, 1.305, 0.022);
        const brainC = new THREE.Vector3(0, 1.58, -0.03);
        model.traverse((o) => {
          const m = o as THREE.Mesh;
          if (!m.isMesh) return;
          let mat: THREE.MeshStandardMaterial;
          if (m.name === 'skin') {
            skinMat = makeSkinMaterial();
            mat = skinMat;
          } else if (meshGroupOf(m.name) === 'vessels') {
            mat = makeFlowMaterial(baseColorOf(m.name), isVein(m.name) ? -1 : 1, isVein(m.name) ? '#93c5fd' : '#fecaca', heartC);
          } else if (meshGroupOf(m.name) === 'nerves' || m.name === 'brain') {
            mat = makeFlowMaterial(baseColorOf(m.name), 1, '#fde68a', brainC);
          } else {
            mat = new THREE.MeshStandardMaterial({ color: baseColorOf(m.name), roughness: meshGroupOf(m.name) === 'skeleton' ? 0.7 : 0.5, metalness: 0.02 });
          }
          m.material = mat;
          materials.push(mat);
          meshes.set(m.name, m);
        });
        // shapes the model lacks
        for (const k of ADDED_MESHES) {
          const g = ADDED_SHAPES[k]();
          geometries.push(g);
          const mat = k === 'urethra' ? new THREE.MeshStandardMaterial({ color: baseColorOf(k), roughness: 0.5 }) : makeFlowMaterial(baseColorOf(k), 1, '#fde68a', brainC);
          materials.push(mat);
          const m = new THREE.Mesh(g, mat);
          m.name = k;
          model.add(m);
          meshes.set(k, m);
        }
        const skinForDepth = meshes.get('skin');
        if (skinForDepth) {
          const dm = new THREE.MeshBasicMaterial({ colorWrite: false });
          materials.push(dm);
          skinDepth = new THREE.Mesh(skinForDepth.geometry, dm);
          skinDepth.renderOrder = 9;
          skinDepth.visible = false;
          skinDepth.raycast = () => {};
          skinForDepth.add(skinDepth);
        }
        for (const [k, m] of meshes) {
          baseScale.set(k, m.scale.clone());
          basePos.set(k, m.position.clone());
          centers.set(k, new THREE.Box3().setFromObject(m).getCenter(new THREE.Vector3()));
        }
        // joint markers
        const jg = new THREE.SphereGeometry(0.02, 20, 14);
        geometries.push(jg);
        for (const [name, p] of Object.entries(JOINT_ANCHORS)) {
          const jm = new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#facc15', emissiveIntensity: 0.15, transparent: true, opacity: 0.85 });
          materials.push(jm);
          const j = new THREE.Mesh(jg, jm);
          j.name = `joint:${name}`;
          j.position.set(...p);
          j.renderOrder = 6;
          model.add(j);
          jointMarkers.push(j);
        }
        // movable joints for the movement animations (left elbow, right knee)
        const mkPivot = (anchor: [number, number, number], keys: string[]) => {
          const pv = new THREE.Object3D();
          pv.position.set(...anchor);
          model!.add(pv);
          pv.updateMatrixWorld(true);
          for (const k of keys) {
            const m = meshes.get(k);
            if (m) pv.attach(m);
          }
          for (const k of keys) {
            const m = meshes.get(k);
            if (m) {
              baseScale.set(k, m.scale.clone());
              basePos.set(k, m.position.clone());
            }
          }
          return pv;
        };
        pivots.elbow = mkPivot(JOINT_ANCHORS.elbow_l, ['forearm_l', 'hand_l', 'forearm_muscles_l', 'hand_muscles_l']);
        pivots.knee = mkPivot(JOINT_ANCHORS.knee_r, ['lower_leg_r', 'foot_r', 'patella_r', 'shin_muscles_r', 'foot_muscles_r']);
        // food's way through the body
        const c = (k: string, dx = 0, dy = 0, dz = 0) => (centers.get(k) || new THREE.Vector3()).clone().add(new THREE.Vector3(dx, dy, dz));
        digestPath = new THREE.CatmullRomCurve3([
          c('teeth', 0, 0, 0.01), c('pharynx', 0, 0.02), c('esophagus', 0, 0.12), c('esophagus'), c('esophagus', 0, -0.12),
          c('stomach'), c('stomach', 0.02, -0.03), c('small_intestine', 0.04, 0.05), c('small_intestine', -0.04, 0.02),
          c('small_intestine', 0.03, -0.03), c('small_intestine', -0.03, -0.06), new THREE.Vector3(-0.1, 0.95, 0.03),
          new THREE.Vector3(-0.1, 1.11, 0.03), new THREE.Vector3(0.0, 1.12, 0.05), new THREE.Vector3(0.1, 1.1, 0.03),
          new THREE.Vector3(0.1, 0.92, 0.02), new THREE.Vector3(0.03, 0.87, -0.03),
        ]);
        sync();
        if (propsRef.current.cameraCommand.type === 'focus') runCamera(propsRef.current.cameraCommand, propsRef.current.cameraView);
        else if (propsRef.current.cameraView !== 'front') {
          camera.position.copy(TARGET).addScaledVector(VIEW_DIR[propsRef.current.cameraView], DIST);
          controls.update();
        }
        setStatus({ kind: 'ready' });
        host.dataset.ready = 'true';
      })
      .catch(() => {
        if (!disposed) setStatus({ kind: 'error', why: 'failed' });
      });

    apiRef.current = { sync, camera: runCamera, restart };
    (host as HTMLDivElement & { __hbInfo?: () => unknown }).__hbInfo = () => {
      const vis = [...meshes.values()].filter((m) => m.visible);
      const skin = meshes.get('skin');
      const box = skin ? new THREE.Box3().setFromObject(skin) : null;
      return {
        meshes: meshes.size,
        visible: vis.length,
        pickables: pickables.length,
        calls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        programs: renderer.info.programs?.length,
        skinBox: box ? [box.min.toArray(), box.max.toArray()] : null,
        cam: camera.position.toArray(),
      };
    };
    // Test hook: where a lesson item (or `s:<structure>`) is on screen, in client pixels.
    (host as HTMLDivElement & { __hbProject?: (id: string) => { x: number; y: number } | null }).__hbProject = (id: string) => {
      const keys = ITEM_MESHES[id] || meshKeysOfStructure(id);
      // Search the item's area on screen with the same picking a tap uses; fall back to its anchor.
      const box = boxOf(keys);
      const r0 = canvas.getBoundingClientRect();
      let c: THREE.Vector3 | null = null;
      if (box) {
        const pts = [0, 1].flatMap((a) => [0, 1].flatMap((b) => [0, 1].map((d) => new THREE.Vector3(a ? box.max.x : box.min.x, b ? box.max.y : box.min.y, d ? box.max.z : box.min.z).project(camera))));
        const xs = pts.map((q) => r0.left + ((q.x + 1) / 2) * r0.width);
        const ys = pts.map((q) => r0.top + ((1 - q.y) / 2) * r0.height);
        const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
        const anchor = anchorOf(keys)?.clone().project(camera);
        const ax = anchor ? r0.left + ((anchor.x + 1) / 2) * r0.width : (x0 + x1) / 2;
        const ay = anchor ? r0.top + ((1 - anchor.y) / 2) * r0.height : (y0 + y1) / 2;
        const cand: [number, number][] = [];
        for (let i = 0; i <= 14; i++) for (let j = 0; j <= 14; j++) cand.push([x0 + ((x1 - x0) * i) / 14, y0 + ((y1 - y0) * j) / 14]);
        cand.sort((a, b) => Math.hypot(a[0] - ax, a[1] - ay) - Math.hypot(b[0] - ax, b[1] - ay));
        for (const [x, y] of cand) {
          if (x < r0.left || x > r0.right || y < r0.top || y > r0.bottom) continue;
          if (pickAt(x, y) === id) return { x, y };
        }
      }
      if (!c) c = anchorOf(keys);
      if (!c) return null;
      const r = canvas.getBoundingClientRect();
      c.project(camera);
      return { x: r.left + ((c.x + 1) / 2) * r.width, y: r.top + ((1 - c.y) / 2) * r.height };
    };

    // ---- loop: draws only when something changed ----
    let raf = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;
      if (!onScreen || !model) return;
      let busy = false;
      if (transition) {
        const k = Math.min(1, (now - transition.start) / transition.dur);
        const e = ease(k);
        camera.position.lerpVectors(transition.fromPos, transition.toPos, e);
        controls.target.lerpVectors(transition.fromT, transition.toT, e);
        if (k >= 1) transition = null;
        busy = true;
      }
      controls.autoRotate = mayRotate();
      if (controls.update()) busy = true;
      if (controls.autoRotate) busy = true;
      if (animate(dt)) busy = true;
      const hasSel = selectedKeys.size > 0 || selectedRegions.size > 0 || propsRef.current.selectedPartId === 'joints_overview';
      const pulseOn = hasSel && !reducedMotion && !softwareGl;
      updateHighlights(pulseOn ? 0.5 + 0.5 * Math.sin(now / 260) : 0.6);
      if (pulseOn) busy = true;
      if (propsRef.current.layer === 'circulatory' && propsRef.current.playing) busy = true;
      if (busy || frames > 0) {
        frames = Math.max(0, frames - 1);
        renderer.render(scene, camera);
        placeLabels();
      }
    };
    raf = requestAnimationFrame(loop);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      progressListeners.delete(onProgress);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('webglcontextlost', onLost);
      controls.dispose();
      materials.forEach((m) => m.dispose());
      geometries.forEach((g) => g.dispose());
      (floor.material as THREE.MeshBasicMaterial).dispose();
      floor.geometry.dispose();
      shadowTex.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      canvas.remove();
      labelLayer.remove();
      hoverTip.remove();
      apiRef.current = null;
      delete host.dataset.ready;
      // The model's own geometry is shared by every viewer and kept for the session.
    };
  }, [attempt]);

  // props → scene
  useEffect(() => {
    apiRef.current?.sync();
  }, [props.layer, props.selectedPartId, props.isolate, (props.extraLayers || []).join(','), props.labelMode, props.labels]);
  const lastCmd = useRef(props.cameraCommand.seq);
  useEffect(() => {
    if (props.cameraCommand.seq === lastCmd.current) return;
    lastCmd.current = props.cameraCommand.seq;
    apiRef.current?.camera(props.cameraCommand, props.cameraView);
  }, [props.cameraCommand, props.cameraView]);
  useEffect(() => {
    apiRef.current?.restart();
  }, [props.restartToken]);

  return (
    <div
      ref={hostRef}
      className="relative h-full w-full select-none overflow-hidden rounded-2xl bg-slate-50"
      data-testid="human-anatomy-3d"
      role="img"
      aria-label="3D human body model"
    >
      {status.kind === 'loading' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-50/90 text-sm font-bold text-slate-600" data-testid="model-loading">
          <span>{TEXT.loading[lang]}</span>
          <div className="h-2 w-48 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={status.progress}>
            <div className="h-full bg-sky-500 transition-all" style={{ width: `${status.progress}%` }} />
          </div>
          <span className="text-xs text-slate-400">{status.progress}%</span>
        </div>
      )}
      {status.kind === 'error' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white p-6 text-center" data-testid="model-error" role="alert">
          <p className="text-base font-extrabold text-slate-900">{TEXT[status.why === 'noGl' ? 'noGl' : status.why === 'lost' ? 'lost' : 'failed'][lang]}</p>
          <p className="max-w-sm text-sm text-slate-600">{TEXT[status.why === 'noGl' ? 'noGlHelp' : 'failedHelp'][lang]}</p>
          <button
            type="button"
            onClick={() => setAttempt((a) => a + 1)}
            className="rounded-xl bg-sky-600 px-4 py-2 text-sm font-extrabold text-white hover:bg-sky-700"
            data-testid="model-retry"
          >
            {TEXT.retry[lang]}
          </button>
        </div>
      )}
    </div>
  );
};

export default HumanAnatomy3D;
