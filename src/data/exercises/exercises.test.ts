import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CLASS_NUMBERS, LEVEL_RANGES, THEMES, allEpisodes, episodeById, episodesFor, isEpisodeId, playerSteps } from './catalogue';
import { applyOverride, builtInUnsafeSteps, checkOverride, unsafeWording } from './content';
import { POSES, POSE_IDS, skeleton, GROUND_Y } from './poses';
import { earnedBadges, laterStatus, levelAccess, moduleSummary, nextEpisode } from './progress';
import { INSTRUCTORS } from './characters';
import { classFocus } from './classFocus';
import { classLessons } from './classLessons';
import { EpisodeProgress, Text } from './types';
import { UI_LANGS } from '../uiStrings';

const TELUGU = /[ఀ-౿]/;
const DEVANAGARI = /[ऀ-ॿ]/;
const checkText = (t: Text, where: string) => {
  assert.ok(t.English?.trim(), `${where}: no English`);
  assert.match(t.Telugu, TELUGU, `${where}: Telugu is not in Telugu script`);
  assert.match(t.Hindi, DEVANAGARI, `${where}: Hindi is not in Devanagari`);
};

test('the ten core themes come first, then the added ones, numbered in order with unique ids', () => {
  for (const module of ['yoga', 'karate'] as const) {
    assert.deepEqual(THEMES[module].map((t) => t.core), THEMES[module].map((_, i) => i + 1));
    assert.equal(new Set(THEMES[module].map((t) => t.id)).size, THEMES[module].length);
    for (const t of THEMES[module]) {
      for (const x of [t.name, t.intro, t.why, t.goal, t.breathing, t.mistake, t.safety, t.modification, t.equipment]) checkText(x, t.id);
      for (const s of t.steps) {
        checkText(s.text, t.id);
        if (s.supported) checkText(s.supported, t.id);
      }
    }
  }
  assert.equal(THEMES.yoga.length, 23);
  assert.equal(THEMES.karate.length, 22);
  assert.deepEqual(
    THEMES.yoga.slice(0, 10).map((t) => t.name.English),
    ['Mountain Pose', 'Tree Pose', 'Butterfly Pose', 'Cobra Pose', 'Cat-Cow Pose', "Child's Pose", 'Triangle Pose', 'Bridge Pose', 'Seated Forward Bend', 'Corpse Pose (Relaxation)'],
  );
  assert.deepEqual(
    THEMES.karate.slice(0, 10).map((t) => t.name.English),
    ['Introduction to Karate', 'Ready Position', 'Basic Fighting Stance', 'Basic Punch', 'Upper Block', 'Lower Block', 'Middle Block', 'Front Kick', 'Basic Movement and Footwork', 'Basic Defensive Combinations'],
  );
});

test('1,000 episodes: 50 per class per module, unique stable ids, levels 1-17 / 18-34 / 35-50', () => {
  const all = allEpisodes();
  assert.equal(all.length, 1000);
  assert.equal(new Set(all.map((e) => e.id)).size, 1000);
  assert.deepEqual(LEVEL_RANGES, { beginner: [1, 17], intermediate: [18, 34], advanced: [35, 50] });
  for (const module of ['yoga', 'karate'] as const) {
    for (const c of CLASS_NUMBERS) {
      const eps = episodesFor(module, `Class ${c}`);
      assert.equal(eps.length, 50, `${module} class ${c}`);
      assert.deepEqual(
        ['beginner', 'intermediate', 'advanced'].map((l) => eps.filter((e) => e.level === l).length),
        [17, 17, 16],
      );
      // Within a class no two episodes teach the same moves in the same way.
      const keys = eps.map((e) => `${e.kind}|${e.variant}|${e.themes.join('+')}`);
      assert.equal(new Set(keys).size, 50, `${module} class ${c}: duplicate episode`);
      // Every step's clip is listed for the animation pipeline; both instructors offered.
      for (const e of eps) {
        assert.deepEqual(e.instructorOptions, ['tara', 'veer']);
        for (const s of playerSteps(e)) assert.ok(e.animationAssetIds.includes(`clip:${s.demo.start}>${s.demo.action}>${s.demo.end}`), `${s.id} clip`);
        assert.equal(e.audioRef, null, 'no invented voice-over files');
        assert.deepEqual(e.ageRange.typicalYears, [c + 5, c + 6]);
      }
      eps.forEach((e, i) => {
        assert.equal(e.number, i + 1);
        assert.equal(e.grade, `Class ${c}`);
        assert.ok(isEpisodeId(e.id));
        assert.equal(episodeById(e.id)?.id, e.id);
        const [from, to] = LEVEL_RANGES[e.level];
        assert.ok(e.number >= from && e.number <= to, `${e.id} level`);
      });
    }
  }
  assert.equal(episodeById('yoga-c11-e01'), null);
  assert.equal(episodeById('chess-c1-e01'), null);
});

