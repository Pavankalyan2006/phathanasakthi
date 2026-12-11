// One body up close (plain three.js, lazy chunk): a planet, the Moon, Earth with clouds and a
// day/night side, or the Sun — its boiling surface, a flare, or a cut-away of its six layers
// where each layer can be tapped. Textures are drawn by the app (an artist's view).
import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { planetById, type PlanetId } from '../../../data/space/planets';
import { SUN_LAYERS } from '../../../data/space/quiz';
import { canvasTexture, cloudCanvas, disposeScene, earthCanvas, lowPower, planetCanvas, starField, sunCanvas } from './textures';

export type BodyId = PlanetId | 'sun' | 'moon';
export interface BodyProps {
  body: BodyId;
  sunMode?: 'surface' | 'layers';
  selectedLayer?: string | null;
  onLayer?: (id: string) => void;
  flareToken?: number;
  autoRotate: boolean;
  resetToken: number;
  zoomToken: { dir: 1 | -1; token: number } | null;
  reducedMotion: boolean;
  onUnavailable: (reason: string) => void;
  ariaLabel: string;
}

const LAYER_STYLE: Record<string, { r: number; color: string; opacity?: number }> = {
  core: { r: 0.25, color: '#fff7c2' },
  radiative: { r: 0.62, color: '#ffcc33' },
  convective: { r: 0.97, color: '#ff9800' },
  photosphere: { r: 1.0, color: '#ffb300' },
  chromosphere: { r: 1.05, color: '#ff5a3c', opacity: 0.55 },
  corona: { r: 1.45, color: '#ffe9b0', opacity: 0.16 },
};

