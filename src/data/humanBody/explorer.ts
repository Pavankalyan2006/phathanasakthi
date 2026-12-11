// Landing-page topics, class recommendations, the "find it on the 3D body" game and their words
// (English / Telugu / Hindi). Pure data + logic: used by HumanBodyPage / FindOnModelGame, unit tested.

import { EXTERNAL_BODY_PARTS } from './externalParts';
import { INTERNAL_ORGANS } from './organs';
import { SKELETON_MUSCLE_ITEMS } from './skeletonMuscles';
import { seededShuffle, hashString } from './quizGenerated';
import { bandOf, type AnatomyLayer, type AnimationMode, type BodyBand, type LocalizedText, type SectionId } from './types';

export type TopicId =
  | 'external'
  | 'organs'
  | 'skeleton'
  | 'muscles'
  | 'systems'
  | 'senses'
  | 'brain'
  | 'heart'
  | 'respiratory'
  | 'digestive'
  | 'health';

export interface ExplorerTopic {
  id: TopicId;
  /** The learning section it opens, and what to show first there. */
  section: SectionId;
  itemId?: string;
  layer?: AnatomyLayer;
  anim?: AnimationMode;
  emoji: string;
  title: LocalizedText;
  blurb: LocalizedText;
  accent: string;
}

const L = (English: string, Telugu: string, Hindi: string): LocalizedText => ({ English, Telugu, Hindi });

/** The eleven landing cards (A–K). Focus topics open a section already turned to their part, layer and animation. */
export const EXPLORER_TOPICS: ExplorerTopic[] = [
  { id: 'external', section: 'external', emoji: '🧍', accent: '#0284c7', title: L('External Body Parts', 'బాహ్య శరీర భాగాలు', 'बाहरी शारीरिक अंग'), blurb: L('Head to toes: what each part is called and what it does.', 'తల నుండి కాలి వరకు: ప్రతి భాగం పేరు, పని.', 'सिर से पैर तक: हर अंग का नाम और काम।') },
  { id: 'organs', section: 'organs', emoji: '🫀', accent: '#e11d48', title: L('Internal Organs', 'అంతర్గత అవయవాలు', 'आंतरिक अंग'), blurb: L('Ten organs inside you, where they sit and how they work.', 'మీలోని పది అవయవాలు, అవి ఎక్కడ ఉంటాయి, ఎలా పనిచేస్తాయి.', 'आपके अंदर के दस अंग, वे कहाँ हैं और कैसे काम करते हैं।') },
  { id: 'skeleton', section: 'skeleton', itemId: 'skeleton_overview', layer: 'skeleton', anim: 'skeleton', emoji: '🦴', accent: '#64748b', title: L('Human Skeleton', 'మానవ అస్థిపంజరం', 'मानव कंकाल'), blurb: L('Skull, spine, ribs, pelvis and limb bones that hold you up.', 'పుర్రె, వెన్నెముక, పక్కటెముకలు, కటి మరియు కాలు చేతుల ఎముకలు.', 'खोपड़ी, रीढ़, पसलियाँ, श्रोणि और हाथ-पैर की हड्डियाँ।') },
  { id: 'muscles', section: 'skeleton', itemId: 'biceps_triceps', layer: 'muscular', anim: 'muscle', emoji: '💪', accent: '#dc2626', title: L('Muscular System', 'కండర వ్యవస్థ', 'मांसपेशी तंत्र'), blurb: L('Watch muscles pull and relax to move your bones.', 'కండరాలు లాగి, సడలి ఎముకలను ఎలా కదుపుతాయో చూడండి.', 'देखिए मांसपेशियाँ खिंचकर और ढीली होकर हड्डियाँ कैसे हिलाती हैं।') },
  { id: 'systems', section: 'systems', emoji: '🔄', accent: '#7c3aed', title: L('Human Body Systems', 'శరీర వ్యవస్థలు', 'शरीर के तंत्र'), blurb: L('Seven systems, step by step, and how they work together.', 'ఏడు వ్యవస్థలు, దశలవారీగా, అవి కలిసి ఎలా పనిచేస్తాయి.', 'सात तंत्र, चरण दर चरण, और वे साथ कैसे काम करते हैं।') },
  { id: 'senses', section: 'senses', emoji: '👀', accent: '#f59e0b', title: L('Five Senses', 'ఐదు జ్ఞానేంద్రియాలు', 'पाँच इंद्रियाँ'), blurb: L('See, hear, smell, taste and touch the world around you.', 'చూడటం, వినడం, వాసన, రుచి, స్పర్శ.', 'देखना, सुनना, सूँघना, चखना और छूना।') },
  { id: 'brain', section: 'organs', itemId: 'brain', layer: 'nervous', anim: 'nervous', emoji: '🧠', accent: '#9333ea', title: L('Brain and Nervous System', 'మెదడు మరియు నాడీ వ్యవస్థ', 'मस्तिष्क और तंत्रिका तंत्र'), blurb: L('Follow a message from the brain along the nerves.', 'మెదడు నుండి నాడుల ద్వారా వెళ్లే సందేశాన్ని అనుసరించండి.', 'मस्तिष्क से नसों के रास्ते जाने वाले संदेश को देखिए।') },
  { id: 'heart', section: 'organs', itemId: 'heart', layer: 'circulatory', anim: 'heartbeat', emoji: '❤️', accent: '#be123c', title: L('Heart and Circulation', 'గుండె మరియు రక్తప్రసరణ', 'हृदय और रक्त संचार'), blurb: L('See the heart beat and blood travel round the body.', 'గుండె కొట్టుకోవడం, రక్తం శరీరమంతా తిరగడం చూడండి.', 'हृदय की धड़कन और पूरे शरीर में बहता रक्त देखिए।') },
  { id: 'respiratory', section: 'systems', itemId: 'respiratory', layer: 'respiratory', anim: 'breathing', emoji: '🫁', accent: '#0891b2', title: L('Respiratory System', 'శ్వాసకోశ వ్యవస్థ', 'श्वसन तंत्र'), blurb: L('Breathe in, breathe out: how the lungs fill with air.', 'శ్వాస లోపలికి, బయటికి: ఊపిరితిత్తులు గాలితో ఎలా నిండుతాయి.', 'साँस अंदर, साँस बाहर: फेफड़े हवा से कैसे भरते हैं।') },
  { id: 'digestive', section: 'systems', itemId: 'digestive', layer: 'digestive', anim: 'digestion', emoji: '🍎', accent: '#16a34a', title: L('Digestive System', 'జీర్ణ వ్యవస్థ', 'पाचन तंत्र'), blurb: L('Follow your food from the mouth to the intestines.', 'నోటి నుండి ప్రేగుల వరకు ఆహార ప్రయాణం.', 'मुँह से आँतों तक भोजन की यात्रा।') },
  { id: 'health', section: 'health', emoji: '🧼', accent: '#0d9488', title: L('Healthy Body and Hygiene', 'ఆరోగ్యకరమైన శరీరం, పరిశుభ్రత', 'स्वस्थ शरीर और स्वच्छता'), blurb: L('Clean hands, strong teeth, good food, sleep and play.', 'శుభ్రమైన చేతులు, బలమైన దంతాలు, మంచి ఆహారం, నిద్ర, ఆటలు.', 'साफ हाथ, मज़बूत दाँत, अच्छा भोजन, नींद और खेल।') },
];

