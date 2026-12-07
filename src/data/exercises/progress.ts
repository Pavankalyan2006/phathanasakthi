// Progress rules shared by the browser and the server (unit tested).
// Watching is not doing: an episode is only "practice completed" when the
// child ticks the practice checklist at the end, and "teacher verified" when a
// teacher has seen them do it. Percentages say which of these they count.
// There are no levels: every episode of the child's class is open.
import { EPISODES_PER_CLASS } from './catalogue';
import { EpisodeProgress, ExerciseEpisode, L, ProgressStatus, Text } from './types';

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

export interface ModuleSummary {
  total: number;
  started: number;
  inProgress: number;
  viewed: number;
  practiced: number;
  verified: number;
  remaining: number;
  /** Practised (incl. verified) out of the class's 10 episodes, 0-100. */
  percentPracticed: number;
  lastActivityAt: string | null;
}

/** Counts for one child, one module, against that class's 10-episode catalogue. */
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
    lastActivityAt: last,
  };
}

/** Where to continue: the latest unfinished episode, else the first one not practised. */
export function nextEpisode(episodes: ExerciseEpisode[], progress: Record<string, EpisodeProgress | undefined>): ExerciseEpisode | null {
  const unfinished = episodes
    .filter((e) => progress[e.id] && !isPracticed(progress[e.id]!.status))
    .sort((a, b) => String(progress[b.id]?.updatedAt || '').localeCompare(String(progress[a.id]?.updatedAt || '')));
  return unfinished[0] || episodes.find((e) => !isPracticed(progress[e.id]?.status)) || null;
}

/* ---------- learning badges (not belts, ranks or certificates) ---------- */

export type BadgeId = 'first_step' | 'yoga_explorer' | 'karate_explorer' | 'consistent_learner' | 'healthy_habits' | 'teacher_seen';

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
    id: 'karate_explorer',
    icon: '🥋',
    name: L('Karate Explorer', 'కరాటే అన్వేషకులు', 'कराटे खोजी'),
    how: L('Practise 5 Karate episodes.', '5 కరాటే ఎపిసోడ్‌లు సాధన చేయండి.', '5 कराटे एपिसोड का अभ्यास करो।'),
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
    how: L(
      `Practise all ${EPISODES_PER_CLASS} Yoga and all ${EPISODES_PER_CLASS} Karate episodes of your class.`,
      `మీ తరగతిలోని మొత్తం ${EPISODES_PER_CLASS} యోగా, ${EPISODES_PER_CLASS} కరాటే ఎపిసోడ్‌లు సాధన చేయండి.`,
      `अपनी कक्षा के सभी ${EPISODES_PER_CLASS} योग और ${EPISODES_PER_CLASS} कराटे एपिसोड का अभ्यास करो।`,
    ),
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
  const karate = practised.filter((p) => p.module === 'karate').length;
  const out: BadgeId[] = [];
  if (practised.length >= 1) out.push('first_step');
  if (yoga >= 5) out.push('yoga_explorer');
  if (karate >= 5) out.push('karate_explorer');
  if (new Set(days).size >= 5) out.push('consistent_learner');
  if (yoga >= EPISODES_PER_CLASS && karate >= EPISODES_PER_CLASS) out.push('healthy_habits');
  if (progress.some((p) => p.status === 'teacher_verified')) out.push('teacher_seen');
  return out;
}

/** Stars for an episode: given once, the first time it is practised. */
export const STARS_FOR_PRACTICE = 3;
