import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PLANETS, PLANET_ORDER, rotationLabel, orbitLabel, toAU } from './planets';
import { LESSONS, BAND_PLANS, cleanConfig, isForBand, lessonById } from './curriculum';
import { MISSIONS, ASTRONAUTS } from './missions';
import { buildQuiz, isCorrect, scoreQuiz, QUIZ_TOPICS, SUN_LAYERS, MOON_PHASES, type QuizAnswer } from './quiz';
import { badges, completeLesson, currentProgress, emptyProgress, recordQuiz, streak, summary, addRecent } from './progress';
import { bandOf, bandText, SPACE_BANDS, TOPIC_IDS } from './types';
import { SPACE_STRINGS } from './strings';

const LANGS = ['English', 'Telugu', 'Hindi'] as const;
const telugu = /[ఀ-౿]/;
const devanagari = /[ऀ-ॿ]/;

test('eight planets in order with NASA fact-sheet values', () => {
  assert.deepEqual(PLANETS.map((p) => p.id), PLANET_ORDER);
  const earth = PLANETS.find((p) => p.id === 'earth')!;
  assert.equal(earth.distanceMkm, 149.6);
  assert.equal(earth.diameterKm, 12756);
  assert.equal(toAU(earth.distanceMkm), 1);
  for (let i = 1; i < PLANETS.length; i++) assert.ok(PLANETS[i].distanceMkm > PLANETS[i - 1].distanceMkm, 'distances grow outward');
  assert.equal(PLANETS.reduce((a, p) => (p.diameterKm > a.diameterKm ? p : a)).id, 'jupiter');
  assert.equal(PLANETS.reduce((a, p) => (p.meanTempC > a.meanTempC ? p : a)).id, 'venus');
  assert.deepEqual(rotationLabel(-5832.5), { value: 243, unit: 'days', backwards: true });
  assert.deepEqual(orbitLabel(687), { value: 687, unit: 'days' });
  assert.deepEqual(orbitLabel(59800), { value: 163.7, unit: 'years' });
  for (const p of PLANETS.filter((p) => p.moons > 50)) assert.ok(p.moonsNote, `${p.id} moon count carries a dated note`);
});

