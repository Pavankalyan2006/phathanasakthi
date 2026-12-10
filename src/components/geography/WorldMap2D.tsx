// The flat world map (SVG, Natural Earth projection). Countries are the same
// Natural Earth (India point of view) polygons as on the globe; very small
// countries also get a dot so they can be tapped.
import React, { useEffect, useMemo, useState } from 'react';
import { geoArea, geoGraticule10, geoNaturalEarth1, geoPath } from 'd3-geo';
import type { GeoBundle } from '../../data/geography/geoData';
import { continentColour } from './mapStyle';
import { usePanZoom } from './usePanZoom';

const W = 960;
const H = 500;

export interface FlatMapApi { zoomIn: () => void; zoomOut: () => void; reset: () => void }

const WorldMap2D: React.FC<{
  bundle: GeoBundle;
  selected: string | null;
  grid: boolean;
  focusToken: number;
  label: string;
  nameOf: (id: string) => string;
  onPick: (id: string | null, lonLat: [number, number] | null) => void;
  apiRef: React.MutableRefObject<FlatMapApi | null>;
}> = ({ bundle, selected, grid, focusToken, label, nameOf, onPick, apiRef }) => {
  const pz = usePanZoom(W, H, 16);
  const [hover, setHover] = useState<{ id: string; x: number; y: number } | null>(null);
  const { projection, path } = useMemo(() => {
    const projection = geoNaturalEarth1().fitExtent([[6, 6], [W - 6, H - 6]], { type: 'Sphere' } as any);
    return { projection, path: geoPath(projection) };
  }, []);
  const shapes = useMemo(
    () =>
      bundle.countries.map((f) => {
        const d = path(f) || '';
        const tiny = geoArea(f) < 4e-6;
        const c = tiny ? path.centroid(f) : null;
        return { id: f.properties.id, continent: f.properties.continent, d, dot: c && Number.isFinite(c[0]) ? c : null };
      }),
    [bundle, path]
  );
  const sphere = useMemo(() => path({ type: 'Sphere' } as any) || '', [path]);
  const graticule = useMemo(() => path(geoGraticule10()) || '', [path]);
  const equator = useMemo(() => path({ type: 'LineString', coordinates: [[-180, 0], [-90, 0], [0, 0], [90, 0], [180, 0]] } as any) || '', [path]);

  useEffect(() => {
    apiRef.current = { zoomIn: pz.zoomIn, zoomOut: pz.zoomOut, reset: pz.reset };
  });

  // Zoom to the selection when it was chosen from search or a list.
  useEffect(() => {
    if (!focusToken || !selected) return;
    const f = bundle.countries.find((c) => c.properties.id === selected);
    if (f) pz.fitBox(path.bounds(f) as any, 6);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusToken]);

  const pick = (e: React.MouseEvent) => {
    if (pz.wasDrag()) return;
    const id = (e.target as Element).closest('[data-id]')?.getAttribute('data-id') || null;
    const svg = pz.svgRef.current!;
    const r = svg.getBoundingClientRect();
    const mx = ((e.clientX - r.left) / r.width) * W;
    const my = ((e.clientY - r.top) / r.height) * H;
    const ll = projection.invert?.([(mx - pz.view.x) / pz.view.k, (my - pz.view.y) / pz.view.k]) as [number, number] | null;
    onPick(id, ll || null);
  };
  const sel = shapes.find((s) => s.id === selected);
  const stroke = 0.5 / pz.view.k;

  return (
    <div className="relative h-full w-full">
      <svg
        ref={pz.svgRef}
        id="geo-flatmap"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={label}
        className="h-full w-full touch-none select-none"
        onClick={pick}
        {...pz.handlers}
        onPointerLeave={() => setHover(null)}
      >
        <defs>
          <linearGradient id="geo-sea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3b82c4" />
            <stop offset="1" stopColor="#1e5aa8" />
          </linearGradient>
        </defs>
        <g transform={pz.transform}>
          <path d={sphere} fill="url(#geo-sea)" />
          {grid && <path d={graticule} fill="none" stroke="#ffffff" strokeOpacity={0.3} strokeWidth={stroke} />}
          {grid && <path d={equator} fill="none" stroke="#fb923c" strokeWidth={stroke * 2} />}
          <g
            onPointerMove={(e) => {
              if (e.pointerType !== 'mouse') return;
              const id = (e.target as Element).closest('[data-id]')?.getAttribute('data-id');
              const r = pz.svgRef.current!.getBoundingClientRect();
              setHover(id ? { id, x: e.clientX - r.left, y: e.clientY - r.top } : null);
            }}
          >
            {shapes.map((s) => (
              <path
                key={s.id}
                data-id={s.id}
                d={s.d}
                fill={s.id === selected ? '#a855f7' : s.id === hover?.id ? '#fde68a' : continentColour(s.continent)}
                stroke="#ffffff"
                strokeWidth={stroke}
                className="cursor-pointer"
              />
            ))}
            {shapes.filter((s) => s.dot).map((s) => (
              <circle key={'dot-' + s.id} data-id={s.id} cx={s.dot![0]} cy={s.dot![1]} r={2.4 / Math.sqrt(pz.view.k)} fill={s.id === selected ? '#a855f7' : '#78350f'} stroke="#fff" strokeWidth={stroke} className="cursor-pointer" />
            ))}
          </g>
          {sel && <path d={sel.d} fill="none" stroke="#facc15" strokeWidth={2 / pz.view.k} pointerEvents="none" />}
        </g>
      </svg>
      {hover && (
        <div role="tooltip" className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-lg bg-stone-900/90 px-2 py-1 text-xs font-bold text-white shadow" style={{ left: hover.x, top: hover.y - 8 }}>
          {nameOf(hover.id)}
        </div>
      )}
    </div>
  );
};

export default WorldMap2D;