/** What each class band should start with (the class-wise plan of the curriculum); the rest stays open. */
export const RECOMMENDED: Record<BodyBand, TopicId[]> = {
  c1_2: ['external', 'senses', 'health'],
  c3_4: ['external', 'organs', 'digestive', 'health'],
  c5_6: ['organs', 'skeleton', 'muscles', 'heart', 'respiratory', 'systems'],
  c7_8: ['systems', 'heart', 'respiratory', 'digestive', 'brain', 'muscles'],
  c9_10: ['systems', 'brain', 'heart', 'organs', 'health'],
};

export function topicsFor(classNum: number | null | undefined): Array<ExplorerTopic & { recommended: boolean }> {
  const rec = new Set(RECOMMENDED[bandOf(classNum)]);
  return EXPLORER_TOPICS.map((t) => ({ ...t, recommended: rec.has(t.id) }));
}

// ---------------------------------------------------------------------------
// "Find it on the 3D body": the child is told a name and taps that part on the model.
// ---------------------------------------------------------------------------

export interface FindRound {
  id: string;
  name: LocalizedText;
  layer: AnatomyLayer;
  view: 'front' | 'back';
}

/** Parts that are one clear shape on the 3D model (skin, overviews and joints are not). */
const FIND_EXTERNAL_EASY = ['head', 'hair', 'eyes', 'ears', 'nose', 'mouth', 'neck', 'shoulders', 'arms', 'hands', 'legs', 'knees', 'feet'];
const FIND_EXTERNAL_MORE = ['elbows', 'wrists', 'fingers', 'chest', 'abdomen', 'back', 'ankles', 'toes', 'teeth'];
const FIND_ORGANS_EASY = ['brain', 'heart', 'lungs', 'stomach'];
const FIND_ORGANS_MORE = ['liver', 'kidneys', 'small_intestine', 'large_intestine', 'bladder', 'pancreas'];
const FIND_BONES = ['skull', 'spine', 'rib_cage', 'pelvis', 'arm_bones', 'leg_bones'];
const FIND_MUSCLES = ['biceps_triceps', 'quadriceps_hamstrings', 'core_muscles'];

