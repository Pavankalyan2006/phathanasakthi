// Builds the Exercises catalogue: for each of Classes 1-10, 50 Yoga and 50
// Karate episodes (1,000 in all), from the authored themes of each module
// (yogaLibrary + yogaLibraryMore, karateLibrary + karateLibraryMore).
//   Episodes 1-17   Beginner      single lessons (easier "supported" version),
//                                 then pairs of two learned moves
//   Episodes 18-34  Intermediate  the moves that wait for this level, each move
//                                 again in its standard version, then new pairs
//   Episodes 35-50  Advanced      flows of three or four moves; 50 is "My routine"
// Each class gets its own order of themes, pairs and flows, breath counts,
// repetitions, length and amount of explanation (age band); Classes 1-3 never
// get poses the library leaves out for them. Deterministic, so ids and content
// are stable. Every episode is a draft for curriculum review (see review.ts):
// the content is written, but a qualified instructor has not checked it yet.
import { gradeNum } from '../grades';
import { classFocus } from './classFocus';
import { classLessons } from './classLessons';
import { KARATE_THEMES } from './karateLibrary';
import { KARATE_THEMES_MORE } from './karateLibraryMore';
import { YOGA_THEMES } from './yogaLibrary';
import { YOGA_THEMES_MORE } from './yogaLibraryMore';
import {
  AgeBand,
  EpisodeKind,
  EpisodeStep,
  ExerciseEpisode,
  ExerciseLevel,
  ExerciseModule,
  ExerciseTheme,
  L,
  Supervision,
  Text,
} from './types';

export const EPISODES_PER_CLASS = 50;
export const CLASS_NUMBERS = Array.from({ length: 10 }, (_, i) => i + 1);
export const LEVEL_RANGES: Record<ExerciseLevel, [number, number]> = {
  beginner: [1, 17],
  intermediate: [18, 34],
  advanced: [35, 50],
};

export const THEMES: Record<ExerciseModule, ExerciseTheme[]> = {
  yoga: [...YOGA_THEMES, ...YOGA_THEMES_MORE],
  karate: [...KARATE_THEMES, ...KARATE_THEMES_MORE],
};
export const themeById = (module: ExerciseModule, id: string) => THEMES[module].find((t) => t.id === id);

export const bandFor = (classNum: number): AgeBand => (classNum <= 3 ? 'early' : classNum <= 7 ? 'middle' : 'senior');
export const levelForNumber = (n: number): ExerciseLevel =>
  n <= LEVEL_RANGES.beginner[1] ? 'beginner' : n <= LEVEL_RANGES.intermediate[1] ? 'intermediate' : 'advanced';
/** Typical ages of a class in India (Class 1 ≈ 6-7). Not the child's verified age: no date of birth is collected. */
export const typicalAgeRange = (classNum: number): [number, number] => [classNum + 5, classNum + 6];

/** Themes that wait for a later level (linking moves needs the single moves first). */
const MIN_LEVEL: Record<string, ExerciseLevel> = { combos: 'intermediate' };
/** Which steps of a theme a flow uses (the heart of the pose). */
const FLOW_STEPS: Record<string, number[]> = {
  catcow: [2, 3],
  bellybreath: [1, 2],
  balloon: [1, 2],
  beebreath: [2],
  star: [2, 3],
  sidebend: [1, 2],
  chair: [1, 2, 3],
  warrior2: [0, 1],
  stork: [1, 2],
  lunge: [1, 2],
  plank: [1, 2],
  boat: [1, 2],
  sunsal: [1, 2, 3, 4, 5],
  focusbreath: [1, 2],
  stopwalk: [1, 2],
  crane: [1, 2],
  frontstance: [1, 2],
  horsestance: [1, 2],
  reversepunch: [0, 1],
  steppunch: [1, 2],
  horseblock: [0, 1],
  backstance: [1, 2],
  openhandblock: [1, 2],
  sidekick: [1, 2],
  doublepunch: [1, 2],
  triangle: [0, 2],
  bridge: [0, 2],
  corpse: [0, 2],
  intro: [2],
  ready: [0, 2],
  punch: [0, 2],
  combos: [1, 2, 3],
};
const LEVEL_RANK: Record<ExerciseLevel, number> = { beginner: 0, intermediate: 1, advanced: 2 };

