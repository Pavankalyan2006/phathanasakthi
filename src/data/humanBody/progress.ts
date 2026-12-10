// Pure progress & reward calculation engine for Human Body Explorer.
// Rules:
// - Simply opening a 3D model or visiting a section NEVER awards mastery or stars.
// - Completing a section lesson awards +2 stars ONCE per section (idempotent).
// - Passing a 10-question quiz (>= 6/10) awards +5 stars ONCE per category (idempotent).
// - Retrying quizzes updates bestScore/lastScore and appends to attempt history without erasing earlier attempts.

import { EXTERNAL_BODY_PARTS } from './externalParts';
import { INTERNAL_ORGANS } from './organs';
import { SKELETON_MUSCLE_ITEMS } from './skeletonMuscles';
import { BODY_SYSTEMS } from './systems';
import { FIVE_SENSES, HEALTH_TOPICS } from './sensesAndHealth';
import {
  CONTENT_VERSION,
  SECTION_IDS,
  type BodySystemId,
  type CategoryQuizSummary,
  type HumanBodyProgress,
  type QuizAttemptRecord,
  type SectionId,
} from './types';

export const LESSON_REWARD_STARS = 2;
export const QUIZ_REWARD_STARS = 5;
export const QUIZ_PASS_SCORE = 6;

function emptyQuizSummary(): CategoryQuizSummary {
  return {
    attempts: 0,
    bestScore: null,
    lastScore: null,
    rewarded: false,
    completedAt: null,
  };
}

export function emptyProgress(classNum: number): HumanBodyProgress {
  return {
    classNum: Math.min(10, Math.max(1, Number(classNum) || 1)),
    sectionsVisited: [],
    partsStudied: [],
    organsLearned: [],
    systemsCompleted: [],
    sensesCompleted: [],
    healthTopicsRead: [],
    activitiesCompleted: [],
    lessonsRewarded: [],
    quizzes: {
      external: emptyQuizSummary(),
      organs: emptyQuizSummary(),
      skeleton: emptyQuizSummary(),
      systems: emptyQuizSummary(),
      senses: emptyQuizSummary(),
      health: emptyQuizSummary(),
    },
    history: [],
    contentVersion: CONTENT_VERSION,
    updatedAt: new Date().toISOString(),
  };
}

function uniq<T>(arr: T[]): T[] {
  return Array.from(new Set(arr));
}

export function mergeProgress(
  stored: Partial<HumanBodyProgress> | null | undefined,
  classNum: number
): HumanBodyProgress {
  const base = emptyProgress(classNum);
  if (!stored || typeof stored !== 'object') return base;

  const quizzes = { ...base.quizzes };
  for (const sec of SECTION_IDS) {
    const q = stored.quizzes?.[sec];
    if (q) {
      quizzes[sec] = {
        attempts: Number(q.attempts) || 0,
        bestScore: typeof q.bestScore === 'number' ? q.bestScore : null,
        lastScore: typeof q.lastScore === 'number' ? q.lastScore : null,
        rewarded: Boolean(q.rewarded),
        completedAt: q.completedAt || null,
      };
    }
  }

  return {
    classNum: Number(classNum) || Number(stored.classNum) || 1,
    sectionsVisited: uniq(Array.isArray(stored.sectionsVisited) ? stored.sectionsVisited : []),
    partsStudied: uniq(Array.isArray(stored.partsStudied) ? stored.partsStudied : []),
    organsLearned: uniq(Array.isArray(stored.organsLearned) ? stored.organsLearned : []),
    systemsCompleted: uniq(Array.isArray(stored.systemsCompleted) ? stored.systemsCompleted : []),
    sensesCompleted: uniq(Array.isArray(stored.sensesCompleted) ? stored.sensesCompleted : []),
    healthTopicsRead: uniq(Array.isArray(stored.healthTopicsRead) ? stored.healthTopicsRead : []),
    activitiesCompleted: uniq(Array.isArray(stored.activitiesCompleted) ? stored.activitiesCompleted : []),
    lessonsRewarded: uniq(Array.isArray(stored.lessonsRewarded) ? stored.lessonsRewarded : []),
    quizzes,
    history: Array.isArray(stored.history) ? stored.history.slice(0, 80) : [],
    contentVersion: stored.contentVersion || CONTENT_VERSION,
    updatedAt: stored.updatedAt || base.updatedAt,
  };
}

