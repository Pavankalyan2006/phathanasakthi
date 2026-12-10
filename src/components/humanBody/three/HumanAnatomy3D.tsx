// Interactive 3D Human Body Model (Three.js, lazy-loaded).
// Composite procedural anatomical figure — age-appropriate, non-graphic, zero external GLB 404 risk.
// Supports 8 switchable layers, front/back/left/right camera views, 360° orbit, zoom, reset,
// click/tap part selection & highlight preserving selection across layers, and controlled animations.

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { AnatomyLayer, AnimationMode, CameraView } from '../../../data/humanBody/types';

export interface HumanAnatomy3DProps {
  layer: AnatomyLayer;
  selectedPartId: string | null;
  onSelectPart: (partId: string) => void;
  cameraView: CameraView;
  cameraCommand: { type: 'view' | 'zoomIn' | 'zoomOut' | 'reset'; seq: number };
  animationMode: AnimationMode;
  playing: boolean;
  speed: number; // 0.4 for slow motion, 1.0 for normal
  stepIndex: number; // 0..3 stepped playback
  restartToken: number;
  armFlex?: number; // 0 (relaxed) to 1 (contracted) for skeleton/muscle demo
  onUnavailable?: () => void;
  /** Names to pin on the model (part id → name in the child's language). Also used for the hover tooltip. */
  labels?: Record<string, string>;
  /** 'selected' pins only the selected part's name; 'all' pins every visible named part. */
  labelMode?: 'off' | 'selected' | 'all';
  /** Turn slowly until the child touches the model (landing page). */
  autoRotate?: boolean;
}

const CAMERA_PRESETS: Record<CameraView, { pos: [number, number, number]; target: [number, number, number] }> = {
  front: { pos: [0, 1.04, 3.6], target: [0, 0.94, 0] },
  back: { pos: [0, 1.04, -3.6], target: [0, 0.94, 0] },
  left: { pos: [3.6, 1.04, 0], target: [0, 0.94, 0] },
  right: { pos: [-3.6, 1.04, 0], target: [0, 0.94, 0] },
};

// Map logical part/organ/bone IDs to mesh group keys for bidirectional selection & highlighting
const ID_ALIASES: Record<string, string[]> = {
  head: ['head'],
  hair: ['hair'],
  eyes: ['eyes'],
  ears: ['ears'],
  nose: ['nose'],
  mouth: ['mouth'],
  teeth: ['teeth'],
  neck: ['neck'],
  shoulders: ['shoulders'],
  arms: ['arms'],
  elbows: ['elbows'],
  wrists: ['wrists'],
  hands: ['hands'],
  fingers: ['fingers'],
  chest: ['chest'],
  abdomen: ['abdomen'],
  back: ['back'],
  legs: ['legs'],
  knees: ['knees'],
  ankles: ['ankles'],
  feet: ['feet'],
  toes: ['toes'],
  skin: ['chest', 'arms', 'legs'],
  brain: ['brain'],
  heart: ['heart'],
  lungs: ['lungs'],
  liver: ['liver'],
  stomach: ['stomach'],
  kidneys: ['kidneys'],
  small_intestine: ['small_intestine'],
  large_intestine: ['large_intestine'],
  pancreas: ['pancreas'],
  bladder: ['bladder'],
  skeleton_overview: ['spine', 'rib_cage', 'skull'],
  skull: ['skull'],
  spine: ['spine'],
  rib_cage: ['rib_cage'],
  pelvis: ['pelvis'],
  arm_bones: ['arm_bones'],
  leg_bones: ['leg_bones'],
  biceps_triceps: ['biceps_triceps'],
  quadriceps_hamstrings: ['quadriceps_hamstrings'],
  core_muscles: ['core_muscles'],
  joints_overview: ['joints_overview'],
};

interface SceneState {
  layer: AnatomyLayer;
  selectedPartId: string | null;
  animationMode: AnimationMode;
  playing: boolean;
  speed: number;
  stepIndex: number;
  armFlex: number;
}