/* ---------- lines shared by many episodes ---------- */

export const SAFETY = {
  stopIfPain: L(
    'Stop at once if anything hurts, or if you feel dizzy, and tell a grown-up.',
    'ఏదైనా నొప్పిగా ఉంటే లేదా తల తిరిగితే వెంటనే ఆపి పెద్దవారికి చెప్పండి.',
    'कुछ भी दर्द हो या चक्कर आए तो तुरंत रुको और किसी बड़े को बताओ।',
  ),
  restWater: L('Rest and drink water whenever you need to.', 'అవసరమైనప్పుడల్లా విశ్రాంతి తీసుకుని నీళ్ళు తాగండి.', 'जब भी ज़रूरत हो, आराम करो और पानी पियो।'),
  skip: L(
    'You may skip any movement that does not feel right for your body.',
    'మీ శరీరానికి సరిపడని ఏ కదలికనైనా మీరు వదిలేయవచ్చు.',
    'जो हरकत तुम्हारे शरीर को ठीक न लगे, उसे छोड़ सकते हो।',
  ),
  comfortable: L('Move only as far as feels comfortable — never force.', 'సౌకర్యంగా ఉన్నంత వరకే కదలండి — ఎప్పుడూ బలవంతం వద్దు.', 'उतना ही हिलो जितना आरामदायक लगे — कभी ज़ोर मत लगाओ।'),
  adultNearby: L('Practise with a teacher or grown-up nearby.', 'ఉపాధ్యాయులు లేదా పెద్దవారు దగ్గర ఉన్నప్పుడు సాధన చేయండి.', 'किसी शिक्षक या बड़े के पास रहते हुए अभ्यास करो।'),
  instructor: L(
    'Advanced episodes are practised with a teacher or trained adult watching.',
    'అడ్వాన్స్‌డ్ ఎపిసోడ్‌లను ఉపాధ్యాయులు లేదా శిక్షణ పొందిన పెద్దవారు చూస్తుండగా సాధన చేయాలి.',
    'एडवांस्ड एपिसोड किसी शिक्षक या प्रशिक्षित बड़े की निगरानी में ही करें।',
  ),
  yogaWellness: L(
    'Yoga here is for feeling calm and moving well. If you have an injury or illness, ask a grown-up first.',
    'ఇక్కడ యోగా ప్రశాంతంగా ఉండటానికి, బాగా కదలడానికి. గాయం లేదా అనారోగ్యం ఉంటే ముందు పెద్దవారిని అడగండి.',
    'यहाँ योग शांत रहने और अच्छे से हिलने-डुलने के लिए है। चोट या बीमारी हो तो पहले किसी बड़े से पूछो।',
  ),
  noContact: L(
    'Never practise these moves on a friend, family member or animal. Karate here is no contact, ever.',
    'ఈ కదలికలను స్నేహితుడు, కుటుంబసభ్యులు లేదా జంతువుపై ఎప్పుడూ చేయకండి. ఇక్కడ కరాటేలో ఎప్పుడూ తాకడం ఉండదు.',
    'ये हरकतें कभी किसी दोस्त, परिवार वाले या जानवर पर मत करो। यहाँ कराटे में कभी छूना नहीं है।',
  ),
  air: L('Punches and kicks go into empty air — never toward a person.', 'పంచ్‌లు, కిక్‌లు ఖాళీ గాలిలోకే — ఎప్పుడూ ఎవరి వైపూ కాదు.', 'मुक्के और किक खाली हवा में — कभी किसी व्यक्ति की ओर नहीं।'),
};