const POOLS: Record<BodyBand, string[][]> = {
  c1_2: [FIND_EXTERNAL_EASY],
  c3_4: [FIND_EXTERNAL_EASY, FIND_EXTERNAL_MORE, FIND_ORGANS_EASY],
  c5_6: [FIND_EXTERNAL_MORE, FIND_ORGANS_EASY, FIND_ORGANS_MORE, FIND_BONES],
  c7_8: [FIND_ORGANS_EASY, FIND_ORGANS_MORE, FIND_BONES, FIND_MUSCLES],
  c9_10: [FIND_ORGANS_MORE, FIND_BONES, FIND_MUSCLES, FIND_ORGANS_EASY],
};

export const FIND_ROUNDS = 6;

export function findRound(id: string): FindRound | null {
  const ext = EXTERNAL_BODY_PARTS.find((p) => p.id === id);
  if (ext) return { id, name: ext.name, layer: 'external', view: ext.cameraView === 'back' ? 'back' : 'front' };
  const organ = INTERNAL_ORGANS.find((o) => o.id === id);
  if (organ) return { id, name: organ.name, layer: organ.layer, view: 'front' };
  const sm = SKELETON_MUSCLE_ITEMS.find((s) => s.id === id);
  if (sm) return { id, name: sm.name, layer: sm.layer, view: 'front' };
  return null;
}

/** Six different parts for the child's class, taken in turn from the band's pools; a new set every game. */
export function buildFindRounds(classNum: number | null | undefined, game = 0): FindRound[] {
  const band = bandOf(classNum);
  const pools = POOLS[band].map((pool, i) => seededShuffle(pool, hashString(`find:${band}:${game}:${i}`)));
  const out: FindRound[] = [];
  const used = new Set<string>();
  for (let k = 0; out.length < FIND_ROUNDS && k < 40; k++) {
    const pool = pools[k % pools.length];
    const id = pool.find((p) => !used.has(p));
    if (!id) continue;
    used.add(id);
    const round = findRound(id);
    if (round) out.push(round);
  }
  return out;
}

/** Parts drawn on top of the asked part that belong to it: the teeth are in the mouth, the hair on the head. */
const SAME_PART: Record<string, string[]> = {
  mouth: ['teeth'],
  // The teeth sit inside a closed mouth on the 3D body: tapping the mouth finds them.
  teeth: ['mouth'],
  head: ['hair', 'eyes', 'ears', 'nose', 'mouth', 'teeth'],
};
export function isFound(target: string, tapped: string): boolean {
  return tapped === target || Boolean(SAME_PART[target]?.includes(tapped));
}

