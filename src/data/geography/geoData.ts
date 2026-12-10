// Pure helpers over the map files in public/geo/ (no network here: the
// browser loader is src/services/geoLoader.ts; tests read the files from disk).
import { geoArea, geoCentroid, geoContains, geoDistance } from 'd3-geo';
import { feature, neighbors } from 'topojson-client';
import type { Feature, FeatureCollection, Geometry, MultiPolygon, Polygon } from 'geojson';
import type { UiLang } from '../uiStrings';
import { INDIA_STATES } from './indiaStates';
import { CityRecord, CountriesFile, CountryRecord, Figure } from './types';

export const EARTH_RADIUS_KM = 6371.0088;

export interface CountryProps { id: string; iso2: string | null; name: string; nameHi: string | null; continent: string; subregion: string; type: string; sovereign: string }
export interface StateProps { id: string; name: string; census2011: number }
export type CountryFeature = Feature<Polygon | MultiPolygon, CountryProps>;
export type StateFeature = Feature<Polygon | MultiPolygon, StateProps>;
export type NamedFeature = Feature<Geometry, { name: string; kind: string; rank?: number; region?: string }>;

export interface GeoBundle {
  countries: CountryFeature[];
  countryNeighbours: Map<string, string[]>;
  facts: CountriesFile;
  states: StateFeature[];
  stateNeighbours: Map<string, string[]>;
  stateArea: Map<string, Figure>;
  physical: NamedFeature[];
  water: NamedFeature[];
  rivers: NamedFeature[];
  cities: CityRecord[];
}

/** Topology helpers: features plus neighbours computed from shared arcs. */
function withNeighbours<P extends { id: string }>(topo: any): { features: Feature<Polygon | MultiPolygon, P>[]; neighbours: Map<string, string[]> } {
  const key = Object.keys(topo.objects)[0];
  const obj = topo.objects[key];
  const fc = feature(topo, obj) as unknown as FeatureCollection<Polygon | MultiPolygon, P>;
  const nb = neighbors(obj.geometries);
  const neighbours = new Map<string, string[]>();
  fc.features.forEach((f, i) => neighbours.set(f.properties.id, nb[i].map((j: number) => fc.features[j].properties.id).filter((id) => id !== f.properties.id)));
  return { features: fc.features, neighbours };
}

const all = (topo: any): NamedFeature[] => {
  const key = Object.keys(topo.objects)[0];
  // Simplification can leave a tiny feature with no geometry (the Loire did): drop it.
  return (feature(topo, topo.objects[key]) as unknown as FeatureCollection<Geometry, any>).features.filter((f) => f.geometry);
};

export function buildBundle(worldTopo: any, indiaTopo: any, featuresFile: any, facts: CountriesFile): GeoBundle {
  const w = withNeighbours<CountryProps>(worldTopo);
  const s = withNeighbours<StateProps>(indiaTopo);
  const stateArea = new Map<string, Figure>();
  for (const f of s.features) {
    stateArea.set(f.properties.id, { value: Math.round(geoArea(f) * EARTH_RADIUS_KM ** 2), kind: 'map_measurement', source: 'Measured on the DataMeet boundary map (approximate)' });
  }
  return {
    countries: w.features.filter((f) => f.geometry),
    countryNeighbours: w.neighbours,
    facts,
    states: s.features,
    stateNeighbours: s.neighbours,
    stateArea,
    physical: all(featuresFile.physical),
    water: all(featuresFile.water),
    rivers: all(featuresFile.rivers),
    cities: featuresFile.cities,
  };
}

// ---------- names ----------
const displayNames = new Map<string, Intl.DisplayNames | null>();
function regionName(iso2: string | null, locale: string): string | null {
  if (!iso2) return null;
  if (!displayNames.has(locale)) {
    try { displayNames.set(locale, new Intl.DisplayNames([locale], { type: 'region' })); } catch { displayNames.set(locale, null); }
  }
  try {
    const name = displayNames.get(locale)?.of(iso2);
    return name && name !== iso2 ? name : null;
  } catch { return null; }
}

