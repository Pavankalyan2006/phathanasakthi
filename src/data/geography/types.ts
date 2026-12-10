// Explore the World (geography module): shared types for browser and server.
// Boundaries and numbers come from the files in public/geo/ (built by
// scripts/geo/buildGeoData.mjs from named, licensed datasets); hand-written
// content here is limited to well-established facts and is labelled with its
// kind, so a census figure is never shown as an estimate or vice versa.
import type { UiLang } from '../uiStrings';

export type Text = Record<UiLang, string>;
export const L = (English: string, Telugu: string, Hindi: string): Text => ({ English, Telugu, Hindi });
export const tx = (text: Text | undefined, lang: UiLang | undefined): string =>
  (text && ((lang && text[lang]) || text.English)) || '';

/** Class bands: what is taught, shown and asked differs per band. */
export type GeoBand = 'c1_2' | 'c3_4' | 'c5_6' | 'c7_8' | 'c9_10';
export const GEO_BANDS: GeoBand[] = ['c1_2', 'c3_4', 'c5_6', 'c7_8', 'c9_10'];

export function classNumOf(grade: unknown): number | null {
  const n = parseInt(String(grade ?? '').replace(/\D+/g, ''), 10);
  return n >= 1 && n <= 10 ? n : null;
}
export const bandOf = (classNum: number): GeoBand =>
  classNum <= 2 ? 'c1_2' : classNum <= 4 ? 'c3_4' : classNum <= 6 ? 'c5_6' : classNum <= 8 ? 'c7_8' : 'c9_10';

/** What kind of number a figure is. Never mix these up on screen. */
export type FigureKind = 'census' | 'government_estimate' | 'international_estimate' | 'educational_approximation' | 'map_measurement' | 'reference';

export interface Figure {
  value: number;
  year?: number;
  kind: FigureKind;
  source: string;
}

export type ContinentId = 'asia' | 'africa' | 'north_america' | 'south_america' | 'antarctica' | 'europe' | 'oceania';
export type OceanId = 'pacific' | 'atlantic' | 'indian' | 'southern' | 'arctic';

/** One country/territory from public/geo/countries.json. */
export interface CountryRecord {
  id: string; // Natural Earth ADM0_A3 (ISO 3166-1 alpha-3 for almost every country)
  iso2: string | null;
  name: string;
  nameHi: string | null;
  official: string | null;
  continent: string; // Natural Earth continent name
  subregion: string;
  type: string; // Sovereign country, Country, Dependency, Disputed, Indeterminate, ...
  sovereign: string;
  capital: string[];
  capitalLatLng: [number, number] | null;
  areaKm2: number | null;
  languages: string[];
  currencies: { code: string; name: string; symbol: string }[];
  borders: string[];
  landlocked: boolean | null;
  independent: boolean | null;
  unMember: boolean | null;
  latlng: [number, number] | null;
  population: (Figure & { year: number }) | null;
}

export interface CountriesFile {
  meta: Record<string, string>;
  countries: Record<string, CountryRecord>;
}

export interface CityRecord {
  name: string;
  country: string;
  state?: string;
  lat: number;
  lon: number;
  capital: boolean;
  stateCapital?: boolean;
  pop: number;
}

export type StateKind = 'state' | 'ut';
export type IndiaRegion = 'north' | 'south' | 'east' | 'west' | 'central' | 'north_east' | 'islands';

/** Hand-written profile of a state/UT (names in three languages, details in English). */
export interface StateProfile {
  id: string; // matches public/geo/india.topo.json properties.id
  kind: StateKind;
  name: Text;
  capital: Text;
  /** Capital city names as they appear in the cities file (for the map marker). */
  capitalCities: string[];
  /** Year it got its present status (statehood / UT / reorganisation). */
  formed: string;
  region: IndiaRegion;
  coastal: boolean;
  languages: string[];
  rivers: string[];
  features: string[];
  places: string[];
  culture: string[];
  history: string[];
  economy: string[];
  facts: string[];
}

export type MapKind = 'world' | 'india';
