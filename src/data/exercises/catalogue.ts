// Builds the Exercises catalogue: for each of Classes 1-10, 20 Yoga and 20
// Karate episodes (400 in all), from the ten core themes of each module.
//   Episodes 1-7   Beginner      one theme each, the easier "supported" version
//   Episodes 8-14  Intermediate  one theme each, the standard version
//   Episodes 15-20 Advanced      flows that join themes already learned
// Each class gets its own order of themes, breath counts, repetitions, length
// and amount of explanation (age band); Classes 1-3 never get poses the
// library leaves out for them. Deterministic, so ids and content are stable.
import { gradeNum } from '../grades';
import { KARATE_THEMES } from './karateLibrary';
import { YOGA_THEMES } from './yogaLibrary';
import {
  AgeBand,
  EpisodeStep,
  ExerciseEpisode,
  ExerciseLevel,
  ExerciseModule,
  ExerciseTheme,
  L,
  Supervision,
  Text,
} from './types';

export const EPISODES_PER_CLASS = 20;
export const CLASS_NUMBERS = Array.from({ length: 10 }, (_, i) => i + 1);
export const LEVEL_RANGES: Record<ExerciseLevel, [number, number]> = {
  beginner: [1, 7],
  intermediate: [8, 14],
  advanced: [15, 20],
};

export const THEMES: Record<ExerciseModule, ExerciseTheme[]> = { yoga: YOGA_THEMES, karate: KARATE_THEMES };
export const themeById = (module: ExerciseModule, id: string) => THEMES[module].find((t) => t.id === id);

export const bandFor = (classNum: number): AgeBand => (classNum <= 3 ? 'early' : classNum <= 7 ? 'middle' : 'senior');
export const levelForNumber = (n: number): ExerciseLevel => (n <= 7 ? 'beginner' : n <= 14 ? 'intermediate' : 'advanced');

/** Themes that wait for a later level (linking moves needs the single moves first). */
const MIN_LEVEL: Record<string, ExerciseLevel> = { combos: 'intermediate' };
/** Which steps of a theme a flow uses (the heart of the pose). */
const FLOW_STEPS: Record<string, number[]> = {
  catcow: [2, 3],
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
export function minutesFor(band: AgeBand, level: ExerciseLevel, kind: 'single' | 'flow'): number {
  return { early: 5, middle: 8, senior: 10 }[band] + LEVEL_RANK[level] * 2 + (kind === 'flow' ? 2 : 0);
}

function allowedThemes(module: ExerciseModule, band: AgeBand, level: ExerciseLevel): ExerciseTheme[] {
  return THEMES[module].filter((t) => t.bands.includes(band) && LEVEL_RANK[MIN_LEVEL[t.id] || 'beginner'] <= LEVEL_RANK[level]);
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
  if (module === 'karate' && themes.some((t) => t === 'frontkick' || t === 'combos')) return 'adult';
  return 'self';
}

function makeEpisode(
  module: ExerciseModule,
  classNum: number,
  number: number,
  themeIds: string[],
  kind: 'single' | 'flow',
  title: Text,
  intro: Text,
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
      : themes.flatMap((t) => stepsOf(t, variant, band, FLOW_STEPS[t.id] || [1, 2], breaths, reps, id));
  steps = steps.slice(0, 8);
  const supervision = supervisionFor(module, band, level, themeIds);
  const teacherReview = level === 'advanced' || (module === 'karate' && level === 'intermediate');
  const safety: Text[] = [SAFETY.stopIfPain, ...themes.map((t) => t.safety)];
  if (module === 'karate') safety.push(SAFETY.noContact);
  else safety.push(SAFETY.yogaWellness);
  safety.push(SAFETY.comfortable, SAFETY.restWater, SAFETY.skip);
  if (supervision === 'adult') safety.push(SAFETY.adultNearby);
  if (supervision === 'instructor' || level === 'advanced') safety.push(SAFETY.instructor);
  const uniq = (list: Text[]) => list.filter((t, i) => list.findIndex((o) => o.English === t.English) === i);
  const warm = WARMUP[module][(classNum + number) % WARMUP[module].length];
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
    title,
    intro,
    ...(band !== 'early' ? { why: kind === 'single' ? themes[0].why : themes[themes.length - 1].why } : {}),
    objectives: kind === 'single' ? [themes[0].goal] : [WORDS.flowGoal, ...themes.map((t) => t.goal)].slice(0, 3),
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
  };
}