export function recordSectionVisited(progress: HumanBodyProgress, section: SectionId): HumanBodyProgress {
  if (progress.sectionsVisited.includes(section)) return progress;
  return {
    ...progress,
    sectionsVisited: uniq([...progress.sectionsVisited, section]),
    updatedAt: new Date().toISOString(),
  };
}

export function recordStudyItem(
  progress: HumanBodyProgress,
  section: SectionId,
  itemId: string
): HumanBodyProgress {
  const next = recordSectionVisited(progress, section);
  if (section === 'external') {
    if (next.partsStudied.includes(itemId)) return next;
    return { ...next, partsStudied: uniq([...next.partsStudied, itemId]), updatedAt: new Date().toISOString() };
  }
  if (section === 'organs') {
    if (next.organsLearned.includes(itemId)) return next;
    return { ...next, organsLearned: uniq([...next.organsLearned, itemId]), updatedAt: new Date().toISOString() };
  }
  if (section === 'skeleton') {
    const key = `skeleton:${itemId}`;
    if (next.activitiesCompleted.includes(key)) return next;
    return {
      ...next,
      activitiesCompleted: uniq([...next.activitiesCompleted, key]),
      updatedAt: new Date().toISOString(),
    };
  }
  if (section === 'systems') {
    const sysId = itemId as BodySystemId;
    if (next.systemsCompleted.includes(sysId)) return next;
    return {
      ...next,
      systemsCompleted: uniq([...next.systemsCompleted, sysId]),
      updatedAt: new Date().toISOString(),
    };
  }
  if (section === 'senses') {
    if (next.sensesCompleted.includes(itemId)) return next;
    return { ...next, sensesCompleted: uniq([...next.sensesCompleted, itemId]), updatedAt: new Date().toISOString() };
  }
  if (section === 'health') {
    if (next.healthTopicsRead.includes(itemId)) return next;
    return {
      ...next,
      healthTopicsRead: uniq([...next.healthTopicsRead, itemId]),
      updatedAt: new Date().toISOString(),
    };
  }
  return next;
}

