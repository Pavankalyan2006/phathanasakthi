// Quizzes for Explore the World: 10 questions per attempt, made from the map
// data and the checked content, different for each class band. Seeded, so a
// given seed always gives the same quiz (and a retake gives a new one).
import type { UiLang } from '../uiStrings';
import { BAND_INFO } from './bands';
import { centroidOf, countryName, density, GeoBundle, isSovereign } from './geoData';
import { INDIA_STATES, stateById } from './indiaStates';
import { GeoBand, L, MapKind, StateProfile, Text, tx } from './types';
import { CONTINENTS, COUNTRY_NOTES, COUNTRY_POOLS, continentOfNe, OCEANS } from './world';
import type { CountryRecord } from './types';

export interface GeoQuestion {
  id: string;
  kind: string;
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
  /** Shape to show on a small map. */
  highlight?: { map: MapKind; id: string };
  flagIso2?: string;
}

export const QUIZ_LENGTH = 10;

// ---------- seeded random ----------
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function rng(seed: string) {
  let a = hash(seed) || 1;
  const next = () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const pick = <T,>(arr: T[]): T => arr[Math.floor(next() * arr.length)];
  const shuffle = <T,>(arr: T[]): T[] => {
    const a2 = [...arr];
    for (let i = a2.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a2[i], a2[j]] = [a2[j], a2[i]]; }
    return a2;
  };
  return { next, pick, shuffle };
}
type R = ReturnType<typeof rng>;

const fill = (s: string, vars: Record<string, string | number>) => Object.entries(vars).reduce((acc, [k, v]) => acc.split(`{${k}}`).join(String(v)), s);
const T = (lang: UiLang, t: Text, vars: Record<string, string | number> = {}) => fill(tx(t, lang), vars);

/** Make a question from a right answer and distractors (deduplicated, 4 options when possible). */
function mcq(r: R, base: Omit<GeoQuestion, 'options' | 'answer'>, right: string, wrong: string[]): GeoQuestion | null {
  const ws = [...new Set(wrong.filter((w) => w && w !== right))];
  if (ws.length < 2) return null;
  const options = r.shuffle([right, ...r.shuffle(ws).slice(0, 3)]);
  return { ...base, options, answer: options.indexOf(right) };
}

