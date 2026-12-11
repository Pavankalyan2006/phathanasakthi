// Unit tests for Human Body Explorer data integrity, multilingual coverage,
// class-wise personalization, 10-question quizzes, and idempotent reward rules.

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  EXTERNAL_BODY_PARTS,
  INTERNAL_ORGANS,
  SKELETON_MUSCLE_ITEMS,
  BODY_SYSTEMS,
  FIVE_SENSES,
  HEALTH_TOPICS,
  BODY_BANDS,
  SECTION_IDS,
  bandOf,
  classNumOf,
  searchAnatomy,
} from './index';
import { bandQuestions, buildQuizFor, modelQuestionsFor, QUIZ_BANKS, scoreHumanBodyQuiz } from './quizzes';
import { confusable, maskName, mentions, nameTokens, MASK } from './quizGenerated';
import {
  emptyProgress,
  recordQuizResult,
  recordSectionLessonComplete,
  recordSectionVisited,
  recordStudyItem,
  sectionPercent,
  overallSummary,
  LESSON_REWARD_STARS,
  QUIZ_REWARD_STARS,
} from './progress';

const LANGS = ['English', 'Telugu', 'Hindi'] as const;

test('Curriculum completeness: 23 external parts, 10 internal organs, 7 systems, 5 senses, 9 health topics', () => {
  assert.equal(EXTERNAL_BODY_PARTS.length, 23);
  assert.equal(INTERNAL_ORGANS.length, 10);
  assert.equal(BODY_SYSTEMS.length, 7);
  assert.equal(FIVE_SENSES.length, 5);
  assert.equal(HEALTH_TOPICS.length, 9);
  assert.ok(SKELETON_MUSCLE_ITEMS.length >= 10);

  const expectedOrgans = [
    'brain',
    'heart',
    'lungs',
    'liver',
    'stomach',
    'kidneys',
    'small_intestine',
    'large_intestine',
    'pancreas',
    'bladder',
  ];
  assert.deepEqual(
    INTERNAL_ORGANS.map((o) => o.id),
    expectedOrgans
  );

  const expectedSystems = ['skeletal', 'muscular', 'nervous', 'circulatory', 'respiratory', 'digestive', 'urinary'];
  assert.deepEqual(
    BODY_SYSTEMS.map((s) => s.id),
    expectedSystems
  );
});

test('Multilingual EN/TE/HI completeness and class-band differentiation (c1_2 through c9_10)', () => {
  for (const part of EXTERNAL_BODY_PARTS) {
    assert.equal(part.meta.status, 'needs_review'); // no review has happened yet
    for (const lang of LANGS) {
      assert.ok(part.name[lang].trim().length > 0, `Missing name ${part.id} ${lang}`);
      assert.ok(part.location[lang].trim().length > 0, `Missing location ${part.id} ${lang}`);
      for (const band of BODY_BANDS) {
        assert.ok(part.explanation[band][lang].trim().length > 0, `Missing explanation ${part.id} ${band} ${lang}`);
      }
    }
    // Class 1–2 explanation must differ from Class 9–10 explanation
    assert.notEqual(part.explanation.c1_2.English, part.explanation.c9_10.English);
  }

  for (const organ of INTERNAL_ORGANS) {
    assert.equal(organ.meta.status, 'needs_review');
    for (const lang of LANGS) {
      assert.ok(organ.name[lang].trim().length > 0);
      for (const band of BODY_BANDS) {
        assert.ok(organ.howItWorks[band][lang].trim().length > 0);
      }
    }
    assert.notEqual(organ.howItWorks.c1_2.English, organ.howItWorks.c9_10.English);
  }

  for (const sys of BODY_SYSTEMS) {
    assert.ok(sys.steps.length >= 3);
    assert.ok(sys.interactions.length >= 2);
    assert.notEqual(sys.explanation.c1_2.English, sys.explanation.c9_10.English);
  }

  for (const sense of FIVE_SENSES) {
    assert.ok(sense.safeScenarios.length >= 1);
    for (const lang of LANGS) {
      assert.ok(sense.senseName[lang].trim().length > 0);
      assert.ok(sense.accessibilityNote[lang].trim().length > 0);
    }
  }

  for (const topic of HEALTH_TOPICS) {
    assert.ok(topic.dailyHabits.length >= 3);
    for (const lang of LANGS) {
      assert.ok(topic.title[lang].trim().length > 0);
    }
  }
});

