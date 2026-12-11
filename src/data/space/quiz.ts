// Space quizzes. A quiz is rebuilt from (topic, class, attempt) with a seeded shuffle, so
// the server makes the same questions as the browser and scores the answers itself.
// Types: multiple choice, true/false, identify the planet (drawn), complete the sentence,
// label the Sun's layers, identify the Moon phase, put planets in order, match pairs.
import { isForBand, LESSONS } from './curriculum';
import { MISSIONS } from './missions';
import { PLANETS, type PlanetId } from './planets';
import { bandIndex, bandOf, L, type SpaceBand, type Text, type TopicId } from './types';

export type QuizKind = 'mcq' | 'true_false' | 'identify_planet' | 'complete' | 'label_sun' | 'moon_phase' | 'order' | 'match';
export type QuizTopic = TopicId | 'daily';
export const QUIZ_TOPICS: QuizTopic[] = ['solar_system', 'planets', 'sun_stars', 'moon_satellites', 'earth_space', 'galaxies', 'cosmology', 'missions', 'daily'];

export interface QuizQuestion {
  id: string;
  kind: QuizKind;
  topic: TopicId;
  prompt: Text;
  /** Choice questions: options and the right index. */
  options?: Text[];
  answer?: number;
  /** order: item ids in the right order (shown shuffled as `items`). */
  items?: { id: string; label: Text }[];
  correctOrder?: string[];
  /** match: left labels and right labels; `pairs[i]` = right index for left i. */
  left?: Text[];
  right?: Text[];
  pairs?: number[];
  /** Drawing to show: a planet id, a Moon phase (0-7), or the Sun's layers. */
  visual?: { planet?: PlanetId; phase?: number; sunLayers?: boolean };
  explanation: Text;
}

export type QuizAnswer = number | string[] | number[] | null;

