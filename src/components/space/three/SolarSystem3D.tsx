// The 3D solar system (plain three.js, its own lazy chunk). Educational scale: planet sizes
// grow with the square root of their real diameter and orbits are evenly spaced, so every
// planet is visible — the page says so. Orbital speeds keep their real ratios (Mercury
// goes round about 680 times for one Neptune orbit). Tap a planet to select and follow it.
import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { PLANETS, type PlanetId } from '../../../data/space/planets';
import { canvasTexture, disposeScene, earthCanvas, labelSprite, lowPower, planetCanvas, starField, sunCanvas } from './textures';

export interface SolarProps {
  labels: Record<string, string>;
  selected: PlanetId | null;
  paused: boolean;
  speed: number;
  showOrbits: boolean;
  showLabels: boolean;
  resetToken: number;
  zoomToken: { dir: 1 | -1; token: number } | null;
  reducedMotion: boolean;
  onSelect: (id: PlanetId | null) => void;
  onUnavailable: (reason: string) => void;
  onReady?: () => void;
  ariaLabel: string;
}

export const SUN_RADIUS = 3;
export const orbitRadius = (order: number) => 6 + order * 4.2;
export const bodyRadius = (diameterKm: number) => 0.35 + Math.sqrt(diameterKm / 12756) * 0.55;
const HOME = new THREE.Vector3(0, 30, 52);