// ---------- prompts ----------
const Q = {
  whichCountry: L('Which country is highlighted on the map?', 'పటంలో హైలైట్ చేసిన దేశం ఏది?', 'नक्शे पर कौन सा देश चमक रहा है?'),
  whichState: L('Which state or union territory is highlighted on the map?', 'పటంలో హైలైట్ చేసిన రాష్ట్రం లేదా కేంద్రపాలిత ప్రాంతం ఏది?', 'नक्शे पर कौन सा राज्य या केंद्र शासित प्रदेश चमक रहा है?'),
  itIs: L('It is {name}.', 'అది {name}.', 'यह {name} है।'),
  continentOf: L('In which continent is {name}?', '{name} ఏ ఖండంలో ఉంది?', '{name} किस महाद्वीप में है?'),
  continentIs: L('{name} is in {c}.', '{name} {c}లో ఉంది.', '{name} {c} में है।'),
  capitalOf: L('What is the capital of {name}?', '{name} రాజధాని ఏది?', '{name} की राजधानी क्या है?'),
  capitalIs: L('The capital of {name} is {cap}.', '{name} రాజధాని {cap}.', '{name} की राजधानी {cap} है।'),
  countryOfCapital: L('{cap} is the capital of which country?', '{cap} ఏ దేశానికి రాజధాని?', '{cap} किस देश की राजधानी है?'),
  stateOfCapital: L('{cap} is the capital of which state or union territory?', '{cap} ఏ రాష్ట్రానికి లేదా కేంద్రపాలిత ప్రాంతానికి రాజధాని?', '{cap} किस राज्य या केंद्र शासित प्रदेश की राजधानी है?'),
  flagOf: L('Whose flag is this?', 'ఇది ఏ దేశపు జెండా?', 'यह किस देश का झंडा है?'),
  flagIs: L('This is the flag of {name}.', 'ఇది {name} జెండా.', 'यह {name} का झंडा है।'),
  neighbourOf: L('Which of these shares a border with {name}?', 'వీటిలో ఏది {name}తో సరిహద్దు పంచుకుంటుంది?', 'इनमें से किसकी सीमा {name} से लगती है?'),
  neighbourIs: L('{a} and {b} share a border.', '{a}, {b} సరిహద్దు పంచుకుంటాయి.', '{a} और {b} की सीमा मिलती है।'),
  direction: L('In which direction is {a} from {b}?', '{b} నుంచి {a} ఏ దిక్కులో ఉంది?', '{b} से {a} किस दिशा में है?'),
  directionIs: L('{a} is to the {d} of {b}.', '{a} {b}కి {d}న ఉంది.', '{a}, {b} के {d} में है।'),
  landlocked: L('Which of these countries has no sea coast (is landlocked)?', 'వీటిలో ఏ దేశానికి సముద్ర తీరం లేదు (భూపరివేష్టితం)?', 'इनमें से किस देश का समुद्री तट नहीं है (स्थलरुद्ध)?'),
  landlockedIs: L('{name} is landlocked: it has no coast on the sea.', '{name} భూపరివేష్టితం: దానికి సముద్ర తీరం లేదు.', '{name} स्थलरुद्ध है: इसका कोई समुद्री तट नहीं।'),
  riverIn: L('In which country does the {river} river flow?', '{river} నది ఏ దేశంలో ప్రవహిస్తుంది?', '{river} नदी किस देश में बहती है?'),
  riverInState: L('Through which of these does the {river} flow?', '{river} వీటిలో దేని గుండా ప్రవహిస్తుంది?', '{river} इनमें से किससे होकर बहती है?'),
  riverIs: L('The {river} flows through {name}.', '{river} {name} గుండా ప్రవహిస్తుంది.', '{river} {name} से होकर बहती है।'),
  featureIn: L('Where is this found: {f}?', 'ఇది ఎక్కడ ఉంది: {f}?', 'यह कहाँ है: {f}?'),
  featureIs: L('{f} is in {name}.', '{f} {name}లో ఉంది.', '{f} {name} में है।'),
  morePeople: L('Which of these had the most people? ({src})', 'వీటిలో ఎక్కువ జనాభా దేనికి ఉంది? ({src})', 'इनमें से किसकी जनसंख्या सबसे ज़्यादा थी? ({src})'),
  morePeopleIs: L('{name}: {n} people ({src}).', '{name}: {n} మంది ({src}).', '{name}: {n} लोग ({src})।'),
  bigger: L('Which of these is the largest by area?', 'వీటిలో విస్తీర్ణంలో అతి పెద్దది ఏది?', 'इनमें से क्षेत्रफल में सबसे बड़ा कौन सा है?'),
  biggerIs: L('{name} is the largest of these: about {n} km².', 'వీటిలో {name} అతి పెద్దది: సుమారు {n} కి.మీ².', 'इनमें {name} सबसे बड़ा है: लगभग {n} किमी²।'),
  denser: L('Which of these is the most crowded (most people per km²)?', 'వీటిలో అత్యంత రద్దీ (ప్రతి కి.మీ²కి ఎక్కువ మంది) ఏది?', 'इनमें से सबसे घना (प्रति किमी² सबसे ज़्यादा लोग) कौन सा है?'),
  denserIs: L('{name} has about {n} people per km².', '{name}లో ప్రతి కి.మీ²కి సుమారు {n} మంది ఉన్నారు.', '{name} में प्रति किमी² लगभग {n} लोग हैं।'),
  whichUt: L('Which of these is a union territory, not a state?', 'వీటిలో ఏది రాష్ట్రం కాదు, కేంద్రపాలిత ప్రాంతం?', 'इनमें से कौन सा राज्य नहीं, केंद्र शासित प्रदेश है?'),
  utIs: L('{name} is a union territory, governed directly by the Union Government.', '{name} కేంద్రపాలిత ప్రాంతం; దీన్ని నేరుగా కేంద్ర ప్రభుత్వం పాలిస్తుంది.', '{name} केंद्र शासित प्रदेश है; इसका शासन सीधे केंद्र सरकार करती है।'),
  whichCoastal: L('Which of these has a sea coast?', 'వీటిలో దేనికి సముద్ర తీరం ఉంది?', 'इनमें से किसका समुद्री तट है?'),
  coastalIs: L('{name} lies on the coast.', '{name} తీరంలో ఉంది.', '{name} तट पर है।'),
  knownFor: L('Which state or UT is known for this: {x}?', 'ఇందుకు ఏ రాష్ట్రం లేదా కేం.పా.ప్రాంతం ప్రసిద్ధి: {x}?', 'कौन सा राज्य या केंद्र शासित प्रदेश इसके लिए जाना जाता है: {x}?'),
  knownIs: L('{x}: {name}.', '{x}: {name}.', '{x}: {name}।'),
  youngest: L('Which of these got its present status most recently?', 'వీటిలో ఇటీవల ప్రస్తుత హోదా పొందినది ఏది?', 'इनमें से किसे वर्तमान दर्जा सबसे हाल में मिला?'),
  youngestIs: L('{name}: {formed}.', '{name}: {formed}.', '{name}: {formed}।'),
  language: L('Which is an official language of {name}?', '{name} అధికార భాష ఏది?', '{name} की राजभाषा कौन सी है?'),
  languageIs: L('{lang} is an official language of {name}.', '{lang} {name} అధికార భాష.', '{lang} {name} की राजभाषा है।'),
  region: L('In which part of India is {name}?', '{name} భారతదేశంలో ఏ భాగంలో ఉంది?', '{name} भारत के किस भाग में है?'),
  regionIs: L('{name} is in {r}.', '{name} {r}లో ఉంది.', '{name} {r} में है।'),
};

const DIRS = { north: L('north', 'ఉత్తరం', 'उत्तर'), south: L('south', 'దక్షిణం', 'दक्षिण'), east: L('east', 'తూర్పు', 'पूर्व'), west: L('west', 'పడమర', 'पश्चिम') };

