// Drag to pan, wheel or pinch to zoom, for the flat SVG maps. A press that
// moves less than 8 px is a tap (handled by the map), not a drag.
import { useCallback, useEffect, useRef, useState } from 'react';

export interface View { k: number; x: number; y: number }
const START: View = { k: 1, x: 0, y: 0 };

export function usePanZoom(width: number, height: number, maxK = 12) {
  const [view, setView] = useState<View>(START);
  const svgRef = useRef<SVGSVGElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ view: View; dist: number; mid: { x: number; y: number }; moved: number } | null>(null);
  const dragged = useRef(false);

  const toSvg = useCallback((clientX: number, clientY: number) => {
    const r = svgRef.current!.getBoundingClientRect();
    return { x: ((clientX - r.left) / r.width) * width, y: ((clientY - r.top) / r.height) * height };
  }, [width, height]);

  const clamp = useCallback((v: View): View => {
    const k = Math.max(1, Math.min(maxK, v.k));
    const minX = width - width * k;
    const minY = height - height * k;
    return { k, x: Math.min(0, Math.max(minX, v.x)), y: Math.min(0, Math.max(minY, v.y)) };
  }, [width, height, maxK]);

  const zoomAt = useCallback((factor: number, at?: { x: number; y: number }) => {
    setView((v) => {
      const p = at || { x: width / 2, y: height / 2 };
      const k = Math.max(1, Math.min(maxK, v.k * factor));
      const f = k / v.k;
      return clamp({ k, x: p.x - (p.x - v.x) * f, y: p.y - (p.y - v.y) * f });
    });
  }, [clamp, width, height, maxK]);

  /** Zoom to a box in map coordinates. */
  const fitBox = useCallback((box: [[number, number], [number, number]], maxZoom = 8) => {
    const [[x0, y0], [x1, y1]] = box;
    const k = Math.max(1, Math.min(maxZoom, 0.8 / Math.max((x1 - x0) / width, (y1 - y0) / height)));
    const cx = (x0 + x1) / 2;
    const cy = (y0 + y1) / 2;
    setView(clamp({ k, x: width / 2 - cx * k, y: height / 2 - cy * k }));
  }, [clamp, width, height]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      zoomAt(e.deltaY < 0 ? 1.25 : 0.8, toSvg(e.clientX, e.clientY));
    };
    svg.addEventListener('wheel', wheel, { passive: false });
    return () => svg.removeEventListener('wheel', wheel);
  }, [zoomAt, toSvg]);

  const onPointerDown = (e: React.PointerEvent) => {
    pointers.current.set(e.pointerId, toSvg(e.clientX, e.clientY));
    dragged.current = false;
    const pts = [...pointers.current.values()];
    const mid = pts.length === 2 ? { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 } : pts[0];
    const dist = pts.length === 2 ? Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) : 0;
    gesture.current = { view, dist, mid, moved: 0 };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId) || !gesture.current) return;
    const before = pointers.current.get(e.pointerId)!;
    const now = toSvg(e.clientX, e.clientY);
    pointers.current.set(e.pointerId, now);
    const g = gesture.current;
    const r = svgRef.current!.getBoundingClientRect();
    g.moved += (Math.hypot(now.x - before.x, now.y - before.y) * r.width) / width;
    if (g.moved > 8) {
      dragged.current = true;
      try { (e.currentTarget as Element).setPointerCapture(e.pointerId); } catch { /* ok */ }
    }
    if (!dragged.current) return;
    const pts = [...pointers.current.values()];
    if (pts.length === 2 && g.dist > 0) {
      const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const k = Math.max(1, Math.min(maxK, g.view.k * (dist / g.dist)));
      const f = k / g.view.k;
      setView(clamp({ k, x: mid.x - (g.mid.x - g.view.x) * f, y: mid.y - (g.mid.y - g.view.y) * f }));
    } else if (pts.length === 1) {
      setView((v) => clamp({ ...v, x: v.x + now.x - before.x, y: v.y + now.y - before.y }));
    }
  };
  const onPointerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size === 0) gesture.current = null;
    else gesture.current = { view, dist: 0, mid: [...pointers.current.values()][0], moved: 99 };
  };

  return {
    svgRef,
    view,
    transform: `translate(${view.x},${view.y}) scale(${view.k})`,
    handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp },
    /** True when the last press was a drag (so a click should be ignored). */
    wasDrag: () => dragged.current,
    zoomIn: () => zoomAt(1.5),
    zoomOut: () => zoomAt(1 / 1.5),
    reset: () => setView(START),
    fitBox,
  };
}
