// Builds the Geography module's map and fact files in public/geo/ from public,
// openly licensed datasets. Run once when a dataset is updated:
//
//   node scripts/geo/buildGeoData.mjs <download-dir>
//
// <download-dir> must hold (all fetched from raw.githubusercontent.com):
//   nvkelso/natural-earth-vector@master (Natural Earth 5.x, public domain):
//     geojson/ne_10m_admin_0_countries_ind.geojson   world, India's point of view
//     geojson/ne_50m_rivers_lake_centerlines.geojson
//     geojson/ne_10m_populated_places_simple.geojson
//     geojson/ne_50m_geography_regions_polys.geojson
//     geojson/ne_50m_geography_marine_polys.geojson
//   datameet/maps@master States/Admin2.{shp,dbf,shx,prj}  (CC BY 4.0, DataMeet)
//   datasets/population@main data/population.csv  (World Bank SP.POP.TOTL, PDDL)
//   nishusharma1608/India-Census-2011-Analysis india-districts-census-2011.csv
//     (Census of India 2011 district totals; the sum is the official 1,210,854,977)
// and needs `npm i mapshaper shapefile world-countries d3-geo flag-icons` in a scratch folder
// whose node_modules is on NODE_PATH (none of these ship with the app).
//
// The output is committed, so the app never needs these downloads.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(path.join(process.env.NODE_PATH || process.cwd(), 'x.js'));
const mapshaper = require('mapshaper');
const shapefile = require('shapefile');
const d3 = require('d3-geo');
const worldCountries = require('world-countries/countries.json');

