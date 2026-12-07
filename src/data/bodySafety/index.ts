// My Body, My Safety: lookups and quiz scoring shared by browser and server.
import { QUIZ_LOWER } from './quizLower';
import { QUIZ_UPPER } from './quizUpper';
import { QuizQuestion } from './types';

export * from './types';
export * from './regions';
export * from './bands';

export const QUIZ: QuizQuestion[] = [...QUIZ_LOWER, ...QUIZ_UPPER];

export const quizForClass = (classNum: number): QuizQuestion[] => QUIZ.filter((q) => q.classNum === classNum);

export interface QuizScore {
  total: number;
  correct: number;
  /** Per question, in order: the chosen option (or null) and whether it was right. */
  results: { id: string; chosen: number | null; right: boolean }[];
}

/**
 * Scores the answers for a class's quiz. `answers` maps question id → chosen
 * option index; anything unknown or out of range counts as unanswered.
 */
export function scoreQuiz(classNum: number, answers: unknown): QuizScore {
  const questions = quizForClass(classNum);
  const given = answers && typeof answers === 'object' && !Array.isArray(answers) ? (answers as Record<string, unknown>) : {};
  const results = questions.map((q) => {
    const raw = given[q.id];
    const chosen = Number.isInteger(raw) && (raw as number) >= 0 && (raw as number) < q.options.length ? (raw as number) : null;
    return { id: q.id, chosen, right: chosen === q.answer };
  });
  return { total: questions.length, correct: results.filter((r) => r.right).length, results };
}

/** Class number from a grade label ("Class 7" → 7), null when it is not Class 1-10. */
export function classNumOf(grade: unknown): number | null {
  const n = Number(String(grade ?? '').replace(/[^0-9]/g, ''));
  return Number.isInteger(n) && n >= 1 && n <= 10 ? n : null;
}

/** Stars for finishing the quiz the first time (the reward architecture's own currency). */
export const BODY_SAFETY_QUIZ_STARS = 5;
