// The 3D globe of Explore the World (plain three.js, lazy chunk). The surface
// is painted from the same Natural Earth boundaries as the flat map
// (equirectangular canvas texture), so borders are exact to the data; a tap
// is read back as longitude/latitude from the texture coordinates and looked
// up in the country and ocean polygons. Lighting follows the real sun
// position for "Day and night"; the atmosphere is a fresnel shell.
import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { geoEquirectangular, geoGraticule10, geoPath } from 'd3-geo';
import type { GeoBundle } from '../../../data/geography/geoData';
import { continentColour } from '../mapStyle';

export interface GlobeProps {
  bundle: GeoBundle;
  selectedCountry: string | null;
  /** Point to mark and fly to (capital, centroid, ocean or continent centre). */
  focus: { lonLat: [number, number]; token: number } | null;
  grid: boolean;
  dayNight: boolean;
  resetToken: number;
  zoomToken: { dir: 1 | -1; token: number } | null;
  onPick: (lonLat: [number, number]) => void;
  onHover: (lonLat: [number, number] | null, screen: { x: number; y: number } | null) => void;
  onUnavailable: () => void;
  label: string;
  reducedMotion: boolean;
}

/** SphereGeometry's own mapping: u = (lon + 180) / 360, v = (lat + 90) / 180. */
export function lonLatToVec(lon: number, lat: number, r = 1): THREE.Vector3 {
  const phi = ((lon + 180) / 360) * Math.PI * 2;
  const theta = (1 - (lat + 90) / 180) * Math.PI;
  return new THREE.Vector3(-Math.cos(phi) * Math.sin(theta) * r, Math.cos(theta) * r, Math.sin(phi) * Math.sin(theta) * r);
}

/** Point on Earth where the sun is overhead now (approximate, good to ~1°). */
export function subsolarPoint(date = new Date()): [number, number] {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const day = (date.getTime() - start) / 86_400_000;
  const decl = -23.44 * Math.cos(((2 * Math.PI) / 365) * (day + 10));
  const hours = date.getUTCHours() + date.getUTCMinutes() / 60;
  const lon = -15 * (hours - 12);
  return [((lon + 540) % 360) - 180, decl];
}

function paintSurface(canvas: HTMLCanvasElement, bundle: GeoBundle, selected: string | null) {
  const W = canvas.width;
  const H = canvas.height;
  const ctx = canvas.getContext('2d')!;
  const proj = geoEquirectangular().scale(W / (2 * Math.PI)).translate([W / 2, H / 2]).precision(0.2);
  const path = geoPath(proj, ctx);
  const sea = ctx.createLinearGradient(0, 0, 0, H);
  sea.addColorStop(0, '#2a6fbd');
  sea.addColorStop(0.5, '#1f5fae');
  sea.addColorStop(1, '#2a6fbd');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 0, W, H);
  for (const f of bundle.countries) {
    ctx.beginPath();
    path(f);
    ctx.fillStyle = f.properties.id === selected ? '#a855f7' : continentColour(f.properties.continent);
    ctx.fill();
  }
  ctx.lineWidth = Math.max(0.6, W / 4096);
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  for (const f of bundle.countries) {
    ctx.beginPath();
    path(f);
    ctx.stroke();
  }
  const sel = bundle.countries.find((f) => f.properties.id === selected);
  if (sel) {
    ctx.lineWidth = Math.max(2, W / 1200);
    ctx.strokeStyle = '#fde047';
    ctx.beginPath();
    path(sel);
    ctx.stroke();
  }
}

function gridLines(): THREE.LineSegments {
  const pts: number[] = [];
  const equator: number[] = [];
  const g = geoGraticule10();
  for (const line of g.coordinates) {
    for (let i = 1; i < line.length; i++) {
      const a = lonLatToVec(line[i - 1][0], line[i - 1][1], 1.003);
      const b = lonLatToVec(line[i][0], line[i][1], 1.003);
      pts.push(a.x, a.y, a.z, b.x, b.y, b.z);
    }
  }
  for (let lon = -180; lon < 180; lon += 2) {
    const a = lonLatToVec(lon, 0, 1.004);
    const b = lonLatToVec(lon + 2, 0, 1.004);
    equator.push(a.x, a.y, a.z, b.x, b.y, b.z);
  }
  const group = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.28 }));
  const eq = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(equator, 3)), new THREE.LineBasicMaterial({ color: 0xfb923c }));
  group.add(eq);
  return group;
}

const ATMOSPHERE_VS = `varying vec3 vNormal; varying vec3 vPos;
void main(){ vNormal = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position,1.0); vPos = p.xyz; gl_Position = projectionMatrix * p; }`;
const ATMOSPHERE_FS = `varying vec3 vNormal; varying vec3 vPos;
void main(){ float i = pow(0.72 - dot(vNormal, normalize(-vPos)), 3.0); gl_FragColor = vec4(0.45, 0.75, 1.0, 1.0) * clamp(i, 0.0, 1.0) * 1.6; }`;