test('every class gets its own sequence (no two classes share the same 50 episodes)', () => {
  for (const module of ['yoga', 'karate'] as const) {
    const signatures = CLASS_NUMBERS.map((c) =>
      episodesFor(module, c)
        .map((e) => `${e.themes.join('+')}/${e.breaths}/${e.reps}/${e.minutes}`)
        .join('|'),
    );
    assert.equal(new Set(signatures).size, 10, module);
    // Not just counts: the order of moves differs between neighbouring classes.
    for (const c of CLASS_NUMBERS.slice(1)) {
      const a = episodesFor(module, c - 1).map((e) => e.themes.join('+'));
      const b = episodesFor(module, c).map((e) => e.themes.join('+'));
      const same = a.filter((x, i) => x === b[i]).length;
      assert.ok(same < 35, `${module} class ${c} repeats ${same} of class ${c - 1}'s episodes in place`);
    }
  }
});

test('every episode has the full structure, 3-8 steps, safety, and is fully translated', () => {
  for (const e of allEpisodes()) {
    assert.ok(e.steps.length >= 1 && e.steps.length <= 8, `${e.id} has ${e.steps.length} steps`);
    assert.ok(playerSteps(e).length >= 3, `${e.id} player steps`);
    assert.ok(e.objectives.length >= 1 && e.mistakes.length >= 1 && e.modifications.length >= 1 && e.breathing.length >= 1);
    assert.ok(e.minutes >= 5 && e.minutes <= 20);
    assert.equal(e.media.videoUrl, null, 'no invented videos');
    assert.ok(e.media.assetId.startsWith(`exercises/${e.module}/`));
    for (const t of [e.title, e.intro, e.equipment, e.completion, ...e.objectives, ...e.breathing, ...e.mistakes, ...e.safety, ...e.modifications]) {
      checkText(t, e.id);
    }
    for (const s of playerSteps(e)) {
      checkText(s.text, s.id);
      for (const pose of [s.demo.start, s.demo.action, s.demo.end]) assert.ok(POSES[pose], `${s.id}: unknown pose ${pose}`);
    }
    // Stop-if-pain is always there; karate is always no-contact.
    assert.ok(e.safety.some((t) => /Stop at once/.test(t.English)), `${e.id} stop-if-pain`);
    if (e.module === 'karate') assert.ok(e.safety.some((t) => /no contact/i.test(t.English)), `${e.id} no-contact`);
    if (e.level === 'advanced') {
      assert.ok(e.teacherReview && e.supervision !== 'self', `${e.id} advanced needs supervision`);
      assert.ok(e.safety.some((t) => /trained adult/.test(t.English)));
    }
    if (e.classNum <= 3) assert.notEqual(e.supervision, 'self', `${e.id}: Class 1-3 practise with an adult nearby`);
  }
});

test('Classes 1-3 never get Triangle or Bridge, and always the easier tree/cobra/kick', () => {
  for (const c of [1, 2, 3]) {
    const yoga = episodesFor('yoga', c);
    assert.ok(yoga.every((e) => !e.themes.includes('triangle') && !e.themes.includes('bridge')), `class ${c}`);
    for (const e of yoga.filter((x) => x.themes.includes('tree'))) {
      assert.ok(e.steps.every((s) => !/inside of your other calf/.test(s.text.English)), `${e.id} uses the low tree`);
    }
    for (const e of episodesFor('karate', c).filter((x) => x.themes.includes('frontkick'))) {
      assert.ok(e.steps.every((s) => s.demo.action !== 'kick'), `${e.id} uses the knee lift`);
    }
  }
  // Moves that build on others wait for their level; plank/boat/sun salutation never in Class 1-3.
  for (const e of allEpisodes()) {
    for (const id of e.themes) {
      const t = THEMES[e.module].find((x) => x.id === id)!;
      assert.ok(t.bands.includes(e.band), `${e.id}: ${id} not for ${e.band}`);
      const rank = { beginner: 0, intermediate: 1, advanced: 2 };
      const min = t.minLevel || (id === 'combos' ? 'intermediate' : 'beginner');
      assert.ok(rank[e.level] >= rank[min], `${e.id}: ${id} before ${min}`);
    }
    if (e.classNum <= 3) assert.ok(!e.themes.some((id) => ['plank', 'boat', 'sunsal', 'warrior2', 'sidekick', 'horseblock', 'backstance', 'openhandblock'].includes(id)), e.id);
    if (e.classNum <= 7) assert.ok(!e.themes.includes('sidekick'), `${e.id}: side kick is Class 8-10 only`);
  }
});

