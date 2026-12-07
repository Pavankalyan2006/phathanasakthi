import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  BAND_LESSONS,
  BANDS,
  CLASS_MODELS,
  QUIZ,
  QUIZ_TOPICS,
  REGION_LESSONS,
  REGIONS,
  REMEMBER,
  SIMPLE_LABELS,
  Text,
  bandForClass,
  classNumOf,
  modelForClass,
  quizForClass,
  scoreQuiz,
} from './index';
import { BS_STRINGS } from './strings';

const TELUGU = /[ఀ-౿]/;
const DEVANAGARI = /[ऀ-ॿ]/;
const LETTERS = /[A-Za-zఀ-౿ऀ-ॿ]/;

function checkText(t: Text, where: string) {
  for (const lang of ['English', 'Telugu', 'Hindi'] as const) assert.ok(t[lang]?.trim(), `${where}: ${lang} is empty`);
  if (LETTERS.test(t.English)) {
    assert.ok(TELUGU.test(t.Telugu), `${where}: Telugu not in Telugu script: ${t.Telugu}`);
    assert.ok(DEVANAGARI.test(t.Hindi), `${where}: Hindi not in Devanagari: ${t.Hindi}`);
  }
  const vars = (s: string) => (s.match(/\{[a-z]+\}/g) || []).sort().join(',');
  assert.equal(vars(t.Telugu), vars(t.English), `${where}: Telugu placeholders`);
  assert.equal(vars(t.Hindi), vars(t.English), `${where}: Hindi placeholders`);
}

test('exactly 10 questions for each of Classes 1-10, 100 in all, one per topic', () => {
  assert.equal(QUIZ.length, 100);
  for (let c = 1; c <= 10; c++) {
    const qs = quizForClass(c);
    assert.equal(qs.length, 10, `Class ${c}`);
    assert.deepEqual(qs.map((q) => q.topic).sort(), [...QUIZ_TOPICS].sort(), `Class ${c} topics`);
    // The answer key is not always the same position.
    assert.ok(new Set(qs.map((q) => q.answer)).size >= 2, `Class ${c} answers all in one position`);
  }
});

test('question ids and texts are unique, and every class has its own questions', () => {
  assert.equal(new Set(QUIZ.map((q) => q.id)).size, 100);
  assert.equal(new Set(QUIZ.map((q) => q.question.English.toLowerCase())).size, 100);
});

test('every question has 3-4 distinct options, one answer in range and an explanation, in three scripts', () => {
  for (const q of QUIZ) {
    assert.ok(q.options.length >= 3 && q.options.length <= 4, q.id);
    assert.ok(q.answer >= 0 && q.answer < q.options.length, q.id);
    assert.equal(new Set(q.options.map((o) => o.English)).size, q.options.length, `${q.id} duplicate option`);
    checkText(q.question, `${q.id} question`);
    checkText(q.explanation, `${q.id} explanation`);
    q.options.forEach((o, i) => checkText(o, `${q.id} option ${i}`));
  }
});

test('no question asks a child about her own experiences', () => {
  const personal = /\b(has anyone ever|have you ever|did someone|has someone)\b/i;
  for (const q of QUIZ) assert.ok(!personal.test(q.question.English), q.id);
});

test('every band explains every region, with safe and unsafe examples, in three scripts', () => {
  for (const band of BANDS) {
    for (const region of REGIONS) {
      const lesson = REGION_LESSONS[band][region.id];
      assert.ok(lesson, `${band} ${region.id}`);
      assert.ok(lesson.safe.length >= 2 && lesson.unsafe.length >= 2, `${band} ${region.id}`);
      checkText(lesson.about, `${band} ${region.id} about`);
      [...lesson.safe, ...lesson.unsafe].forEach((t, i) => checkText(t, `${band} ${region.id} ${i}`));
    }
    const b = BAND_LESSONS[band];
    [b.title, b.welcome, b.privateRule, b.careNote, ...b.unsafeSigns, ...b.feelings, ...b.whatToDo, ...b.whoToTell].forEach((t, i) =>
      checkText(t, `${band} band ${i}`)
    );
    b.focus.forEach((f, i) => {
      checkText(f.title, `${band} focus ${i}`);
      checkText(f.text, `${band} focus ${i}`);
    });
  }
  REGIONS.forEach((r) => {
    checkText(r.label, r.id);
    checkText(SIMPLE_LABELS[r.id], `${r.id} simple`);
  });
  checkText(REMEMBER, 'remember');
});