const FACT_QUESTIONS: { band: GeoBand[]; q: Text; right: Text; wrong: Text[]; why: Text }[] = [
  { band: ['c1_2', 'c3_4'], q: L('Which is the largest ocean?', 'అతి పెద్ద మహాసముద్రం ఏది?', 'सबसे बड़ा महासागर कौन सा है?'), right: OCEANS[0].name, wrong: [OCEANS[1].name, OCEANS[2].name, OCEANS[4].name], why: OCEANS[0].facts[0] },
  { band: ['c1_2', 'c3_4', 'c5_6'], q: L('Which ocean is named after India?', 'భారతదేశం పేరు మీద ఉన్న మహాసముద్రం ఏది?', 'किस महासागर का नाम भारत पर है?'), right: OCEANS[2].name, wrong: [OCEANS[0].name, OCEANS[1].name, OCEANS[3].name], why: OCEANS[2].facts[0] },
  { band: ['c1_2'], q: L('On which continent do we live?', 'మనం ఏ ఖండంలో నివసిస్తున్నాం?', 'हम किस महाद्वीप पर रहते हैं?'), right: CONTINENTS[0].name, wrong: [CONTINENTS[1].name, CONTINENTS[5].name, CONTINENTS[6].name], why: CONTINENTS[0].facts[2] },
  { band: ['c1_2', 'c3_4'], q: L('Which is the coldest continent?', 'అతి చల్లని ఖండం ఏది?', 'सबसे ठंडा महाद्वीप कौन सा है?'), right: CONTINENTS[4].name, wrong: [CONTINENTS[0].name, CONTINENTS[1].name, CONTINENTS[6].name], why: CONTINENTS[4].facts[0] },
  { band: ['c1_2', 'c3_4', 'c5_6'], q: L('Which is the largest continent?', 'అతి పెద్ద ఖండం ఏది?', 'सबसे बड़ा महाद्वीप कौन सा है?'), right: CONTINENTS[0].name, wrong: [CONTINENTS[1].name, CONTINENTS[2].name, CONTINENTS[5].name], why: CONTINENTS[0].facts[0] },
  { band: ['c1_2', 'c3_4'], q: L('Which is the smallest ocean?', 'అతి చిన్న మహాసముద్రం ఏది?', 'सबसे छोटा महासागर कौन सा है?'), right: OCEANS[4].name, wrong: [OCEANS[0].name, OCEANS[1].name, OCEANS[2].name], why: OCEANS[4].facts[0] },
  { band: ['c1_2', 'c3_4', 'c5_6'], q: L('Which ocean flows all around Antarctica?', 'అంటార్కిటికా చుట్టూ ప్రవహించే మహాసముద్రం ఏది?', 'कौन सा महासागर अंटार्कटिका के चारों ओर बहता है?'), right: OCEANS[3].name, wrong: [OCEANS[4].name, OCEANS[1].name, OCEANS[2].name], why: OCEANS[3].facts[0] },
  { band: ['c1_2', 'c3_4'], q: L('How many continents are there?', 'ఎన్ని ఖండాలు ఉన్నాయి?', 'कितने महाद्वीप हैं?'), right: L('7', '7', '7'), wrong: [L('5', '5', '5'), L('6', '6', '6'), L('9', '9', '9')], why: CONTINENTS[0].facts[0] },
  { band: ['c5_6', 'c7_8'], q: L('Where is the deepest place on Earth, the Mariana Trench?', 'భూమిపై అతి లోతైన ప్రదేశం మరియానా కందకం ఎక్కడ ఉంది?', 'पृथ्वी की सबसे गहरी जगह मारियाना खाई कहाँ है?'), right: OCEANS[0].name, wrong: [OCEANS[1].name, OCEANS[2].name, OCEANS[4].name], why: OCEANS[0].facts[1] },
  { band: ['c5_6', 'c7_8', 'c9_10'], q: L('Which line divides the Earth into the northern and southern halves?', 'భూమిని ఉత్తర, దక్షిణ భాగాలుగా విభజించే రేఖ ఏది?', 'कौन सी रेखा पृथ्वी को उत्तरी और दक्षिणी भागों में बाँटती है?'), right: L('The equator', 'భూమధ్యరేఖ', 'भूमध्य रेखा'), wrong: [L('The prime meridian', 'ప్రధాన రేఖాంశం', 'प्रधान मध्याह्न रेखा'), L('The Tropic of Cancer', 'కర్కటరేఖ', 'कर्क रेखा'), L('The Arctic Circle', 'ఆర్కిటిక్ వృత్తం', 'आर्कटिक वृत्त')], why: BAND_INFO.c5_6.lessons[0].body },
  { band: ['c7_8', 'c9_10'], q: L('In India, how is the census done?', 'భారతదేశంలో జనగణన ఎలా జరుగుతుంది?', 'भारत में जनगणना कैसे होती है?'), right: L('By counting every person, usually every 10 years', 'ప్రతి వ్యక్తిని లెక్కించడం ద్వారా, సాధారణంగా ప్రతి 10 ఏళ్లకు', 'हर व्यक्ति की गिनती करके, आमतौर पर हर 10 साल में'), wrong: [L('By guessing from photos', 'ఫోటోల నుంచి ఊహించడం ద్వారా', 'तस्वीरों से अनुमान लगाकर'), L('By counting only cities', 'నగరాలను మాత్రమే లెక్కించడం ద్వారా', 'सिर्फ़ शहरों की गिनती करके'), L('Every year by each school', 'ప్రతి ఏటా ప్రతి పాఠశాల ద్వారా', 'हर साल हर स्कूल द्वारा')], why: BAND_INFO.c7_8.vocabulary[1].meaning },
  { band: ['c9_10'], q: L('Why does Greenland look bigger on many flat maps than on a globe?', 'చాలా చదునైన పటాల్లో గ్రీన్‌ల్యాండ్ గ్లోబ్‌పై కంటే ఎందుకు పెద్దగా కనిపిస్తుంది?', 'कई सपाट नक्शों पर ग्रीनलैंड ग्लोब से बड़ा क्यों दिखता है?'), right: L('Flat maps stretch places far from the equator', 'చదునైన పటాలు భూమధ్యరేఖకు దూరంగా ఉన్న ప్రదేశాలను సాగదీస్తాయి', 'सपाट नक्शे भूमध्य रेखा से दूर की जगहों को खींच देते हैं'), wrong: [L('Greenland is growing every year', 'గ్రీన్‌ల్యాండ్ ప్రతి ఏటా పెరుగుతోంది', 'ग्रीनलैंड हर साल बढ़ रहा है'), L('The globe is drawn smaller', 'గ్లోబ్ చిన్నగా గీయబడింది', 'ग्लोब छोटा बनाया गया है'), L('Ice is counted twice', 'మంచు రెండుసార్లు లెక్కించబడుతుంది', 'बर्फ़ दो बार गिनी जाती है')], why: BAND_INFO.c9_10.vocabulary[0].meaning },
  { band: ['c9_10'], q: L('Population density is…', 'జనసాంద్రత అంటే…', 'जनसंख्या घनत्व है…'), right: L('people divided by area', 'ప్రజలు ÷ విస్తీర్ణం', 'लोग ÷ क्षेत्रफल'), wrong: [L('area divided by people', 'విస్తీర్ణం ÷ ప్రజలు', 'क्षेत्रफल ÷ लोग'), L('people times area', 'ప్రజలు × విస్తీర్ణం', 'लोग × क्षेत्रफल'), L('the number of cities', 'నగరాల సంఖ్య', 'शहरों की संख्या')], why: BAND_INFO.c7_8.vocabulary[3].meaning },
];

