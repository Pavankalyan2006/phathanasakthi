// The India map: DataMeet state/UT boundaries (Survey of India based) with
// neighbouring countries, seas, rivers, mountain ranges and cities from
// Natural Earth as optional layers. Colours by region, or by population
// density (Census 2011 ÷ measured area) for older classes.
import React, { useEffect, useMemo, useState } from 'react';
import { geoBounds, geoMercator, geoPath } from 'd3-geo';
import type { GeoBundle } from '../../data/geography/geoData';
import { density } from '../../data/geography/geoData';
import { stateById } from '../../data/geography/indiaStates';
import { DENSITY_LEGEND, densityColour, REGION_COLOURS } from './mapStyle';
import { usePanZoom } from './usePanZoom';
import type { FlatMapApi } from './WorldMap2D';

const W = 700;
const H = 780;
const NEAR = [[60, 4], [102, 40]] as const; // lon/lat box for neighbours, rivers and features

const inBox = (lon: number, lat: number) => lon >= NEAR[0][0] && lon <= NEAR[1][0] && lat >= NEAR[0][1] && lat <= NEAR[1][1];

export interface IndiaLayers { rivers: boolean; mountains: boolean; cities: boolean; neighbours: boolean; density: boolean }

const IndiaMap: React.FC<{
  bundle: GeoBundle;
  selected: string | null;
  highlightCity: string | null;
  layers: IndiaLayers;
  focusToken: number;
  label: string;
  nameOf: (id: string) => string;
  onPickState: (id: string) => void;
  onPickCity: (name: string) => void;
  apiRef: React.MutableRefObject<FlatMapApi | null>;
}> = ({ bundle, selected, highlightCity, layers, focusToken, label, nameOf, onPickState, onPickCity, apiRef }) => {
  const pz = usePanZoom(W, H, 14);
  const [hover, setHover] = useState<{ id: string; x: number; y: number } | null>(null);

  const { path } = useMemo(() => {
    const fc = { type: 'FeatureCollection', features: bundle.states } as any;
    const projection = geoMercator().fitExtent([[10, 10], [W - 10, H - 10]], fc);
    return { projection, path: geoPath(projection) };
  }, [bundle]);

  const states = useMemo(() => bundle.states.map((f) => {
    const p = stateById(f.properties.id)!;
    const area = bundle.stateArea.get(f.properties.id)?.value || 1;
    return { id: f.properties.id, d: path(f) || '', region: p.region, dens: density(f.properties.census2011, area), centroid: path.centroid(f) };
  }), [bundle, path]);

  const neighbours = useMemo(() => bundle.countries.filter((f) => {
    if (f.properties.id === 'IND') return false;
    const [[x0, y0], [x1, y1]] = geoBounds(f);
    return x1 > NEAR[0][0] && x0 < NEAR[1][0] && y1 > NEAR[0][1] && y0 < NEAR[1][1];
  }).map((f) => ({ id: f.properties.id, name: f.properties.name, d: path(f) || '', c: path.centroid(f) })), [bundle, path]);

  const rivers = useMemo(() => bundle.rivers.filter((r) => {
    const c = (r.geometry as any).coordinates.flat(2);
    return inBox(c[0], c[1]);
  }).map((r) => ({ name: r.properties.name, d: path(r as any) || '', c: path.centroid(r as any) })), [bundle, path]);

  const ranges = useMemo(() => bundle.physical.filter((p) => {
    const [[x0, y0], [x1, y1]] = geoBounds(p as any);
    return (x0 + x1) / 2 > 66 && (x0 + x1) / 2 < 98 && (y0 + y1) / 2 > 6 && (y0 + y1) / 2 < 37 && ['mountain', 'plateau', 'desert'].includes(p.properties.kind);
  }).map((p) => ({ name: p.properties.name, kind: p.properties.kind, d: path(p as any) || '', c: path.centroid(p as any) })), [bundle, path]);

  const seas = useMemo(() => bundle.water.filter((w) => ['Arabian Sea', 'Bay Of Bengal', 'Bay of Bengal', 'Indian Ocean', 'Laccadive Sea', 'Andaman Sea'].includes(w.properties.name))
    .map((w) => ({ name: w.properties.name, c: path.centroid(w as any) })).filter((s) => Number.isFinite(s.c[0]) && s.c[0] > 0 && s.c[0] < W && s.c[1] > 0 && s.c[1] < H), [bundle, path]);

  const cities = useMemo(() => bundle.cities.filter((c) => c.country === 'IND').map((c) => {
    const p = path({ type: 'Point', coordinates: [c.lon, c.lat] } as any);
    const xy = path.centroid({ type: 'Point', coordinates: [c.lon, c.lat] } as any);
    const isCap = !!c.state && !!stateById(c.state)?.capitalCities.includes(c.name);
    return { ...c, xy, isCap, ok: !!p };
  }).filter((c) => c.ok), [bundle, path]);

  useEffect(() => { apiRef.current = { zoomIn: pz.zoomIn, zoomOut: pz.zoomOut, reset: pz.reset }; });
  useEffect(() => {
    if (!focusToken) return;
    const f = bundle.states.find((s) => s.properties.id === selected);
    if (f) pz.fitBox(path.bounds(f) as any, 5);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusToken]);

  const k = pz.view.k;
  const click = (e: React.MouseEvent) => {
    if (pz.wasDrag()) return;
    const t = e.target as Element;
    const city = t.closest('[data-city]')?.getAttribute('data-city');
    if (city) return onPickCity(city);
    const id = t.closest('[data-state]')?.getAttribute('data-state');
    if (id) onPickState(id);
  };

  return (
    <div className="relative h-full w-full">
      <svg ref={pz.svgRef} id="geo-indiamap" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="h-full w-full touch-none select-none" onClick={click} {...pz.handlers} onPointerLeave={() => setHover(null)}>
        <rect width={W} height={H} fill="#bfdbfe" />
        <g transform={pz.transform}>
          {layers.neighbours !== false && neighbours.map((n) => (
            <path key={n.id} d={n.d} fill="#f5f5f4" stroke="#a8a29e" strokeWidth={0.6 / k} />
          ))}
          <g
            onPointerMove={(e) => {
              if (e.pointerType !== 'mouse') return;
              const id = (e.target as Element).closest('[data-state]')?.getAttribute('data-state');
              const r = pz.svgRef.current!.getBoundingClientRect();
              setHover(id ? { id, x: e.clientX - r.left, y: e.clientY - r.top } : null);
            }}
          >
            {states.map((s) => (
              <path
                key={s.id}
                data-state={s.id}
                d={s.d}
                fill={s.id === selected ? '#a855f7' : layers.density ? densityColour(s.dens) : s.id === hover?.id ? '#fde68a' : REGION_COLOURS[s.region]}
                fillOpacity={s.id === selected ? 1 : 0.85}
                stroke="#ffffff"
                strokeWidth={0.8 / k}
                className="cursor-pointer"
              />
            ))}
          </g>
          {selected && <path d={states.find((s) => s.id === selected)?.d} fill="none" stroke="#facc15" strokeWidth={2.4 / k} pointerEvents="none" />}
          {layers.mountains && ranges.map((r, i) => (
            <g key={'r' + i} pointerEvents="none">
              {/* Natural Earth's range outlines are rough (the Eastern Ghats are one long diagonal strip
                  that crosses Telangana), so ranges and plateaus are named where they lie, not outlined. */}
              {r.kind === 'desert' && <path d={r.d} fill="#fde047" fillOpacity={0.25} stroke="#ca8a04" strokeWidth={0.6 / k} strokeDasharray={`${3 / k} ${2 / k}`} />}
              <text x={r.c[0]} y={r.c[1]} fontSize={11 / Math.sqrt(k)} textAnchor="middle" fill="#78350f" fontWeight={800} stroke="#fff" strokeWidth={2.5 / Math.sqrt(k)} paintOrder="stroke">{r.kind === 'mountain' ? '▲ ' : ''}{r.name}</text>
            </g>
          ))}
          {layers.rivers && rivers.map((r, i) => (
            <g key={'v' + i} pointerEvents="none">
              <path d={r.d} fill="none" stroke="#1d4ed8" strokeWidth={1.4 / k} strokeLinecap="round" />
              {k > 1.6 && <text x={r.c[0]} y={r.c[1]} fontSize={9 / Math.sqrt(k)} fill="#1e3a8a" fontStyle="italic" fontWeight={700} stroke="#fff" strokeWidth={2 / Math.sqrt(k)} paintOrder="stroke">{r.name}</text>}
            </g>
          ))}
          {seas.map((s) => (
            <text key={s.name} x={s.c[0]} y={s.c[1]} fontSize={14 / Math.sqrt(k)} textAnchor="middle" fill="#1e40af" fontStyle="italic" fontWeight={700} pointerEvents="none" opacity={0.75}>{s.name.replace('Bay Of', 'Bay of')}</text>
          ))}
          {layers.cities && cities.filter((c) => c.isCap || k > 2).map((c) => (
            <g key={c.name + c.lat} data-city={c.name} className="cursor-pointer">
              {c.isCap ? (
                <path d={`M${c.xy[0]},${c.xy[1] - 5 / k} l${1.5 / k},${3.5 / k} l${3.5 / k},0 l${-2.8 / k},${2.2 / k} l${1 / k},${3.6 / k} l${-3.2 / k},${-2.2 / k} l${-3.2 / k},${2.2 / k} l${1 / k},${-3.6 / k} l${-2.8 / k},${-2.2 / k} l${3.5 / k},0 z`} fill={highlightCity === c.name ? '#7c3aed' : '#dc2626'} stroke="#fff" strokeWidth={0.6 / k} />
              ) : (
                <circle cx={c.xy[0]} cy={c.xy[1]} r={2.4 / k} fill={highlightCity === c.name ? '#7c3aed' : '#1c1917'} stroke="#fff" strokeWidth={0.6 / k} />
              )}
              {(c.isCap ? k > 1.3 || highlightCity === c.name : k > 3) && (
                <text x={c.xy[0] + 5 / k} y={c.xy[1] + 3 / k} fontSize={10 / Math.sqrt(k)} fontWeight={800} fill="#1c1917" stroke="#fff" strokeWidth={2.2 / Math.sqrt(k)} paintOrder="stroke">{c.name}</text>
              )}
            </g>
          ))}
          {k <= 1.3 && states.filter((s) => (bundle.stateArea.get(s.id)?.value || 0) > 40000).map((s) => (
            <text key={'l' + s.id} x={s.centroid[0]} y={s.centroid[1]} fontSize={9} textAnchor="middle" fill="#1c1917" fontWeight={800} opacity={0.7} pointerEvents="none">{nameOf(s.id).length > 14 ? nameOf(s.id).slice(0, 12) + '…' : nameOf(s.id)}</text>
          ))}
        </g>
      </svg>
      {hover && (
        <div role="tooltip" className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-lg bg-stone-900/90 px-2 py-1 text-xs font-bold text-white shadow" style={{ left: hover.x, top: hover.y - 8 }}>
          {nameOf(hover.id)}
        </div>
      )}
      {layers.density && (
        <div className="pointer-events-none absolute bottom-2 left-2 rounded-xl bg-white/90 p-2 text-[10px] font-bold text-stone-700 shadow">
          <p>People per km² (Census 2011)</p>
          <div className="mt-1 flex gap-1">{DENSITY_LEGEND.map(([l, c]) => <span key={l} className="flex flex-col items-center"><span className="h-3 w-5 rounded" style={{ background: c }} />{l}</span>)}</div>
        </div>
      )}
    </div>
  );
};

export default IndiaMap;