test('explanations differ between bands', () => {
  for (const region of REGIONS) {
    const abouts = BANDS.map((b) => REGION_LESSONS[b][region.id].about.English);
    assert.equal(new Set(abouts).size, BANDS.length, region.id);
  }
  assert.equal(new Set(BANDS.map((b) => BAND_LESSONS[b].welcome.English)).size, BANDS.length);
});

test('private regions are the swimsuit areas and every region shows on a view', () => {
  assert.deepEqual(REGIONS.filter((r) => r.private).map((r) => r.id).sort(), ['bottom', 'chest', 'private_front']);
  assert.ok(REGIONS.every((r) => r.views.length > 0));
  assert.ok(REGIONS.some((r) => r.views.includes('back')));
});

test('each class has its own model, matched to its band', () => {
  assert.equal(CLASS_MODELS.length, 10);
  const looks = CLASS_MODELS.map((m) => `${m.outfit}|${m.hair}|${m.colors.top}|${m.colors.bottom}|${m.height}`);
  assert.equal(new Set(looks).size, 10);
  for (let c = 1; c <= 10; c++) {
    const m = modelForClass(c);
    assert.equal(m.classNum, c);
    assert.equal(m.band, bandForClass(c));
  }
  assert.equal(modelForClass(1).labelDetail, 'simple');
  assert.ok(modelForClass(1).hotspotMin > modelForClass(10).hotspotMin);
});

test('screen strings are in three scripts with the same placeholders', () => {
  for (const [key, t] of Object.entries(BS_STRINGS)) checkText(t, key);
});

test('scoring counts only valid answers for the class', () => {
  const qs = quizForClass(4);
  const all = Object.fromEntries(qs.map((q) => [q.id, q.answer]));
  assert.equal(scoreQuiz(4, all).correct, 10);
  assert.equal(scoreQuiz(4, {}).correct, 0);
  assert.equal(scoreQuiz(4, null).correct, 0);
  assert.equal(scoreQuiz(4, [1, 2, 3]).correct, 0);
  const wrong = Object.fromEntries(qs.map((q) => [q.id, (q.answer + 1) % q.options.length]));
  assert.equal(scoreQuiz(4, wrong).correct, 0);
  const junk = { [qs[0].id]: 99, [qs[1].id]: '1', [qs[2].id]: qs[2].answer, 'bs-c5-q01': 0 };
  const s = scoreQuiz(4, junk);
  assert.equal(s.correct, 1);
  assert.equal(s.results[0].chosen, null);
  assert.equal(s.results[1].chosen, null);
  // Another class's answers never count.
  assert.equal(scoreQuiz(5, all).correct, 0);
});

test('class numbers come only from Class 1-10 labels', () => {
  assert.equal(classNumOf('Class 7'), 7);
  assert.equal(classNumOf('Class 10'), 10);
  assert.equal(classNumOf('Class 11'), null);
  assert.equal(classNumOf(''), null);
  assert.equal(classNumOf(undefined), null);
});