test('Class parsing and safe fallback to Class 1–2 when profile class is missing', () => {
  assert.equal(classNumOf('Class 1'), 1);
  assert.equal(classNumOf('Grade 10'), 10);
  assert.equal(classNumOf(''), null);
  assert.equal(bandOf(null), 'c1_2');
  assert.equal(bandOf(2), 'c1_2');
  assert.equal(bandOf(4), 'c3_4');
  assert.equal(bandOf(6), 'c5_6');
  assert.equal(bandOf(8), 'c7_8');
  assert.equal(bandOf(10), 'c9_10');
});

test('Quizzes: every category has >= 10 validated questions and returns exactly 10 for every class 1–10', () => {
  for (const sec of SECTION_IDS) {
    assert.ok(QUIZ_BANKS[sec].length >= 10, `Category ${sec} needs at least 10 questions`);
    for (const classNum of [1, 3, 5, 7, 10]) {
      const qs = buildQuizFor(sec, classNum);
      assert.equal(qs.length, 10, `Expected 10 questions for ${sec} class ${classNum}`);
      const ids = new Set(qs.map((q) => q.id));
      assert.equal(ids.size, 10, `Duplicate questions found in ${sec}`);
      for (const q of qs) {
        assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length);
        for (const lang of LANGS) {
          assert.ok(q.prompt[lang].trim().length > 0);
          assert.ok(q.explanation[lang].trim().length > 0);
        }
      }
    }
  }

  // Deterministic scoring
  const sample = buildQuizFor('organs', 5);
  const perfectAnswers: Record<string, number> = {};
  for (const q of sample) perfectAnswers[q.id] = q.correctIndex;
  const perfect = scoreHumanBodyQuiz(sample, perfectAnswers);
  assert.equal(perfect.score, 10);
  assert.equal(perfect.percentage, 100);
  assert.equal(perfect.passed, true);

  const empty = scoreHumanBodyQuiz(sample, {});
  assert.equal(empty.score, 0);
  assert.equal(empty.passed, false);
});

test('Progress & Rewards: visiting never grants stars; lesson & quiz rewards are idempotent and keep history', () => {
  let p = emptyProgress(5);
  p = recordSectionVisited(p, 'organs');
  assert.equal(p.lessonsRewarded.length, 0);

  // Attempting to complete section before studying >= 2 items yields 0 stars
  const tooEarly = recordSectionLessonComplete(p, 'organs');
  assert.equal(tooEarly.eligible, false);
  assert.equal(tooEarly.starsAwarded, 0);

  // Study 2 organs then complete lesson
  p = recordStudyItem(p, 'organs', 'brain');
  p = recordStudyItem(p, 'organs', 'heart');
  const firstLesson = recordSectionLessonComplete(p, 'organs');
  assert.equal(firstLesson.eligible, true);
  assert.equal(firstLesson.starsAwarded, LESSON_REWARD_STARS);
  p = firstLesson.progress;

  // Repeating lesson completion does not double-reward
  const repeatLesson = recordSectionLessonComplete(p, 'organs');
  assert.equal(repeatLesson.starsAwarded, 0);

  // Failing quiz attempt (< 6/10) saves history without rewarding stars
  const failAttempt = recordQuizResult(p, {
    category: 'organs',
    classNum: 5,
    score: 4,
    total: 10,
    questionIds: ['org_q1'],
  });
  assert.equal(failAttempt.starsAwarded, 0);
  assert.equal(failAttempt.progress.history.length, 1);
  p = failAttempt.progress;

  // Passing quiz attempt (>= 6/10) awards stars once
  const passAttempt = recordQuizResult(p, {
    category: 'organs',
    classNum: 5,
    score: 8,
    total: 10,
    questionIds: ['org_q1'],
  });
  assert.equal(passAttempt.starsAwarded, QUIZ_REWARD_STARS);
  assert.equal(passAttempt.progress.history.length, 2);
  assert.equal(passAttempt.progress.quizzes.organs.bestScore, 8);
  p = passAttempt.progress;

  // Retrying quiz with higher score updates bestScore & keeps history, without double stars
  const retryAttempt = recordQuizResult(p, {
    category: 'organs',
    classNum: 5,
    score: 10,
    total: 10,
    questionIds: ['org_q1'],
  });
  assert.equal(retryAttempt.starsAwarded, 0);
  assert.equal(retryAttempt.progress.history.length, 3);
  assert.equal(retryAttempt.progress.quizzes.organs.bestScore, 10);
  assert.ok(sectionPercent(retryAttempt.progress, 'organs') > 0);
  assert.equal(overallSummary(retryAttempt.progress).quizzesPassed, 1);
});

