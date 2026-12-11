// Procedural textures for the Space views, drawn on canvases in the browser (no image
// downloads). They are an artist's view made from each body's known colours and style,
// not photographs. Earth's land and sea come from the Natural Earth map used by Explore
// the World when it is available.
import * as THREE from 'three';
import { geoCentroid, geoEquirectangular, geoPath } from 'd3-geo';
import type { PlanetLook } from '../../../data/space/planets';

function seeded(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const hash = (s: string) => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);

export function canvasTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Planet surface: bands for giants, spots and craters for rocky worlds. */
export function planetCanvas(id: string, look: PlanetLook, size = 512): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = size; c.height = size / 2;
  const ctx = c.getContext('2d')!;
  const r = seeded(hash(id));
  const [base, dark, light, extra] = look.colors;
  ctx.fillStyle = base; ctx.fillRect(0, 0, c.width, c.height);
  if (look.style === 'banded' || look.style === 'ice') {
    const bands = look.style === 'ice' ? 6 : 16;
    for (let i = 0; i < bands; i++) {
      const y = (i / bands) * c.height;
      ctx.globalAlpha = look.style === 'ice' ? 0.18 : 0.45;
      ctx.fillStyle = [dark, light, base][i % 3];
      ctx.fillRect(0, y + r() * 4, c.width, c.height / bands + r() * 6);
    }
    ctx.globalAlpha = 0.25;
    for (let i = 0; i < 260; i++) { ctx.fillStyle = r() < 0.5 ? light : dark; ctx.fillRect(r() * c.width, r() * c.height, 20 + r() * 60, 1 + r() * 2); }
    if (id === 'jupiter' && extra) { ctx.globalAlpha = 0.9; ctx.fillStyle = extra; ctx.beginPath(); ctx.ellipse(c.width * 0.68, c.height * 0.64, 26, 13, 0, 0, Math.PI * 2); ctx.fill(); }
    if (id === 'neptune') { ctx.globalAlpha = 0.6; ctx.fillStyle = '#1b2f7a'; ctx.beginPath(); ctx.ellipse(c.width * 0.4, c.height * 0.6, 18, 9, 0, 0, Math.PI * 2); ctx.fill(); }
  } else {
    for (let i = 0; i < 120; i++) {
      ctx.globalAlpha = 0.15 + r() * 0.25;
      ctx.fillStyle = r() < 0.5 ? dark : light;
      ctx.beginPath(); ctx.arc(r() * c.width, r() * c.height, 3 + r() * 22, 0, Math.PI * 2); ctx.fill();
    }
    if (id === 'mercury' || id === 'moon') {
      for (let i = 0; i < 90; i++) {
        const x = r() * c.width, y = r() * c.height, rad = 2 + r() * 9;
        ctx.globalAlpha = 0.5; ctx.strokeStyle = dark; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = 0.3; ctx.fillStyle = light; ctx.beginPath(); ctx.arc(x - 1, y - 1, rad * 0.6, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (id === 'mars' && extra) { ctx.globalAlpha = 0.9; ctx.fillStyle = extra; ctx.fillRect(0, 0, c.width, 10); ctx.fillRect(0, c.height - 8, c.width, 8); }
  }
  ctx.globalAlpha = 1;
  return c;
}

/** Earth: real land and sea outlines when the map files load (else a simple painted globe). */
export async function earthCanvas(size = 1024): Promise<HTMLCanvasElement> {
  const c = document.createElement('canvas');
  c.width = size; c.height = size / 2;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#1f5fae'; ctx.fillRect(0, 0, c.width, c.height);
  try {
    const { loadGeo } = await import('../../../services/geographyApi');
    const bundle = await loadGeo();
    const proj = geoEquirectangular().scale(c.width / (2 * Math.PI)).translate([c.width / 2, c.height / 2]);
    const path = geoPath(proj, ctx);
    for (const f of bundle.countries) {
      ctx.beginPath(); path(f as any);
      const lat = geoCentroid(f as any)[1];
      ctx.fillStyle = Math.abs(lat) > 62 ? '#e8eef0' : Math.abs(lat) < 25 ? '#4f8a3a' : '#6b8f45';
      ctx.fill();
    }
  } catch {
    const r = seeded(7);
    ctx.fillStyle = '#4f8a3a';
    for (let i = 0; i < 40; i++) { ctx.beginPath(); ctx.ellipse(r() * c.width, c.height * (0.2 + r() * 0.6), 20 + r() * 90, 15 + r() * 60, r(), 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.fillStyle = '#f4f7f8'; ctx.fillRect(0, 0, c.width, c.height * 0.04); ctx.fillRect(0, c.height * 0.95, c.width, c.height * 0.05);
  return c;
}

export function cloudCanvas(size = 512): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = size; c.height = size / 2;
  const ctx = c.getContext('2d')!;
  const r = seeded(99);
  for (let i = 0; i < 160; i++) {
    ctx.globalAlpha = 0.12 + r() * 0.25; ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(r() * c.width, r() * c.height, 10 + r() * 50, 3 + r() * 10, 0, 0, Math.PI * 2); ctx.fill();
  }
  return c;
}

/** The Sun's granulated surface; redrawn slowly to make it "boil". */
export function sunCanvas(seed: number, size = 512): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = size; c.height = size / 2;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 0, c.height);
  g.addColorStop(0, '#ffb300'); g.addColorStop(0.5, '#ffd54a'); g.addColorStop(1, '#ffb300');
  ctx.fillStyle = g; ctx.fillRect(0, 0, c.width, c.height);
  const r = seeded(seed);
  for (let i = 0; i < 700; i++) { ctx.globalAlpha = 0.1 + r() * 0.2; ctx.fillStyle = r() < 0.5 ? '#ff8f00' : '#fff3a0'; ctx.beginPath(); ctx.arc(r() * c.width, r() * c.height, 2 + r() * 7, 0, Math.PI * 2); ctx.fill(); }
  ctx.globalAlpha = 0.85; ctx.fillStyle = '#5d2a00';
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(c.width * (0.2 + r() * 0.6), c.height * (0.35 + r() * 0.3), 3 + r() * 5, 0, Math.PI * 2); ctx.fill(); }
  ctx.globalAlpha = 1;
  return c;
}

/** A text label as a sprite (always faces the camera). */
export function labelSprite(text: string, color = '#ffffff'): THREE.Sprite {
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d')!;
  const font = 'bold 40px "Noto Sans Telugu","Noto Sans Devanagari",system-ui,sans-serif';
  ctx.font = font;
  const w = Math.ceil(ctx.measureText(text).width) + 24;
  c.width = w; c.height = 60;
  ctx.font = font;
  ctx.fillStyle = 'rgba(15,23,42,0.7)'; ctx.beginPath(); ctx.roundRect(0, 0, w, 60, 18); ctx.fill();
  ctx.fillStyle = color; ctx.textBaseline = 'middle'; ctx.fillText(text, 12, 32);
  const tex = canvasTexture(c);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
  s.scale.set(w / 60, 1, 1);
  s.renderOrder = 10;
  return s;
}

export function starField(count: number, radius: number): THREE.Points {
  const r = seeded(3);
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const u = r() * 2 - 1, t = r() * Math.PI * 2, s = Math.sqrt(1 - u * u);
    pos.set([Math.cos(t) * s * radius, u * radius, Math.sin(t) * s * radius], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: radius / 400, sizeAttenuation: true }));
}

export function webglAvailable(): boolean {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}
/** Small screens and few CPU cores get fewer polygons and a lower pixel ratio. */
export function lowPower(): boolean {
  const cores = (navigator as any).hardwareConcurrency || 4;
  return cores <= 4 || Math.min(window.innerWidth, window.innerHeight) < 500;
}

/** Free a scene's GPU memory. */
export function disposeScene(scene: THREE.Object3D) {
  scene.traverse((o: any) => {
    o.geometry?.dispose?.();
    const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
    for (const m of mats) { m.map?.dispose?.(); m.dispose?.(); }
  });
}