const WORDS = {
  welcome: L('Welcome', 'స్వాగతం', 'स्वागत'),
  flow: L('Flow', 'ఫ్లో', 'फ़्लो'),
  myRoutine: L('My routine', 'నా దినచర్య', 'मेरा अभ्यास क्रम'),
  flowIntro: L(
    'Join the moves you have learned into one slow, smooth flow.',
    'మీరు నేర్చుకున్న కదలికలను ఒక నెమ్మదైన, నునుపైన ఫ్లోగా కలపండి.',
    'जो हरकतें सीखी हैं, उन्हें एक धीमे और सधे हुए क्रम में जोड़ो।',
  ),
  routineIntro: L(
    'Put your whole routine together, from the first move to the last rest.',
    'మొదటి కదలిక నుండి చివరి విశ్రాంతి వరకు మీ పూర్తి దినచర్యను కలపండి.',
    'पहली हरकत से आख़िरी आराम तक अपना पूरा क्रम जोड़ो।',
  ),
  flowGoal: L('I can move from one pose to the next slowly and in the right order.', 'నేను ఒక భంగిమ నుండి మరొకదానికి నెమ్మదిగా, సరైన క్రమంలో వెళ్ళగలను.', 'मैं एक मुद्रा से दूसरी में धीरे और सही क्रम में जा सकता/सकती हूँ।'),
  completion: L(
    'Done when you have practised every step slowly and safely and ticked the checklist.',
    'ప్రతి అడుగును నెమ్మదిగా, సురక్షితంగా సాధన చేసి చెక్‌లిస్ట్ టిక్ చేసినప్పుడు పూర్తవుతుంది.',
    'जब हर कदम धीरे और सुरक्षित तरीके से करके चेकलिस्ट पर टिक कर दो, तब पूरा।',
  ),
  completionTeacher: L(
    'Done when you have practised every step slowly and safely and ticked the checklist. Your teacher will watch you once to verify it.',
    'ప్రతి అడుగును నెమ్మదిగా, సురక్షితంగా సాధన చేసి చెక్‌లిస్ట్ టిక్ చేసినప్పుడు పూర్తవుతుంది. ధృవీకరించడానికి మీ ఉపాధ్యాయులు ఒకసారి చూస్తారు.',
    'जब हर कदम धीरे और सुरक्षित करके चेकलिस्ट पर टिक कर दो, तब पूरा। पुष्टि के लिए तुम्हारे शिक्षक एक बार देखेंगे।',
  ),
};

const WARMUP: Record<ExerciseModule, EpisodeStep[]> = {
  yoga: [
    {
      id: 'warm-march',
      text: L('Warm up: march gently on the spot and swing your arms.', 'వార్మ్ అప్: ఉన్నచోటే మెల్లగా నడుస్తూ చేతులు ఊపండి.', 'वार्म अप: अपनी जगह पर धीरे-धीरे क़दमताल करो और हाथ हिलाओ।'),
      demo: { start: 'march_a', action: 'march_b', end: 'march_a', framing: 'wide' },
      count: { kind: 'reps', n: 10 },
    },
    {
      id: 'warm-reach',
      text: L('Warm up: reach up tall, then lower your arms slowly.', 'వార్మ్ అప్: పైకి పొడవుగా చాపి, నెమ్మదిగా చేతులు దించండి.', 'वार्म अप: ऊपर लंबे होकर फैलो, फिर धीरे से हाथ नीचे करो।'),
      demo: { start: 'stand', action: 'reach_up', end: 'stand', framing: 'wide' },
      count: { kind: 'reps', n: 5 },
    },
  ],
  karate: [
    {
      id: 'warm-space',
      text: L('Warm up: check your space with arms out, then march on the spot.', 'వార్మ్ అప్: చేతులు చాపి మీ స్థలం చూసుకుని, ఉన్నచోటే నడవండి.', 'वार्म अप: हाथ फैलाकर जगह जाँचो, फिर अपनी जगह पर क़दमताल करो।'),
      demo: { start: 'arms_side', action: 'march_a', end: 'march_b', framing: 'wide' },
      count: { kind: 'reps', n: 10 },
    },
    {
      id: 'warm-arms',
      text: L('Warm up: open your arms wide and bring them back, slowly.', 'వార్మ్ అప్: చేతులను వెడల్పుగా తెరిచి, నెమ్మదిగా వెనక్కి తీసుకురండి.', 'वार्म अप: हाथ चौड़े खोलो और धीरे से वापस लाओ।'),
      demo: { start: 'stand', action: 'arms_side', end: 'stand', framing: 'wide' },
      count: { kind: 'reps', n: 6 },
    },
  ],
};