const INDIA_FACT_QUESTIONS: typeof FACT_QUESTIONS = [
  { band: ['c1_2', 'c3_4'], q: L('How many states does India have?', 'భారతదేశంలో ఎన్ని రాష్ట్రాలు ఉన్నాయి?', 'भारत में कितने राज्य हैं?'), right: L('28', '28', '28'), wrong: [L('8', '8', '8'), L('29', '29', '29'), L('36', '36', '36')], why: BAND_INFO.c1_2.lessons[2].body },
  { band: ['c1_2', 'c3_4', 'c5_6'], q: L('What is the capital of India?', 'భారతదేశ రాజధాని ఏది?', 'भारत की राजधानी क्या है?'), right: L('New Delhi', 'న్యూఢిల్లీ', 'नई दिल्ली'), wrong: [L('Mumbai', 'ముంబై', 'मुंबई'), L('Kolkata', 'కోల్‌కతా', 'कोलकाता'), L('Hyderabad', 'హైదరాబాద్', 'हैदराबाद')], why: L('New Delhi is the capital of India.', 'న్యూఢిల్లీ భారతదేశ రాజధాని.', 'नई दिल्ली भारत की राजधानी है।') },
  { band: ['c1_2', 'c3_4'], q: L('How many union territories does India have?', 'భారతదేశంలో ఎన్ని కేంద్రపాలిత ప్రాంతాలు ఉన్నాయి?', 'भारत में कितने केंद्र शासित प्रदेश हैं?'), right: L('8', '8', '8'), wrong: [L('7', '7', '7'), L('10', '10', '10'), L('28', '28', '28')], why: BAND_INFO.c1_2.lessons[2].body },
  { band: ['c3_4', 'c5_6', 'c7_8'], q: L('Which is the highest mountain in India?', 'భారతదేశంలో ఎత్తైన పర్వతం ఏది?', 'भारत का सबसे ऊँचा पर्वत कौन सा है?'), right: L('Kangchenjunga', 'కాంచనజంగా', 'कंचनजंगा'), wrong: [L('Mount Everest', 'ఎవరెస్ట్', 'एवरेस्ट'), L('Nanda Devi', 'నందాదేవి', 'नंदा देवी'), L('Anamudi', 'ఆనైముడి', 'अनामुडी')], why: L('Kangchenjunga (8,586 m) is on the border of Sikkim. Everest is in Nepal.', 'కాంచనజంగా (8,586 మీ) సిక్కిం సరిహద్దులో ఉంది. ఎవరెస్ట్ నేపాల్‌లో ఉంది.', 'कंचनजंगा (8,586 मी) सिक्किम की सीमा पर है। एवरेस्ट नेपाल में है।') },
  { band: ['c5_6', 'c7_8', 'c9_10'], q: L('Which river flows west into the Arabian Sea?', 'ఏ నది పడమరగా అరేబియా సముద్రంలోకి ప్రవహిస్తుంది?', 'कौन सी नदी पश्चिम की ओर अरब सागर में बहती है?'), right: L('Narmada', 'నర్మద', 'नर्मदा'), wrong: [L('Godavari', 'గోదావరి', 'गोदावरी'), L('Krishna', 'కృష్ణ', 'कृष्णा'), L('Mahanadi', 'మహానది', 'महानदी')], why: BAND_INFO.c5_6.lessons[1].body },
  { band: ['c9_10', 'c7_8'], q: L('When was the last full census of India held?', 'భారతదేశ చివరి పూర్తి జనగణన ఎప్పుడు జరిగింది?', 'भारत की पिछली पूरी जनगणना कब हुई थी?'), right: L('2011', '2011', '2011'), wrong: [L('2001', '2001', '2001'), L('2021', '2021', '2021'), L('2015', '2015', '2015')], why: BAND_INFO.c7_8.vocabulary[1].meaning },
];

// ---------- world ----------
function worldPool(bundle: GeoBundle, band: GeoBand): CountryRecord[] {
  const c = bundle.facts.countries;
  const drawn = new Set(bundle.countries.map((f) => f.properties.id));
  if (band === 'c1_2' || band === 'c3_4') return COUNTRY_POOLS[band].map((id) => c[id]).filter(Boolean);
  return Object.values(c).filter((x) => isSovereign(x) && drawn.has(x.id) && x.capital.length && x.continent !== 'Antarctica');
}

function directionOf(a: [number, number], b: [number, number]): keyof typeof DIRS | null {
  const dx = a[0] - b[0];
  const dy = a[1] - b[1];
  if (Math.abs(dx) > 2 * Math.abs(dy) && Math.abs(dx) > 4) return dx > 0 ? 'east' : 'west';
  if (Math.abs(dy) > 2 * Math.abs(dx) && Math.abs(dy) > 4) return dy > 0 ? 'north' : 'south';
  return null;
}