test('no unsafe wording in any built-in step', () => {
  assert.deepEqual(builtInUnsafeSteps(), []);
  assert.ok(unsafeWording('karate', 'Practise with a partner'));
  assert.ok(unsafeWording('karate', 'Punch someone gently'));
  assert.ok(unsafeWording('yoga', 'Hold your breath for 10 seconds'));
  assert.ok(unsafeWording('yoga', 'Kick up into a headstand'));
  assert.equal(unsafeWording('karate', 'Punch slowly into the air'), null);
});

test('instructors: both characters, both outfits, translated names, same body', () => {
  for (const c of Object.values(INSTRUCTORS)) {
    checkText(c.name, c.id);
    checkText(c.label, c.id);
    checkText(c.hello, c.id);
    assert.ok(c.outfits.yoga && c.outfits.karate);
  }
});

test('poses stay inside the picture and standing feet reach the ground', () => {
  for (const id of POSE_IDS) {
    const k = skeleton(POSES[id]);
    for (const p of [k.head, k.handL, k.handR, k.footL, k.footR, k.kneeL, k.kneeR]) {
      assert.ok(p.x > -5 && p.x < 205 && p.y > -5 && p.y < 200, `${id} out of frame`);
    }
  }
  for (const id of ['stand', 'ready', 'namaste', 'reach_up', 'attention']) {
    const k = skeleton(POSES[id]);
    assert.ok(Math.abs(Math.max(k.footL.y, k.footR.y) - (GROUND_Y - 3)) < 3, `${id} feet on ground`);
  }
});

const prog = (episodeId: string, status: EpisodeProgress['status'], updatedAt = '2026-12-01T10:00:00Z'): EpisodeProgress => {
  const e = episodeById(episodeId)!;
  return { episodeId, module: e.module, level: e.level, status, step: 0, totalSteps: playerSteps(e).length, updatedAt };
};

test('levels: intermediate opens after 5 practised (or a teacher); advanced only with a teacher', () => {
  const eps = episodesFor('yoga', 4);
  const map: Record<string, EpisodeProgress> = {};
  assert.equal(levelAccess('yoga', 'beginner', eps, map, {}).open, true);
  assert.equal(levelAccess('yoga', 'intermediate', eps, map, {}).open, false);
  // Watching does not count.
  for (const e of eps.slice(0, 7)) map[e.id] = prog(e.id, 'viewed');
  assert.equal(levelAccess('yoga', 'intermediate', eps, map, {}).open, false);
  for (const e of eps.slice(0, 5)) map[e.id] = prog(e.id, 'practice_completed');
  assert.equal(levelAccess('yoga', 'intermediate', eps, map, {}).open, true);
  assert.equal(levelAccess('yoga', 'intermediate', eps, {}, { yoga: ['intermediate'] }).open, true);
  // Advanced: practice alone is not enough.
  for (const e of eps.slice(17, 24)) map[e.id] = prog(e.id, 'practice_completed');
  assert.deepEqual(levelAccess('yoga', 'advanced', eps, map, {}), { open: false, reason: 'teacher' });
  assert.equal(levelAccess('yoga', 'advanced', eps, map, { yoga: ['advanced'] }).open, true);
  assert.equal(levelAccess('yoga', 'advanced', eps, {}, { yoga: ['advanced'] }).reason, 'practise_more');
  // A teacher's yoga OK does not open karate.
  assert.equal(levelAccess('karate', 'advanced', episodesFor('karate', 4), map, { yoga: ['advanced'] }).open, false);
});