const COOLDOWN: Record<ExerciseModule, EpisodeStep> = {
  yoga: {
    id: 'cool-sit',
    text: L(
      'Cool down: sit quietly, close your eyes and think of one thing that felt good.',
      'కూల్ డౌన్: ప్రశాంతంగా కూర్చుని, కళ్ళు మూసుకుని, బాగా అనిపించిన ఒక విషయం తలచుకోండి.',
      'कूल डाउन: शांति से बैठो, आँखें बंद करो और एक अच्छी लगी बात सोचो।',
    ),
    demo: { start: 'sit', action: 'sit_breathe', end: 'sit_breathe', framing: 'medium' },
    count: { kind: 'breaths', n: 3 },
  },
  karate: {
    id: 'cool-bow',
    text: L(
      'Cool down: shake out your arms, take three slow breaths and finish with a bow.',
      'కూల్ డౌన్: చేతులను దులిపి, మూడు నెమ్మది శ్వాసలు తీసుకుని, వందనంతో ముగించండి.',
      'कूल डाउन: हाथ झटको, तीन धीमी साँसें लो और प्रणाम से ख़त्म करो।',
    ),
    demo: { start: 'attention', action: 'bow', end: 'attention', framing: 'medium' },
    count: { kind: 'breaths', n: 3 },
  },
};

/* ---------- building ---------- */

const rotate = <T,>(list: T[], by: number): T[] => {
  if (!list.length) return list;
  const k = ((by % list.length) + list.length) % list.length;
  return [...list.slice(k), ...list.slice(0, k)];
};

const concatText = (parts: Text[], sep: string): Text => ({
  English: parts.map((p) => p.English).join(sep),
  Telugu: parts.map((p) => p.Telugu).join(sep),
  Hindi: parts.map((p) => p.Hindi).join(sep),
});
const prefixText = (prefix: Text, rest: Text): Text => ({
  English: `${prefix.English}: ${rest.English}`,
  Telugu: `${prefix.Telugu}: ${rest.Telugu}`,
  Hindi: `${prefix.Hindi}: ${rest.Hindi}`,
});

export function breathsFor(classNum: number, level: ExerciseLevel): number {
  return Math.min(7, 2 + Math.ceil(classNum / 2) + (level === 'advanced' ? 1 : 0));
}
export function repsFor(module: ExerciseModule, classNum: number, level: ExerciseLevel): number {
  const base = module === 'yoga' ? 2 + Math.floor(classNum / 4) : 3 + Math.floor(classNum / 2);
  return Math.min(module === 'yoga' ? 5 : 8, base + LEVEL_RANK[level] * (module === 'yoga' ? 0 : 1) + (level === 'advanced' ? 1 : 0));
}
export function minutesFor(band: AgeBand, level: ExerciseLevel, kind: EpisodeKind): number {
  return { early: 5, middle: 8, senior: 10 }[band] + LEVEL_RANK[level] * 2 + (kind === 'flow' ? 2 : kind === 'pair' ? 1 : 0);
}

function allowedThemes(module: ExerciseModule, band: AgeBand, level: ExerciseLevel): ExerciseTheme[] {
  return THEMES[module].filter((t) => t.bands.includes(band) && LEVEL_RANK[t.minLevel || MIN_LEVEL[t.id] || 'beginner'] <= LEVEL_RANK[level]);
}

function stepsOf(theme: ExerciseTheme, variant: 'supported' | 'standard', band: AgeBand, idxs: number[] | null, breaths: number, reps: number, idPrefix: string): EpisodeStep[] {
  const useSupported = variant === 'supported' || (theme.supportedOnlyIn || []).includes(band);
  const chosen = idxs ? idxs.filter((i) => i < theme.steps.length) : theme.steps.map((_, i) => i);
  return chosen.map((i) => {
    const s = theme.steps[i];
    return {
      id: `${idPrefix}-${theme.id}-${i + 1}`,
      text: useSupported && s.supported ? s.supported : s.text,
      demo: useSupported && s.supportedDemo ? s.supportedDemo : s.demo,
      ...(s.hold ? { count: { kind: s.hold, n: s.hold === 'breaths' ? breaths : reps } } : {}),
    };
  });
}

