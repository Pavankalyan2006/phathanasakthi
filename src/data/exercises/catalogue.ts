// Builds the Exercises catalogue: for each of Classes 1-10, 10 Yoga and 10
// Karate episodes (200 in all), from the authored themes of each module
// (yogaLibrary + yogaLibraryMore, karateLibrary + karateLibraryMore).
// There are no Beginner / Intermediate / Advanced levels and nothing is
// locked: a class's 10 episodes simply go from gentle to harder:
//   1-2   the class's own gentle lessons      3  a new pair of moves
//   4-5   the class's own lessons             6  a new pair of moves
//   7-8   the class's own harder lessons      9  a new flow
//   10    "My routine" for the year
// No episode repeats between classes: every episode is a different
// combination of moves (no single-move episodes, which every class would
// share), with its own title, and episode 3, 6 and 9 take combinations no other
// class has (tested in exercises.test.ts). Classes 1-3 never get poses the
// library leaves out for them. Deterministic, so ids and content are stable.
// Every episode is a draft for curriculum review (see review.ts): the content
// is written, but a qualified instructor has not checked it yet.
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

export const EPISODES_PER_CLASS = 10;
export const CLASS_NUMBERS = Array.from({ length: 10 }, (_, i) => i + 1);
/** Internal only: how demanding each episode number is (never shown, nothing locked). */
const STAGE_RANGES: Record<ExerciseLevel, [number, number]> = {
  beginner: [1, 3],
  intermediate: [4, 6],
  advanced: [7, 10],
};

export const THEMES: Record<ExerciseModule, ExerciseTheme[]> = {
  yoga: [...YOGA_THEMES, ...YOGA_THEMES_MORE],
  karate: [...KARATE_THEMES, ...KARATE_THEMES_MORE],
};
export const themeById = (module: ExerciseModule, id: string) => THEMES[module].find((t) => t.id === id);