export const HumanAnatomy3D: React.FC<HumanAnatomy3DProps> = ({
  layer,
  selectedPartId,
  onSelectPart,
  cameraView,
  cameraCommand,
  animationMode,
  playing,
  speed,
  stepIndex,
  restartToken,
  armFlex = 0,
  onUnavailable,
  labels,
  labelMode = 'selected',
  autoRotate = false,
}) => {
  const labelsRef = useRef<{ labels?: Record<string, string>; mode: 'off' | 'selected' | 'all' }>({ labels, mode: labelMode });
  labelsRef.current = { labels, mode: labelMode };
  const autoRotateRef = useRef(autoRotate);
  autoRotateRef.current = autoRotate;
  const hostRef = useRef<HTMLDivElement | null>(null);
  const onSelectRef = useRef(onSelectPart);
  onSelectRef.current = onSelectPart;
  const onUnavailableRef = useRef(onUnavailable);
  onUnavailableRef.current = onUnavailable;

  const stateRef = useRef<SceneState>({
    layer,
    selectedPartId,
    animationMode,
    playing,
    speed,
    stepIndex,
    armFlex,
  });
  stateRef.current = { layer, selectedPartId, animationMode, playing, speed, stepIndex, armFlex };

  const apiRef = useRef<{
    applyProps: () => void;
    runCameraCmd: (view: CameraView, cmd: HumanAnatomy3DProps['cameraCommand']) => void;
    restartAnim: () => void;
  } | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    // 1. Detect WebGL & software renderer
    let isSoftwareGl = false;
    let renderer: THREE.WebGLRenderer;
    try {
      const probe = document.createElement('canvas');
      const gl2 = probe.getContext('webgl2') || probe.getContext('webgl');
      if (!gl2) {
        onUnavailableRef.current?.();
        return;
      }
      const dbg = gl2.getExtension('WEBGL_debug_renderer_info');
      const gpu = dbg ? String(gl2.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : '';
      isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);

      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: isSoftwareGl ? 'low-power' : 'high-performance',
      });
    } catch {
      onUnavailableRef.current?.();
      return;
    }

    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute('aria-label', 'Interactive 3D Human Body Model');
    host.appendChild(renderer.domElement);

    // 2. Scene, Environment, Lighting
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf4f8fc);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const hemi = new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.45);
    keyLight.position.set(2.8, 4.2, 3.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 12;
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xbae6fd, 0.65);
    rimLight.position.set(-2.6, 2.4, -2.5);
    scene.add(rimLight);

    // 3. Camera & OrbitControls
    const width = Math.max(host.clientWidth, 320);
    const height = Math.max(host.clientHeight, 360);
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
    camera.position.set(...CAMERA_PRESETS.front.pos);
    renderer.setSize(width, height, false);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.minDistance = 1.35;
    controls.maxDistance = 5.2;
    controls.maxPolarAngle = Math.PI * 0.82;
    controls.minPolarAngle = Math.PI * 0.14;
    controls.target.set(...CAMERA_PRESETS.front.target);
    controls.autoRotateSpeed = 1.6;
    const reducedMotion = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let userTouched = false;
    // Turning costs a frame every 16 ms: only on a real GPU, and only for the first 20 s.
    const rotateUntil = performance.now() + 20000;
    const mayRotate = () => autoRotateRef.current && !reducedMotion && !isSoftwareGl && !userTouched && performance.now() < rotateUntil;
    controls.autoRotate = mayRotate();
    controls.update();

    // 4. Studio Pedestal (clean anatomical lab base)
    const pedestalGroup = new THREE.Group();
    const baseDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.74, 0.07, 48),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45, metalness: 0.08 })
    );
    baseDisc.position.y = 0.035;
    baseDisc.receiveShadow = !isSoftwareGl;
    pedestalGroup.add(baseDisc);

    const accentRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.66, 0.012, 12, 64),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3, metalness: 0.2 })
    );
    accentRing.rotation.x = Math.PI / 2;
    accentRing.position.y = 0.072;
    pedestalGroup.add(accentRing);
    scene.add(pedestalGroup);

    // 5. Build Layered Composite Anatomical Figure
    const figureRoot = new THREE.Group();
    figureRoot.position.y = 0.07;
    scene.add(figureRoot);

    const pickables: THREE.Mesh[] = [];
    const partMeshes = new Map<string, THREE.Mesh[]>();

    const registerPart = (mesh: THREE.Mesh, partId: string) => {
      mesh.userData.partId = partId;
      if (!isSoftwareGl) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
      pickables.push(mesh);
      const arr = partMeshes.get(partId) || [];
      arr.push(mesh);
      partMeshes.set(partId, arr);
      return mesh;
    };

    const makeMat = (color: number, roughness = 0.52, metalness = 0.05) =>
      new THREE.MeshStandardMaterial({ color, roughness, metalness });

    // --- LAYER GROUPS ---
    const externalGroup = new THREE.Group();
    const skeletonGroup = new THREE.Group();
    const muscularGroup = new THREE.Group();
    const nervousGroup = new THREE.Group();
    const circulatoryGroup = new THREE.Group();
    const respiratoryGroup = new THREE.Group();
    const digestiveGroup = new THREE.Group();
    const urinaryGroup = new THREE.Group(); // part of organs layer

    figureRoot.add(
      externalGroup,
      skeletonGroup,
      muscularGroup,
      nervousGroup,
      circulatoryGroup,
      respiratoryGroup,
      digestiveGroup,
      urinaryGroup
    );

    // Helper for external skin materials (so we can smoothly switch opaque vs translucent shell)
    const externalMaterials: THREE.MeshStandardMaterial[] = [];
    const makeExtMat = (color: number, roughness = 0.56) => {
      const m = new THREE.MeshStandardMaterial({
        color,
        roughness,
        metalness: 0.02,
        transparent: false,
        opacity: 1,
      });
      externalMaterials.push(m);
      return m;
    };

    const skinColor = 0xe8b996;
    const clothChestColor = 0x38bdf8; // age-appropriate school athletic tunic top
    const clothShortColor = 0x0284c7;

    // --- EXTERNAL LAYER (all 23 parts represented and selectable) ---
    // Head
    const headMesh = registerPart(new THREE.Mesh(new THREE.SphereGeometry(0.145, 28, 24), makeExtMat(skinColor)), 'head');
    headMesh.position.set(0, 1.72, 0);
    headMesh.scale.set(0.95, 1.08, 0.98);
    externalGroup.add(headMesh);

    // Hair cap
    const hairMesh = registerPart(
      new THREE.Mesh(
        new THREE.SphereGeometry(0.153, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.58),
        makeExtMat(0x292524, 0.72)
      ),
      'hair'
    );
    hairMesh.position.set(0, 1.745, -0.01);
    hairMesh.scale.set(0.98, 1.06, 1.02);
    externalGroup.add(hairMesh);

    // Eyes (left & right)
    for (const side of [-1, 1]) {
      const eyeWhite = registerPart(new THREE.Mesh(new THREE.SphereGeometry(0.022, 16, 12), makeExtMat(0xffffff, 0.2)), 'eyes');
      eyeWhite.position.set(side * 0.05, 1.74, 0.122);
      const pupil = registerPart(new THREE.Mesh(new THREE.SphereGeometry(0.012, 12, 10), makeExtMat(0x1e293b, 0.15)), 'eyes');
      pupil.position.set(side * 0.05, 1.74, 0.138);
      externalGroup.add(eyeWhite, pupil);
    }

    // Ears (left & right)
    for (const side of [-1, 1]) {
      const ear = registerPart(new THREE.Mesh(new THREE.SphereGeometry(0.028, 14, 12), makeExtMat(skinColor)), 'ears');
      ear.scale.set(0.55, 1.25, 0.75);
      ear.position.set(side * 0.14, 1.72, 0);
      externalGroup.add(ear);
    }

    // Nose
    const nose = registerPart(new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.048, 14), makeExtMat(0xdda882)), 'nose');
    nose.rotation.x = Math.PI * 0.36;
    nose.position.set(0, 1.705, 0.142);
    externalGroup.add(nose);

    // Mouth & Teeth
    const mouth = registerPart(new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.008, 10, 20, Math.PI), makeExtMat(0xd97777)), 'mouth');
    mouth.rotation.z = Math.PI;
    mouth.position.set(0, 1.655, 0.132);
    externalGroup.add(mouth);

    const teeth = registerPart(new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.012, 0.01), makeExtMat(0xf8fafc, 0.25)), 'teeth');
    teeth.position.set(0, 1.65, 0.135);
    externalGroup.add(teeth);

    // Neck
    const neck = registerPart(new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.064, 0.13, 20), makeExtMat(skinColor)), 'neck');
    neck.position.set(0, 1.54, 0);
    externalGroup.add(neck);

    // Chest (upper front torso)
    const chest = registerPart(new THREE.Mesh(new THREE.CapsuleGeometry(0.155, 0.14, 12, 24), makeExtMat(clothChestColor, 0.62)), 'chest');
    chest.scale.set(1.22, 1.0, 0.72);
    chest.position.set(0, 1.32, 0.015);
    externalGroup.add(chest);

    // Abdomen (lower front torso)
    const abdomen = registerPart(new THREE.Mesh(new THREE.CapsuleGeometry(0.138, 0.14, 12, 24), makeExtMat(clothChestColor, 0.62)), 'abdomen');
    abdomen.scale.set(1.12, 1.0, 0.68);
    abdomen.position.set(0, 1.04, 0.018);
    externalGroup.add(abdomen);

    // Pelvis shorts band
    const hips = registerPart(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.155, 0.14, 24), makeExtMat(clothShortColor, 0.65)), 'abdomen');
    hips.scale.set(1.06, 1, 0.72);
    hips.position.set(0, 0.87, 0);
    externalGroup.add(hips);

    // Back (rear torso panel so clicking rear selects back)
    const backPanel = registerPart(new THREE.Mesh(new THREE.CapsuleGeometry(0.142, 0.34, 10, 20), makeExtMat(clothChestColor, 0.62)), 'back');
    backPanel.scale.set(1.16, 1, 0.45);
    backPanel.position.set(0, 1.19, -0.055);
    externalGroup.add(backPanel);

    // Shoulders, Arms, Elbows, Wrists, Hands, Fingers (left & right; right arm pivoted for bend animation!)
    const rightForearmPivot = new THREE.Group();
    rightForearmPivot.position.set(0.295, 1.13, 0);
    externalGroup.add(rightForearmPivot);

    for (const side of [-1, 1]) {
      const shoulder = registerPart(new THREE.Mesh(new THREE.SphereGeometry(0.068, 18, 14), makeExtMat(clothChestColor, 0.62)), 'shoulders');
      shoulder.position.set(side * 0.235, 1.41, 0);
      externalGroup.add(shoulder);

      const upperArm = registerPart(new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.21, 10, 18), makeExtMat(skinColor)), 'arms');
      upperArm.position.set(side * 0.275, 1.27, 0);
      upperArm.rotation.z = side * 0.14;
      externalGroup.add(upperArm);

      const elbow = registerPart(new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), makeExtMat(skinColor)), 'elbows');
      elbow.position.set(side * 0.295, 1.13, 0);
      externalGroup.add(elbow);

      const forearmParent = side === 1 ? rightForearmPivot : externalGroup;
      const fx = side === 1 ? 0.015 : side * 0.31;
      const fy = side === 1 ? -0.13 : 1.0;

      const forearm = registerPart(new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.19, 10, 16), makeExtMat(skinColor)), 'arms');
      forearm.position.set(fx, fy, 0);
      forearm.rotation.z = side * 0.08;
      forearmParent.add(forearm);

      const wrist = registerPart(new THREE.Mesh(new THREE.SphereGeometry(0.033, 14, 12), makeExtMat(skinColor)), 'wrists');
      wrist.position.set(side === 1 ? 0.025 : side * 0.32, side === 1 ? -0.25 : 0.88, 0);
      forearmParent.add(wrist);

      const hand = registerPart(new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.072, 0.028), makeExtMat(skinColor)), 'hands');
      hand.position.set(side === 1 ? 0.028 : side * 0.323, side === 1 ? -0.31 : 0.82, 0.005);
      forearmParent.add(hand);

      const fingers = registerPart(new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.055, 0.022), makeExtMat(0xe0ad88)), 'fingers');
      fingers.position.set(side === 1 ? 0.028 : side * 0.323, side === 1 ? -0.37 : 0.76, 0.006);
      forearmParent.add(fingers);
    }

    // Legs, Knees, Ankles, Feet, Toes (left & right)
    for (const side of [-1, 1]) {
      const thigh = registerPart(new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.28, 12, 18), makeExtMat(skinColor)), 'legs');
      thigh.position.set(side * 0.1, 0.65, 0);
      externalGroup.add(thigh);

      const knee = registerPart(new THREE.Mesh(new THREE.SphereGeometry(0.056, 16, 12), makeExtMat(skinColor)), 'knees');
      knee.position.set(side * 0.1, 0.45, 0.01);
      externalGroup.add(knee);

      const shin = registerPart(new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.28, 12, 18), makeExtMat(skinColor)), 'legs');
      shin.position.set(side * 0.1, 0.26, 0);
      externalGroup.add(shin);

      const ankle = registerPart(new THREE.Mesh(new THREE.SphereGeometry(0.04, 14, 12), makeExtMat(skinColor)), 'ankles');
      ankle.position.set(side * 0.1, 0.095, 0);
      externalGroup.add(ankle);

      const foot = registerPart(new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.045, 0.16), makeExtMat(skinColor)), 'feet');
      foot.position.set(side * 0.1, 0.03, 0.04);
      externalGroup.add(foot);

      const toes = registerPart(new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.032, 0.048), makeExtMat(0xdda882)), 'toes');
      toes.position.set(side * 0.1, 0.024, 0.135);
      externalGroup.add(toes);
    }

    // --- SKELETON LAYER ---
    const boneMat = () => makeMat(0xf5f0e1, 0.48, 0.04);
    const jointMat = () => makeMat(0x38bdf8, 0.35, 0.12);

    const skull = registerPart(new THREE.Mesh(new THREE.SphereGeometry(0.128, 24, 20), boneMat()), 'skull');
    skull.scale.set(0.92, 1.05, 0.96);
    skull.position.set(0, 1.725, 0);
    const jaw = registerPart(new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.065, 0.09), boneMat()), 'skull');
    jaw.position.set(0, 1.63, 0.03);
    skeletonGroup.add(skull, jaw);

    // Vertebral column (16 vertebrae)
    for (let i = 0; i < 16; i++) {
      const v = registerPart(new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.032, 14), boneMat()), 'spine');
      const y = 1.56 - i * 0.044;
      const zCurve = Math.sin((i / 15) * Math.PI) * -0.025 - 0.035;
      v.position.set(0, y, zCurve);
      skeletonGroup.add(v);
    }

    // Sternum + 7 pairs of curved ribs
    const ribCageGroup = new THREE.Group();
    const sternum = registerPart(new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.24, 0.02), boneMat()), 'rib_cage');
    sternum.position.set(0, 1.33, 0.088);
    ribCageGroup.add(sternum);

    for (let i = 0; i < 7; i++) {
      const y = 1.43 - i * 0.038;
      const rx = 0.115 + Math.sin((i / 6) * Math.PI) * 0.038;
      const rz = 0.082 + Math.sin((i / 6) * Math.PI) * 0.015;
      const rib = registerPart(new THREE.Mesh(new THREE.TorusGeometry(rx, 0.011, 10, 28, Math.PI * 1.85), boneMat()), 'rib_cage');
      rib.rotation.x = Math.PI / 2;
      rib.rotation.z = Math.PI * 0.57;
      rib.scale.set(1, rz / rx, 1);
      rib.position.set(0, y, 0.005);
      ribCageGroup.add(rib);
    }
    skeletonGroup.add(ribCageGroup);

    // Pelvis
    const pelvis = registerPart(new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.034, 12, 24), boneMat()), 'pelvis');
    pelvis.rotation.x = Math.PI / 2.2;
    pelvis.scale.set(1.2, 0.72, 1);
    pelvis.position.set(0, 0.89, 0);
    skeletonGroup.add(pelvis);

    // Arm & Leg Bones + Joints
    const skelRightForearmPivot = new THREE.Group();
    skelRightForearmPivot.position.set(0.29, 1.13, 0);
    skeletonGroup.add(skelRightForearmPivot);

    for (const side of [-1, 1]) {
      // Clavicle
      const clav = registerPart(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.18, 10), boneMat()), 'arm_bones');
      clav.rotation.z = Math.PI / 2;
      clav.position.set(side * 0.11, 1.46, 0.045);
      skeletonGroup.add(clav);

      // Humerus
      const hum = registerPart(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.015, 0.27, 12), boneMat()), 'arm_bones');
      hum.position.set(side * 0.27, 1.28, 0);
      hum.rotation.z = side * 0.14;
      skeletonGroup.add(hum);

      // Forearm bones (radius + ulna)
      const parent = side === 1 ? skelRightForearmPivot : skeletonGroup;
      const rad = registerPart(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.01, 0.24, 10), boneMat()), 'arm_bones');
      rad.position.set(side === 1 ? 0.008 : side * 0.305, side === 1 ? -0.125 : 1.0, 0.008);
      const ulna = registerPart(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.01, 0.24, 10), boneMat()), 'arm_bones');
      ulna.position.set(side === 1 ? 0.022 : side * 0.318, side === 1 ? -0.125 : 1.0, -0.008);
      parent.add(rad, ulna);

      // Femur & Tibia
      const femur = registerPart(new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.02, 0.39, 14), boneMat()), 'leg_bones');
      femur.position.set(side * 0.1, 0.66, 0);
      const tibia = registerPart(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.016, 0.36, 12), boneMat()), 'leg_bones');
      tibia.position.set(side * 0.1, 0.27, 0);
      skeletonGroup.add(femur, tibia);

      // Highlighted joint spheres (shoulder, elbow, hip, knee, ankle)
      const jointPositions: Array<[number, number, number]> = [
        [side * 0.235, 1.41, 0],
        [side * 0.29, 1.13, 0],
        [side * 0.105, 0.86, 0],
        [side * 0.1, 0.455, 0.01],
        [side * 0.1, 0.095, 0],
      ];
      for (const [jx, jy, jz] of jointPositions) {
        const j = registerPart(new THREE.Mesh(new THREE.SphereGeometry(0.03, 14, 12), jointMat()), 'joints_overview');
        j.position.set(jx, jy, jz);
        skeletonGroup.add(j);
      }
    }

    // --- MUSCULAR LAYER ---
    const muscleMat = () => makeMat(0xc2413b, 0.45, 0.08);
    const tendonMat = () => makeMat(0xf1e8dc, 0.55, 0.04);

    // Pectorals & Abdominals (core)
    for (const side of [-1, 1]) {
      const pec = registerPart(new THREE.Mesh(new THREE.SphereGeometry(0.085, 18, 14), muscleMat()), 'core_muscles');
      pec.scale.set(1.15, 0.78, 0.52);
      pec.position.set(side * 0.082, 1.36, 0.072);
      muscularGroup.add(pec);
    }
    const abs = registerPart(new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.22, 10, 18), muscleMat()), 'core_muscles');
    abs.scale.set(1.05, 1, 0.48);
    abs.position.set(0, 1.1, 0.062);
    muscularGroup.add(abs);

    // Arm muscles (right biceps animates!)
    let rightBicepsMesh: THREE.Mesh | null = null;
    for (const side of [-1, 1]) {
      const deltoid = registerPart(new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 14), muscleMat()), 'biceps_triceps');
      deltoid.position.set(side * 0.235, 1.41, 0);
      const biceps = registerPart(new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.16, 10, 14), muscleMat()), 'biceps_triceps');
      biceps.position.set(side * 0.272, 1.27, 0.018);
      biceps.rotation.z = side * 0.14;
      if (side === 1) rightBicepsMesh = biceps;
      const triceps = registerPart(new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.16, 10, 14), muscleMat()), 'biceps_triceps');
      triceps.position.set(side * 0.276, 1.27, -0.02);
      triceps.rotation.z = side * 0.14;
      const forearmM = registerPart(new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.15, 10, 14), muscleMat()), 'biceps_triceps');
      forearmM.position.set(side * 0.308, 1.01, 0);
      muscularGroup.add(deltoid, biceps, triceps, forearmM);

      // Leg muscles (quads, hamstrings, calves + Achilles tendon)
      const quad = registerPart(new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.26, 12, 16), muscleMat()), 'quadriceps_hamstrings');
      quad.position.set(side * 0.1, 0.66, 0.018);
      const calf = registerPart(new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.19, 10, 14), muscleMat()), 'quadriceps_hamstrings');
      calf.position.set(side * 0.1, 0.3, -0.018);
      const achilles = registerPart(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.14, 10), tendonMat()), 'quadriceps_hamstrings');
      achilles.position.set(side * 0.1, 0.15, -0.022);
      muscularGroup.add(quad, calf, achilles);
    }

    // --- NERVOUS SYSTEM LAYER + BRAIN ---
    const brainMat = makeMat(0xf472b6, 0.45, 0.05);
    const brainGroup = new THREE.Group();
    const leftHemi = registerPart(new THREE.Mesh(new THREE.SphereGeometry(0.088, 22, 18), brainMat), 'brain');
    leftHemi.scale.set(0.8, 0.96, 1.15);
    leftHemi.position.set(-0.042, 1.745, -0.004);
    const rightHemi = registerPart(new THREE.Mesh(new THREE.SphereGeometry(0.088, 22, 18), brainMat), 'brain');
    rightHemi.scale.set(0.8, 0.96, 1.15);
    rightHemi.position.set(0.042, 1.745, -0.004);
    const cerebellum = registerPart(new THREE.Mesh(new THREE.SphereGeometry(0.052, 16, 14), makeMat(0xec4899, 0.48)), 'brain');
    cerebellum.scale.set(1.25, 0.72, 0.85);
    cerebellum.position.set(0, 1.66, -0.068);
    brainGroup.add(leftHemi, rightHemi, cerebellum);
    nervousGroup.add(brainGroup);

    // Spinal cord + branching nerve curves
    const nerveMat = makeMat(0xf59e0b, 0.35, 0.15);
    const nervePaths: THREE.CatmullRomCurve3[] = [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 1.67, -0.02),
        new THREE.Vector3(0, 1.45, -0.03),
        new THREE.Vector3(0, 1.15, -0.035),
        new THREE.Vector3(0, 0.9, -0.025),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 1.48, -0.025),
        new THREE.Vector3(0.22, 1.4, 0),
        new THREE.Vector3(0.29, 1.13, 0),
        new THREE.Vector3(0.32, 0.84, 0),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 1.48, -0.025),
        new THREE.Vector3(-0.22, 1.4, 0),
        new THREE.Vector3(-0.29, 1.13, 0),
        new THREE.Vector3(-0.32, 0.84, 0),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.92, -0.02),
        new THREE.Vector3(0.1, 0.72, 0),
        new THREE.Vector3(0.1, 0.45, 0),
        new THREE.Vector3(0.1, 0.12, 0),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.92, -0.02),
        new THREE.Vector3(-0.1, 0.72, 0),
        new THREE.Vector3(-0.1, 0.45, 0),
        new THREE.Vector3(-0.1, 0.12, 0),
      ]),
    ];
    for (const curve of nervePaths) {
      const tube = registerPart(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.011, 8, false), nerveMat), 'brain');
      nervousGroup.add(tube);
    }

    // Animated glowing nerve impulse orb
    const nervePulse = new THREE.Mesh(
      new THREE.SphereGeometry(0.028, 14, 12),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.9 })
    );
    nervousGroup.add(nervePulse);

    // --- CIRCULATORY SYSTEM + HEART ---
    const heartGroup = new THREE.Group();
    heartGroup.position.set(0.025, 1.32, 0.032); // Anatomical slight tilt to student's left (+x in viewer front)
    const heartMain = registerPart(new THREE.Mesh(new THREE.SphereGeometry(0.062, 22, 18), makeMat(0xe11d48, 0.35, 0.06)), 'heart');
    heartMain.scale.set(0.92, 1.15, 0.85);
    heartMain.rotation.z = -0.22;
    const heartTip = registerPart(new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.075, 18), makeMat(0xbe123c, 0.38)), 'heart');
    heartTip.position.set(0.012, -0.055, 0.005);
    heartTip.rotation.z = Math.PI - 0.25;
    heartGroup.add(heartMain, heartTip);
    circulatoryGroup.add(heartGroup);

    const arteryMat = makeMat(0xdc2626, 0.35, 0.08);
    const veinMat = makeMat(0x2563eb, 0.35, 0.08);
    const arteryLoop = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.025, 1.37, 0.025),
      new THREE.Vector3(0.0, 1.44, 0.015),
      new THREE.Vector3(-0.02, 1.32, -0.005),
      new THREE.Vector3(-0.02, 1.0, -0.005),
      new THREE.Vector3(-0.09, 0.72, 0.005),
      new THREE.Vector3(-0.09, 0.25, 0.005),
    ]);
    const veinLoop = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.09, 0.25, 0.01),
      new THREE.Vector3(0.09, 0.72, 0.01),
      new THREE.Vector3(0.035, 1.0, 0.01),
      new THREE.Vector3(0.035, 1.32, 0.02),
      new THREE.Vector3(0.02, 1.56, 0.01),
    ]);
    circulatoryGroup.add(
      registerPart(new THREE.Mesh(new THREE.TubeGeometry(arteryLoop, 32, 0.013, 10, false), arteryMat), 'heart'),
      registerPart(new THREE.Mesh(new THREE.TubeGeometry(veinLoop, 32, 0.013, 10, false), veinMat), 'heart')
    );

    const bloodPulseRed = new THREE.Mesh(
      new THREE.SphereGeometry(0.024, 14, 12),
      new THREE.MeshStandardMaterial({ color: 0xfca5a5, emissive: 0xef4444, emissiveIntensity: 0.9 })
    );
    const bloodPulseBlue = new THREE.Mesh(
      new THREE.SphereGeometry(0.024, 14, 12),
      new THREE.MeshStandardMaterial({ color: 0x93c5fd, emissive: 0x3b82f6, emissiveIntensity: 0.9 })
    );
    circulatoryGroup.add(bloodPulseRed, bloodPulseBlue);

    // --- RESPIRATORY SYSTEM + LUNGS ---
    const trachea = registerPart(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.22, 14), makeMat(0x7dd3fc, 0.45)), 'lungs');
    trachea.position.set(0, 1.5, 0.01);
    respiratoryGroup.add(trachea);

    const lungsGroup = new THREE.Group();
    lungsGroup.position.set(0, 1.34, 0.005);
    const rightLung = registerPart(new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.13, 12, 20), makeMat(0xfda4af, 0.52)), 'lungs');
    rightLung.scale.set(1.02, 1.06, 0.85);
    rightLung.position.set(-0.088, 0, 0);
    // Left lung slightly smaller to give room for heart (anatomically accurate!)
    const leftLung = registerPart(new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.115, 12, 20), makeMat(0xfda4af, 0.52)), 'lungs');
    leftLung.scale.set(0.95, 1.02, 0.82);
    leftLung.position.set(0.09, 0.008, 0);
    lungsGroup.add(rightLung, leftLung);
    respiratoryGroup.add(lungsGroup);

    const diaphragm = registerPart(new THREE.Mesh(new THREE.SphereGeometry(0.145, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.42), makeMat(0xfb7185, 0.55)), 'lungs');
    diaphragm.scale.set(1.05, 0.42, 0.65);
    diaphragm.position.set(0, 1.185, 0.005);
    respiratoryGroup.add(diaphragm);

    // --- DIGESTIVE SYSTEM (Liver, Stomach, Pancreas, Small & Large Intestines) ---
    const esophCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.62, -0.01),
      new THREE.Vector3(0, 1.38, -0.015),
      new THREE.Vector3(0.045, 1.18, 0.015),
    ]);
    digestiveGroup.add(registerPart(new THREE.Mesh(new THREE.TubeGeometry(esophCurve, 20, 0.012, 10, false), makeMat(0xfdba74, 0.5)), 'stomach'));

    // Liver (upper right abdomen -> -x from viewer's perspective)
    const liver = registerPart(new THREE.Mesh(new THREE.SphereGeometry(0.082, 20, 16), makeMat(0x9a3412, 0.42)), 'liver');
    liver.scale.set(1.25, 0.72, 0.78);
    liver.rotation.z = 0.25;
    liver.position.set(-0.062, 1.155, 0.032);
    digestiveGroup.add(liver);

    // Stomach (upper left abdomen -> +x from viewer's perspective)
    const stomachCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.035, 1.19, 0.025),
      new THREE.Vector3(0.085, 1.14, 0.03),
      new THREE.Vector3(0.065, 1.08, 0.028),
      new THREE.Vector3(0.01, 1.085, 0.018),
    ]);
    const stomach = registerPart(new THREE.Mesh(new THREE.TubeGeometry(stomachCurve, 20, 0.034, 14, false), makeMat(0xfb923c, 0.45)), 'stomach');
    digestiveGroup.add(stomach);

    // Pancreas (tucked behind & below stomach)
    const pancreas = registerPart(new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.088, 10, 14), makeMat(0xeab308, 0.48)), 'pancreas');
    pancreas.rotation.z = Math.PI / 2 - 0.12;
    pancreas.position.set(0.025, 1.075, -0.012);
    digestiveGroup.add(pancreas);

    // Small intestine (coiled center)
    const smallPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 36; i++) {
      const t = i / 36;
      const y = 1.03 - t * 0.14;
      const x = Math.sin(t * Math.PI * 7) * 0.062;
      const z = 0.025 + Math.cos(t * Math.PI * 5) * 0.016;
      smallPts.push(new THREE.Vector3(x, y, z));
    }
    const smallCurve = new THREE.CatmullRomCurve3(smallPts);
    const smallIntestine = registerPart(new THREE.Mesh(new THREE.TubeGeometry(smallCurve, 56, 0.016, 10, false), makeMat(0xfda4af, 0.55)), 'small_intestine');
    digestiveGroup.add(smallIntestine);

    // Large intestine (framing U-arch around small intestine)
    const largeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.095, 0.9, 0.022),
      new THREE.Vector3(-0.095, 1.045, 0.028),
      new THREE.Vector3(0.0, 1.06, 0.034),
      new THREE.Vector3(0.095, 1.045, 0.028),
      new THREE.Vector3(0.095, 0.9, 0.022),
      new THREE.Vector3(0.02, 0.85, 0.005),
    ]);
    const largeIntestine = registerPart(new THREE.Mesh(new THREE.TubeGeometry(largeCurve, 36, 0.023, 12, false), makeMat(0xc084fc, 0.52)), 'large_intestine');
    digestiveGroup.add(largeIntestine);

    // Animated digestion bolus sphere
    const foodPath = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.62, -0.01),
      new THREE.Vector3(0.04, 1.25, 0.01),
      new THREE.Vector3(0.075, 1.13, 0.035),
      new THREE.Vector3(-0.04, 0.99, 0.032),
      new THREE.Vector3(0.05, 0.93, 0.032),
      new THREE.Vector3(0.095, 0.98, 0.03),
      new THREE.Vector3(0.02, 0.85, 0.01),
    ]);
    const foodBolus = new THREE.Mesh(
      new THREE.SphereGeometry(0.025, 14, 12),
      new THREE.MeshStandardMaterial({ color: 0x4ade80, emissive: 0x16a34a, emissiveIntensity: 0.75 })
    );
    digestiveGroup.add(foodBolus);

    // --- URINARY ORGANS (Kidneys + Bladder) ---
    for (const side of [-1, 1]) {
      const kidney = registerPart(new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.034, 10, 14), makeMat(0x9f1239, 0.42)), 'kidneys');
      kidney.position.set(side * 0.072, 1.06, -0.042);
      kidney.rotation.z = side * 0.18;
      urinaryGroup.add(kidney);

      const ureterCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.062, 1.03, -0.038),
        new THREE.Vector3(side * 0.038, 0.93, -0.01),
        new THREE.Vector3(side * 0.018, 0.845, 0.022),
      ]);
      urinaryGroup.add(registerPart(new THREE.Mesh(new THREE.TubeGeometry(ureterCurve, 14, 0.006, 8, false), makeMat(0xfde047, 0.5)), 'kidneys'));
    }

    const bladder = registerPart(new THREE.Mesh(new THREE.SphereGeometry(0.038, 16, 14), makeMat(0xfacc15, 0.45)), 'bladder');
    bladder.scale.set(1.05, 0.9, 0.85);
    bladder.position.set(0, 0.835, 0.032);
    urinaryGroup.add(bladder);

    // --- LAYER VISIBILITY & HIGHLIGHT MANAGEMENT ---
    // Skin-layer meshes (also those inside the arm pivots) are not pickable or labelled on inside layers.
    externalGroup.traverse((o) => {
      o.userData.external = true;
    });

    const applyLayerAndSelection = () => {
      const { layer: curLayer, selectedPartId: selId, animationMode: animMode } = stateRef.current;

      const isInternal = curLayer !== 'external';
      for (const m of externalMaterials) {
        m.transparent = isInternal;
        m.opacity = isInternal ? 0.16 : 1.0;
        m.depthWrite = !isInternal;
        m.needsUpdate = true;
      }

      externalGroup.visible = true;
      skeletonGroup.visible = curLayer === 'skeleton';
      muscularGroup.visible = curLayer === 'muscular';
      nervousGroup.visible = curLayer === 'nervous' || curLayer === 'organs';
      circulatoryGroup.visible = curLayer === 'circulatory' || curLayer === 'organs';
      respiratoryGroup.visible = curLayer === 'respiratory' || curLayer === 'organs';
      digestiveGroup.visible = curLayer === 'digestive' || curLayer === 'organs';
      urinaryGroup.visible = curLayer === 'organs' || curLayer === 'urinary';

      // Pulse orbs only visible during relevant animation modes
      nervePulse.visible = nervousGroup.visible && animMode === 'nervous';
      bloodPulseRed.visible = circulatoryGroup.visible && animMode === 'heartbeat';
      bloodPulseBlue.visible = circulatoryGroup.visible && animMode === 'heartbeat';
      foodBolus.visible = digestiveGroup.visible && animMode === 'digestion';

      // Selection highlight (preserves selection across layers!)
      const activeIds = new Set(selId ? ID_ALIASES[selId] || [selId] : []);
      for (const [pid, meshes] of partMeshes.entries()) {
        const isSelected = activeIds.has(pid);
        for (const mesh of meshes) {
          const mat = mesh.material as THREE.MeshStandardMaterial;
          if (!mat) continue;
          if (isSelected) {
            mat.emissive.setHex(0x0284c7);
            mat.emissiveIntensity = 0.55;
          } else {
            mat.emissive.setHex(0x000000);
            mat.emissiveIntensity = 0;
          }
        }
      }
    };

    // --- CAMERA SMOOTH TRANSITION ---
    let targetCamPos: THREE.Vector3 | null = null;
    let targetLookAt: THREE.Vector3 | null = null;

    const runCameraCmd = (view: CameraView, cmd: HumanAnatomy3DProps['cameraCommand']) => {
      if (cmd.type === 'view' || cmd.type === 'reset') {
        const preset = CAMERA_PRESETS[cmd.type === 'reset' ? 'front' : view] || CAMERA_PRESETS.front;
        targetCamPos = new THREE.Vector3(...preset.pos);
        targetLookAt = new THREE.Vector3(...preset.target);
      } else if (cmd.type === 'zoomIn' || cmd.type === 'zoomOut') {
        const dir = camera.position.clone().sub(controls.target);
        const dist = dir.length();
        const nextDist = THREE.MathUtils.clamp(cmd.type === 'zoomIn' ? dist * 0.8 : dist * 1.25, 1.35, 5.2);
        dir.normalize().multiplyScalar(nextDist);
        targetCamPos = controls.target.clone().add(dir);
        targetLookAt = controls.target.clone();
      }
      requestRender();
    };

    // Visible pickable meshes; on an inside layer the see-through skin can't be picked.
    const isShown = (m: THREE.Object3D) => {
      let obj: THREE.Object3D | null = m;
      while (obj) {
        if (!obj.visible) return false;
        obj = obj.parent;
      }
      return true;
    };
    const visiblePickables = () => {
      const curLayer = stateRef.current.layer;
      return pickables.filter((m) => isShown(m) && !(curLayer !== 'external' && m.userData.external === true));
    };
    const pickAt = (clientX: number, clientY: number): string | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      const p = new THREE.Vector2(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(p, camera);
      const hits = raycaster.intersectObjects(visiblePickables(), false);
      const partId = hits[0]?.object.userData.partId;
      return typeof partId === 'string' ? partId : null;
    };

    // --- NAME LABELS pinned to the model (HTML over the canvas, placed every frame) ---
    const labelLayer = document.createElement('div');
    labelLayer.setAttribute('aria-hidden', 'true');
    labelLayer.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden;';
    host.appendChild(labelLayer);
    const hoverTip = document.createElement('div');
    hoverTip.setAttribute('aria-hidden', 'true');
    hoverTip.dataset.testid = 'model-hover-name';
    hoverTip.style.cssText =
      'position:absolute;pointer-events:none;opacity:0;transition:opacity .12s;background:#0f172a;color:#fff;font:700 12px/1.2 system-ui,sans-serif;padding:4px 8px;border-radius:8px;white-space:nowrap;z-index:3;';
    host.appendChild(hoverTip);
    const labelEls = new Map<string, HTMLDivElement>();
    const box = new THREE.Box3();
    const center = new THREE.Vector3();
    const camFlat = new THREE.Vector3();

    const placeLabels = () => {
      const { labels: names, mode } = labelsRef.current;
      const sel = stateRef.current.selectedPartId;
      const selIds = new Set(sel ? ID_ALIASES[sel] || [sel] : []);
      const w = host.clientWidth;
      const h = host.clientHeight;
      const shownNow = new Set<string>();
      if (names && mode !== 'off') {
        const curLayer = stateRef.current.layer;
        camFlat.set(camera.position.x, 0, camera.position.z).normalize();
        for (const [pid, meshes] of partMeshes.entries()) {
          const isSel = Boolean(sel && (pid === sel || selIds.has(pid)));
          if (mode === 'selected' && !isSel) continue;
          const name = names[pid] ?? (isSel && sel ? names[sel] : undefined);
          if (!name) continue;
          const vis = meshes.filter((m) => isShown(m) && !(curLayer !== 'external' && m.userData.external === true));
          if (!vis.length) continue;
          box.makeEmpty();
          for (const m of vis) box.expandByObject(m);
          box.getCenter(center);
          // On the outside layer, hide names of parts on the far side of the body.
          if (curLayer === 'external') {
            const side = center.x * camFlat.x + center.z * camFlat.z;
            if (side < -0.03) continue;
          }
          center.project(camera);
          if (center.z > 1) continue;
          const x = (center.x * 0.5 + 0.5) * w;
          const y = (-center.y * 0.5 + 0.5) * h;
          const key = isSel && sel ? `sel:${sel}` : pid;
          if (shownNow.has(key)) continue;
          shownNow.add(key);
          let el = labelEls.get(key);
          if (!el) {
            el = document.createElement('div');
            el.dataset.part = pid;
            labelLayer.appendChild(el);
            labelEls.set(key, el);
          }
          el.textContent = name;
          el.style.cssText = isSel
            ? `position:absolute;left:${x}px;top:${y}px;transform:translate(-50%,-140%);background:#0284c7;color:#fff;font:800 13px/1.2 system-ui,sans-serif;padding:4px 10px;border-radius:999px;box-shadow:0 4px 12px rgba(2,132,199,.35);white-space:nowrap;z-index:2;`
            : `position:absolute;left:${x}px;top:${y}px;transform:translate(-50%,-50%);background:rgba(255,255,255,.88);color:#0f172a;border:1px solid #cbd5e1;font:700 10px/1.2 system-ui,sans-serif;padding:2px 6px;border-radius:6px;white-space:nowrap;`;
        }
      }
      for (const [key, el] of labelEls) {
        if (!shownNow.has(key)) {
          el.remove();
          labelEls.delete(key);
        }
      }
    };

    // --- RAYCAST SELECTION (distinguish click vs orbit drag) ---
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
      targetCamPos = null; // User manual orbit cancels camera tween
      targetLookAt = null;
      userTouched = true;
      controls.autoRotate = false;
    };

    const onPointerUp = (e: PointerEvent) => {
      const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (moved > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      const partId = pickAt(e.clientX, e.clientY);
      if (partId) onSelectRef.current(partId);
    };

    // Hover (mouse only): the part's name follows the pointer, so children can explore by looking.
    let hoverFrame = 0;
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.buttons) {
        hoverTip.style.opacity = '0';
        return;
      }
      cancelAnimationFrame(hoverFrame);
      hoverFrame = requestAnimationFrame(() => {
        const partId = pickAt(e.clientX, e.clientY);
        const name = partId ? labelsRef.current.labels?.[partId] : undefined;
        renderer.domElement.style.cursor = partId ? 'pointer' : 'grab';
        if (!name) {
          hoverTip.style.opacity = '0';
          return;
        }
        const rect = host.getBoundingClientRect();
        hoverTip.textContent = name;
        hoverTip.style.left = `${e.clientX - rect.left + 14}px`;
        hoverTip.style.top = `${e.clientY - rect.top - 10}px`;
        hoverTip.style.opacity = '1';
      });
    };
    const onPointerLeave = () => {
      hoverTip.style.opacity = '0';
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);

    // --- RENDER & ANIMATION LOOP (software-GL safe) ---
    let animPhase = 0;
    let disposed = false;
    let rafId = 0;
    let pendingRender = false;
    let lastTime = performance.now();

    const applyAnimationFrame = (phase: number) => {
      const { animationMode: mode, armFlex: flex } = stateRef.current;

      // Reset animated transforms cleanly
      heartGroup.scale.setScalar(1);
      lungsGroup.scale.set(1, 1, 1);
      diaphragm.position.y = 1.185;
      rightForearmPivot.rotation.x = 0;
      skelRightForearmPivot.rotation.x = 0;
      if (rightBicepsMesh) rightBicepsMesh.scale.set(1, 1, 1);

      if (mode === 'heartbeat') {
        const beat = Math.pow(Math.max(0, Math.sin(phase * 3.8)), 6);
        heartGroup.scale.setScalar(1 + beat * 0.14);
        const t = (phase * 0.25) % 1;
        bloodPulseRed.position.copy(arteryLoop.getPointAt(t));
        bloodPulseBlue.position.copy(veinLoop.getPointAt(t));
      } else if (mode === 'breathing' || mode === 'idle') {
        const breath = 0.5 + 0.5 * Math.sin(phase * 1.45);
        const amp = mode === 'breathing' ? 0.11 : 0.04;
        lungsGroup.scale.set(1 + breath * amp, 1 + breath * (amp * 0.7), 1 + breath * amp);
        diaphragm.position.y = 1.185 - breath * (mode === 'breathing' ? 0.032 : 0.01);
        ribCageGroup.scale.set(1 + breath * (amp * 0.5), 1, 1 + breath * (amp * 0.5));
      } else if (mode === 'digestion') {
        const t = (phase * 0.18) % 1;
        foodBolus.position.copy(foodPath.getPointAt(t));
      } else if (mode === 'nervous') {
        const t = (phase * 0.35) % 1;
        nervePulse.position.copy(nervePaths[1].getPointAt(t));
      } else if (mode === 'muscle' || mode === 'skeleton') {
        const bend = flex > 0 ? flex : 0.5 + 0.5 * Math.sin(phase * 1.8);
        rightForearmPivot.rotation.x = -bend * 1.35;
        skelRightForearmPivot.rotation.x = -bend * 1.35;
        if (rightBicepsMesh) {
          rightBicepsMesh.scale.set(1 + bend * 0.28, 1 - bend * 0.12, 1 + bend * 0.28);
        }
      }
    };

    const afterDraw = (fn: () => void) => {
      if (isSoftwareGl) {
        rafId = requestAnimationFrame(() => setTimeout(fn, 18));
      } else {
        rafId = requestAnimationFrame(fn);
      }
    };

    const tick = () => {
      if (disposed) return;
      pendingRender = false;

      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      let keepRunning = false;

      // Camera damping
      if (targetCamPos && targetLookAt) {
        const alpha = 1 - Math.exp(-8 * dt);
        camera.position.lerp(targetCamPos, alpha);
        controls.target.lerp(targetLookAt, alpha);
        if (camera.position.distanceTo(targetCamPos) < 0.012) {
          camera.position.copy(targetCamPos);
          controls.target.copy(targetLookAt);
          targetCamPos = null;
          targetLookAt = null;
        } else {
          keepRunning = true;
        }
      }

      controls.update();

      if (stateRef.current.playing) {
        animPhase += dt * stateRef.current.speed;
        keepRunning = true;
      } else {
        // When paused, snap phase cleanly to current stepIndex (0..3) so Step Forward/Back visibly moves!
        animPhase = (stateRef.current.stepIndex / 4) * 5.2 + 0.35;
      }

      if (controls.autoRotate) {
        if (mayRotate()) keepRunning = true;
        else controls.autoRotate = false;
      }

      applyAnimationFrame(animPhase);
      renderer.render(scene, camera);
      placeLabels();

      if (keepRunning) {
        pendingRender = true;
        afterDraw(tick);
      }
    };

    const requestRender = () => {
      if (disposed || pendingRender) return;
      pendingRender = true;
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    };

    const onControlChange = () => requestRender();
    controls.addEventListener('change', onControlChange);

    const onResize = () => {
      if (!host || disposed) return;
      const w = Math.max(host.clientWidth, 280);
      const h = Math.max(host.clientHeight, 320);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      requestRender();
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(host);

    apiRef.current = {
      applyProps: () => {
        controls.autoRotate = mayRotate();
        applyLayerAndSelection();
        requestRender();
      },
      runCameraCmd,
      restartAnim: () => {
        animPhase = 0;
        requestRender();
      },
    };

    applyLayerAndSelection();
    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      cancelAnimationFrame(hoverFrame);
      labelLayer.remove();
      hoverTip.remove();
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        if (mesh.material) {
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const m of mats) m.dispose();
        }
      });
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
      apiRef.current = null;
    };
  }, []);

  // Sync reactive props to Three.js scene
  useEffect(() => {
    apiRef.current?.applyProps();
  }, [layer, selectedPartId, animationMode, playing, speed, stepIndex, armFlex, labels, labelMode, autoRotate]);

  useEffect(() => {
    if (cameraCommand.seq > 0) {
      apiRef.current?.runCameraCmd(cameraView, cameraCommand);
    }
  }, [cameraView, cameraCommand]);

  useEffect(() => {
    if (restartToken > 0) {
      apiRef.current?.restartAnim();
    }
  }, [restartToken]);

  return (
    <div
      ref={hostRef}
      className="relative h-full w-full min-h-[380px] select-none touch-none overflow-hidden rounded-2xl bg-[#f4f8fc]"
      data-testid="human-anatomy-3d"
    />
  );
};

export default HumanAnatomy3D;