function supervisionFor(module: ExerciseModule, band: AgeBand, level: ExerciseLevel, themes: string[]): Supervision {
  if (level === 'advanced') return module === 'karate' ? 'instructor' : 'adult';
  if (band === 'early') return 'adult';
  if (module === 'karate' && themes.some((t) => ['frontkick', 'combos', 'sidekick', 'steppunch', 'crane'].includes(t))) return 'adult';
  if (module === 'yoga' && themes.some((t) => ['plank', 'boat', 'sunsal', 'stork'].includes(t))) return 'adult';
  return 'self';
}

function makeEpisode(
  module: ExerciseModule,
  classNum: number,
  number: number,
  themeIds: string[],
  kind: EpisodeKind,
  title: Text,
  intro: Text,
  classOnly = false,
): ExerciseEpisode {
  const band = bandFor(classNum);
  const level = levelForNumber(number);
  const variant = level === 'beginner' ? 'supported' : 'standard';
  const themes = themeIds.map((id) => themeById(module, id)!).filter(Boolean);
  const breaths = breathsFor(classNum, level);
  const reps = repsFor(module, classNum, level);
  const id = `${module}-c${classNum}-e${String(number).padStart(2, '0')}`;
  let steps =
    kind === 'single'
      ? stepsOf(themes[0], variant, band, null, breaths, reps, id)
      : kind === 'pair'
        ? themes.flatMap((t, i) => stepsOf(t, variant, band, i === 0 ? null : FLOW_STEPS[t.id] || [1, 2], breaths, reps, id))
        : themes.flatMap((t) => stepsOf(t, variant, band, FLOW_STEPS[t.id] || [1, 2], breaths, reps, id));
  steps = steps.slice(0, 8);
  const [ageFrom, ageTo] = typicalAgeRange(classNum);
  const supervision = supervisionFor(module, band, level, themeIds);
  const teacherReview = level === 'advanced' || (module === 'karate' && level === 'intermediate');
  const safety: Text[] = [SAFETY.stopIfPain, ...themes.map((t) => t.safety)];
  if (module === 'karate') safety.push(SAFETY.noContact);
  else safety.push(SAFETY.yogaWellness);
  safety.push(SAFETY.comfortable, SAFETY.restWater, SAFETY.skip);
  if (supervision === 'adult') safety.push(SAFETY.adultNearby);
  if (supervision === 'instructor' || level === 'advanced') safety.push(SAFETY.instructor);
  const uniq = (list: Text[]) => list.filter((t, i) => list.findIndex((o) => o.English === t.English) === i);
  const warm = warmFor(module, classNum, number);
  // The class's focus for the year makes these 50 episodes its own course.
  const focus = classFocus(module, classNum);
  const baseObjectives = kind === 'single' ? [themes[0].goal] : kind === 'pair' ? themes.map((t) => t.goal) : [WORDS.flowGoal, ...themes.map((t) => t.goal)].slice(0, 3);
  return {
    id,
    module,
    grade: `Class ${classNum}`,
    classNum,
    band,
    number,
    level,
    kind,
    themes: themeIds,
    variant,
    title: concatText([title, focus.tags[level]], ' · '),
    intro: concatText([intro, focus.intro], ' '),
    classFocus: focus.name,
    ...(classOnly ? { classOnly: true } : {}),
    ...(band !== 'early' ? { why: kind === 'single' ? themes[0].why : themes[themes.length - 1].why } : {}),
    objectives: [...baseObjectives, focus.goal],
    equipment: themes[0].equipment,
    minutes: minutesFor(band, level, kind),
    breaths,
    reps,
    warmup: { ...warm, id: `${id}-${warm.id}`, count: warm.count && { ...warm.count, n: Math.min(warm.count.n, 4 + classNum) } },
    steps,
    cooldown: { ...COOLDOWN[module], id: `${id}-${COOLDOWN[module].id}` },
    breathing: uniq(themes.map((t) => t.breathing)),
    mistakes: uniq(themes.map((t) => t.mistake)),
    safety: uniq(safety),
    modifications: uniq(themes.map((t) => t.modification)),
    completion: teacherReview ? WORDS.completionTeacher : WORDS.completion,
    supervision,
    teacherReview,
    media: { assetId: `exercises/${module}/c${classNum}/e${String(number).padStart(2, '0')}`, videoUrl: null, lottieUrl: null, posterUrl: null },
    ageRange: { classes: band === 'early' ? [1, 3] : band === 'middle' ? [4, 7] : [8, 10], typicalYears: [ageFrom, ageTo] },
    animationAssetIds: Array.from(new Set([warmFor(module, classNum, number), ...steps, COOLDOWN[module]].map((s) => clipIdFor(s.demo)))),
    instructorOptions: ['tara', 'veer'],
    captionRef: `builtin:${id}`,
    audioRef: null,
  };
}

