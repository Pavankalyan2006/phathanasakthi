import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { BAND_INFO } from './bands';
import { buildBundle, coastalWaters, countryAt, countryName, stateAt, stateCensus } from './geoData';
import { INDIA_STATES, STATE_COUNT, UT_COUNT } from './indiaStates';
import { addExplored, currentProgress, recordQuiz } from './progress';
import { makeQuiz, QUIZ_LENGTH } from './quiz';
import { GEO_STRINGS } from './strings';
import { bandOf, GEO_BANDS, Text } from './types';
import { CONTINENTS, COUNTRY_NOTES, COUNTRY_POOLS, OCEANS } from './world';

const dir = path.resolve('public/geo');
const read = (f: string) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
const bundle = buildBundle(read('world.topo.json'), read('india.topo.json'), read('features.topo.json'), read('countries.json'));
const LANGS = ['English', 'Telugu', 'Hindi'] as const;
const TELUGU = /[ఀ-౿]/;
const DEVANAGARI = /[ऀ-ॿ]/;

const checkText = (t: Text, where: string) => {
  assert.ok(t.English && t.Telugu && t.Hindi, `missing language: ${where}`);
  assert.match(t.Telugu, TELUGU, `Telugu not in Telugu script: ${where}`);
  assert.match(t.Hindi, DEVANAGARI, `Hindi not in Devanagari: ${where}`);
  const ph = (s: string) => (s.match(/\{\w+\}/g) || []).sort().join();
  assert.equal(ph(t.Telugu), ph(t.English), `placeholders differ (te): ${where}`);
  assert.equal(ph(t.Hindi), ph(t.English), `placeholders differ (hi): ${where}`);
};

test('every map feature has a geometry', () => {
  for (const list of [bundle.countries, bundle.states, bundle.physical, bundle.water, bundle.rivers]) for (const f of list as any[]) assert.ok(f.geometry, f.properties?.name);
});

test('India map: 36 regions, 28 states and 8 UTs, each with a profile', () => {
  assert.equal(bundle.states.length, 36);
  assert.equal(INDIA_STATES.length, 36);
  assert.equal(STATE_COUNT, 28);
  assert.equal(UT_COUNT, 8);
  const ids = new Set(bundle.states.map((s) => s.properties.id));
  for (const s of INDIA_STATES) assert.ok(ids.has(s.id), `no boundary for ${s.id}`);
  for (const id of ['telangana', 'ladakh', 'jammu-and-kashmir', 'dadra-and-nagar-haveli-and-daman-and-diu']) assert.ok(ids.has(id));
});

test('Census 2011 totals add up to the official India total', () => {
  const sum = bundle.states.reduce((n, s) => n + s.properties.census2011, 0);
  assert.equal(sum, 1210854977);
  assert.equal(stateCensus(bundle, 'uttar-pradesh')!.value, 199812341);
  assert.equal(stateCensus(bundle, 'ladakh')!.value, 274289);
  assert.equal(stateCensus(bundle, 'telangana')!.kind, 'census');
});

test('state areas are measured, not invented, and plausible', () => {
  const area = (id: string) => bundle.stateArea.get(id)!.value;
  // Survey of India figures: Rajasthan 342,239 km², Goa 3,702 km², Telangana 112,077 km²
  assert.ok(Math.abs(area('rajasthan') - 342239) / 342239 < 0.03, `rajasthan ${area('rajasthan')}`);
  assert.ok(Math.abs(area('telangana') - 112077) / 112077 < 0.03, `telangana ${area('telangana')}`);
  assert.ok(Math.abs(area('goa') - 3702) / 3702 < 0.1, `goa ${area('goa')}`);
  const largest = [...bundle.stateArea.entries()].filter(([id]) => INDIA_STATES.find((s) => s.id === id)!.kind === 'state').sort((a, b) => b[1].value - a[1].value)[0][0];
  assert.equal(largest, 'rajasthan');
  assert.equal(bundle.stateArea.get('rajasthan')!.kind, 'map_measurement');
});

test('state neighbours come from shared borders', () => {
  const nb = (id: string) => new Set(bundle.stateNeighbours.get(id));
  assert.deepEqual([...nb('telangana')].sort(), ['andhra-pradesh', 'chhattisgarh', 'karnataka', 'maharashtra']);
  assert.ok(nb('goa').has('maharashtra') && nb('goa').has('karnataka'));
  assert.equal(nb('lakshadweep').size, 0);
});