type Maker = () => GeoQuestion | null;

function worldMakers(bundle: GeoBundle, band: GeoBand, lang: UiLang, r: R): Record<string, Maker> {
  const pool = worldPool(bundle, band);
  const all = worldPool(bundle, 'c5_6');
  const name = (c: CountryRecord) => countryName(c, lang);
  const feat = (id: string) => bundle.countries.find((f) => f.properties.id === id);
  const others = (c: CountryRecord, list = pool, n = 8) => r.shuffle(list.filter((x) => x.id !== c.id)).slice(0, n);
  const continentName = (c: CountryRecord) => { const k = continentOfNe(c.continent); return k ? tx(k.name, lang) : c.continent; };
  let k = 0;
  const id = (kind: string) => `w-${kind}-${k++}`;
  return {
    mapId: () => {
      const c = r.pick(pool.filter((x) => feat(x.id)));
      return mcq(r, { id: id('map'), kind: 'map', prompt: T(lang, Q.whichCountry), explanation: T(lang, Q.itIs, { name: name(c) }), highlight: { map: 'world', id: c.id } }, name(c), others(c).map(name));
    },
    continent: () => {
      const c = r.pick(pool.filter((x) => continentOfNe(x.continent)));
      const right = continentName(c);
      return mcq(r, { id: id('continent'), kind: 'continent', prompt: T(lang, Q.continentOf, { name: name(c) }), explanation: T(lang, Q.continentIs, { name: name(c), c: right }), highlight: { map: 'world', id: c.id } }, right, CONTINENTS.map((x) => tx(x.name, lang)));
    },
    capital: () => {
      const c = r.pick(pool.filter((x) => x.capital.length));
      return mcq(r, { id: id('capital'), kind: 'capital', prompt: T(lang, Q.capitalOf, { name: name(c) }), explanation: T(lang, Q.capitalIs, { name: name(c), cap: c.capital[0] }) }, c.capital[0], others(c, all.length > pool.length ? all : pool).map((x) => x.capital[0]).filter(Boolean));
    },
    countryOfCapital: () => {
      const c = r.pick(pool.filter((x) => x.capital.length));
      return mcq(r, { id: id('capcountry'), kind: 'capital_country', prompt: T(lang, Q.countryOfCapital, { cap: c.capital[0] }), explanation: T(lang, Q.capitalIs, { name: name(c), cap: c.capital[0] }) }, name(c), others(c).map(name));
    },
    flag: () => {
      const c = r.pick(pool.filter((x) => x.iso2));
      return mcq(r, { id: id('flag'), kind: 'flag', prompt: T(lang, Q.flagOf), explanation: T(lang, Q.flagIs, { name: name(c) }), flagIso2: c.iso2! }, name(c), others(c).map(name));
    },
    neighbour: () => {
      const c = r.pick(pool.filter((x) => (bundle.countryNeighbours.get(x.id) || []).length));
      const nb = bundle.countryNeighbours.get(c.id) || [];
      const right = bundle.facts.countries[r.pick(nb)];
      if (!right) return null;
      const wrong = others(c, all, 40).filter((x) => !nb.includes(x.id) && x.continent === c.continent);
      return mcq(r, { id: id('neighbour'), kind: 'neighbour', prompt: T(lang, Q.neighbourOf, { name: name(c) }), explanation: T(lang, Q.neighbourIs, { a: name(c), b: name(right) }), highlight: { map: 'world', id: c.id } }, name(right), wrong.map(name));
    },
    direction: () => {
      const ref = bundle.facts.countries.IND;
      const fi = feat('IND');
      if (!ref || !fi) return null;
      const cands = r.shuffle(pool.filter((x) => x.id !== 'IND' && feat(x.id)));
      for (const c of cands) {
        const d = directionOf(centroidOf(feat(c.id)!), centroidOf(fi));
        if (!d) continue;
        const right = tx(DIRS[d], lang);
        return mcq(r, { id: id('dir'), kind: 'direction', prompt: T(lang, Q.direction, { a: name(c), b: name(ref) }), explanation: T(lang, Q.directionIs, { a: name(c), b: name(ref), d: right }), highlight: { map: 'world', id: c.id } }, right, Object.values(DIRS).map((x) => tx(x, lang)));
      }
      return null;
    },
    landlocked: () => {
      const locked = all.filter((x) => x.landlocked === true && (band === 'c5_6' ? (x.continent === 'Asia' || x.continent === 'Europe' || x.continent === 'Africa') : true));
      const c = r.pick(locked);
      const coast = r.shuffle(all.filter((x) => x.landlocked === false && x.continent === c.continent));
      return mcq(r, { id: id('landlocked'), kind: 'landlocked', prompt: T(lang, Q.landlocked), explanation: T(lang, Q.landlockedIs, { name: name(c) }), highlight: { map: 'world', id: c.id } }, name(c), coast.map(name));
    },
    river: () => {
      const withRivers = Object.keys(COUNTRY_NOTES).filter((cid) => COUNTRY_NOTES[cid].rivers.length && bundle.facts.countries[cid]);
      const cid = r.pick(withRivers);
      const c = bundle.facts.countries[cid];
      const river = r.pick(COUNTRY_NOTES[cid].rivers);
      const wrong = withRivers.filter((x) => x !== cid && !COUNTRY_NOTES[x].rivers.some((rv) => rv.split(' (')[0] === river.split(' (')[0])).map((x) => bundle.facts.countries[x]);
      return mcq(r, { id: id('river'), kind: 'river', prompt: T(lang, Q.riverIn, { river }), explanation: T(lang, Q.riverIs, { river, name: name(c) }) }, name(c), wrong.map(name));
    },
    population: () => {
      const list = r.shuffle(pool.filter((x) => x.population)).slice(0, 4);
      if (list.length < 3) return null;
      const top = [...list].sort((a, b) => b.population!.value - a.population!.value)[0];
      const src = `World Bank ${top.population!.year}`;
      const q: GeoQuestion = { id: id('pop'), kind: 'population', prompt: T(lang, Q.morePeople, { src }), explanation: T(lang, Q.morePeopleIs, { name: name(top), n: new Intl.NumberFormat('en-IN').format(top.population!.value), src }), options: [], answer: 0 };
      return mcq(r, q, name(top), list.filter((x) => x !== top).map(name));
    },
    area: () => {
      const list = r.shuffle(pool.filter((x) => x.areaKm2)).slice(0, 4);
      if (list.length < 3) return null;
      const top = [...list].sort((a, b) => b.areaKm2! - a.areaKm2!)[0];
      return mcq(r, { id: id('area'), kind: 'area', prompt: T(lang, Q.bigger), explanation: T(lang, Q.biggerIs, { name: name(top), n: new Intl.NumberFormat('en-IN').format(top.areaKm2!) }) }, name(top), list.filter((x) => x !== top).map(name));
    },
    density: () => {
      const list = r.shuffle(pool.filter((x) => x.population && x.areaKm2 && x.areaKm2 > 20000)).slice(0, 4);
      if (list.length < 3) return null;
      const d = (x: CountryRecord) => density(x.population!.value, x.areaKm2!);
      const top = [...list].sort((a, b) => d(b) - d(a))[0];
      return mcq(r, { id: id('density'), kind: 'density', prompt: T(lang, Q.denser), explanation: T(lang, Q.denserIs, { name: name(top), n: Math.round(d(top)) }) }, name(top), list.filter((x) => x !== top).map(name));
    },
  };
}