/** The reusable animation clip a step uses: start → action → end, shared by every class and both instructors. */
export const clipIdFor = (demo: { start: string; action: string; end: string }) => `clip:${demo.start}>${demo.action}>${demo.end}`;
const warmFor = (module: ExerciseModule, classNum: number, number: number) => WARMUP[module][(classNum + number) % WARMUP[module].length];

const PAIR_TITLE = (a: ExerciseTheme, b: ExerciseTheme): Text => concatText([a.name, b.name], ' + ');
const PRACTICE = L('Practice', 'సాధన', 'अभ्यास');
const PAIR_INTRO = L(
  'Two moves you know, one after the other, with a calm breath between them.',
  'మీకు తెలిసిన రెండు కదలికలు, ఒకదాని తర్వాత ఒకటి, మధ్యలో ఒక ప్రశాంత శ్వాసతో.',
  'दो जानी हुई हरकतें, एक के बाद एक, बीच में एक शांत साँस के साथ।',
);
/** Moves that close a flow (rest for yoga, calm or footwork for karate). */
const CLOSERS: Record<ExerciseModule, string[]> = {
  yoga: ['child', 'corpse', 'bellybreath', 'beebreath'],
  karate: ['combos', 'footwork', 'focusbreath', 'stopwalk'],
};

/**
 * The 50 episodes of one module for one class. Within a class no two episodes
 * share the same kind, version and moves; between classes the order, pairs,
 * flows, counts and age band differ (see exercises.test.ts).
 */