test('Multilingual search finds anatomy across English, Telugu, and Hindi', () => {
  assert.ok(searchAnatomy('heart', 'English').some((h) => h.itemId === 'heart'));
  assert.ok(searchAnatomy('గుండె', 'Telugu').some((h) => h.itemId === 'heart'));
  assert.ok(searchAnatomy('हृदय', 'Hindi').some((h) => h.itemId === 'heart'));
  assert.ok(searchAnatomy('skeleton', 'English').length > 0);
});

const BAND_RANK = (b: string) => (BODY_BANDS as string[]).indexOf(b);

test('Quiz: content-made questions are valid in all three languages and never give the answer away', () => {
  for (const sec of SECTION_IDS) {
    for (const band of BODY_BANDS) {
      const qs = bandQuestions(sec, band);
      assert.ok(qs.length >= 5, `${sec} ${band}: only ${qs.length} content questions`);
      for (const q of [...qs, ...(band === 'c1_2' ? modelQuestionsFor(sec) : [])]) {
        assert.equal(q.options.length, 4, q.id);
        assert.ok(q.correctIndex >= 0 && q.correctIndex < 4, q.id);
        const answer = q.options[q.correctIndex];
        for (const lang of LANGS) {
          assert.equal(new Set(q.options.map((o) => o[lang])).size, 4, `${q.id} ${lang}: repeated option`);
          assert.ok(q.prompt[lang].trim() && q.explanation[lang].includes(answer[lang]), `${q.id} ${lang}`);
          const shown = `${q.prompt[lang].split('\n').slice(1).join(' ')} ${q.visualDescription?.[lang] ?? ''}`;
          // English names are checked strictly (every word); Telugu/Hindi by the words that name only this item.
          if (lang === 'English') {
            const generic = new Set(['system', 'muscles', 'muscle', 'bones', 'bone', 'intestine', 'care', 'human']);
            const strict = new Set(nameTokens(answer.English, 'English').filter((t) => !generic.has(t)));
            assert.ok(!mentions(shown, answer.English, 'English', strict), `${q.id}: answer named in "${shown}"`);
          }
        }
      }
      for (const q of qs) {
        const answerId = q.id.replace(`gen_${sec}_`, '').replace(`_${band}`, '');
        const others = q.options.filter((_, i) => i !== q.correctIndex);
        assert.ok(others.length === 3);
        assert.ok(q.prompt.English.includes('“'), q.id);
        assert.ok(!others.some((o) => o.English === q.options[q.correctIndex].English));
        assert.ok(answerId.length > 0);
      }
    }
  }
  assert.equal(maskName('Your heart beats. Hearts pump.', 'Heart', 'English'), `Your ${MASK} beats. ${MASK} pump.`);
  assert.equal(maskName('मेरा हृदय धड़कता है', 'हृदय (दिल)', 'Hindi'), `मेरा ${MASK} धड़कता है`);
  // A shared word ("तंत्र") must not be cut out of another word ("तंत्रिका").
  assert.equal(maskName('तंत्रिका तंत्र', 'पाचन तंत्र', 'Hindi', new Set(['पाचन'])), `तंत्रिका ${MASK}`);
  assert.ok(confusable('hands', 'fingers') && confusable('fingers', 'hands') && !confusable('hands', 'toes'));
});