export const EXPLORER_TEXT = {
  heading: L('Explore the Amazing Human Body', 'అద్భుతమైన మానవ శరీరాన్ని అన్వేషిద్దాం', 'अद्भुत मानव शरीर की खोज करें'),
  subheading: L(
    'Discover how your body works, one amazing part at a time!',
    'మీ శరీరం ఎలా పనిచేస్తుందో, ఒక్కో భాగాన్ని చూస్తూ తెలుసుకోండి!',
    'जानिए आपका शरीर कैसे काम करता है, एक-एक अद्भुत अंग के साथ!'
  ),
  hello: L('Hi, {name}!', 'నమస్తే, {name}!', 'नमस्ते, {name}!'),
  classLabel: L('Class {n}', 'తరగతి {n}', 'कक्षा {n}'),
  language: L('Language: English', 'భాష: తెలుగు', 'भाषा: हिंदी'),
  lessonsDone: L('Lessons completed', 'పూర్తైన పాఠాలు', 'पूरे पाठ'),
  quizzesPassed: L('Quizzes passed', 'పాసైన క్విజ్‌లు', 'पास क्विज़'),
  partsStudied: L('Parts studied', 'నేర్చుకున్న భాగాలు', 'सीखे अंग'),
  overall: L('Overall', 'మొత్తం', 'कुल'),
  spinHint: L(
    'Drag to turn the body. Tap any part to learn about it.',
    'శరీరాన్ని తిప్పడానికి లాగండి. ఏ భాగాన్నైనా తాకి నేర్చుకోండి.',
    'शरीर घुमाने के लिए खींचें। किसी भी अंग को छूकर उसके बारे में जानें।'
  ),
  peek: L('Look inside:', 'లోపల చూడండి:', 'अंदर देखें:'),
  recommended: L('For your class', 'మీ తరగతికి', 'आपकी कक्षा के लिए'),
  start: L('Start learning', 'నేర్చుకోవడం ప్రారంభించండి', 'सीखना शुरू करें'),
  continue: L('Continue', 'కొనసాగించండి', 'जारी रखें'),
  done: L('Completed', 'పూర్తయింది', 'पूरा हुआ'),
  topicsTitle: L('Choose what to explore', 'ఏం నేర్చుకోవాలో ఎంచుకోండి', 'चुनिए क्या सीखना है'),
  playFind: L('Play: Find it on the body', 'ఆట: శరీరంపై కనుగొనండి', 'खेल: शरीर पर ढूँढिए'),
  playFindBlurb: L(
    'Hear a name, then tap that part on the 3D body.',
    'పేరు వినండి, ఆ భాగాన్ని 3D శరీరంపై తాకండి.',
    'नाम सुनिए, फिर 3D शरीर पर वह अंग छूइए।'
  ),
  findPrompt: L('Tap the {name}', '{name} ని తాకండి', '{name} को छूइए'),
  findRight: L('Yes! That is the {name}.', 'అవును! అది {name}.', 'हाँ! यह {name} है।'),
  findWrong: L('That is the {name}. Try again!', 'అది {name}. మళ్ళీ ప్రయత్నించండి!', 'यह {name} है। फिर से कोशिश करें!'),
  findHint: L('Look for the glowing part.', 'మెరుస్తున్న భాగాన్ని చూడండి.', 'चमकते अंग को देखिए।'),
  findSkip: L('Show me', 'చూపించు', 'दिखाओ'),
  findNext: L('Next', 'తర్వాత', 'आगे'),
  findRound: L('Part {n} of {total}', 'భాగం {n} / {total}', 'अंग {n} / {total}'),
  findDone: L('You found {n} of {total} on the first try!', 'మొదటి ప్రయత్నంలోనే {total} లో {n} కనుగొన్నారు!', 'आपने पहली बार में {total} में से {n} ढूँढे!'),
  playAgain: L('Play again', 'మళ్ళీ ఆడండి', 'फिर से खेलें'),
  close: L('Close', 'మూసివేయండి', 'बंद करें'),
  listen: L('Listen', 'వినండి', 'सुनिए'),
  showLabels: L('Name labels', 'పేర్లు', 'नाम'),
  labelsOff: L('Off', 'వద్దు', 'बंद'),
  labelsSelected: L('Chosen part', 'ఎంచుకున్నది', 'चुना अंग'),
  labelsAll: L('All', 'అన్నీ', 'सभी'),
  alsoShow: L('Also show this layer', 'ఈ పొరను కూడా చూపించు', 'यह परत भी दिखाएँ'),
  isolate: L('Show only the chosen part', 'ఎంచుకున్న భాగం మాత్రమే చూపించు', 'केवल चुना अंग दिखाएँ'),
  showAll: L('Show the whole body again', 'మళ్లీ శరీరమంతా చూపించు', 'फिर से पूरा शरीर दिखाएँ'),
  completeBody: L('Back to the complete body', 'పూర్తి శరీరానికి తిరిగి', 'पूरे शरीर पर वापस'),
  focusPart: L('Look closely at the chosen part', 'ఎంచుకున్న భాగాన్ని దగ్గరగా చూడు', 'चुने अंग को पास से देखें'),
  modelHint: L('Drag to turn · pinch or scroll to zoom · two fingers or right-drag to move · tap a part', 'తిప్పడానికి లాగండి · జూమ్‌కు చిటికెడు/స్క్రోల్ · కదిలించడానికి రెండు వేళ్లు · భాగాన్ని తాకండి', 'घुमाने के लिए खींचें · ज़ूम के लिए चुटकी/स्क्रॉल · हिलाने के लिए दो उँगलियाँ · किसी अंग को छुएँ'),
  structure: L('Part of the body', 'శరీర భాగం', 'शरीर का भाग'),
  structureNote: L('Tap other parts on the model to learn their names.', 'పేర్లు తెలుసుకోవడానికి నమూనాలో ఇతర భాగాలను తాకండి.', 'नाम जानने के लिए मॉडल पर दूसरे भाग छुएँ।'),
  backToLesson: L('Back to the lesson', 'పాఠానికి తిరిగి', 'पाठ पर वापस'),
  modelCredit: L('3D anatomy model', '3D శరీర నిర్మాణ నమూనా', '3D शरीर रचना मॉडल'),
};

export function fill(text: string, vars: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (_m, k: string) => String(vars[k] ?? ''));
}