const Body3D: React.FC<BodyProps> = (props) => {
  const host = useRef<HTMLDivElement>(null);
  const live = useRef(props);
  live.current = props;
  const api = useRef<{ reset: () => void; zoom: (d: number) => void; flare: () => void } | null>(null);

  useEffect(() => {
    const el = host.current!;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: !lowPower(), powerPreference: 'low-power' }); } catch (e: any) { props.onUnavailable(String(e?.message || 'WebGL')); return; }
    const low = lowPower();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, low ? 1.5 : 2));
    renderer.setSize(el.clientWidth, el.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.setAttribute('role', 'img');
    renderer.domElement.setAttribute('aria-label', props.ariaLabel);
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#05060f');
    scene.add(starField(low ? 500 : 1200, 80));
    const camera = new THREE.PerspectiveCamera(45, el.clientWidth / el.clientHeight, 0.05, 500);
    const HOME = new THREE.Vector3(0, 0.6, 4.2);
    camera.position.copy(HOME);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; controls.enablePan = false; controls.minDistance = 1.6; controls.maxDistance = 9;

    const seg = low ? 48 : 96;
    const root = new THREE.Group();
    scene.add(root);
    const sunLight = new THREE.DirectionalLight(0xffffff, 2.4);
    sunLight.position.set(5, 1.5, 3);
    scene.add(sunLight, new THREE.AmbientLight(0xffffff, 0.12));
    let spinner: THREE.Object3D = root;
    let clouds: THREE.Mesh | null = null;
    let sunMat: THREE.MeshBasicMaterial | null = null;
    const layerMeshes: THREE.Mesh[] = [];
    const flares: { mesh: THREE.Mesh; t: number }[] = [];

    if (props.body === 'sun') {
      scene.background = new THREE.Color('#0a0610');
      if (props.sunMode === 'layers') {
        // Three-quarter shells, so the inner layers show through the open wedge.
        for (const l of SUN_LAYERS) {
          const st = LAYER_STYLE[l.id];
          const geo = l.id === 'core' ? new THREE.SphereGeometry(st.r, seg, seg) : new THREE.SphereGeometry(st.r, seg, seg, 0, Math.PI * 1.5);
          const mat = new THREE.MeshBasicMaterial({ color: st.color, side: THREE.DoubleSide, transparent: !!st.opacity, opacity: st.opacity ?? 1, depthWrite: !st.opacity });
          const m = new THREE.Mesh(geo, mat);
          m.userData.layer = l.id;
          layerMeshes.push(m);
          root.add(m);
        }
        root.rotation.y = -Math.PI / 4;
      } else {
        sunMat = new THREE.MeshBasicMaterial({ map: canvasTexture(sunCanvas(1, low ? 256 : 512)) });
        const sun = new THREE.Mesh(new THREE.SphereGeometry(1, seg, seg), sunMat);
        root.add(sun);
        root.add(new THREE.Mesh(new THREE.SphereGeometry(1.18, seg, seg), new THREE.MeshBasicMaterial({ color: 0xffa000, transparent: true, opacity: 0.2, side: THREE.BackSide })));
        spinner = sun;
      }
    } else {
      const p = props.body === 'moon' ? null : planetById(props.body);
      const look = p ? p.look : { colors: ['#a9a9a9', '#6e6e6e', '#c8c8c8'], style: 'rocky' as const };
      const mat = new THREE.MeshStandardMaterial({ map: canvasTexture(planetCanvas(props.body, look, low ? 512 : 1024)), roughness: 0.95 });
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, seg, seg), mat);
      if (p) mesh.rotation.z = THREE.MathUtils.degToRad(Math.min(p.tiltDeg, 180 - p.tiltDeg) * (p.tiltDeg > 90 ? -1 : 1));
      root.add(mesh);
      spinner = mesh;
      if (props.body === 'earth') {
        void earthCanvas(low ? 1024 : 2048).then((c) => { mat.map?.dispose(); mat.map = canvasTexture(c); mat.needsUpdate = true; });
        clouds = new THREE.Mesh(new THREE.SphereGeometry(1.015, seg, seg), new THREE.MeshStandardMaterial({ map: canvasTexture(cloudCanvas()), transparent: true, depthWrite: false }));
        mesh.add(clouds);
        root.add(new THREE.Mesh(new THREE.SphereGeometry(1.06, seg, seg), new THREE.MeshBasicMaterial({ color: 0x5fa8ff, transparent: true, opacity: 0.15, side: THREE.BackSide })));
      }
      if (p?.look.rings) {
        const ring = new THREE.Mesh(new THREE.RingGeometry(p.look.rings.inner, p.look.rings.outer, 128), new THREE.MeshStandardMaterial({ color: p.look.rings.color, side: THREE.DoubleSide, transparent: true, opacity: p.look.rings.opacity }));
        ring.rotation.x = Math.PI / 2;
        mesh.add(ring);
        controls.maxDistance = 12;
        HOME.set(0, 1.4, 6);
        camera.position.copy(HOME);
      }
    }

    const flare = () => {
      if (props.body !== 'sun' || props.sunMode === 'layers') return;
      const a = Math.random() * Math.PI * 2, b = (Math.random() - 0.5) * 1.2;
      const start = new THREE.Vector3().setFromSphericalCoords(1, Math.PI / 2 + b, a);
      const end = new THREE.Vector3().setFromSphericalCoords(1, Math.PI / 2 + b + 0.25, a + 0.3);
      const mid = start.clone().add(end).multiplyScalar(0.5).setLength(1.55);
      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.03, 8, false), new THREE.MeshBasicMaterial({ color: 0xff6a00, transparent: true, opacity: 0.95 }));
      spinner.add(mesh);
      flares.push({ mesh, t: 0 });
    };

    const ray = new THREE.Raycaster();
    let down: { x: number; y: number } | null = null;
    const onDown = (e: PointerEvent) => { down = { x: e.clientX, y: e.clientY }; };
    const onUp = (e: PointerEvent) => {
      if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8 || !layerMeshes.length) { down = null; return; }
      down = null;
      const rect = renderer.domElement.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1), camera);
      const hits = ray.intersectObjects(layerMeshes, false);
      // The see-through outer layers only count when nothing solid is under the finger.
      const solid = hits.find((h) => !['corona', 'chromosphere'].includes(h.object.userData.layer));
      const hit = solid || hits[0];
      if (hit) live.current.onLayer?.(hit.object.userData.layer);
    };
    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointerup', onUp);

    let visible = true;
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; });
    io.observe(el);
    const ro = new ResizeObserver(() => { renderer.setSize(el.clientWidth, el.clientHeight); camera.aspect = el.clientWidth / Math.max(1, el.clientHeight); camera.updateProjectionMatrix(); });
    ro.observe(el);
    renderer.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); live.current.onUnavailable('context lost'); });

    const clock = new THREE.Clock();
    let boil = 0, seed = 1, raf = 0;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, clock.getDelta());
      if (!visible || document.hidden) return;
      const s = live.current;
      const motion = s.reducedMotion ? 0 : 1;
      if (s.autoRotate) spinner.rotation.y += dt * 0.25 * motion;
      if (clouds) clouds.rotation.y += dt * 0.03 * motion;
      if (sunMat && motion) { boil += dt; if (boil > 0.6) { boil = 0; seed++; sunMat.map?.dispose(); sunMat.map = canvasTexture(sunCanvas(seed, low ? 256 : 512)); } }
      for (const f of [...flares]) {
        f.t += dt;
        (f.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - f.t / 3);
        f.mesh.scale.setScalar(1 + f.t * 0.15);
        if (f.t > 3) { spinner.remove(f.mesh); f.mesh.geometry.dispose(); (f.mesh.material as THREE.Material).dispose(); flares.splice(flares.indexOf(f), 1); }
      }
      for (const m of layerMeshes) {
        const on = s.selectedLayer === m.userData.layer;
        const mat = m.material as THREE.MeshBasicMaterial;
        mat.color.set(on ? '#8b5cf6' : LAYER_STYLE[m.userData.layer].color);
      }
      controls.update();
      renderer.render(scene, camera);
    };
    frame();
    api.current = {
      reset: () => { camera.position.copy(HOME); controls.target.set(0, 0, 0); },
      zoom: (d) => { const v = camera.position.clone().sub(controls.target); v.setLength(THREE.MathUtils.clamp(v.length() * (d > 0 ? 0.8 : 1.25), controls.minDistance, controls.maxDistance)); camera.position.copy(controls.target).add(v); },
      flare,
    };
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect(); ro.disconnect(); controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointerup', onUp);
      disposeScene(scene); renderer.dispose(); renderer.domElement.remove();
      api.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.body, props.sunMode]);

  useEffect(() => { if (props.resetToken) api.current?.reset(); }, [props.resetToken]);
  useEffect(() => { if (props.zoomToken) api.current?.zoom(props.zoomToken.dir); }, [props.zoomToken]);
  useEffect(() => { if (props.flareToken) api.current?.flare(); }, [props.flareToken]);

  return <div ref={host} data-testid="body-3d" data-body={props.body} className="h-full w-full touch-none" />;
};

export default Body3D;