/** The 20 episodes of one module for one class. */
export function buildEpisodes(module: ExerciseModule, classNum: number): ExerciseEpisode[] {
  const band = bandFor(classNum);
  const first = THEMES[module][0];
  const episodes: ExerciseEpisode[] = [];

  // Beginner 1-7: welcome (theme 1), then six themes in this class's order.
  // Karate's ready position and stance come before any punch, block or kick,
  // in every class; only the moves after them change order between classes.
  const foundations = module === 'karate' ? ['ready', 'stance'] : [];
  const allowed = allowedThemes(module, band, 'beginner').filter((t) => t.id !== first.id);
  const beginnerPool = [
    ...foundations.map((id) => allowed.find((t) => t.id === id)!).filter(Boolean),
    ...rotate(allowed.filter((t) => !foundations.includes(t.id)), classNum - 1),
  ];
  const beginner = [first, ...beginnerPool].slice(0, 7);
  while (beginner.length < 7) beginner.push(beginnerPool[beginner.length % beginnerPool.length]);
  beginner.forEach((t, i) =>
    episodes.push(makeEpisode(module, classNum, i + 1, [t.id], 'single', i === 0 ? prefixText(WORDS.welcome, t.name) : t.name, t.intro)),
  );

  // Intermediate 8-14: themes not met yet come first, then the others again.
  const seen = new Set(beginner.map((t) => t.id));
  const pool = rotate(allowedThemes(module, band, 'intermediate'), classNum + 3);
  const intermediate = [...pool.filter((t) => !seen.has(t.id)), ...pool.filter((t) => seen.has(t.id))].slice(0, 7);
  intermediate.forEach((t, i) => episodes.push(makeEpisode(module, classNum, 8 + i, [t.id], 'single', t.name, t.intro)));

  // Advanced 15-19: flows of three themes; 20: the whole routine.
  const learned = allowedThemes(module, band, 'advanced');
  const rest = module === 'yoga' ? ['child', 'corpse'] : ['combos'];
  const moves = learned.filter((t) => !rest.includes(t.id) && t.id !== first.id);
  for (let k = 0; k < 5; k++) {
    const a = moves[(classNum + k * 2) % moves.length];
    const b = moves[(classNum + k * 2 + 1) % moves.length];
    const end = module === 'yoga' ? rest[k % rest.length] : k % 2 === 0 ? 'combos' : 'footwork';
    const startTheme = module === 'karate' ? 'ready' : a.id;
    const ids = Array.from(new Set(module === 'karate' ? [startTheme, a.id, b.id, end] : [a.id, b.id, end])).slice(0, module === 'karate' ? 4 : 3);
    const names = ids.map((id) => themeById(module, id)!.name);
    episodes.push(makeEpisode(module, classNum, 15 + k, ids, 'flow', prefixText(WORDS.flow, concatText(names, ' · ')), WORDS.flowIntro));
  }
  const routine =
    module === 'yoga'
      ? ['mountain', band === 'early' ? 'butterfly' : 'tree', band === 'early' ? 'catcow' : 'triangle', 'corpse']
      : ['intro', 'punch', 'middleblock', 'combos'];
  episodes.push(makeEpisode(module, classNum, 20, routine, 'flow', WORDS.myRoutine, WORDS.routineIntro));
  return episodes;
}

const cache = new Map<string, ExerciseEpisode[]>();
/** The 20 episodes of a module for a class ("Class 3" or 3). Cached. */
export function episodesFor(module: ExerciseModule, grade: string | number): ExerciseEpisode[] {
  const n = typeof grade === 'number' ? grade : gradeNum(grade);
  const classNum = Math.min(10, Math.max(1, n));
  const key = `${module}-${classNum}`;
  if (!cache.has(key)) cache.set(key, buildEpisodes(module, classNum));
  return cache.get(key)!;
}

/** All 400 episodes (tests, admin content list). */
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