test('hit tests find states, countries and oceans', () => {
  assert.equal(stateAt(bundle, [78.47, 17.38])!.properties.id, 'telangana'); // Hyderabad
  assert.equal(stateAt(bundle, [72.87, 19.07])!.properties.id, 'maharashtra'); // Mumbai
  assert.equal(countryAt(bundle, [77.2, 28.6])!.properties.id, 'IND');
  assert.equal(countryAt(bundle, [2.35, 48.85])!.properties.id, 'FRA');
  assert.equal(countryAt(bundle, [12.4533, 41.9033])!.properties.id, 'VAT', 'enclave beats its surroundings');
  assert.equal(countryAt(bundle, [27.5, -29.5])!.properties.id, 'LSO');
  assert.equal(countryAt(bundle, [-150, 0]), null);
});

test('world map shows India\'s official boundary', () => {
  // Gilgit (in Pakistan-administered Kashmir) and Aksai Chin are inside India on the India point-of-view map
  assert.equal(countryAt(bundle, [74.3, 35.9])!.properties.id, 'IND');
  assert.equal(countryAt(bundle, [79.5, 35.2])!.properties.id, 'IND');
  assert.ok(bundle.countryNeighbours.get('IND')!.includes('AFG'));
});

test('country facts: population with source and year, capitals, neighbours', () => {
  const c = bundle.facts.countries;
  assert.ok(Object.keys(c).length >= 240);
  assert.equal(c.IND.capital[0], 'New Delhi');
  assert.equal(c.IND.population!.kind, 'international_estimate');
  assert.ok(c.IND.population!.year >= 2023);
  assert.ok(c.IND.population!.value > 1_400_000_000);
  for (const id of [...COUNTRY_POOLS.c1_2, ...COUNTRY_POOLS.c3_4, ...Object.keys(COUNTRY_NOTES)]) assert.ok(c[id], `missing ${id}`);
  // A small part of another country never borrows that country's facts.
  for (const id of ['ATC', 'BRI', 'IOA', 'CSI', 'CLP']) assert.equal(c[id].population, null, `${id} must not carry its parent's population`);
  assert.equal(c.ATC.capital.length, 0);
  // Full names, never Natural Earth's abbreviations ("Antigua and Barb.").
  assert.deepEqual(Object.values(c).filter((x) => /\.(\s|$)/.test(x.name)).map((x) => x.name), []);
  assert.equal(c.ATG.name, 'Antigua and Barbuda');
  const sovereign = Object.values(c).filter((x) => x.type === 'Sovereign country' || x.type === 'Country');
  assert.ok(sovereign.length >= 195, `sovereign ${sovereign.length}`);
  const coast = coastalWaters(bundle, bundle.countries.find((f) => f.properties.id === 'IND')!);
  assert.ok(coast.some((w) => /Bengal/.test(w)) && coast.some((w) => /Arabian/.test(w)), coast.join());
});

test('country names in the child\'s language', () => {
  const ind = bundle.facts.countries.IND;
  assert.equal(countryName(ind, 'English'), 'India');
  assert.match(countryName(ind, 'Hindi'), DEVANAGARI);
});

test('every text is in three languages and scripts', () => {
  for (const [k, t] of Object.entries(GEO_STRINGS)) checkText(t, `strings.${k}`);
  for (const s of INDIA_STATES) { checkText(s.name, s.id); checkText(s.capital, s.id + '.capital'); }
  for (const c of [...CONTINENTS, ...OCEANS]) { checkText(c.name, c.id); c.facts.forEach((f, i) => checkText(f, `${c.id}.fact${i}`)); }
  for (const b of GEO_BANDS) {
    const info = BAND_INFO[b];
    checkText(info.focus, b);
    info.objectives.forEach((o, i) => checkText(o, `${b}.obj${i}`));
    info.vocabulary.forEach((v, i) => { checkText(v.word, `${b}.word${i}`); checkText(v.meaning, `${b}.meaning${i}`); });
    info.lessons.forEach((l) => { checkText(l.title, l.id); checkText(l.body, l.id); checkText(l.tryIt, l.id); });
  }
});