// ---------- India ----------
function indiaMakers(bundle: GeoBundle, band: GeoBand, lang: UiLang, r: R): Record<string, Maker> {
  const states = INDIA_STATES;
  const name = (s: StateProfile) => tx(s.name, lang);
  const others = (s: StateProfile, list = states) => r.shuffle(list.filter((x) => x.id !== s.id));
  const pop = (s: StateProfile) => bundle.states.find((f) => f.properties.id === s.id)?.properties.census2011 || 0;
  const area = (s: StateProfile) => bundle.stateArea.get(s.id)?.value || 0;
  let k = 0;
  const id = (kind: string) => `i-${kind}-${k++}`;
  const mainland = states.filter((s) => s.region !== 'islands');
  return {
    mapId: () => {
      const pool = band === 'c1_2' ? states.filter((s) => s.kind === 'state') : states;
      const s = r.pick(pool.filter((x) => area(x) > (band === 'c1_2' ? 20000 : 1000)));
      return mcq(r, { id: id('map'), kind: 'map', prompt: T(lang, Q.whichState), explanation: T(lang, Q.itIs, { name: name(s) }), highlight: { map: 'india', id: s.id } }, name(s), others(s, pool).map(name));
    },
    capital: () => {
      const s = r.pick(band === 'c1_2' ? states.filter((x) => x.kind === 'state') : states);
      const cap = tx(s.capital, lang);
      const wrong = others(s).filter((x) => !x.capitalCities.some((c) => s.capitalCities.includes(c))).map((x) => tx(x.capital, lang));
      return mcq(r, { id: id('capital'), kind: 'state_capital', prompt: T(lang, Q.capitalOf, { name: name(s) }), explanation: T(lang, Q.capitalIs, { name: name(s), cap }), highlight: { map: 'india', id: s.id } }, cap, wrong);
    },
    stateOfCapital: () => {
      const s = r.pick(states.filter((x) => !['punjab', 'haryana', 'chandigarh'].includes(x.id)));
      const cap = tx(s.capital, lang);
      return mcq(r, { id: id('capstate'), kind: 'capital_state', prompt: T(lang, Q.stateOfCapital, { cap }), explanation: T(lang, Q.capitalIs, { name: name(s), cap }) }, name(s), others(s).map(name));
    },
    neighbour: () => {
      const s = r.pick(states.filter((x) => (bundle.stateNeighbours.get(x.id) || []).length));
      const nb = bundle.stateNeighbours.get(s.id) || [];
      const right = stateById(r.pick(nb));
      if (!right) return null;
      return mcq(r, { id: id('neighbour'), kind: 'state_neighbour', prompt: T(lang, Q.neighbourOf, { name: name(s) }), explanation: T(lang, Q.neighbourIs, { a: name(s), b: name(right) }), highlight: { map: 'india', id: s.id } }, name(right), others(s, mainland).filter((x) => !nb.includes(x.id)).map(name));
    },
    ut: () => {
      const s = r.pick(states.filter((x) => x.kind === 'ut'));
      return mcq(r, { id: id('ut'), kind: 'ut', prompt: T(lang, Q.whichUt), explanation: T(lang, Q.utIs, { name: name(s) }) }, name(s), states.filter((x) => x.kind === 'state').map(name));
    },
    coastal: () => {
      const s = r.pick(states.filter((x) => x.coastal && x.kind === 'state'));
      return mcq(r, { id: id('coastal'), kind: 'coastal', prompt: T(lang, Q.whichCoastal), explanation: T(lang, Q.coastalIs, { name: name(s) }), highlight: { map: 'india', id: s.id } }, name(s), states.filter((x) => !x.coastal).map(name));
    },
    region: () => {
      const s = r.pick(states);
      const regions: Record<string, Text> = { north: L('North India', 'ఉత్తర భారతం', 'उत्तर भारत'), south: L('South India', 'దక్షిణ భారతం', 'दक्षिण भारत'), east: L('East India', 'తూర్పు భారతం', 'पूर्वी भारत'), west: L('West India', 'పశ్చిమ భారతం', 'पश्चिमी भारत'), central: L('Central India', 'మధ్య భారతం', 'मध्य भारत'), north_east: L('North-East India', 'ఈశాన్య భారతం', 'पूर्वोत्तर भारत'), islands: L('Islands', 'దీవులు', 'द्वीप') };
      const right = tx(regions[s.region], lang);
      return mcq(r, { id: id('region'), kind: 'region', prompt: T(lang, Q.region, { name: name(s) }), explanation: T(lang, Q.regionIs, { name: name(s), r: right }), highlight: { map: 'india', id: s.id } }, right, Object.values(regions).map((x) => tx(x, lang)));
    },
    river: () => {
      const s = r.pick(states.filter((x) => x.rivers.length));
      const river = r.pick(s.rivers);
      const base = river.split(' (')[0];
      const wrong = others(s).filter((x) => !x.rivers.some((rv) => rv.includes(base) || base.includes(rv.split(' (')[0])));
      return mcq(r, { id: id('river'), kind: 'state_river', prompt: T(lang, Q.riverInState, { river }), explanation: T(lang, Q.riverIs, { river, name: name(s) }) }, name(s), wrong.map(name));
    },
    feature: () => {
      const s = r.pick(states.filter((x) => x.features.length));
      const f = r.pick(s.features);
      const word = f.split(/[ (]/)[0];
      const wrong = others(s).filter((x) => !x.features.some((y) => y.includes(word)) && !x.places.some((y) => y.includes(word)));
      return mcq(r, { id: id('feature'), kind: 'feature', prompt: T(lang, Q.featureIn, { f }), explanation: T(lang, Q.featureIs, { f, name: name(s) }) }, name(s), wrong.map(name));
    },
    place: () => {
      const s = r.pick(states.filter((x) => x.places.length));
      const p = r.pick(s.places);
      const word = p.split(/[ ,(]/)[0];
      const wrong = others(s).filter((x) => !x.places.some((y) => y.includes(word)) && !x.history.some((y) => y.includes(word)));
      return mcq(r, { id: id('place'), kind: 'place', prompt: T(lang, Q.featureIn, { f: p }), explanation: T(lang, Q.featureIs, { f: p, name: name(s) }) }, name(s), wrong.map(name));
    },
    culture: () => {
      const s = r.pick(states.filter((x) => x.culture.length));
      const c = r.pick(s.culture);
      const word = c.split(/[ ,(]/)[0];
      const wrong = others(s).filter((x) => !x.culture.some((y) => y.includes(word)));
      return mcq(r, { id: id('culture'), kind: 'culture', prompt: T(lang, Q.knownFor, { x: c }), explanation: T(lang, Q.knownIs, { x: c, name: name(s) }) }, name(s), wrong.map(name));
    },
    economy: () => {
      const s = r.pick(states.filter((x) => x.economy.length));
      const e = r.pick(s.economy);
      const word = e.split(/[ ,(]/)[0].toLowerCase();
      const wrong = others(s).filter((x) => !x.economy.some((y) => y.toLowerCase().includes(word)));
      return mcq(r, { id: id('economy'), kind: 'economy', prompt: T(lang, Q.knownFor, { x: e }), explanation: T(lang, Q.knownIs, { x: e, name: name(s) }) }, name(s), wrong.map(name));
    },
    history: () => {
      const s = r.pick(states.filter((x) => x.history.length));
      const h = r.pick(s.history);
      const word = h.split(/[ ,(]/)[0];
      const wrong = others(s).filter((x) => !x.history.some((y) => y.includes(word)) && !x.places.some((y) => y.includes(word)));
      return mcq(r, { id: id('history'), kind: 'history', prompt: T(lang, Q.featureIn, { f: h }), explanation: T(lang, Q.featureIs, { f: h, name: name(s) }) }, name(s), wrong.map(name));
    },
    language: () => {
      const s = r.pick(states.filter((x) => x.kind === 'state' && x.languages.length && !x.languages.includes('Hindi') && !x.languages.includes('English')));
      const lng = s.languages[0];
      const wrong = [...new Set(states.flatMap((x) => x.languages).map((x) => x.split(' (')[0]))].filter((x) => !s.languages.some((y) => y.startsWith(x)) && !['English', 'Hindi'].includes(x));
      return mcq(r, { id: id('lang'), kind: 'language', prompt: T(lang, Q.language, { name: name(s) }), explanation: T(lang, Q.languageIs, { lang: lng, name: name(s) }) }, lng.split(' (')[0], wrong);
    },
    population: () => {
      const list = r.shuffle(states.filter((x) => x.kind === 'state')).slice(0, 4);
      const top = [...list].sort((a, b) => pop(b) - pop(a))[0];
      const src = 'Census 2011';
      return mcq(r, { id: id('pop'), kind: 'population', prompt: T(lang, Q.morePeople, { src }), explanation: T(lang, Q.morePeopleIs, { name: name(top), n: new Intl.NumberFormat('en-IN').format(pop(top)), src }) }, name(top), list.filter((x) => x !== top).map(name));
    },
    area: () => {
      const list = r.shuffle(states.filter((x) => x.kind === 'state')).slice(0, 4);
      const top = [...list].sort((a, b) => area(b) - area(a))[0];
      return mcq(r, { id: id('area'), kind: 'area', prompt: T(lang, Q.bigger), explanation: T(lang, Q.biggerIs, { name: name(top), n: new Intl.NumberFormat('en-IN').format(area(top)) }) }, name(top), list.filter((x) => x !== top).map(name));
    },
    density: () => {
      const list = r.shuffle(states.filter((x) => x.kind === 'state')).slice(0, 4);
      const d = (x: StateProfile) => density(pop(x), area(x));
      const top = [...list].sort((a, b) => d(b) - d(a))[0];
      return mcq(r, { id: id('density'), kind: 'density', prompt: T(lang, Q.denser), explanation: T(lang, Q.denserIs, { name: name(top), n: Math.round(d(top)) }) }, name(top), list.filter((x) => x !== top).map(name));
    },
    youngest: () => {
      const year = (s: StateProfile) => parseInt(s.formed.match(/\d{4}/g)!.slice(-1)[0], 10);
      const pool = states.filter((x) => x.kind === 'state');
      const list = r.shuffle(pool).slice(0, 4);
      const sorted = [...list].sort((a, b) => year(b) - year(a));
      if (year(sorted[0]) === year(sorted[1])) return null;
      return mcq(r, { id: id('young'), kind: 'formed', prompt: T(lang, Q.youngest), explanation: T(lang, Q.youngestIs, { name: name(sorted[0]), formed: sorted[0].formed }) }, name(sorted[0]), list.filter((x) => x !== sorted[0]).map(name));
    },
  };
}

/** Which kinds of question each band gets, and how many of each. */
const PLAN: Record<MapKind, Record<GeoBand, [string, number][]>> = {
  world: {
    c1_2: [['fact', 5], ['mapId', 2], ['continent', 2], ['flag', 1]],
    c3_4: [['flag', 2], ['capital', 2], ['countryOfCapital', 1], ['neighbour', 1], ['direction', 1], ['mapId', 1], ['continent', 1], ['fact', 1]],
    c5_6: [['capital', 2], ['neighbour', 1], ['river', 2], ['landlocked', 1], ['mapId', 1], ['continent', 1], ['direction', 1], ['fact', 1]],
    c7_8: [['population', 2], ['area', 2], ['capital', 1], ['river', 1], ['landlocked', 1], ['neighbour', 1], ['mapId', 1], ['fact', 1]],
    c9_10: [['density', 2], ['population', 1], ['area', 1], ['neighbour', 1], ['landlocked', 1], ['river', 1], ['mapId', 1], ['fact', 2]],
  },
  india: {
    c1_2: [['fact', 3], ['capital', 3], ['mapId', 2], ['ut', 1], ['coastal', 1]],
    c3_4: [['capital', 2], ['stateOfCapital', 1], ['neighbour', 2], ['mapId', 2], ['coastal', 1], ['region', 1], ['fact', 1]],
    c5_6: [['river', 2], ['feature', 2], ['place', 1], ['mapId', 1], ['neighbour', 1], ['capital', 1], ['culture', 1], ['fact', 1]],
    c7_8: [['population', 2], ['area', 1], ['economy', 2], ['language', 1], ['youngest', 1], ['river', 1], ['place', 1], ['fact', 1]],
    c9_10: [['density', 2], ['population', 1], ['economy', 1], ['history', 2], ['youngest', 1], ['language', 1], ['feature', 1], ['fact', 1]],
  },
};
const FALLBACK: Record<MapKind, string[]> = { world: ['mapId', 'capital', 'continent', 'flag'], india: ['mapId', 'capital', 'neighbour', 'region'] };

export function makeQuiz(map: MapKind, band: GeoBand, lang: UiLang, bundle: GeoBundle, seed: string): GeoQuestion[] {
  const r = rng(`${map}|${band}|${seed}`);
  const makers = map === 'world' ? worldMakers(bundle, band, lang, r) : indiaMakers(bundle, band, lang, r);
  const facts = r.shuffle((map === 'world' ? FACT_QUESTIONS : INDIA_FACT_QUESTIONS).filter((f) => f.band.includes(band)));
  let fi = 0;
  const factQ = (): GeoQuestion | null => {
    const f = facts[fi++];
    if (!f) return null;
    return mcq(r, { id: `${map}-fact-${fi}`, kind: 'fact', prompt: tx(f.q, lang), explanation: tx(f.why, lang) }, tx(f.right, lang), f.wrong.map((w) => tx(w, lang)));
  };
  const out: GeoQuestion[] = [];
  const seen = new Set<string>();
  const add = (q: GeoQuestion | null) => {
    if (!q || out.length >= QUIZ_LENGTH) return false;
    const key = q.prompt + '|' + q.options[q.answer] + '|' + (q.highlight?.id || q.flagIso2 || '');
    if (seen.has(key)) return false;
    seen.add(key);
    out.push(q);
    return true;
  };
  for (const [kind, n] of PLAN[map][band]) {
    for (let i = 0; i < n; i++) {
      for (let tries = 0; tries < 6; tries++) if (add(kind === 'fact' ? factQ() : makers[kind]?.() ?? null)) break;
    }
  }
  for (let tries = 0; out.length < QUIZ_LENGTH && tries < 80; tries++) add(makers[r.pick(FALLBACK[map])]());
  return r.shuffle(out).map((q, i) => ({ ...q, id: `${q.id}-${i}` }));
}

export function scoreAnswers(questions: GeoQuestion[], answers: (number | null)[]): number {
  return questions.reduce((n, q, i) => n + (answers[i] === q.answer ? 1 : 0), 0);
}