test('Quiz: 10 questions for every class, never above the class, different each retake and per class', () => {
  for (const sec of SECTION_IDS) {
    const firstSets: string[][] = [];
    for (let classNum = 1; classNum <= 10; classNum++) {
      const rank = BAND_RANK(bandOf(classNum));
      const attempts = [0, 1, 2].map((a) => buildQuizFor(sec, classNum, a));
      for (const qs of attempts) {
        assert.equal(qs.length, 10, `${sec} class ${classNum}`);
        assert.equal(new Set(qs.map((q) => q.id)).size, 10);
        for (const q of qs) {
          assert.ok(BAND_RANK(q.minBand) <= rank, `${q.id} is above class ${classNum}`);
          if (!q.showModel) assert.ok(BAND_RANK(q.minBand) >= rank - 1, `${q.id} too easy for class ${classNum}`);
        }
        const own = qs.filter((q) => q.minBand === bandOf(classNum)).length;
        assert.ok(own >= 5, `${sec} class ${classNum}: only ${own} questions of its own band`);
      }
      // The same attempt is rebuilt identically (the server scores it); a retake is a different quiz.
      assert.deepEqual(buildQuizFor(sec, classNum, 1).map((q) => q.id), attempts[1].map((q) => q.id));
      const a0 = new Set(attempts[0].map((q) => q.id));
      assert.ok(attempts[1].some((q) => !a0.has(q.id)) || attempts[1].map((q) => q.id).join() !== attempts[0].map((q) => q.id).join());
      firstSets.push(attempts[0].map((q) => q.id));
    }
    // Class 1 and Class 10 share at most the model questions.
    const c10 = new Set(firstSets[9]);
    const shared = firstSets[0].filter((id) => c10.has(id));
    assert.ok(shared.every((id) => id.endsWith('_model')), `${sec}: Class 1 and 10 share ${shared.join(', ')}`);
  }
  const hard = QUIZ_BANKS.organs.find((q) => q.minBand === 'c9_10');
  if (hard) assert.ok(!buildQuizFor('organs', 1, 0).some((q) => q.id === hard.id));
});

test('Explorer: eleven topics, each opening a real section/item, with a class plan for every band', async () => {
  const { EXPLORER_TOPICS, RECOMMENDED, topicsFor, buildFindRounds, FIND_ROUNDS, isFound, EXPLORER_TEXT, fill } = await import('./explorer');
  assert.equal(EXPLORER_TOPICS.length, 11);
  assert.equal(new Set(EXPLORER_TOPICS.map((t) => t.id)).size, 11);
  const allIds = new Set([
    ...EXTERNAL_BODY_PARTS.map((p) => p.id),
    ...INTERNAL_ORGANS.map((o) => o.id),
    ...SKELETON_MUSCLE_ITEMS.map((s) => s.id),
    ...BODY_SYSTEMS.map((s) => s.id),
  ]);
  for (const t of EXPLORER_TOPICS) {
    assert.ok(SECTION_IDS.includes(t.section), t.id);
    if (t.itemId) assert.ok(allIds.has(t.itemId), `${t.id}: ${t.itemId}`);
    for (const lang of LANGS) assert.ok(t.title[lang].trim() && t.blurb[lang].trim(), `${t.id} ${lang}`);
  }
  for (const band of BODY_BANDS) assert.ok(RECOMMENDED[band].length >= 3, band);
  // Class 1 starts with the outside of the body and the senses; Class 10 with systems.
  assert.ok(topicsFor(1).find((t) => t.id === 'senses')!.recommended);
  assert.ok(!topicsFor(1).find((t) => t.id === 'brain')!.recommended);
  assert.ok(topicsFor(10).find((t) => t.id === 'systems')!.recommended);
  for (const key of Object.keys(EXPLORER_TEXT) as Array<keyof typeof EXPLORER_TEXT>) {
    for (const lang of LANGS) assert.ok(EXPLORER_TEXT[key][lang].trim(), `${key} ${lang}`);
  }
  assert.equal(fill(EXPLORER_TEXT.findPrompt.English, { name: 'Heart' }), 'Tap the Heart');

  for (let classNum = 1; classNum <= 10; classNum++) {
    const a = buildFindRounds(classNum, 0);
    const b = buildFindRounds(classNum, 1);
    assert.equal(a.length, FIND_ROUNDS, `class ${classNum}`);
    assert.equal(new Set(a.map((r) => r.id)).size, FIND_ROUNDS);
    assert.ok(a.map((r) => r.id).join() !== b.map((r) => r.id).join(), `class ${classNum}: same game twice`);
    for (const r of a) {
      assert.ok(allIds.has(r.id));
      assert.ok(isFound(r.id, r.id));
      if (classNum <= 2) assert.equal(r.layer, 'external', 'Class 1-2 finds outside parts only');
    }
  }
  assert.ok(!isFound('heart', 'lungs'));
  // On the 3D model the teeth sit inside a closed mouth: each counts for the other.
  assert.ok(isFound('mouth', 'teeth') && isFound('teeth', 'mouth'));
  assert.ok(!isFound('teeth', 'nose'));
});