const dir = process.argv[2];
if (!dir) throw new Error('usage: node scripts/geo/buildGeoData.mjs <download-dir>');
const out = path.resolve('public/geo');
fs.mkdirSync(out, { recursive: true });
const read = (f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
const today = new Date().toISOString().slice(0, 10);

async function shaper(cmd, input) {
  const res = await mapshaper.applyCommands(cmd, { 'in.json': JSON.stringify(input) });
  const key = Object.keys(res)[0];
  return JSON.parse(res[key]);
}
const titleCase = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/(^|[\s\-(’'.])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()).replace(/\s+/g, ' ').trim()
  .replace(/(?<=\S )(Of|The|And|De|Del|Da|La)(?= )/g, (w) => w.toLowerCase());

// ---------- World countries (India's point of view) ----------
const ne = read('ne_10m_admin_0_countries_ind.geojson');
// ISO_A3_EH gives a small part of a country its parent's code (Ashmore and Cartier Is. -> AUS,
// Brazilian Island -> BRA): such a feature must not inherit the parent's capital, area or
// population, so it gets no codes (and so no facts) when the parent is on the map itself.
const adm0 = new Set(ne.features.map((f) => f.properties.ADM0_A3));
const partOfAnother = (p) => p.ISO_A3_EH !== '-99' && p.ISO_A3_EH !== p.ADM0_A3 && adm0.has(p.ISO_A3_EH);
// NAME abbreviates ("Antigua and Barb."); NAME_EN is the full English name, except one known slip.
const NAME_FIX = { 'Spratly Is.': 'Spratly Islands' };
const fullName = (p) => NAME_FIX[p.NAME] || (/\./.test(p.NAME) && p.NAME_EN ? p.NAME_EN : p.NAME);
const keep = (p) => ({
  id: p.ADM0_A3,
  iso2: !partOfAnother(p) && p.ISO_A2_EH !== '-99' ? p.ISO_A2_EH : null,
  iso3: !partOfAnother(p) && p.ISO_A3_EH !== '-99' ? p.ISO_A3_EH : null,
  name: fullName(p),
  nameHi: p.NAME_HI || null,
  continent: p.CONTINENT,
  subregion: p.SUBREGION,
  type: p.TYPE,
  sovereign: p.SOVEREIGNT,
});
const world = { type: 'FeatureCollection', features: ne.features.map((f) => ({ type: 'Feature', properties: keep(f.properties), geometry: f.geometry })) };
const worldTopo = await shaper('-i in.json -simplify 4% keep-shapes -o out.json format=topojson quantization=400000', world);
fs.writeFileSync(path.join(out, 'world.topo.json'), JSON.stringify(worldTopo));

// ---------- Country facts ----------
const pop = {};
for (const line of fs.readFileSync(path.join(dir, 'population.csv'), 'utf8').trim().split('\n').slice(1)) {
  const m = line.match(/^(?:"[^"]*"|[^,]*),([A-Z0-9]{3}),(\d{4}),(\d+)/);
  if (!m) continue;
  const [, code, year, value] = m;
  if (!pop[code] || +year > pop[code].year) pop[code] = { value: +value, year: +year };
}
const wcBy = new Map(worldCountries.map((c) => [c.cca3, c]));
const adm0Parent = new Set(ne.features.filter((f) => partOfAnother(f.properties)).map((f) => f.properties.ADM0_A3));
const countries = {};
for (const f of world.features) {
  const p = f.properties;
  const own = p.iso3 || (adm0Parent.has(p.id) ? null : p.id);
  const wc = own ? wcBy.get(own) || null : null;
  const pp = own ? pop[own] : null;
  countries[p.id] = {
    id: p.id,
    iso2: p.iso2 || wc?.cca2 || null,
    name: p.name,
    nameHi: p.nameHi,
    official: wc?.name?.official || null,
    continent: p.continent,
    subregion: p.subregion,
    type: p.type,
    sovereign: p.sovereign,
    capital: wc?.capital?.length ? wc.capital : [],
    capitalLatLng: null,
    areaKm2: wc?.area ?? null,
    languages: wc ? Object.values(wc.languages || {}) : [],
    currencies: wc ? Object.entries(wc.currencies || {}).map(([code, c]) => ({ code, name: c.name, symbol: c.symbol || '' })) : [],
    borders: wc?.borders || [],
    landlocked: wc?.landlocked ?? null,
    independent: wc?.independent ?? null,
    unMember: wc?.unMember ?? null,
    latlng: wc?.latlng || null,
    population: pp ? { value: pp.value, year: pp.year, kind: 'international_estimate', source: 'World Bank WDI SP.POP.TOTL (mid-year estimate)' } : null,
  };
}

// ---------- Cities ----------
const places = read('ne_10m_populated_places_simple.geojson').features.map((f) => f.properties);
const cities = [];
for (const p of places) {
  const capital = p.adm0cap === 1;
  const india = p.adm0_a3 === 'IND';
  const indiaCap = india && /Admin-1 capital/.test(p.featurecla);
  if (!capital && !(india && (indiaCap || p.pop_max >= 500000))) continue;
  cities.push({
    name: p.name, country: p.adm0_a3, state: india ? p.adm1name : undefined,
    lat: +p.latitude.toFixed(3), lon: +p.longitude.toFixed(3), ne: p.name,
    capital, stateCapital: indiaCap || undefined, pop: p.pop_max,
  });
}
// a capital's coordinates for the country panel
for (const c of cities.filter((c) => c.capital)) {
  const ct = countries[c.country];
  if (ct && !ct.capitalLatLng) ct.capitalLatLng = [c.lat, c.lon];
}

// Natural Earth spells one Indian river "Godävari" and uses "Ganges"; Indian textbooks say Godavari, Ganga.
const RIVER_FIX = { 'Godävari': 'Godavari', Ganges: 'Ganga' };
const riverName = (n) => RIVER_FIX[n] || n;

// ---------- Physical features ----------
const regions = read('ne_50m_geography_regions_polys.geojson');
const physKinds = { 'Range/mtn': 'mountain', Plateau: 'plateau', Desert: 'desert', Plain: 'plain', Delta: 'delta', Peninsula: 'peninsula' };
const phys = { type: 'FeatureCollection', features: regions.features.filter((f) => physKinds[f.properties.FEATURECLA]).map((f) => ({
  type: 'Feature', geometry: f.geometry,
  properties: { name: titleCase(f.properties.NAME), kind: physKinds[f.properties.FEATURECLA], region: f.properties.REGION },
})) };
const marine = read('ne_50m_geography_marine_polys.geojson');
const water = { type: 'FeatureCollection', features: marine.features.filter((f) => ['ocean', 'sea', 'bay', 'gulf'].includes(f.properties.featurecla)).map((f) => ({
  type: 'Feature', geometry: f.geometry,
  properties: { name: titleCase(f.properties.name), kind: f.properties.featurecla },
})) };
const rivers = read('ne_50m_rivers_lake_centerlines.geojson');
const riv = { type: 'FeatureCollection', features: rivers.features.filter((f) => f.properties.name && f.properties.featurecla !== 'Lake Centerline').map((f) => ({
  type: 'Feature', geometry: f.geometry, properties: { name: riverName(f.properties.name_en || f.properties.name), rank: f.properties.scalerank },
})) };
const physTopo = await shaper('-i in.json -simplify 6% keep-shapes -o out.json format=topojson quantization=30000', phys);
const waterTopo = await shaper('-i in.json -simplify 6% keep-shapes -o out.json format=topojson quantization=30000', water);
const rivTopo = await shaper('-i in.json -simplify 15% -o out.json format=topojson quantization=30000', riv);

// ---------- India states and UTs (DataMeet Admin2) ----------
const census = {};
const districts = fs.readFileSync(path.join(dir, 'india-districts-census-2011.csv'), 'utf8').trim().split('\n').slice(1).map((l) => l.split(','));
const TELANGANA_2011_DISTRICTS = ['Adilabad', 'Nizamabad', 'Karimnagar', 'Medak', 'Hyderabad', 'Rangareddy', 'Mahbubnagar', 'Nalgonda', 'Warangal', 'Khammam'];
const LADAKH_2011_DISTRICTS = ['Leh(Ladakh)', 'Kargil'];
let total = 0;
for (const [, st, dist, p] of districts) {
  total += +p;
  let key = st;
  if (st === 'ANDHRA PRADESH' && TELANGANA_2011_DISTRICTS.includes(dist)) key = 'TELANGANA';
  if (st === 'JAMMU AND KASHMIR' && LADAKH_2011_DISTRICTS.includes(dist)) key = 'LADAKH';
  if (st === 'DAMAN AND DIU' || st === 'DADRA AND NAGAR HAVELI') key = 'DNHDD';
  census[key] = (census[key] || 0) + +p;
}
if (total !== 1210854977) throw new Error('Census 2011 district total does not match the official India total: ' + total);
const CENSUS_KEY = {
  'Andaman & Nicobar': 'ANDAMAN AND NICOBAR ISLANDS', 'Dadra and Nagar Haveli and Daman and Diu': 'DNHDD', 'Jammu & Kashmir': 'JAMMU AND KASHMIR',
  Delhi: 'NCT OF DELHI', Odisha: 'ORISSA', Puducherry: 'PONDICHERRY',
};
const slug = (s) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
const src = await shapefile.read(path.join(dir, 'Admin2.shp'), path.join(dir, 'Admin2.dbf'));
const states = { type: 'FeatureCollection', features: src.features.map((f) => {
  const name = f.properties.ST_NM.trim();
  const key = CENSUS_KEY[name] || name.toUpperCase();
  if (!census[key]) throw new Error('no census total for ' + name);
  return { type: 'Feature', geometry: f.geometry, properties: { id: slug(name), name, census2011: census[key] } };
}) };
// Current official spellings/names (Natural Earth keeps some older ones).
const INDIA_CITY_NAMES = {
  Simla: 'Shimla', 'Dehra Dun': 'Dehradun', Jullundur: 'Jalandhar', Allahabad: 'Prayagraj', Nasik: 'Nashik',
  Sholapur: 'Solapur', Haora: 'Howrah', Raurkela: 'Rourkela', Vishakhapatnam: 'Visakhapatnam', Gurgaon: 'Gurugram',
};
// Natural Earth's adm1name is out of date (and wrong for some Gujarat cities):
// a city's state is the DataMeet polygon that contains it.
for (const c of cities.filter((c) => c.country === 'IND')) {
  // a coastal city can sit just outside a simplified coastline: nudge it inland
  const tries = [[0, 0], [0.05, 0], [-0.05, 0], [0, 0.05], [0, -0.05], [0.1, 0.1], [-0.1, 0.1], [0.1, -0.1], [-0.1, -0.1]];
  let f;
  for (const [dx, dy] of tries) { f = states.features.find((s) => d3.geoContains(s, [c.lon + dx, c.lat + dy])); if (f) break; }
  c.name = INDIA_CITY_NAMES[c.name] || c.name;
  c.state = f ? f.properties.id : undefined;
  delete c.ne;
}
for (const c of cities) delete c.ne;
if (states.features.length !== 36) throw new Error('expected 36 states and UTs, got ' + states.features.length);
const indiaTopo = await shaper('-i in.json -simplify 2% keep-shapes -o out.json format=topojson quantization=50000', states);
fs.writeFileSync(path.join(out, 'india.topo.json'), JSON.stringify(indiaTopo));
fs.writeFileSync(path.join(out, 'features.topo.json'), JSON.stringify({ physical: physTopo, water: waterTopo, rivers: rivTopo, cities }));

fs.writeFileSync(path.join(out, 'countries.json'), JSON.stringify({
  meta: {
    built: today,
    boundaries: 'Natural Earth 5.x admin-0 countries, India point of view (ne_10m_admin_0_countries_ind), public domain',
    facts: 'world-countries 5.1.0 by Mohammed Le Doze (ODbL 1.0): capital, area, languages, currencies, borders',
    population: 'World Bank World Development Indicators SP.POP.TOTL via datahub.io core/population (PDDL 1.0), mid-year estimates',
    indiaStates: 'DataMeet India maps States/Admin2 (CC BY 4.0); Census of India 2011 district totals summed to today\'s states and UTs',
  },
  countries,
}));
// Flags: flag-icons (MIT, Panayiotis Lipiridis), 4:3 SVGs for the countries on the map.
const flagDir = path.dirname(require.resolve('flag-icons/package.json'));
fs.mkdirSync(path.join(out, 'flags'), { recursive: true });
for (const c of Object.values(countries)) {
  if (!c.iso2) continue;
  const f = c.iso2.toLowerCase() + '.svg';
  if (fs.existsSync(path.join(flagDir, 'flags/4x3', f))) fs.copyFileSync(path.join(flagDir, 'flags/4x3', f), path.join(out, 'flags', f));
}
fs.copyFileSync(path.join(flagDir, 'LICENSE'), path.join(out, 'flags', 'LICENSE.txt'));
console.log('countries', Object.keys(countries).length, 'cities', cities.length, 'states', states.features.length);
for (const f of fs.readdirSync(out)) console.log(f, (fs.statSync(path.join(out, f)).size / 1024).toFixed(0) + ' KB');