export function recordActivityCompleted(
  progress: HumanBodyProgress,
  activityId: string
): HumanBodyProgress {
  if (progress.activitiesCompleted.includes(activityId)) return progress;
  return {
    ...progress,
    activitiesCompleted: uniq([...progress.activitiesCompleted, activityId]),
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Marks a section's core lesson complete and computes idempotent star award.
 * Requires at least 2 studied items in that section so simply opening a section cannot farm rewards.
 */
export function recordSectionLessonComplete(
  progress: HumanBodyProgress,
  section: SectionId
): { progress: HumanBodyProgress; starsAwarded: number; eligible: boolean } {
  const count = studiedCountForSection(progress, section);
  if (count < 2) {
    return { progress, starsAwarded: 0, eligible: false };
  }
  if (progress.lessonsRewarded.includes(section)) {
    return { progress, starsAwarded: 0, eligible: true };
  }
  const updated: HumanBodyProgress = {
    ...progress,
    sectionsVisited: uniq([...progress.sectionsVisited, section]),
    lessonsRewarded: uniq([...progress.lessonsRewarded, section]),
    updatedAt: new Date().toISOString(),
  };
  return { progress: updated, starsAwarded: LESSON_REWARD_STARS, eligible: true };
}

/**
 * Records a completed 10-question quiz attempt, preserving full attempt history.
 * Awards QUIZ_REWARD_STARS at most once per category when score >= QUIZ_PASS_SCORE.
 */
export function recordQuizResult(
  progress: HumanBodyProgress,
  attempt: Omit<QuizAttemptRecord, 'id' | 'percentage' | 'version' | 'completedAt'> & {
    id?: string;
    completedAt?: string;
  }
): { progress: HumanBodyProgress; starsAwarded: number; record: QuizAttemptRecord } {
  const total = Math.max(1, attempt.total);
  const score = Math.max(0, Math.min(total, attempt.score));
  const percentage = Math.round((score / total) * 100);
  const completedAt = attempt.completedAt || new Date().toISOString();
  const record: QuizAttemptRecord = {
    id: attempt.id || `hbq_${attempt.category}_${Date.now()}_${progress.history.length + 1}`,
    category: attempt.category,
    classNum: attempt.classNum,
    score,
    total,
    percentage,
    version: CONTENT_VERSION,
    questionIds: attempt.questionIds,
    completedAt,
  };

  const prev = progress.quizzes[attempt.category] || emptyQuizSummary();
  const passed = score >= QUIZ_PASS_SCORE;
  const shouldReward = passed && !prev.rewarded;

  const updatedSummary: CategoryQuizSummary = {
    attempts: prev.attempts + 1,
    bestScore: prev.bestScore === null ? score : Math.max(prev.bestScore, score),
    lastScore: score,
    rewarded: prev.rewarded || shouldReward,
    completedAt,
  };

  const next: HumanBodyProgress = {
    ...progress,
    sectionsVisited: uniq([...progress.sectionsVisited, attempt.category]),
    quizzes: {
      ...progress.quizzes,
      [attempt.category]: updatedSummary,
    },
    history: [record, ...progress.history].slice(0, 80),
    updatedAt: completedAt,
  };

  return {
    progress: next,
    starsAwarded: shouldReward ? QUIZ_REWARD_STARS : 0,
    record,
  };
}

export function studiedCountForSection(progress: HumanBodyProgress, section: SectionId): number {
  switch (section) {
    case 'external':
      return progress.partsStudied.length;
    case 'organs':
      return progress.organsLearned.length;
    case 'skeleton':
      return progress.activitiesCompleted.filter((k) => k.startsWith('skeleton:')).length;
    case 'systems':
      return progress.systemsCompleted.length;
    case 'senses':
      return progress.sensesCompleted.length;
    case 'health':
      return progress.healthTopicsRead.length;
  }
}

export function totalItemsForSection(section: SectionId): number {
  switch (section) {
    case 'external':
      return EXTERNAL_BODY_PARTS.length;
    case 'organs':
      return INTERNAL_ORGANS.length;
    case 'skeleton':
      return SKELETON_MUSCLE_ITEMS.length;
    case 'systems':
      return BODY_SYSTEMS.length;
    case 'senses':
      return FIVE_SENSES.length;
    case 'health':
      return HEALTH_TOPICS.length;
  }
}

export function sectionPercent(progress: HumanBodyProgress, section: SectionId): number {
  const total = totalItemsForSection(section);
  const studied = Math.min(total, studiedCountForSection(progress, section));
  const studyShare = total > 0 ? (studied / total) * 70 : 0;
  const quizBest = progress.quizzes[section]?.bestScore ?? 0;
  const quizShare = Math.min(10, quizBest) * 3; // 30% weight for quiz mastery
  return Math.min(100, Math.round(studyShare + quizShare));
}

export function overallSummary(progress: HumanBodyProgress): {
  overallPercent: number;
  sectionsCompleted: number;
  quizzesPassed: number;
  partsStudiedCount: number;
  organsLearnedCount: number;
  systemsCompletedCount: number;
  averageQuizPercent: number | null;
} {
  const percents = SECTION_IDS.map((s) => sectionPercent(progress, s));
  const overallPercent = Math.round(percents.reduce((a, b) => a + b, 0) / SECTION_IDS.length);
  const sectionsCompleted = SECTION_IDS.filter(
    (s) => progress.lessonsRewarded.includes(s) || sectionPercent(progress, s) >= 70
  ).length;
  const quizzesPassed = SECTION_IDS.filter((s) => (progress.quizzes[s]?.bestScore ?? 0) >= QUIZ_PASS_SCORE).length;

  const quizScores = SECTION_IDS.map((s) => progress.quizzes[s]?.bestScore).filter(
    (v): v is number => typeof v === 'number'
  );
  const averageQuizPercent =
    quizScores.length > 0
      ? Math.round((quizScores.reduce((a, b) => a + b, 0) / (quizScores.length * 10)) * 100)
      : null;

  return {
    overallPercent,
    sectionsCompleted,
    quizzesPassed,
    partsStudiedCount: progress.partsStudied.length,
    organsLearnedCount: progress.organsLearned.length,
    systemsCompletedCount: progress.systemsCompleted.length,
    averageQuizPercent,
  };
}