export function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function shuffle<T>(arr: T[], rand: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const pick = <T,>(arr: T[], rand: () => number) => arr[Math.floor(rand() * arr.length)];

/** Shuffle choice options, keeping track of the right one. */
function choice(id: string, kind: QuizKind, topic: TopicId, prompt: Text, right: Text, wrong: Text[], explanation: Text, rand: () => number, visual?: QuizQuestion['visual']): QuizQuestion {
  const options = shuffle([right, ...wrong], rand);
  return { id, kind, topic, prompt, options, answer: options.indexOf(right), explanation, visual };
}

const TRUE = L('True', 'నిజం', 'सही');
const FALSE = L('False', 'తప్పు', 'गलत');

export const SUN_LAYERS: { id: string; name: Text; about: Text }[] = [
  { id: 'core', name: L('Core', 'కేంద్రం', 'कोर'), about: L('Where hydrogen fuses into helium.', 'హైడ్రోజన్ హీలియంగా సంలీనమయ్యే చోటు.', 'जहाँ हाइड्रोजन हीलियम में बदलती है।') },
  { id: 'radiative', name: L('Radiative zone', 'వికిరణ మండలం', 'विकिरण क्षेत्र'), about: L('Energy slowly travels outward as light.', 'శక్తి కాంతిగా నెమ్మదిగా బయటకు వెళ్తుంది.', 'ऊर्जा प्रकाश के रूप में धीरे-धीरे बाहर जाती है।') },
  { id: 'convective', name: L('Convective zone', 'సంవహన మండలం', 'संवहन क्षेत्र'), about: L('Hot gas rises, cools and sinks.', 'వేడి వాయువు పైకి లేచి, చల్లబడి కిందకు దిగుతుంది.', 'गर्म गैस ऊपर उठती, ठंडी होकर नीचे जाती है।') },
  { id: 'photosphere', name: L('Photosphere', 'ఫోటోస్ఫియర్', 'प्रकाशमंडल'), about: L('The glowing surface we see.', 'మనకు కనిపించే మెరిసే ఉపరితలం.', 'दिखने वाली चमकती सतह।') },
  { id: 'chromosphere', name: L('Chromosphere', 'క్రోమోస్ఫియర్', 'वर्णमंडल'), about: L('A thin reddish layer above the surface.', 'ఉపరితలం పైని పలుచని ఎరుపు పొర.', 'सतह के ऊपर पतली लाल परत।') },
  { id: 'corona', name: L('Corona', 'కరోనా', 'कोरोना'), about: L('The very hot outer atmosphere, seen in a total eclipse.', 'సంపూర్ణ గ్రహణంలో కనిపించే చాలా వేడి బయటి వాతావరణం.', 'पूर्ण ग्रहण में दिखने वाला बहुत गर्म बाहरी वायुमंडल।') },
];

export const MOON_PHASES: Text[] = [
  L('New moon (Amavasya)', 'అమావాస్య', 'अमावस्या'),
  L('Waxing crescent', 'పెరుగుతున్న నెలవంక', 'बढ़ता हँसिया चाँद'),
  L('First quarter', 'మొదటి పాదం (అర్ధ చంద్రుడు)', 'पहला चौथाई'),
  L('Waxing gibbous', 'పెరుగుతున్న పూర్ణప్రాయ చంద్రుడు', 'बढ़ता उभरा चाँद'),
  L('Full moon (Pournami)', 'పౌర్ణమి', 'पूर्णिमा'),
  L('Waning gibbous', 'తగ్గుతున్న పూర్ణప్రాయ చంద్రుడు', 'घटता उभरा चाँद'),
  L('Last quarter', 'చివరి పాదం', 'अंतिम चौथाई'),
  L('Waning crescent', 'తగ్గుతున్న నెలవంక', 'घटता हँसिया चाँद'),
];

/** Questions made from the planet data (any band; numbers only from Class 5). */
function planetQuestions(band: SpaceBand, rand: () => number, n: number): QuizQuestion[] {
  const out: QuizQuestion[] = [];
  const bi = bandIndex(band);
  const makers: Array<() => QuizQuestion> = [
    () => { const p = pick(PLANETS, rand); return choice(`idp_${p.id}`, 'identify_planet', 'planets', L('Which planet is this?', 'ఇది ఏ గ్రహం?', 'यह कौन सा ग्रह है?'), p.name, shuffle(PLANETS.filter((o) => o.id !== p.id), rand).slice(0, 3).map((o) => o.name), p.facts[0], rand, { planet: p.id }); },
    () => {
      const [a, b] = shuffle(PLANETS, rand);
      const closer = a.order < b.order ? a : b;
      const stmtTrue = rand() < 0.5;
      const first = stmtTrue ? closer : (closer === a ? b : a);
      const second = first === a ? b : a;
      const s = L(`${first.name.English} is closer to the Sun than ${second.name.English}.`, `${first.name.Telugu} ${second.name.Telugu} కంటే సూర్యుడికి దగ్గరగా ఉంది.`, `${first.name.Hindi}, ${second.name.Hindi} से सूर्य के ज़्यादा पास है।`);
      return { id: `tf_closer_${first.id}_${second.id}`, kind: 'true_false', topic: 'planets', prompt: s, options: [TRUE, FALSE], answer: stmtTrue ? 0 : 1,
        explanation: L(`Order from the Sun: ${PLANETS.map((p) => p.name.English).join(', ')}.`, `సూర్యుడి నుంచి క్రమం: ${PLANETS.map((p) => p.name.Telugu).join(', ')}.`, `सूर्य से क्रम: ${PLANETS.map((p) => p.name.Hindi).join(', ')}।`) };
    },
    () => {
      const set = shuffle(PLANETS, rand).slice(0, bi >= 2 ? 5 : 4);
      const correct = [...set].sort((x, y) => x.order - y.order).map((p) => p.id);
      return { id: `order_${correct.join('_')}`, kind: 'order', topic: 'solar_system', prompt: L('Put these planets in order, nearest to the Sun first.', 'ఈ గ్రహాలను సూర్యుడికి దగ్గరిది ముందుగా క్రమంలో పెట్టు.', 'इन ग्रहों को क्रम में रखो, सूर्य के सबसे पास वाला पहले।'),
        items: shuffle(set, rand).map((p) => ({ id: p.id, label: p.name })), correctOrder: correct,
        explanation: L(`Right order: ${correct.map((id) => PLANETS.find((p) => p.id === id)!.name.English).join(' → ')}.`, `సరైన క్రమం: ${correct.map((id) => PLANETS.find((p) => p.id === id)!.name.Telugu).join(' → ')}.`, `सही क्रम: ${correct.map((id) => PLANETS.find((p) => p.id === id)!.name.Hindi).join(' → ')}।`) };
    },
    () => {
      const kinds = [{ k: 'Rocky planet' }, { k: 'Gas giant' }, { k: 'Ice giant' }];
      const chosen = kinds.map(({ k }) => pick(PLANETS.filter((p) => p.kind.English === k), rand));
      const right = chosen.map((p) => p.kind);
      const order = shuffle([0, 1, 2], rand);
      return { id: `match_kind_${chosen.map((p) => p.id).join('_')}`, kind: 'match', topic: 'planets', prompt: L('Match each planet to its kind.', 'ప్రతి గ్రహాన్ని దాని రకంతో జత చేయి.', 'हर ग्रह को उसके प्रकार से मिलाओ।'),
        left: chosen.map((p) => p.name), right: order.map((i) => right[i]), pairs: [0, 1, 2].map((i) => order.indexOf(i)),
        explanation: L('Mercury, Venus, Earth and Mars are rocky; Jupiter and Saturn are gas giants; Uranus and Neptune are ice giants.', 'బుధ, శుక్ర, భూమి, అంగారకుడు రాతి గ్రహాలు; బృహస్పతి, శని వాయు మహాగ్రహాలు; యురేనస్, నెప్ట్యూన్ మంచు మహాగ్రహాలు.', 'बुध, शुक्र, पृथ्वी, मंगल चट्टानी; बृहस्पति, शनि गैस दानव; यूरेनस, नेपच्यून बर्फ़ीले दानव।') };
    },
    () => {
      const facts: Array<[PlanetId, Text]> = [
        ['jupiter', L('The biggest planet is ___.', 'అతిపెద్ద గ్రహం ___.', 'सबसे बड़ा ग्रह ___ है।')],
        ['venus', L('The hottest planet is ___.', 'అత్యంత వేడి గ్రహం ___.', 'सबसे गर्म ग्रह ___ है।')],
        ['mars', L('The red planet is ___.', 'ఎర్ర గ్రహం ___.', 'लाल ग्रह ___ है।')],
        ['mercury', L('The planet closest to the Sun is ___.', 'సూర్యుడికి అతి దగ్గర గ్రహం ___.', 'सूर्य के सबसे पास का ग्रह ___ है।')],
        ['saturn', L('The planet famous for its bright rings is ___.', 'ప్రకాశవంతమైన వలయాలకు ప్రసిద్ధ గ్రహం ___.', 'चमकीले छल्लों के लिए प्रसिद्ध ग्रह ___ है।')],
        ['uranus', L('The planet that spins on its side is ___.', 'పక్కకు ఒరిగి తిరిగే గ్రహం ___.', 'करवट के बल घूमने वाला ग्रह ___ है।')],
        ['neptune', L('The planet farthest from the Sun is ___.', 'సూర్యుడికి అతి దూర గ్రహం ___.', 'सूर्य से सबसे दूर का ग्रह ___ है।')],
      ];
      const [id, prompt] = pick(facts, rand);
      const p = PLANETS.find((x) => x.id === id)!;
      return choice(`complete_${id}`, 'complete', 'planets', prompt, p.name, shuffle(PLANETS.filter((o) => o.id !== id), rand).slice(0, 3).map((o) => o.name), p.facts[0], rand);
    },
  ];
  if (bi >= 2) makers.push(() => {
    const p = pick(PLANETS.filter((x) => x.moons > 0 && x.moons < 50), rand);
    const wrongs = shuffle([0, 1, 2, 5, 14, 27, 63].filter((n) => n !== p.moons), rand).slice(0, 3);
    return choice(`moons_${p.id}`, 'mcq', 'planets', L(`How many known moons does ${p.name.English} have (NASA count)?`, `${p.name.Telugu}కు ఎన్ని తెలిసిన ఉపగ్రహాలు ఉన్నాయి (NASA లెక్క)?`, `${p.name.Hindi} के कितने ज्ञात चाँद हैं (NASA गिनती)?`),
      L(String(p.moons), String(p.moons), String(p.moons)), wrongs.map((n) => L(String(n), String(n), String(n))), L(`${p.name.English} has ${p.moons} known moons.`, `${p.name.Telugu}కు ${p.moons} తెలిసిన ఉపగ్రహాలు.`, `${p.name.Hindi} के ${p.moons} ज्ञात चाँद हैं।`), rand);
  });
  for (let i = 0; i < n * 4 && out.length < n; i++) {
    const q = pick(makers, rand)();
    if (!out.some((o) => o.id === q.id)) out.push(q);
  }
  return out;
}

function sunQuestions(rand: () => number): QuizQuestion[] {
  const layer = pick(SUN_LAYERS, rand);
  const options = SUN_LAYERS.map((l) => l.name);
  return [{ id: `label_sun_${layer.id}`, kind: 'label_sun', topic: 'sun_stars', prompt: L(`Tap the layer: ${layer.about.English}`, `ఈ పొరను తాకు: ${layer.about.Telugu}`, `यह परत छुओ: ${layer.about.Hindi}`), options, answer: SUN_LAYERS.indexOf(layer), visual: { sunLayers: true }, explanation: L(`That is the ${layer.name.English}.`, `అది ${layer.name.Telugu}.`, `वह ${layer.name.Hindi} है।`) }];
}

function moonQuestions(rand: () => number): QuizQuestion[] {
  const phase = pick([0, 2, 4, 6, 1, 7], rand);
  const wrong = shuffle(MOON_PHASES.filter((_, i) => i !== phase), rand).slice(0, 3);
  return [choice(`phase_${phase}`, 'moon_phase', 'moon_satellites', L('Which phase of the Moon is this?', 'ఇది ఏ చంద్ర కళ?', 'यह चाँद की कौन सी कला है?'), MOON_PHASES[phase], wrong,
    L('The lit part grows from new moon to full moon in about two weeks, then shrinks.', 'వెలుగు భాగం అమావాస్య నుంచి పౌర్ణమికి సుమారు రెండు వారాల్లో పెరిగి, తర్వాత తగ్గుతుంది.', 'प्रकाशित भाग अमावस्या से पूर्णिमा तक लगभग दो हफ़्ते में बढ़ता है, फिर घटता है।'), rand, { phase })];
}

function missionQuestions(band: SpaceBand, rand: () => number): QuizQuestion[] {
  const flown = MISSIONS.filter((m) => m.year <= 2026 && m.id !== 'gaganyaan');
  const m = pick(flown, rand);
  const years = shuffle(flown.filter((x) => x.year !== m.year).map((x) => x.year), rand).filter((y, i, a) => a.indexOf(y) === i).slice(0, 3);
  const qs: QuizQuestion[] = [choice(`myear_${m.id}`, 'mcq', 'missions', L(`In which year was ${m.name} launched?`, `${m.name} ఏ సంవత్సరంలో ప్రయోగించారు?`, `${m.name} किस वर्ष छोड़ा गया?`), L(String(m.year), String(m.year), String(m.year)), years.map((y) => L(String(y), String(y), String(y))), m.result, rand)];
  if (bandIndex(band) >= 1) {
    const ind = shuffle(MISSIONS.filter((x) => x.india && x.year <= 2025), rand).slice(0, 3);
    const order = shuffle([0, 1, 2], rand);
    qs.push({ id: `match_mission_${ind.map((x) => x.id).join('_')}`, kind: 'match', topic: 'missions', prompt: L('Match each Indian mission to what it did.', 'ప్రతి భారత మిషన్‌ను అది చేసిన పనితో జత చేయి.', 'हर भारतीय मिशन को उसके काम से मिलाओ।'),
      left: ind.map((x) => L(x.name, x.name, x.name)), right: order.map((i) => ind[i].objective), pairs: [0, 1, 2].map((i) => order.indexOf(i)),
      explanation: L('ISRO missions explore the Moon, Mars and the Sun.', 'ఇస్రో మిషన్లు చంద్రుడు, అంగారకుడు, సూర్యుడిని అన్వేషిస్తాయి.', 'इसरो के मिशन चाँद, मंगल और सूर्य की खोज करते हैं।') });
  }
  return qs;
}

/** Lesson check questions for a topic, as quiz questions. */
function lessonQuestions(topic: TopicId | null, band: SpaceBand, rand: () => number): QuizQuestion[] {
  return LESSONS.filter((l) => (topic ? l.topic === topic : true) && isForBand(l, band)).map((l) => {
    const right = l.check.options[l.check.answer];
    return choice(`lesson_${l.id}`, l.check.options.length === 2 ? 'true_false' : 'mcq', l.topic, l.check.prompt, right, l.check.options.filter((_, i) => i !== l.check.answer), l.title, rand);
  });
}

export const QUESTIONS_PER_QUIZ = 10;
export const DAILY_QUESTIONS = 5;
export const PASS_SCORE = 6;
export const DAILY_PASS = 3;

/** The quiz for a topic, class and attempt number (or a day "YYYY-MM-DD" for the daily challenge). */
export function buildQuiz(topic: QuizTopic, classNum: number, attempt: number | string): QuizQuestion[] {
  const band = bandOf(Math.min(10, Math.max(1, Math.round(classNum) || 1)));
  const rand = rng(hashString(`space|${topic}|${band}|${attempt}`));
  const size = topic === 'daily' ? DAILY_QUESTIONS : QUESTIONS_PER_QUIZ;
  let pool: QuizQuestion[] = [];
  if (topic === 'daily') {
    pool = [...shuffle(lessonQuestions(null, band, rand), rand).slice(0, 2), ...planetQuestions(band, rand, 2), ...moonQuestions(rand), ...missionQuestions(band, rand).slice(0, 1)];
  } else {
    pool = shuffle(lessonQuestions(topic, band, rand), rand);
    if (topic === 'sun_stars') pool.push(...sunQuestions(rand));
    if (topic === 'moon_satellites') pool.push(...moonQuestions(rand), ...moonQuestions(rand));
    if (topic === 'missions') pool.push(...missionQuestions(band, rand), ...missionQuestions(band, rand));
    if (topic === 'planets' || topic === 'solar_system') pool.push(...planetQuestions(band, rand, 8));
    if (pool.length < size) pool.push(...planetQuestions(band, rand, size));
  }
  const unique: QuizQuestion[] = [];
  for (const q of shuffle(pool, rand)) if (!unique.some((u) => u.id === q.id)) unique.push(q);
  // Topics with few lessons for young classes top up with general planet questions.
  if (unique.length < size) for (const q of planetQuestions(band, rng(hashString(`fill|${topic}|${attempt}`)), size * 2)) if (unique.length < size && !unique.some((u) => u.id === q.id)) unique.push(q);
  return unique.slice(0, size);
}

export function isCorrect(q: QuizQuestion, a: QuizAnswer): boolean {
  if (a === null || a === undefined) return false;
  if (q.kind === 'order') return Array.isArray(a) && a.length === q.correctOrder!.length && a.every((x, i) => x === q.correctOrder![i]);
  if (q.kind === 'match') return Array.isArray(a) && a.length === q.pairs!.length && a.every((x, i) => x === q.pairs![i]);
  return typeof a === 'number' && a === q.answer;
}

export function scoreQuiz(topic: QuizTopic, classNum: number, attempt: number | string, answers: QuizAnswer[]): { score: number; total: number; correct: boolean[] } {
  const qs = buildQuiz(topic, classNum, attempt);
  const correct = qs.map((q, i) => isCorrect(q, answers?.[i] ?? null));
  return { score: correct.filter(Boolean).length, total: qs.length, correct };
}