export function buildEpisodes(module: ExerciseModule, classNum: number): ExerciseEpisode[] {
  const band = bandFor(classNum);
  const first = THEMES[module][0];
  const episodes: ExerciseEpisode[] = [];
  const used = new Set<string>();
  // Pairs and flows the classes below already have: this class takes new
  // combinations first and repeats one only when none is left.
  const taken = new Set<string>();
  for (let c = 1; c < classNum; c++) for (const e of episodesFor(module, c)) if (e.kind !== 'single') taken.add(e.themes.join('+'));
  // Other classes' own lessons and final routines are theirs alone.
  for (const c of CLASS_NUMBERS)
    if (c !== classNum) {
      for (const l of classLessons(module, c)) taken.add(l.themes.join('+'));
      taken.add(ROUTINES[module][c - 1].join('+'));
    }
  const add = (themeIds: string[], kind: EpisodeKind, title: Text, intro: Text, classOnly = false): boolean => {
    const number = episodes.length + 1;
    const variant = levelForNumber(number) === 'beginner' ? 'supported' : 'standard';
    const key = `${kind}|${variant}|${themeIds.join('+')}`;
    // A pair or flow is not repeated at another level of the same class either.
    const combo = kind === 'single' ? key : `combo|${themeIds.join('+')}`;
    if (used.has(key) || used.has(combo)) return false;
    used.add(key);
    used.add(combo);
    episodes.push(makeEpisode(module, classNum, number, themeIds, kind, title, intro, classOnly));
    return true;
  };
  type Candidate = [string[], EpisodeKind, Text, Text];
  const fillTo = (n: number, candidates: () => Generator<Candidate>) => {
    for (const fresh of [true, false])
      for (const c of candidates()) {
        if (episodes.length >= n) return;
        if (fresh && taken.has(c[0].join('+'))) continue;
        add(...c);
      }
  };
  const pairsOf = function* (list: ExerciseTheme[], gaps: number[]): Generator<Candidate> {
    for (const gap of gaps)
      for (let i = 0; i < list.length; i++) {
        const a = list[i];
        const b = list[(i + gap) % list.length];
        if (a.id === b.id || (a.calm && b.calm)) continue;
        // A calm or resting move goes second, so the pair ends quietly.
        const [x, y] = a.calm ? [b, a] : [a, b];
        yield [[x.id, y.id], 'pair', PAIR_TITLE(x, y), PAIR_INTRO];
      }
  };
  // This class's own lessons (classLessons.ts), checked against what the age band may do at that level.
  const lessons = classLessons(module, classNum);
  const addLessons = (level: ExerciseLevel) => {
    const allowed = new Set(allowedThemes(module, band, level).map((t) => t.id));
    for (const l of lessons.filter((x) => x.level === level)) {
      const bad = l.themes.filter((id) => !allowed.has(id));
      if (bad.length) throw new Error(`${module} class ${classNum} lesson "${l.title.English}": ${bad.join(', ')} not allowed at ${level}`);
      add(l.themes, l.themes.length > 2 ? 'flow' : 'pair', l.title, l.intro, true);
    }
  };
  const lessonsAt = (level: ExerciseLevel) => lessons.filter((x) => x.level === level).length;

  // Beginner 1-17: welcome (theme 1), the moves of this level in this class's
  // order, the class's own lessons, then pairs. Karate's ready position and
  // stance come before any punch, block or kick, in every class.
  const foundations = module === 'karate' ? ['ready', 'stance'] : [];
  const allowedB = allowedThemes(module, band, 'beginner').filter((t) => t.id !== first.id);
  const beginnerSingles = [
    first,
    ...foundations.map((id) => allowedB.find((t) => t.id === id)!).filter(Boolean),
    ...rotate(allowedB.filter((t) => !foundations.includes(t.id)), classNum - 1),
  ];
  const beginnerEnd = LEVEL_RANGES.beginner[1];
  const singlesB = beginnerSingles.slice(0, beginnerEnd - 3 - lessonsAt('beginner'));
  singlesB.forEach((t, i) => add([t.id], 'single', i === 0 ? prefixText(WORDS.welcome, t.name) : t.name, t.intro));
  addLessons('beginner');
  fillTo(beginnerEnd, () => pairsOf(singlesB.filter((t) => t.id !== first.id || module === 'yoga'), [1, 2, 3, 4, 5, 6]));

  // Intermediate 18-34: moves that wait for this level first, then moves
  // again in their standard version, the class's lessons, then pairs.
  const interEnd = LEVEL_RANGES.intermediate[1];
  const allowedI = rotate(allowedThemes(module, band, 'intermediate'), classNum + 3);
  const fresh = allowedI.filter((t) => !singlesB.some((s) => s.id === t.id));
  const again = allowedI.filter((t) => singlesB.some((s) => s.id === t.id) && t.id !== first.id);
  const singlesI = [...fresh, ...again].slice(0, 12 - lessonsAt('intermediate'));
  singlesI.forEach((t) =>
    add([t.id], 'single', fresh.includes(t) ? t.name : prefixText(PRACTICE, t.name), t.intro),
  );
  addLessons('intermediate');
  fillTo(interEnd, () => pairsOf(rotate(allowedI.filter((t) => t.id !== first.id), classNum), [2, 3, 5, 1, 4, 6, 7, 8, 9]));

  // Advanced 35-49: the class's lessons, then flows. Karate flows open with
  // ready position; every flow closes with a rest / calm move. 50: the whole routine.
  const advEnd = LEVEL_RANGES.advanced[1];
  addLessons('advanced');
  const learned = allowedThemes(module, band, 'advanced');
  const closers = CLOSERS[module].filter((id) => learned.some((t) => t.id === id));
  const moves = rotate(
    learned.filter((t) => !closers.includes(t.id) && t.id !== first.id && !(module === 'karate' && t.id === 'ready')),
    classNum * 3,
  );
  fillTo(advEnd - 1, function* () {
    for (const gap of [1, 2, 3, 4, 5, 6, 7])
      for (let k = 0; k < moves.length; k++) {
        const a = moves[k];
        const b = moves[(k + gap) % moves.length];
        if (a.id === b.id) continue;
        const end = closers[(k + gap + classNum) % closers.length];
        const ids = Array.from(new Set(module === 'karate' ? ['ready', a.id, b.id, end] : [a.id, b.id, end]));
        yield [ids, 'flow', prefixText(WORDS.flow, concatText(ids.map((id) => themeById(module, id)!.name), ' · ')), WORDS.flowIntro];
      }
  });
  const routine = ROUTINES[module][classNum - 1];
  const routineAllowed = new Set(allowedThemes(module, band, 'advanced').map((t) => t.id));
  if (routine.some((id) => !routineAllowed.has(id))) throw new Error(`${module} class ${classNum}: routine has a move not allowed for this class`);
  add(routine, 'flow', WORDS.myRoutine, WORDS.routineIntro);
  if (episodes.length !== advEnd) throw new Error(`${module} class ${classNum}: built ${episodes.length} episodes, expected ${advEnd}`);
  return episodes;
}

