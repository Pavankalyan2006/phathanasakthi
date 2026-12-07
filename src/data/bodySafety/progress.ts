// The only thing stored for My Body, My Safety: one small record per child
// (bodySafetyProgress/{studentId}). No answers, no region selections, no free
// text: whether the lesson was finished, and quiz attempts and scores.
import { BODY_SAFETY_CONTENT_VERSION, QUESTIONS_PER_CLASS } from './types';
import { BODY_SAFETY_QUIZ_STARS } from './index';

export interface BodySafetyProgress {
  classNum: number;
  contentVersion: number;
  lessonDoneAt: string | null;
  quiz: {
    attempts: number;
    lastScore: number | null;
    bestScore: number | null;
    completedAt: string | null;
    starsGiven: boolean;
  };
  updatedAt: string;
}

export const emptyProgress = (classNum: number, now = new Date()): BodySafetyProgress => ({
  classNum,
  contentVersion: BODY_SAFETY_CONTENT_VERSION,
  lessonDoneAt: null,
  quiz: { attempts: 0, lastScore: null, bestScore: null, completedAt: null, starsGiven: false },
  updatedAt: now.toISOString(),
});

/**
 * The child's record for her current class. A record from another class
 * (she moved up) or an older content version starts fresh, except that stars
 * already given for that class's quiz are not given twice for the same class.
 */
export function currentProgress(stored: Partial<BodySafetyProgress> | null | undefined, classNum: number, now = new Date()): BodySafetyProgress {
  if (!stored || stored.classNum !== classNum || stored.contentVersion !== BODY_SAFETY_CONTENT_VERSION) {
    const fresh = emptyProgress(classNum, now);
    if (stored && stored.classNum === classNum && stored.quiz?.starsGiven) fresh.quiz.starsGiven = true;
    return fresh;
  }
  const quiz = stored.quiz || emptyProgress(classNum).quiz;
  return {
    classNum,
    contentVersion: BODY_SAFETY_CONTENT_VERSION,
    lessonDoneAt: stored.lessonDoneAt || null,
    quiz: {
      attempts: Number(quiz.attempts) || 0,
      lastScore: quiz.lastScore ?? null,
      bestScore: quiz.bestScore ?? null,
      completedAt: quiz.completedAt || null,
      starsGiven: quiz.starsGiven === true,
    },
    updatedAt: stored.updatedAt || now.toISOString(),
  };
}

export function markLessonDone(p: BodySafetyProgress, now = new Date()): BodySafetyProgress {
  return { ...p, lessonDoneAt: p.lessonDoneAt || now.toISOString(), updatedAt: now.toISOString() };
}

/** A finished quiz (score computed by the server). Stars once per class, whatever the score. */
export function recordQuiz(p: BodySafetyProgress, correct: number, now = new Date()): { progress: BodySafetyProgress; starsAdded: number } {
  const score = Math.max(0, Math.min(QUESTIONS_PER_CLASS, Math.round(correct)));
  const starsAdded = p.quiz.starsGiven ? 0 : BODY_SAFETY_QUIZ_STARS;
  return {
    starsAdded,
    progress: {
      ...p,
      quiz: {
        attempts: p.quiz.attempts + 1,
        lastScore: score,
        bestScore: Math.max(p.quiz.bestScore ?? 0, score),
        completedAt: p.quiz.completedAt || now.toISOString(),
        starsGiven: true,
      },
      updatedAt: now.toISOString(),
    },
  };
}