test('every text has English, Telugu and Hindi in their scripts', () => {
  const texts: any[] = [];
  for (const l of LESSONS) {
    texts.push(l.title, l.check.prompt, ...l.check.options);
    for (const b of SPACE_BANDS) if (l.text[b]) texts.push(l.text[b]);
  }
  for (const p of PLANETS) texts.push(p.name, p.surface, p.atmosphere, p.observed, ...p.facts);
  for (const m of MISSIONS) texts.push(m.objective, m.result, m.status);
  for (const a of ASTRONAUTS) texts.push(a.about);
  texts.push(...SUN_LAYERS.map((s) => s.name), ...MOON_PHASES, ...Object.values(SPACE_STRINGS));
  for (const t of texts) {
    for (const lang of LANGS) assert.ok(t[lang] && t[lang].trim(), `missing ${lang}: ${t.English}`);
    assert.ok(telugu.test(t.Telugu) || /^[A-Za-z0-9 ."'()&\-–:/]+$/.test(t.Telugu), `Telugu script: ${t.Telugu}`);
    assert.ok(devanagari.test(t.Hindi) || /^[A-Za-z0-9 ."'()&\-–:/]+$/.test(t.Hindi), `Hindi script: ${t.Hindi}`);
  }
});

test('lessons: unique ids, valid check answers, explanation for every band', () => {
  const ids = new Set<string>();
  for (const l of LESSONS) {
    assert.ok(!ids.has(l.id), `duplicate ${l.id}`);
    ids.add(l.id);
    assert.ok(l.check.answer >= 0 && l.check.answer < l.check.options.length, l.id);
    assert.equal(new Set(l.check.options.map((o) => o.English)).size, l.check.options.length, `distinct options ${l.id}`);
    for (const b of SPACE_BANDS) assert.ok(bandText(l.text, b).English, `${l.id} ${b}`);
  }
  for (const t of TOPIC_IDS) assert.ok(LESSONS.some((l) => l.topic === t), `topic ${t} has lessons`);
  for (const plan of BAND_PLANS) assert.ok(LESSONS.some((l) => isForBand(l, plan.band) && plan.topics.includes(l.topic)), `band ${plan.band} has lessons`);
});

test('sun safety is taught and never contradicted', () => {
  const safety = lessonById('sun_safety')!;
  assert.match(safety.text.c1_2!.English, /Never look at the Sun/);
  for (const l of LESSONS) {
    for (const b of SPACE_BANDS) {
      const s = l.text[b]?.English || '';
      assert.ok(!/look (straight |directly )?at the Sun(?! —)/i.test(s) || /never|only certified|not/i.test(s), `${l.id}: ${s}`);
    }
  }
});

test('missions: status has a date, nothing launched after Dec 2026 is shown as flown', () => {
  for (const m of MISSIONS) {
    assert.ok(/^\d{4}(-\d{2})?$/.test(m.statusAsOf), m.id);
    assert.ok(m.source.url.startsWith('https://'), m.id);
  }
  const g = MISSIONS.find((m) => m.id === 'gaganyaan')!;
  assert.match(g.result.English, /Not flown yet/);
});

test('quizzes: 10 questions, valid answers, same for the same seed, different per attempt', () => {
  for (const topic of QUIZ_TOPICS) {
    for (const c of [1, 4, 7, 10]) {
      const q1 = buildQuiz(topic, c, 1);
      assert.equal(q1.length, topic === 'daily' ? 5 : 10, `${topic} class ${c}`);
      assert.equal(new Set(q1.map((q) => q.id)).size, q1.length, `unique ${topic} ${c}`);
      assert.deepEqual(buildQuiz(topic, c, 1).map((q) => q.id), q1.map((q) => q.id));
      for (const q of q1) {
        if (q.kind === 'order') { assert.ok(q.items && q.correctOrder && q.items.length === q.correctOrder.length); continue; }
        if (q.kind === 'match') { assert.equal([...q.pairs!].sort().join(), '0,1,2'); continue; }
        assert.ok(q.options && q.answer! >= 0 && q.answer! < q.options.length, q.id);
        assert.equal(new Set(q.options.map((o) => o.English)).size, q.options.length, `distinct options ${q.id}`);
      }
    }
  }
  const a = buildQuiz('planets', 5, 1).map((q) => q.id).join();
  const b = buildQuiz('planets', 5, 2).map((q) => q.id).join();
  assert.notEqual(a, b);
});

test('scoring rebuilds the quiz and checks every kind of answer', () => {
  const qs = buildQuiz('solar_system', 6, 3);
  const right: QuizAnswer[] = qs.map((q) => (q.kind === 'order' ? q.correctOrder! : q.kind === 'match' ? q.pairs! : q.answer!));
  assert.equal(scoreQuiz('solar_system', 6, 3, right).score, 10);
  const wrong: QuizAnswer[] = qs.map((q) => (q.kind === 'order' ? [...q.correctOrder!].reverse() : q.kind === 'match' ? [...q.pairs!].reverse().map((x, i, arr) => (arr.length === 3 && i === 1 ? (x + 1) % 3 : x)) : (q.answer! + 1) % q.options!.length));
  assert.ok(scoreQuiz('solar_system', 6, 3, wrong).score < 10);
  assert.equal(scoreQuiz('solar_system', 6, 3, []).score, 0);
  assert.equal(isCorrect(qs[0], null), false);
});

test('progress: stars only for right answers, once; streaks; badges', () => {
  let p = emptyProgress(5);
  const l = lessonById('planet_mars')!;
  let r = completeLesson(p, 'planet_mars', (l.check.answer + 1) % 3, '2026-12-10');
  assert.equal(r.correct, false); assert.equal(r.starsAdded, 0);
  r = completeLesson(p, 'planet_mars', l.check.answer, '2026-12-10');
  assert.equal(r.starsAdded, 1); p = r.progress;
  assert.equal(completeLesson(p, 'planet_mars', l.check.answer, '2026-12-10').starsAdded, 0, 'once');
  assert.equal(completeLesson(p, 'not_a_lesson', 0, '2026-12-10').starsAdded, 0);
  let q = recordQuiz(p, 'planets', 5, 10, '2026-12-11', 'x');
  assert.equal(q.starsAdded, 0); p = q.progress;
  q = recordQuiz(p, 'planets', 8, 10, '2026-12-12', 'y');
  assert.equal(q.starsAdded, 5); p = q.progress;
  assert.equal(recordQuiz(p, 'planets', 10, 10, '2026-12-12', 'z').starsAdded, 0);
  assert.equal(p.quizzes.planets!.attempts, 2);
  const d1 = recordQuiz(p, 'daily', 4, 5, '2026-12-12', 'd');
  assert.equal(d1.starsAdded, 3);
  assert.equal(recordQuiz(d1.progress, 'daily', 5, 5, '2026-12-12', 'd').starsAdded, 0);
  assert.equal(streak(d1.progress, '2026-12-12'), 3);
  assert.equal(streak(d1.progress, '2026-12-14'), 0);
  assert.ok(badges(d1.progress, '2026-12-12').find((b) => b.id === 'streak3')!.earned);
  assert.ok(badges(d1.progress, '2026-12-12').find((b) => b.id === 'first_step')!.earned);
  assert.equal(summary(d1.progress).planetsDone, 1);
  p = addRecent(p, ['planet:mars', 'BAD ID!!']);
  assert.deepEqual(p.recent, ['planet:mars']);
});

test('stored progress is cleaned; a new class restarts quiz stars', () => {
  const stored = { classNum: 4, lessonsDone: ['planet_mars', 'evil'], recent: ['x'], quizzes: { planets: { attempts: 2, best: 8, passed: true, starsGiven: true, history: [] } }, activeDays: ['2026-12-01', 'nope'] };
  const same = currentProgress(stored, 4);
  assert.deepEqual(same.lessonsDone, ['planet_mars']);
  assert.equal(same.quizzes.planets!.starsGiven, true);
  assert.deepEqual(same.activeDays, ['2026-12-01']);
  assert.equal(currentProgress(stored, 5).quizzes.planets!.starsGiven, false);
});

test('class config only keeps known topics and lessons', () => {
  const c = cleanConfig({ topics: ['planets', 'hacking'], assigned: ['planet_mars', 'planet_mars', 'x'] }, 'c3_4');
  assert.deepEqual(c, { topics: ['planets'], assigned: ['planet_mars'] });
  assert.deepEqual(cleanConfig(null, 'c1_2').topics, BAND_PLANS[0].topics);
  assert.equal(bandOf(10), 'c9_10');
});

import { LIGHT_TABLE, litFraction, noonSunAltitude, orbitMinutes, phaseIndex, weightOn } from './activities';
test('activity physics match textbook values', () => {
  assert.equal(LIGHT_TABLE.find((x) => x.id === 'earth')!.minutes, 8.3);
  assert.ok(Math.abs(orbitMinutes(400) - 92.6) < 0.5, 'ISS ~92-93 min');
  assert.ok(Math.abs(orbitMinutes(35786) - 1436) < 2, 'geostationary ~1436 min');
  assert.equal(weightOn('moon', 30), 4.9);
  assert.equal(litFraction(0), 0);
  assert.ok(litFraction(14.765) > 0.99);
  assert.equal(phaseIndex(0), 0); assert.equal(phaseIndex(14.8), 4); assert.equal(phaseIndex(29.4), 0);
  // Hyderabad (17.4° N): high noon Sun in June, lower in December
  assert.ok(noonSunAltitude(17.4, 5) > 80 && noonSunAltitude(17.4, 11) < 52);
});