/** Episode 50, "My routine": the moves of the class's year, different in every class. */
const ROUTINES: Record<ExerciseModule, string[][]> = {
  yoga: [
    ['mountain', 'butterfly', 'catcow', 'corpse'],
    ['mountain', 'tree', 'cobra', 'corpse'],
    ['mountain', 'stork', 'chair', 'corpse'],
    ['mountain', 'triangle', 'bridge', 'corpse'],
    ['mountain', 'warrior2', 'cobra', 'corpse'],
    ['mountain', 'stork', 'triangle', 'corpse'],
    ['mountain', 'lunge', 'forwardbend', 'corpse'],
    ['mountain', 'sunsal', 'boat', 'corpse'],
    ['mountain', 'sunsal', 'tree', 'corpse'],
    ['mountain', 'sunsal', 'triangle', 'corpse'],
  ],
  karate: [
    ['intro', 'punch', 'middleblock', 'combos'],
    ['intro', 'upperblock', 'frontkick', 'combos'],
    ['intro', 'frontstance', 'lowerblock', 'combos'],
    ['intro', 'reversepunch', 'upperblock', 'combos'],
    ['intro', 'steppunch', 'middleblock', 'combos'],
    ['intro', 'doublepunch', 'lowerblock', 'combos'],
    ['intro', 'backstance', 'reversepunch', 'combos'],
    ['intro', 'sidekick', 'middleblock', 'combos'],
    ['intro', 'openhandblock', 'steppunch', 'combos'],
    ['intro', 'sidekick', 'reversepunch', 'combos'],
  ],
};

const cache = new Map<string, ExerciseEpisode[]>();
/** The 50 episodes of a module for a class ("Class 3" or 3). Cached. */
export function episodesFor(module: ExerciseModule, grade: string | number): ExerciseEpisode[] {
  const n = typeof grade === 'number' ? grade : gradeNum(grade);
  const classNum = Math.min(10, Math.max(1, n));
  const key = `${module}-${classNum}`;
  if (!cache.has(key)) cache.set(key, buildEpisodes(module, classNum));
  return cache.get(key)!;
}

/** All 1,000 episodes (tests, admin content list). */
export const allEpisodes = (): ExerciseEpisode[] =>
  (['yoga', 'karate'] as ExerciseModule[]).flatMap((m) => CLASS_NUMBERS.flatMap((c) => episodesFor(m, c)));

const ID_RE = /^(yoga|karate)-c(\d{1,2})-e(\d{2})$/;
export const isEpisodeId = (id: unknown): id is string => typeof id === 'string' && ID_RE.test(id);

/** The built-in episode with this id, or null. */
export function episodeById(id: string): ExerciseEpisode | null {
  const m = ID_RE.exec(String(id || ''));
  if (!m) return null;
  const classNum = Number(m[2]);
  if (classNum < 1 || classNum > 10) return null;
  return episodesFor(m[1] as ExerciseModule, classNum).find((e) => e.id === id) || null;
}

/** Steps in the player: warm-up, the episode's steps, cool-down. */
export const playerSteps = (e: ExerciseEpisode): EpisodeStep[] => [e.warmup, ...e.steps, e.cooldown];
