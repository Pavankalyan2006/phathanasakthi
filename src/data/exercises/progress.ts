// Progress rules shared by the browser and the server (unit tested).
// Watching is not doing: an episode is only "practice completed" when the
// child ticks the practice checklist at the end, and "teacher verified" when a
// teacher has seen them do it. Percentages say which of these they count.
import { EPISODES_PER_CLASS, LEVEL_RANGES } from './catalogue';

/** Beginner episodes per class and module (episodes 1-17). */
const BEGINNER_EPISODES = LEVEL_RANGES.beginner[1] - LEVEL_RANGES.beginner[0] + 1;
import {
  EpisodeProgress,
  ExerciseEpisode,
  ExerciseLevel,
  ExerciseModule,
  L,
  ProgressStatus,
  Suitability,
  Text,
} from './types';

export const STATUS_RANK: Record<ProgressStatus, number> = {
  not_started: 0,
  in_progress: 1,
  viewed: 2,
  practice_completed: 3,
  teacher_verified: 4,
};
export const isPracticed = (s: ProgressStatus | undefined) => STATUS_RANK[s || 'not_started'] >= STATUS_RANK.practice_completed;

/** A status only ever moves forward (revisiting never undoes a completion). */
export const laterStatus = (a: ProgressStatus | undefined, b: ProgressStatus | undefined): ProgressStatus =>
  STATUS_RANK[a || 'not_started'] >= STATUS_RANK[b || 'not_started'] ? a || 'not_started' : b || 'not_started';

/** Beginner episodes a child must have practised to open Intermediate by themself. */
export const OPEN_INTERMEDIATE_AFTER = 5;
/** Intermediate episodes needed (as well as a teacher's OK) for Advanced. */
export const OPEN_ADVANCED_AFTER = 5;

export type LevelAccess = { open: boolean; reason: 'open' | 'practise_more' | 'teacher' };

/**
 * Who may start which level:
 *  - Beginner: always.
 *  - Intermediate: after 5 Beginner episodes are practised, or when a teacher opens it.
 *  - Advanced: only when a teacher has marked the child suitable for it
 *    (never just from watching), and after 5 Intermediate episodes are practised.
 */
export function levelAccess(
  module: ExerciseModule,
  level: ExerciseLevel,
  episodes: ExerciseEpisode[],
  progress: Record<string, Pick<EpisodeProgress, 'status'> | undefined>,
  suitability: Suitability | undefined,
): LevelAccess {
  if (level === 'beginner') return { open: true, reason: 'open' };
  const opened = suitability?.[module] || [];
  const practisedIn = (lv: ExerciseLevel) =>
    episodes.filter((e) => e.module === module && e.level === lv && isPracticed(progress[e.id]?.status)).length;
  if (level === 'intermediate') {
    if (opened.includes('intermediate') || opened.includes('advanced')) return { open: true, reason: 'open' };
    return practisedIn('beginner') >= OPEN_INTERMEDIATE_AFTER ? { open: true, reason: 'open' } : { open: false, reason: 'practise_more' };
  }
  if (!opened.includes('advanced')) return { open: false, reason: 'teacher' };
  return practisedIn('intermediate') >= OPEN_ADVANCED_AFTER ? { open: true, reason: 'open' } : { open: false, reason: 'practise_more' };
}

export interface ModuleSummary {
  total: number;
  started: number;
  inProgress: number;
  viewed: number;
  practiced: number;
  verified: number;
  remaining: number;
  /** Practised (incl. verified) out of the class's 50 episodes, 0-100. */
  percentPracticed: number;
  currentLevel: ExerciseLevel;
  lastActivityAt: string | null;
}

/** Counts for one child, one module, against that class's 50-episode catalogue. */
export function moduleSummary(episodes: ExerciseEpisode[], progress: Record<string, EpisodeProgress | undefined>): ModuleSummary {
  let inProgress = 0;
  let viewed = 0;
  let practiced = 0;
  let verified = 0;
  let last: string | null = null;
  for (const e of episodes) {
    const p = progress[e.id];
    if (!p) continue;
    if (p.updatedAt && (!last || p.updatedAt > last)) last = p.updatedAt;
    if (p.status === 'in_progress') inProgress++;
    else if (p.status === 'viewed') viewed++;
    if (isPracticed(p.status)) practiced++;
    if (p.status === 'teacher_verified') verified++;
  }
  const total = episodes.length || EPISODES_PER_CLASS;
  return {
    total,
    started: inProgress + viewed + practiced,
    inProgress,
    viewed,
    practiced,
    verified,
    remaining: total - practiced,
    percentPracticed: Math.round((practiced / total) * 100),
    currentLevel: currentLevel(episodes, progress),
    lastActivityAt: last,
  };
}

/** The level a child is working in: the first with unpractised episodes. */
export function currentLevel(episodes: ExerciseEpisode[], progress: Record<string, Pick<EpisodeProgress, 'status'> | undefined>): ExerciseLevel {
  for (const level of ['beginner', 'intermediate', 'advanced'] as ExerciseLevel[]) {
    const inLevel = episodes.filter((e) => e.level === level);
    if (inLevel.some((e) => !isPracticed(progress[e.id]?.status))) return level;
  }
  return 'advanced';
}