const SolarSystem3D: React.FC<SolarProps> = (props) => {
  const host = useRef<HTMLDivElement>(null);
  const live = useRef(props);
  live.current = props;
  const api = useRef<{ reset: () => void; zoom: (d: number) => void; render: () => void } | null>(null);

  useEffect(() => {
    const el = host.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !lowPower(), alpha: false, powerPreference: 'low-power' });
    } catch (e: any) {
      props.onUnavailable(String(e?.message || 'WebGL'));
      return;
    }
    const low = lowPower();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, low ? 1.5 : 2));
    renderer.setSize(el.clientWidth, el.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.appendChild(renderer.domElement);
    renderer.domElement.setAttribute('role', 'img');
    renderer.domElement.setAttribute('aria-label', props.ariaLabel);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#05060f');
    const camera = new THREE.PerspectiveCamera(50, el.clientWidth / el.clientHeight, 0.1, 2000);
    camera.position.copy(HOME);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.minDistance = 4;
    controls.maxDistance = 140;
    controls.enablePan = true;

    scene.add(starField(low ? 800 : 2000, 600));
    scene.add(new THREE.AmbientLight(0xffffff, 0.25));
    const sunLight = new THREE.PointLight(0xfff2d0, 2.2, 0, 0);
    scene.add(sunLight);

    const seg = low ? 24 : 48;
    const sunTex = canvasTexture(sunCanvas(1, low ? 256 : 512));
    const sun = new THREE.Mesh(new THREE.SphereGeometry(SUN_RADIUS, seg, seg), new THREE.MeshBasicMaterial({ map: sunTex }));
    sun.userData.id = 'sun';
    scene.add(sun);
    const glow = new THREE.Mesh(new THREE.SphereGeometry(SUN_RADIUS * 1.25, seg, seg), new THREE.MeshBasicMaterial({ color: 0xffb300, transparent: true, opacity: 0.18, side: THREE.BackSide }));
    scene.add(glow);
    const sunLabel = labelSprite(props.labels.sun || 'Sun', '#ffd54a');
    sunLabel.position.set(0, SUN_RADIUS + 1.4, 0);
    scene.add(sunLabel);

    type Body = { id: PlanetId; pivot: THREE.Object3D; mesh: THREE.Mesh; orbitLine: THREE.Line; label: THREE.Sprite; angle: number; omega: number; spin: number; r: number };
    const bodies: Body[] = [];
    const pickables: THREE.Object3D[] = [];
    for (const p of PLANETS) {
      const r = bodyRadius(p.diameterKm);
      const dist = orbitRadius(p.order);
      const pivot = new THREE.Object3D();
      const mat = new THREE.MeshStandardMaterial({ map: canvasTexture(planetCanvas(p.id, p.look, low ? 256 : 512)), roughness: 0.9, metalness: 0 });
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, seg, seg), mat);
      mesh.rotation.z = THREE.MathUtils.degToRad(Math.min(p.tiltDeg, 180 - p.tiltDeg) * (p.tiltDeg > 90 ? -1 : 1));
      mesh.userData.id = p.id;
      mesh.position.x = dist;
      pivot.add(mesh);
      if (p.id === 'earth') void earthCanvas(low ? 512 : 1024).then((c) => { mat.map?.dispose(); mat.map = canvasTexture(c); mat.needsUpdate = true; api.current?.render(); });
      if (p.look.rings) {
        const ring = new THREE.Mesh(new THREE.RingGeometry(r * p.look.rings.inner, r * p.look.rings.outer, seg * 2), new THREE.MeshBasicMaterial({ color: p.look.rings.color, side: THREE.DoubleSide, transparent: true, opacity: p.look.rings.opacity }));
        ring.rotation.x = Math.PI / 2;
        mesh.add(ring);
      }
      const label = labelSprite(props.labels[p.id] || p.name.English);
      label.position.set(dist, r + 0.9, 0);
      pivot.add(label);
      const pts = new THREE.EllipseCurve(0, 0, dist, dist, 0, Math.PI * 2).getPoints(128).map((v) => new THREE.Vector3(v.x, 0, v.y));
      const orbitLine = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x6b7aa8, transparent: true, opacity: 0.45 }));
      scene.add(orbitLine);
      scene.add(pivot);
      const angle = (p.order * 1.7) % (Math.PI * 2);
      pivot.rotation.y = angle;
      // Real ratio of orbital periods; Earth = one turn per 20 s at speed 1.
      bodies.push({ id: p.id, pivot, mesh, orbitLine, label, angle, omega: (2 * Math.PI) / 20 * (365.25 / p.orbitDays), spin: Math.sign(p.rotationHours) * Math.min(3, 24 / Math.abs(p.rotationHours)), r });
      pickables.push(mesh);
    }
    pickables.push(sun);

    const selRing = new THREE.Mesh(new THREE.RingGeometry(1, 1.12, 48), new THREE.MeshBasicMaterial({ color: 0x8b5cf6, side: THREE.DoubleSide, transparent: true, opacity: 0.9, depthTest: false }));
    selRing.renderOrder = 9;
    selRing.visible = false;
    scene.add(selRing);

    const camTarget = new THREE.Vector3();
    const tmp = new THREE.Vector3();
    let flying = 0;
    const reset = () => { camera.position.copy(HOME); controls.target.set(0, 0, 0); flying = 0; live.current.onSelect(null); };
    const zoom = (d: number) => { const v = camera.position.clone().sub(controls.target); v.multiplyScalar(d > 0 ? 0.75 : 1.33); const len = THREE.MathUtils.clamp(v.length(), controls.minDistance, controls.maxDistance); camera.position.copy(controls.target).add(v.setLength(len)); };

    const ray = new THREE.Raycaster();
    let down: { x: number; y: number } | null = null;
    const onDown = (e: PointerEvent) => { down = { x: e.clientX, y: e.clientY }; };
    const onUp = (e: PointerEvent) => {
      if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8) { down = null; return; }
      down = null;
      const rect = renderer.domElement.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1), camera);
      const hit = ray.intersectObjects(pickables, false)[0];
      const id = hit?.object.userData.id;
      if (id && id !== 'sun') { live.current.onSelect(id); flying = 1; }
    };
    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointerup', onUp);

    let visible = true;
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; });
    io.observe(el);
    const ro = new ResizeObserver(() => { renderer.setSize(el.clientWidth, el.clientHeight); camera.aspect = el.clientWidth / Math.max(1, el.clientHeight); camera.updateProjectionMatrix(); });
    ro.observe(el);
    const onLost = (e: Event) => { e.preventDefault(); live.current.onUnavailable('context lost'); };
    renderer.domElement.addEventListener('webglcontextlost', onLost);

    const clock = new THREE.Clock();
    let lastSel: string | null = null;
    let raf = 0;
    let readySent = false;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, clock.getDelta());
      if (!visible || document.hidden) return;
      const s = live.current;
      const step = s.paused ? 0 : dt * s.speed * (s.reducedMotion ? 0.25 : 1);
      for (const b of bodies) {
        b.angle += b.omega * step;
        b.pivot.rotation.y = b.angle;
        b.mesh.rotation.y += b.spin * step;
        b.orbitLine.visible = s.showOrbits;
        b.label.visible = s.showLabels;
      }
      sun.rotation.y += step * 0.05;
      sunLabel.visible = s.showLabels;
      const sel = bodies.find((b) => b.id === s.selected);
      if (s.selected !== lastSel) { flying = sel ? 1 : 0; lastSel = s.selected; }
      if (sel) {
        sel.mesh.getWorldPosition(tmp);
        selRing.visible = true;
        selRing.position.copy(tmp);
        selRing.scale.setScalar(sel.r * 1.5);
        selRing.quaternion.copy(camera.quaternion);
        if (flying > 0) {
          camTarget.copy(tmp).add(new THREE.Vector3(sel.r * 3, sel.r * 2.2, sel.r * 5));
          camera.position.lerp(camTarget, s.reducedMotion ? 1 : 0.08);
          controls.target.lerp(tmp, s.reducedMotion ? 1 : 0.12);
          if (camera.position.distanceTo(camTarget) < 0.05) flying = 0;
        } else {
          // keep following the planet without fighting the child's own rotation
          const delta = tmp.clone().sub(controls.target);
          controls.target.add(delta);
          camera.position.add(delta);
        }
      } else selRing.visible = false;
      controls.update();
      renderer.render(scene, camera);
      if (!readySent) { readySent = true; live.current.onReady?.(); }
    };
    frame();
    api.current = { reset, zoom, render: () => renderer.render(scene, camera) };
    (el as any).__solarPick = (id: PlanetId) => { live.current.onSelect(id); };

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect(); ro.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointerup', onUp);
      disposeScene(scene);
      renderer.dispose();
      renderer.domElement.remove();
      api.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { if (props.resetToken) api.current?.reset(); }, [props.resetToken]);
  useEffect(() => { if (props.zoomToken) api.current?.zoom(props.zoomToken.dir); }, [props.zoomToken]);

  return <div ref={host} data-testid="solar-3d" className="h-full w-full touch-none" />;
};

export default SolarSystem3D;