test('status only moves forward; summaries count practice separately from viewing', () => {
  assert.equal(laterStatus('practice_completed', 'viewed'), 'practice_completed');
  assert.equal(laterStatus('viewed', 'teacher_verified'), 'teacher_verified');
  const eps = episodesFor('karate', 2);
  const map: Record<string, EpisodeProgress> = {
    [eps[0].id]: prog(eps[0].id, 'teacher_verified'),
    [eps[1].id]: prog(eps[1].id, 'practice_completed'),
    [eps[2].id]: prog(eps[2].id, 'viewed'),
    [eps[3].id]: prog(eps[3].id, 'in_progress', '2026-12-03T10:00:00Z'),
  };
  const s = moduleSummary(eps, map);
  assert.deepEqual(
    { total: s.total, practiced: s.practiced, verified: s.verified, viewed: s.viewed, inProgress: s.inProgress, remaining: s.remaining, pct: s.percentPracticed },
    { total: 50, practiced: 2, verified: 1, viewed: 1, inProgress: 1, remaining: 48, pct: 4 },
  );
  assert.equal(s.lastActivityAt, '2026-12-03T10:00:00Z');
  // Continue: the unfinished one first.
  assert.equal(nextEpisode(eps, map, {})?.id, eps[3].id);
});

test('badges come from progress, so they cannot be earned twice', () => {
  const yoga = episodesFor('yoga', 5).slice(0, 5).map((e) => prog(e.id, 'practice_completed'));
  const karate = episodesFor('karate', 5).slice(0, 17).map((e) => prog(e.id, 'practice_completed'));
  // One short of every Beginner episode: no badge yet.
  assert.ok(!earnedBadges(karate.slice(0, 16), []).includes('karate_beginner'));
  const badges = earnedBadges([...yoga, ...karate, ...yoga], ['2026-12-01', '2026-12-01', '2026-12-02']);
  assert.deepEqual(badges, ['first_step', 'yoga_explorer', 'karate_beginner']);
  assert.ok(earnedBadges([prog(yoga[0].episodeId, 'teacher_verified')], ['a', 'b', 'c', 'd', 'e']).includes('consistent_learner'));
  assert.deepEqual(earnedBadges([prog(yoga[0].episodeId, 'viewed')], []), []);
});

test('content overrides: checked, need a safety reviewer to publish, never drop safety lines', () => {
  const e = episodesFor('karate', 6)[3];
  const bad = checkOverride({ episodeId: e.id, steps: { 0: { English: 'Now try it on a partner' } } }, false);
  assert.ok('errors' in bad && bad.errors.some((x) => /partner/.test(x)));
  const noReviewer = checkOverride({ episodeId: e.id, title: { English: 'Punch practice' } }, true);
  assert.ok('errors' in noReviewer);
  const badUrl = checkOverride({ episodeId: e.id, media: { videoUrl: 'http://x.com/a.mp4' } }, false);
  assert.ok('errors' in badUrl);
  const ok = checkOverride(
    { episodeId: e.id, title: { English: 'Slow punches', Telugu: 'నెమ్మది పంచ్‌లు' }, extraSafety: [{ English: 'Tie long hair back.' }], safetyReviewedBy: 'Coach Ramesh', media: { videoUrl: 'https://cdn.example.org/k.mp4' } },
    true,
  );
  assert.ok('override' in ok);
  if (!('override' in ok)) return;
  const shown = applyOverride(e, { ...ok.override, status: 'published' });
  assert.equal(shown.title.English, 'Slow punches');
  assert.equal(shown.title.Hindi, e.title.Hindi, 'missing languages keep the built-in text');
  assert.equal(shown.safety.length, e.safety.length + 1);
  assert.equal(shown.media.videoUrl, 'https://cdn.example.org/k.mp4');
  assert.equal(applyOverride(e, { ...ok.override, status: 'draft' }), e, 'drafts are never shown');
});

test('every Exercises screen label exists in all three languages, in its own script', async () => {
  const { EXERCISE_STRINGS, et } = await import('./exerciseStrings');
  const TE = /[ఀ-౿]/;
  const DV = /[ऀ-ॿ]/;
  const vars = (s: string) => (s.match(/\{\w+\}/g) || []).sort().join(',');
  for (const [key, row] of Object.entries(EXERCISE_STRINGS)) {
    for (const lang of UI_LANGS) assert.ok(row[lang]?.trim(), `${key} has no ${lang}`);
    assert.match(row.Telugu, TE, `${key}: Telugu script`);
    assert.match(row.Hindi, DV, `${key}: Devanagari`);
    assert.equal(vars(row.Telugu), vars(row.English), `${key}: Telugu placeholders`);
    assert.equal(vars(row.Hindi), vars(row.English), `${key}: Hindi placeholders`);
  }
  assert.equal(et('Hindi', 'episodeN', { n: 4 }), 'एपिसोड 4');
  assert.equal(et(undefined, 'stepOf', { n: 2, total: 6 }), 'Step 2 of 6');
});