test('bands differ: each class band has its own lessons, words and fields', () => {
  assert.equal(bandOf(1), 'c1_2'); assert.equal(bandOf(4), 'c3_4'); assert.equal(bandOf(6), 'c5_6'); assert.equal(bandOf(8), 'c7_8'); assert.equal(bandOf(10), 'c9_10');
  const lessonIds = GEO_BANDS.flatMap((b) => BAND_INFO[b].lessons.map((l) => l.id));
  assert.equal(new Set(lessonIds).size, lessonIds.length);
  for (const b of GEO_BANDS) {
    assert.ok(BAND_INFO[b].lessons.some((l) => l.map === 'world') && BAND_INFO[b].lessons.some((l) => l.map === 'india'), b);
  }
  assert.ok(!BAND_INFO.c1_2.countryFields.includes('population'));
  assert.ok(BAND_INFO.c7_8.countryFields.includes('population'));
});

test('quizzes: 10 valid questions for every band, map and language', () => {
  for (const map of ['world', 'india'] as const) {
    for (const band of GEO_BANDS) {
      for (const lang of LANGS) {
        for (const seed of ['a', 'b', 'c']) {
          const qs = makeQuiz(map, band, lang, bundle, seed);
          assert.equal(qs.length, QUIZ_LENGTH, `${map} ${band} ${lang} ${seed}`);
          assert.equal(new Set(qs.map((q) => q.prompt + q.options.join())).size, QUIZ_LENGTH, `repeat in ${map} ${band}`);
          for (const q of qs) {
            assert.ok(q.options.length >= 3 && q.options.length <= 4, `options ${q.kind}`);
            assert.equal(new Set(q.options).size, q.options.length, `duplicate option ${q.kind}: ${q.options}`);
            assert.ok(q.answer >= 0 && q.answer < q.options.length);
            assert.ok(q.prompt && q.explanation, q.kind);
            if (lang === 'Telugu' && q.kind !== 'fact') assert.match(q.prompt, TELUGU, q.prompt);
          }
        }
      }
    }
  }
});

test('quizzes are class-specific and change on retake', () => {
  const kinds = (band: any) => new Set(makeQuiz('india', band, 'English', bundle, 'x').map((q) => q.kind));
  assert.notDeepEqual(kinds('c1_2'), kinds('c9_10'));
  assert.ok(!kinds('c1_2').has('density'));
  assert.ok(kinds('c9_10').has('density'));
  const a = makeQuiz('world', 'c5_6', 'English', bundle, 's1').map((q) => q.prompt).join();
  const b = makeQuiz('world', 'c5_6', 'English', bundle, 's2').map((q) => q.prompt).join();
  assert.notEqual(a, b);
  assert.equal(a, makeQuiz('world', 'c5_6', 'English', bundle, 's1').map((q) => q.prompt).join());
});

test('quiz answers are right: capitals, population, area', () => {
  for (const seed of ['1', '2', '3', '4', '5', '6']) {
    for (const q of makeQuiz('india', 'c7_8', 'English', bundle, seed)) {
      if (q.kind === 'population') {
        const pop = (n: string) => bundle.states.find((s) => INDIA_STATES.find((p) => p.id === s.properties.id)!.name.English === n)!.properties.census2011;
        assert.ok(q.options.every((o) => pop(o) <= pop(q.options[q.answer])), q.options.join());
      }
    }
    for (const q of makeQuiz('india', 'c3_4', 'English', bundle, seed)) {
      if (q.kind === 'state_capital') {
        const s = INDIA_STATES.find((p) => q.prompt.includes(p.name.English + '?'))!;
        assert.equal(q.options[q.answer], s.capital.English);
      }
    }
  }
});

test('progress: valid ids only, stars once', () => {
  let p = currentProgress(null, 5);
  p = addExplored(p, [{ kind: 'state', id: 'telangana' }, { kind: 'state', id: 'atlantis' }, { kind: 'country', id: 'IND' }, { kind: 'country', id: '<script>' }, { kind: 'ocean', id: 'indian' }]).progress;
  assert.deepEqual(p.states, ['telangana']);
  assert.deepEqual(p.countries, ['IND']);
  assert.deepEqual(p.oceans, ['indian']);
  assert.equal(addExplored(p, [{ kind: 'state', id: 'telangana' }]).changed, false);
  let r = recordQuiz(p, 'india', 6);
  assert.equal(r.starsAdded, 0);
  r = recordQuiz(r.progress, 'india', 9);
  assert.equal(r.starsAdded, 5);
  r = recordQuiz(r.progress, 'india', 10);
  assert.equal(r.starsAdded, 0);
  assert.equal(r.progress.quiz.india.bestScore, 10);
  assert.equal(r.progress.quiz.india.attempts, 3);
  assert.equal(recordQuiz(r.progress, 'world', 99).progress.quiz.world.lastScore, 10);
});