/** Country name in the child's language: Hindi from Natural Earth, Telugu from the browser's CLDR data. */
export function countryName(c: Pick<CountryRecord, 'name' | 'iso2' | 'nameHi'>, lang: UiLang): string {
  if (lang === 'Hindi') return c.nameHi || regionName(c.iso2, 'hi') || c.name;
  if (lang === 'Telugu') return regionName(c.iso2, 'te') || c.name;
  return c.name;
}

/** Is a sovereign country (not a dependency, disputed area or the like). */
export const isSovereign = (c: CountryRecord) => c.type === 'Sovereign country' || c.type === 'Country' || c.type === 'Sovereignty';

// ---------- numbers ----------
const LOCALES: Record<UiLang, string> = { English: 'en-IN', Telugu: 'te-IN', Hindi: 'hi-IN' };
export const formatNumber = (n: number, lang: UiLang) => new Intl.NumberFormat(LOCALES[lang] || 'en-IN').format(Math.round(n));
export const density = (population: number, areaKm2: number) => (areaKm2 > 0 ? population / areaKm2 : 0);

export function stateCensus(bundle: GeoBundle, id: string): Figure | null {
  const f = bundle.states.find((s) => s.properties.id === id);
  if (!f) return null;
  return { value: f.properties.census2011, year: 2011, kind: 'census', source: 'Census of India 2011 (district totals summed to the present state/UT)' };
}

// ---------- hit tests ----------
export function countryAt(bundle: GeoBundle, lonLat: [number, number]): CountryFeature | null {
  // smaller countries first, so an enclave (Lesotho, Vatican) wins over its surroundings
  let best: CountryFeature | null = null;
  let bestArea = Infinity;
  for (const f of bundle.countries) {
    if (geoContains(f, lonLat)) {
      const a = geoArea(f);
      if (a < bestArea) { best = f; bestArea = a; }
    }
  }
  return best;
}

export function stateAt(bundle: GeoBundle, lonLat: [number, number]): StateFeature | null {
  return bundle.states.find((f) => geoContains(f, lonLat)) || null;
}

export function waterAt(bundle: GeoBundle, lonLat: [number, number]): NamedFeature | null {
  let best: NamedFeature | null = null;
  let bestArea = Infinity;
  for (const f of bundle.water) {
    if (geoContains(f as any, lonLat)) {
      const a = geoArea(f as any);
      if (a < bestArea) { best = f; bestArea = a; }
    }
  }
  return best;
}

/** Seas and oceans along a country's coast (sampled from its outline). */
export function coastalWaters(bundle: GeoBundle, f: CountryFeature | StateFeature): string[] {
  const rings: number[][][] = f.geometry.type === 'Polygon' ? [f.geometry.coordinates[0]] : f.geometry.coordinates.map((p) => p[0]);
  const found = new Map<string, number>();
  const step = Math.max(1, Math.floor(rings.reduce((n, r) => n + r.length, 0) / 240));
  let k = 0;
  for (const ring of rings) {
    for (const p of ring) {
      if (k++ % step) continue;
      for (const [dx, dy] of [[0.4, 0], [-0.4, 0], [0, 0.4], [0, -0.4]]) {
        const w = waterAt(bundle, [p[0] + dx, p[1] + dy]);
        if (w) found.set(w.properties.name, (found.get(w.properties.name) || 0) + 1);
      }
    }
  }
  return [...found.entries()].filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).map(([name]) => name);
}

export const centroidOf = (f: Feature<any, any>): [number, number] => geoCentroid(f) as [number, number];

/** Rivers and physical features that cross or lie near a feature (for the India map). */
export function nearbyNamed(list: NamedFeature[], f: Feature<any, any>, maxKm = 0): string[] {
  const out = new Set<string>();
  for (const n of list) {
    const coords: number[][] = [];
    const g = n.geometry as any;
    const walk = (c: any) => (typeof c[0] === 'number' ? coords.push(c) : c.forEach(walk));
    walk(g.coordinates);
    const step = Math.max(1, Math.floor(coords.length / 60));
    for (let i = 0; i < coords.length; i += step) {
      const p = coords[i] as [number, number];
      if (geoContains(f, p) || (maxKm > 0 && geoDistance(p, centroidOf(f)) * EARTH_RADIUS_KM < maxKm)) { out.add(n.properties.name); break; }
    }
  }
  return [...out];
}

export const STATE_ORDER = INDIA_STATES.map((s) => s.id);