test('karate always starts with the bow, ready position and stance before any technique', () => {
  for (const c of CLASS_NUMBERS) {
    assert.deepEqual(episodesFor('karate', c).slice(0, 3).map((e) => e.themes[0]), ['intro', 'ready', 'stance'], `Class ${c}`);
  }
});

test('every class has its own course: a focus of its own, and no title shared with another class', () => {
  for (const m of ['yoga', 'karate'] as const) {
    const focuses = new Set<string>();
    const owner = new Map<string, number>();
    for (let c = 1; c <= 10; c++) {
      const eps = episodesFor(m, c);
      const f = classFocus(m, c);
      focuses.add(f.name.English);
      for (const e of eps) {
        assert.deepEqual(e.classFocus, f.name);
        assert.ok(e.title.English.endsWith(f.tags[e.level].English), e.id);
        assert.ok(e.intro.English.includes(f.intro.English), e.id);
        assert.deepEqual(e.objectives[e.objectives.length - 1], f.goal);
        for (const lang of ['English', 'Telugu', 'Hindi'] as const) {
          const prev = owner.get(`${lang}:${e.title[lang]}`);
          assert.ok(prev === undefined || prev === c, `${m} "${e.title[lang]}" in Class ${prev} and Class ${c}`);
          owner.set(`${lang}:${e.title[lang]}`, c);
        }
        for (const t of [f.name, f.intro, f.goal, f.tags[e.level]]) assert.equal(unsafeWording(m, t.English), null);
      }
      assert.equal(new Set(eps.map((e) => e.title.English)).size, 50, `${m} Class ${c}: 50 different titles`);
    }
    assert.equal(focuses.size, 10, `${m}: ten different class focuses`);
  }
  // Telugu and Hindi are in their own scripts.
  for (const m of ['yoga', 'karate'] as const)
    for (let c = 1; c <= 10; c++) {
      const f = classFocus(m, c);
      for (const t of [f.name, f.intro, f.goal, ...Object.values(f.tags)]) {
        assert.ok(/[ఀ-౿]/.test(t.Telugu), t.English);
        assert.ok(/[ऀ-ॿ]/.test(t.Hindi), t.English);
      }
    }
});

test('each class has 6 lessons of its own per module (2 per level), and no pair or flow is shared between classes', () => {
  for (const m of ['yoga', 'karate'] as const) {
    const owner = new Map<string, number>();
    for (let c = 1; c <= 10; c++) {
      const eps = episodesFor(m, c);
      const lessons = classLessons(m, c);
      assert.deepEqual(['beginner', 'intermediate', 'advanced'].map((l) => lessons.filter((x) => x.level === l).length), [2, 2, 2], `${m} class ${c}`);
      for (const l of lessons) {
        const e = eps.find((x) => x.classOnly && x.themes.join('+') === l.themes.join('+'));
        assert.ok(e, `${m} class ${c}: "${l.title.English}" is in the catalogue`);
        assert.equal(e!.level, l.level, `${l.title.English} level`);
        assert.ok(e!.title.English.startsWith(l.title.English));
        if (m === 'karate') assert.equal(l.themes[0], 'ready', `${l.title.English} opens with ready position`);
        for (const t of [l.title, l.intro]) {
          assert.equal(unsafeWording(m, t.English), null, t.English);
          assert.ok(/[ఀ-౿]/.test(t.Telugu) && /[ऀ-ॿ]/.test(t.Hindi), t.English);
        }
      }
      assert.equal(eps.filter((e) => e.classOnly).length, 6);
      for (const e of eps.filter((x) => x.kind !== 'single')) {
        const k = e.themes.join('+');
        assert.ok(!owner.has(k) || owner.get(k) === c, `${m} ${k} in Class ${owner.get(k)} and Class ${c}`);
        assert.ok(!(owner.get(k) === c && eps.filter((x) => x.themes.join('+') === k).length > 1), `${m} class ${c} repeats ${k}`);
        owner.set(k, c);
      }
    }
  }
});