/** Where to continue: an unfinished episode first, else the first open one not practised. */
export function nextEpisode(
  episodes: ExerciseEpisode[],
  progress: Record<string, EpisodeProgress | undefined>,
  suitability: Suitability | undefined,
): ExerciseEpisode | null {
  const unfinished = episodes
    .filter((e) => progress[e.id] && !isPracticed(progress[e.id]!.status))
    .sort((a, b) => String(progress[b.id]?.updatedAt || '').localeCompare(String(progress[a.id]?.updatedAt || '')));
  const isOpen = (e: ExerciseEpisode) => levelAccess(e.module, e.level, episodes, progress, suitability).open;
  return unfinished.find(isOpen) || episodes.find((e) => isOpen(e) && !isPracticed(progress[e.id]?.status)) || null;
}

export const levelRangeLabel = (level: ExerciseLevel) => `${LEVEL_RANGES[level][0]}–${LEVEL_RANGES[level][1]}`;

/* ---------- learning badges (not belts, ranks or certificates) ---------- */

export type BadgeId = 'first_step' | 'yoga_explorer' | 'karate_beginner' | 'consistent_learner' | 'healthy_habits' | 'teacher_seen';

export interface BadgeInfo {
  id: BadgeId;
  icon: string;
  name: Text;
  how: Text;
}

export const BADGES: BadgeInfo[] = [
  {
    id: 'first_step',
    icon: '🌱',
    name: L('First Lesson Completed', 'మొదటి పాఠం పూర్తి', 'पहला पाठ पूरा'),
    how: L('Practise any one episode.', 'ఏదైనా ఒక ఎపిసోడ్ సాధన చేయండి.', 'कोई भी एक एपिसोड का अभ्यास करो।'),
  },
  {
    id: 'yoga_explorer',
    icon: '🧘',
    name: L('Yoga Explorer', 'యోగా అన్వేషకులు', 'योग खोजी'),
    how: L('Practise 5 Yoga episodes.', '5 యోగా ఎపిసోడ్‌లు సాధన చేయండి.', '5 योग एपिसोड का अभ्यास करो।'),
  },
  {
    id: 'karate_beginner',
    icon: '🥋',
    name: L('Karate Beginner', 'కరాటే ప్రారంభకులు', 'कराटे शुरुआती'),
    how: L(`Practise all ${BEGINNER_EPISODES} Karate Beginner episodes.`, `అన్ని ${BEGINNER_EPISODES} కరాటే బిగినర్ ఎపిసోడ్‌లు సాధన చేయండి.`, `सभी ${BEGINNER_EPISODES} कराटे बिगिनर एपिसोड का अभ्यास करो।`),
  },
  {
    id: 'consistent_learner',
    icon: '📅',
    name: L('Consistent Learner', 'క్రమం తప్పని అభ్యాసకులు', 'नियमित अभ्यासी'),
    how: L('Practise on 5 different days.', '5 వేర్వేరు రోజుల్లో సాధన చేయండి.', '5 अलग-अलग दिन अभ्यास करो।'),
  },
  {
    id: 'healthy_habits',
    icon: '🏆',
    name: L('Healthy Habits Champion', 'ఆరోగ్య అలవాట్ల ఛాంపియన్', 'अच्छी आदतों का चैंपियन'),
    how: L('Practise 10 Yoga and 10 Karate episodes.', '10 యోగా, 10 కరాటే ఎపిసోడ్‌లు సాధన చేయండి.', '10 योग और 10 कराटे एपिसोड का अभ्यास करो।'),
  },
  {
    id: 'teacher_seen',
    icon: '✅',
    name: L('Teacher Checked', 'ఉపాధ్యాయులు చూశారు', 'शिक्षक ने देखा'),
    how: L('Have a teacher verify one of your practices.', 'మీ సాధనలో ఒకదాన్ని ఉపాధ్యాయులు ధృవీకరించాలి.', 'तुम्हारे किसी एक अभ्यास की शिक्षक पुष्टि करें।'),
  },
];

/**
 * Badges earned, worked out from progress each time (so a badge can never be
 * given twice). `days` = the distinct days the child practised.
 */
export function earnedBadges(progress: EpisodeProgress[], days: string[]): BadgeId[] {
  // One entry per episode: a repeated record never counts twice.
  const byEpisode = new Map<string, EpisodeProgress>();
  for (const p of progress) if (isPracticed(p.status)) byEpisode.set(p.episodeId, p);
  const practised = [...byEpisode.values()];
  const yoga = practised.filter((p) => p.module === 'yoga').length;
  const karate = practised.filter((p) => p.module === 'karate');
  const out: BadgeId[] = [];
  if (practised.length >= 1) out.push('first_step');
  if (yoga >= 5) out.push('yoga_explorer');
  if (karate.filter((p) => p.level === 'beginner').length >= BEGINNER_EPISODES) out.push('karate_beginner');
  if (new Set(days).size >= 5) out.push('consistent_learner');
  if (yoga >= 10 && karate.length >= 10) out.push('healthy_habits');
  if (progress.some((p) => p.status === 'teacher_verified')) out.push('teacher_seen');
  return out;
}

/** Stars for an episode: given once, the first time it is practised. */
export const STARS_FOR_PRACTICE = 3;