export const bandFor = (classNum: number): AgeBand => (classNum <= 3 ? 'early' : classNum <= 7 ? 'middle' : 'senior');
const stageForNumber = (n: number): ExerciseLevel =>
  n <= STAGE_RANGES.beginner[1] ? 'beginner' : n <= STAGE_RANGES.intermediate[1] ? 'intermediate' : 'advanced';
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
    'Practise this episode with a teacher or trained adult watching.',
    'ఈ ఎపిసోడ్‌ను ఉపాధ్యాయులు లేదా శిక్షణ పొందిన పెద్దవారు చూస్తుండగా సాధన చేయండి.',
    'यह एपिसोड किसी शिक्षक या प्रशिक्षित बड़े की निगरानी में ही करो।',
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
  const level = stageForNumber(number);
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
  // The class's focus for the year makes these 10 episodes its own course.
  const focus = classFocus(module, classNum);
  const baseObjectives = kind === 'single' ? [themes[0].goal] : kind === 'pair' ? themes.map((t) => t.goal) : [WORDS.flowGoal, ...themes.map((t) => t.goal)].slice(0, 3);
  return {
    id,
    module,
    grade: `Class ${classNum}`,
    classNum,
    band,
    number,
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
const PAIR_INTRO = L(
  'Two moves, one after the other, with a calm breath between them.',
  'రెండు కదలికలు, ఒకదాని తర్వాత ఒకటి, మధ్యలో ఒక ప్రశాంత శ్వాసతో.',
  'दो हरकतें, एक के बाद एक, बीच में एक शांत साँस के साथ।',
);
/** Moves that close a flow (rest for yoga, calm or footwork for karate). */
const CLOSERS: Record<ExerciseModule, string[]> = {
  yoga: ['child', 'corpse', 'bellybreath', 'beebreath'],
  karate: ['combos', 'footwork', 'focusbreath', 'stopwalk'],
};

/** A set of moves in any order: two episodes with the same moves count as the same episode. */
export const comboKey = (themeIds: string[]) => [...themeIds].sort().join('+');

/** Every lesson and routine any class owns (they are never generated for another class). */
let ownedCache: Record<ExerciseModule, Set<string>> | null = null;
const ownedCombos = (module: ExerciseModule): Set<string> => {
  if (!ownedCache) {
    ownedCache = { yoga: new Set(), karate: new Set() };
    for (const m of ['yoga', 'karate'] as ExerciseModule[])
      for (const c of CLASS_NUMBERS) {
        for (const l of classLessons(m, c)) ownedCache[m].add(comboKey(l.themes));
        ownedCache[m].add(comboKey(ROUTINES[m][c - 1]));
      }
  }
  return ownedCache[module];
};

/**
 * The 10 episodes of one module for one class: its 6 own lessons
 * (classLessons.ts), three new combinations no other class has and its own
 * routine, from gentle to harder. Throws if anything would repeat.
 */
export function buildEpisodes(module: ExerciseModule, classNum: number): ExerciseEpisode[] {
  const band = bandFor(classNum);
  const episodes: ExerciseEpisode[] = [];
  // Combinations other classes have: the lessons and routines of every class,
  // and the new combinations the classes below already took.
  const taken = new Set(ownedCombos(module));
  for (let c = 1; c < classNum; c++) for (const e of episodesFor(module, c)) taken.add(comboKey(e.themes));
  const used = new Set<string>();
  const add = (themeIds: string[], title: Text, intro: Text, classOnly: boolean) => {
    const key = comboKey(themeIds);
    if (used.has(key)) throw new Error(`${module} class ${classNum}: ${themeIds.join('+')} twice`);
    used.add(key);
    const moves = themeIds.filter((id) => !(module === 'karate' && id === 'ready'));
    const kind: EpisodeKind = moves.length > 2 ? 'flow' : 'pair';
    episodes.push(makeEpisode(module, classNum, episodes.length + 1, themeIds, kind, title, intro, classOnly));
  };
  const check = (themes: string[], stage: ExerciseLevel, what: string) => {
    const allowed = new Set(allowedThemes(module, band, stage).map((t) => t.id));
    const bad = themes.filter((id) => !allowed.has(id));
    if (bad.length) throw new Error(`${module} class ${classNum} ${what}: ${bad.join(', ')} not suitable here`);
  };
  const lessons = classLessons(module, classNum);
  const addLessons = (stage: ExerciseLevel) => {
    for (const l of lessons.filter((x) => x.level === stage)) {
      check(l.themes, stage, `lesson "${l.title.English}"`);
      add(l.themes, l.title, l.intro, true);
    }
  };
  /** The first combination no class has yet (none of this class's moves repeated in a row). */
  const addNew = (stage: ExerciseLevel, flow: boolean) => {
    const pool = allowedThemes(module, band, stage);
    const closers = CLOSERS[module].filter((id) => pool.some((t) => t.id === id));
    // Calm moves only ever close a flow; karate's bow and ready position are added by the episode itself.
    const moves = rotate(
      pool.filter((t) => !closers.includes(t.id) && !t.calm && !['intro', 'ready'].includes(t.id)),
      classNum * 3 + (flow ? 1 : 0),
    );
    const candidates = function* (): Generator<string[]> {
      for (let gap = 1; gap < moves.length; gap++)
        for (let k = 0; k < moves.length; k++) {
          const a = moves[k];
          const b = moves[(k + gap) % moves.length];
          if (a.id === b.id) continue;
          if (flow) {
            for (let j = 0; j < closers.length; j++) {
              const end = closers[(k + gap + classNum + j) % closers.length];
              yield Array.from(new Set(module === 'karate' ? ['ready', a.id, b.id, end] : [a.id, b.id, end]));
            }
          } else {
            yield module === 'karate' ? ['ready', a.id, b.id] : [a.id, b.id];
          }
        }
    };
    // Two moves this class already practises together (in its lessons, routine or
    // an earlier new episode) are not put together again.
    const classCombos = [...lessons.map((l) => l.themes), ROUTINES[module][classNum - 1], ...episodes.map((e) => e.themes)];
    const together = new Set(classCombos.flatMap((t) => t.flatMap((x) => t.map((y) => `${x}>${y}`))));
    for (const ids of candidates()) {
      const key = comboKey(ids);
      if (taken.has(key) || used.has(key)) continue;
      if (ids.some((x) => ids.some((y) => x !== y && !CLOSERS[module].includes(x) && !CLOSERS[module].includes(y) && x !== 'ready' && y !== 'ready' && together.has(`${x}>${y}`)))) continue;
      const names = ids.filter((id) => !(module === 'karate' && id === 'ready')).map((id) => themeById(module, id)!);
      const title = flow
        ? prefixText(WORDS.flow, concatText(names.map((t) => t.name), ' · '))
        : PAIR_TITLE(names[0], names[names.length - 1]);
      add(ids, title, flow ? WORDS.flowIntro : PAIR_INTRO, false);
      return;
    }
    throw new Error(`${module} class ${classNum}: no new combination left`);
  };

  addLessons('beginner');
  addNew('beginner', false);
  addLessons('intermediate');
  addNew('intermediate', false);
  addLessons('advanced');
  addNew('advanced', true);
  const routine = ROUTINES[module][classNum - 1];
  check(routine, 'advanced', 'routine');
  add(routine, WORDS.myRoutine, WORDS.routineIntro, true);
  if (episodes.length !== EPISODES_PER_CLASS) throw new Error(`${module} class ${classNum}: built ${episodes.length} episodes, expected ${EPISODES_PER_CLASS}`);
  return episodes;
}

/** Episode 10, "My routine": the moves of the class's year, different in every class. */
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
/** The 10 episodes of a module for a class ("Class 3" or 3). Cached. */
export function episodesFor(module: ExerciseModule, grade: string | number): ExerciseEpisode[] {
  const n = typeof grade === 'number' ? grade : gradeNum(grade);
  const classNum = Math.min(10, Math.max(1, n));
  const key = `${module}-${classNum}`;
  if (!cache.has(key)) cache.set(key, buildEpisodes(module, classNum));
  return cache.get(key)!;
}

/** All 200 episodes (tests, admin content list). */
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