const Globe3D: React.FC<GlobeProps> = (props) => {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<{
    repaint: (sel: string | null) => void;
    flyTo: (lonLat: [number, number]) => void;
    setGrid: (on: boolean) => void;
    setDayNight: (on: boolean) => void;
    reset: () => void;
    zoom: (dir: 1 | -1) => void;
  } | null>(null);
  const latest = useRef(props);
  latest.current = props;

  useEffect(() => {
    const el = host.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      props.onUnavailable();
      return;
    }
    const reduced = props.reducedMotion;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'none';

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.05, 100);
    const START = lonLatToVec(80, 18, 3.1); // over India
    camera.position.copy(START);

    // Surface
    const maxTex = renderer.capabilities.maxTextureSize;
    const small = Math.min(window.innerWidth, window.innerHeight) < 700;
    const canvas = document.createElement('canvas');
    canvas.width = Math.min(maxTex, small ? 2048 : 4096);
    canvas.height = canvas.width / 2;
    paintSurface(canvas, props.bundle, props.selectedCountry);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const earthMat = new THREE.MeshPhongMaterial({ map: tex, shininess: 12, specular: new THREE.Color(0x223344) });
    const earth = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 96), earthMat);
    scene.add(earth);

    // Atmosphere and stars
    const atmo = new THREE.Mesh(new THREE.SphereGeometry(1.12, 64, 48), new THREE.ShaderMaterial({ vertexShader: ATMOSPHERE_VS, fragmentShader: ATMOSPHERE_FS, blending: THREE.AdditiveBlending, side: THREE.BackSide, transparent: true, depthWrite: false }));
    scene.add(atmo);
    const starPos: number[] = [];
    for (let i = 0; i < 900; i++) {
      const v = new THREE.Vector3().randomDirection().multiplyScalar(30 + Math.random() * 20);
      starPos.push(v.x, v.y, v.z);
    }
    const stars = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3)), new THREE.PointsMaterial({ color: 0xffffff, size: 0.12, transparent: true, opacity: 0.8 }));
    scene.add(stars);

    const grid = gridLines();
    grid.visible = props.grid;
    earth.add(grid);

    // Lights: sun (real position) or a light that follows the camera
    const ambient = new THREE.AmbientLight(0xffffff, 0.35);
    scene.add(ambient);
    const sun = new THREE.DirectionalLight(0xffffff, 1.9);
    scene.add(sun);
    let dayNight = props.dayNight;
    const placeSun = () => {
      if (dayNight) {
        const [lon, lat] = subsolarPoint();
        sun.position.copy(lonLatToVec(lon, lat, 10));
        ambient.intensity = 0.28;
      } else {
        sun.position.copy(camera.position).normalize().multiplyScalar(10);
        ambient.intensity = 0.55;
      }
    };

    // Marker: a pin with a pulsing ring
    const marker = new THREE.Group();
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.018, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.06, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    stick.position.y = 0.03;
    pin.position.y = 0.065;
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.02, 0.028, 32), new THREE.MeshBasicMaterial({ color: 0xfde047, side: THREE.DoubleSide, transparent: true }));
    ring.rotation.x = -Math.PI / 2;
    marker.add(stick, pin, ring);
    marker.visible = false;
    earth.add(marker);
    const placeMarker = (lon: number, lat: number) => {
      const p = lonLatToVec(lon, lat, 1.0);
      marker.position.copy(p);
      marker.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p.clone().normalize());
      marker.visible = true;
    };

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableDamping = !reduced;
    controls.dampingFactor = 0.08;
    controls.minDistance = 1.35;
    controls.maxDistance = 5;
    controls.rotateSpeed = 0.5;
    controls.zoomSpeed = 0.8;

    // Camera flight
    let flight: { from: THREE.Vector3; to: THREE.Vector3; t: number } | null = null;
    const flyTo = (lonLat: [number, number]) => {
      const dist = Math.min(camera.position.length(), 2.6);
      const to = lonLatToVec(lonLat[0], lonLat[1], Math.max(dist, 1.9));
      if (reduced) { camera.position.copy(to); controls.update(); return; }
      flight = { from: camera.position.clone(), to, t: 0 };
    };

    const resize = () => {
      const w = el.clientWidth || 1;
      const h = el.clientHeight || 1;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = w + 'px';
      renderer.domElement.style.height = h + 'px';
      camera.aspect = w / h;
      // A tall, narrow frame (phones) keeps 40° across, so the globe is not cropped at the sides.
      camera.fov = camera.aspect >= 1 ? 40 : THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(20)) / camera.aspect));
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    // Picking
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const lonLatAt = (clientX: number, clientY: number): [number, number] | null => {
      const r = renderer.domElement.getBoundingClientRect();
      ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObject(earth, false)[0];
      if (!hit?.uv) return null;
      return [hit.uv.x * 360 - 180, hit.uv.y * 180 - 90];
    };
    let down: { x: number; y: number } | null = null;
    const onDown = (e: PointerEvent) => { down = { x: e.clientX, y: e.clientY }; flight = null; };
    const onUp = (e: PointerEvent) => {
      if (!down) return;
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      down = null;
      if (moved > 8) return;
      const ll = lonLatAt(e.clientX, e.clientY);
      if (ll) latest.current.onPick(ll);
    };
    let hoverFrame = 0;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || down) return;
      cancelAnimationFrame(hoverFrame);
      hoverFrame = requestAnimationFrame(() => {
        const ll = lonLatAt(e.clientX, e.clientY);
        const r = el.getBoundingClientRect();
        latest.current.onHover(ll, ll ? { x: e.clientX - r.left, y: e.clientY - r.top } : null);
      });
    };
    const onLeave = () => latest.current.onHover(null, null);
    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointerup', onUp);
    renderer.domElement.addEventListener('pointermove', onMove);
    renderer.domElement.addEventListener('pointerleave', onLeave);

    let visible = true;
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    io.observe(el);

    let frame = 0;
    const clock = new THREE.Clock();
    let idle = 0;
    const loop = () => {
      frame = requestAnimationFrame(loop);
      if (!visible || document.hidden) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      if (flight) {
        flight.t = Math.min(1, flight.t + dt / 1.1);
        const e = flight.t < 0.5 ? 2 * flight.t * flight.t : 1 - Math.pow(-2 * flight.t + 2, 2) / 2;
        const len = THREE.MathUtils.lerp(flight.from.length(), flight.to.length(), e);
        camera.position.copy(flight.from.clone().normalize().lerp(flight.to.clone().normalize(), e).normalize().multiplyScalar(len));
        if (flight.t >= 1) flight = null;
      }
      if (marker.visible && !reduced) {
        idle += dt;
        const s = 1 + ((idle * 1.2) % 1) * 1.8;
        ring.scale.setScalar(s);
        (ring.material as THREE.MeshBasicMaterial).opacity = 1 - ((idle * 1.2) % 1);
      }
      controls.update();
      placeSun();
      renderer.render(scene, camera);
    };
    loop();
    el.dataset.ready = '1';

    api.current = {
      repaint: (sel) => { paintSurface(canvas, latest.current.bundle, sel); tex.needsUpdate = true; },
      flyTo: (ll) => { placeMarker(ll[0], ll[1]); flyTo(ll); },
      setGrid: (on) => { grid.visible = on; },
      setDayNight: (on) => { dayNight = on; },
      reset: () => { marker.visible = false; flight = reduced ? null : { from: camera.position.clone(), to: START.clone(), t: 0 }; if (reduced) camera.position.copy(START); },
      zoom: (dir) => {
        const len = THREE.MathUtils.clamp(camera.position.length() * (dir > 0 ? 0.8 : 1.25), controls.minDistance, controls.maxDistance);
        camera.position.setLength(len);
      },
    };
    // test hook: screen point of a lon/lat
    (el as any).__geoProject = (lon: number, lat: number) => {
      const v = lonLatToVec(lon, lat, 1).applyMatrix4(earth.matrixWorld).project(camera);
      const r = renderer.domElement.getBoundingClientRect();
      return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height };
    };

    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(hoverFrame);
      ro.disconnect();
      io.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointerup', onUp);
      renderer.domElement.removeEventListener('pointermove', onMove);
      renderer.domElement.removeEventListener('pointerleave', onLeave);
      scene.traverse((o: any) => { o.geometry?.dispose?.(); if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m: any) => m.dispose()); });
      tex.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      api.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.bundle]);

  useEffect(() => { api.current?.repaint(props.selectedCountry); }, [props.selectedCountry]);
  useEffect(() => { if (props.focus) api.current?.flyTo(props.focus.lonLat); }, [props.focus?.token]);
  useEffect(() => { api.current?.setGrid(props.grid); }, [props.grid]);
  useEffect(() => { api.current?.setDayNight(props.dayNight); }, [props.dayNight]);
  useEffect(() => { if (props.resetToken) api.current?.reset(); }, [props.resetToken]);
  useEffect(() => { if (props.zoomToken) api.current?.zoom(props.zoomToken.dir); }, [props.zoomToken?.token]);

  return <div ref={host} id="geo-globe" role="img" aria-label={props.label} data-selected={props.selectedCountry || ''} className="h-full w-full cursor-grab active:cursor-grabbing" />;
};

export default Globe3D;