test('progress keeps only lesson and scores, and gives stars once per class', async () => {
  const { currentProgress, markLessonDone, recordQuiz } = await import('./progress');
  const now = new Date('2026-12-07T10:00:00Z');
  let p = currentProgress(null, 3, now);
  assert.equal(p.lessonDoneAt, null);
  p = markLessonDone(p, now);
  assert.ok(p.lessonDoneAt);
  const first = recordQuiz(p, 6, now);
  assert.equal(first.starsAdded, 5);
  assert.equal(first.progress.quiz.bestScore, 6);
  const second = recordQuiz(first.progress, 9, now);
  assert.equal(second.starsAdded, 0);
  assert.equal(second.progress.quiz.bestScore, 9);
  assert.equal(second.progress.quiz.lastScore, 9);
  assert.equal(second.progress.quiz.attempts, 2);
  const third = recordQuiz(second.progress, 4, now);
  assert.equal(third.progress.quiz.bestScore, 9);
  assert.equal(recordQuiz(p, 99, now).progress.quiz.lastScore, 10);
  // Only these keys: nothing about answers or body regions.
  assert.deepEqual(Object.keys(third.progress).sort(), ['classNum', 'contentVersion', 'lessonDoneAt', 'quiz', 'updatedAt']);
  assert.deepEqual(Object.keys(third.progress.quiz).sort(), ['attempts', 'bestScore', 'completedAt', 'lastScore', 'starsGiven']);
  // Moving up a class starts fresh (new questions, new stars); same class keeps stars given.
  const moved = currentProgress(third.progress, 4, now);
  assert.equal(moved.quiz.attempts, 0);
  assert.equal(moved.quiz.starsGiven, false);
  assert.equal(currentProgress({ ...third.progress, contentVersion: 0 }, 3, now).quiz.starsGiven, true);
});

import { bodyGeometry, regionAt, regionZones } from './bodyGeometry';

test('touching the model: every part is found where it is drawn, in every class and view', () => {
  for (const m of CLASS_MODELS) {
    const g = bodyGeometry(m);
    for (const view of ['front', 'back'] as const) {
      const parts = REGIONS.filter((r) => r.views.includes(view) && m.regions.includes(r.id));
      for (const r of parts) {
        const { center } = regionZones(m, view, r.id);
        assert.equal(regionAt(m, view, center.x, center.y), r.id, `class ${m.classNum} ${view} ${r.id}`);
      }
      // concrete points on the drawing
      assert.equal(regionAt(m, view, g.cx, g.headCy), 'head_face');
      assert.equal(regionAt(m, view, g.cx + g.armX + 1.5, g.handY), 'arms_hands');
      assert.equal(regionAt(m, view, g.cx - g.armX - 1.5, g.handY), 'arms_hands');
      assert.equal(regionAt(m, view, g.cx, (g.privateTop + g.privateBottom) / 2), view === 'front' ? 'private_front' : 'bottom');
      assert.equal(regionAt(m, view, g.cx - g.hipW * 0.6, g.footY - 6), 'legs_feet');
      assert.equal(regionAt(m, view, g.cx, g.shoulderY + 3), view === 'front' ? 'chest' : 'back');
      // off the girl: corners, above the hair, beside the body
      for (const [x, y] of [[2, 2], [198, 298], [g.cx, g.top - g.headR - 4], [4, g.hipY], [196, g.shoulderY + 10]]) {
        assert.equal(regionAt(m, view, x, y), null, `class ${m.classNum} ${view} (${x},${y})`);
      }
      // front-only and back-only parts never come back in the other view
      for (let y = 0; y <= 300; y += 2) {
        for (let x = 0; x <= 200; x += 2) {
          const id = regionAt(m, view, x, y);
          if (id) assert.ok(REGIONS.find((r) => r.id === id)!.views.includes(view), `${id} in ${view}`);
        }
      }
    }
  }
});

test('3D trunk bands: continuous, private band between privateTop and privateBottom, every class', async () => {
  const { trunkBands, bodyGeometry } = await import('./bodyGeometry');
  for (const m of CLASS_MODELS) {
    const bands = trunkBands(m);
    const g = bodyGeometry(m);
    assert.equal(bands[0].y1, g.shoulderY);
    for (let i = 1; i < bands.length; i++) assert.equal(bands[i].y1, bands[i - 1].y2, `class ${m.classNum} band ${i} joins`);
    const priv = bands.find((b) => b.front === 'private_front')!;
    assert.equal(priv.back, 'bottom');
    assert.equal(priv.y1, g.privateTop);
    assert.equal(priv.y2, g.privateBottom);
    assert.ok(bands.every((b) => b.y2 > b.y1));
    assert.deepEqual(bands.slice(0, 2).map((b) => b.back), ['back', 'back']);
    assert.equal(bands[bands.length - 1].y2, Math.max(g.hem, g.privateBottom));
  }
});
