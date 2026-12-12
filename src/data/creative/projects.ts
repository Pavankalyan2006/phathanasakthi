// Project-level rules shared by the browser and the server: which validator a kind uses,
// what counts as a real effort before stars are given, built-in challenges, achievements.
import { canvasEffort, validateCanvasDoc, type CanvasDoc } from './canvasDoc';
import { validateColouring } from './colouring';
import { validatePattern } from './patterns';
import { validatePoster } from './poster';
import { countWords, poemText, storyText, validatePoem, validateStory } from './writing';
import { L, PROJECT_KINDS, type ProjectKind, type ProjectSummary, type Text } from './types';

export const FINISH_STARS = 2;
export const CHALLENGE_STARS = 5;

export function validateDoc(kind: ProjectKind, doc: any): string | null {
  switch (kind) {
    case 'drawing': case 'painting': return validateCanvasDoc(doc);
    case 'story': return validateStory(doc);
    case 'poem': return validatePoem(doc);
    case 'poster': return validatePoster(doc);
    case 'colouring': return validateColouring(doc);
    case 'pattern': return validatePattern(doc);
  }
  return 'Unknown project type.';
}

/** Has the child really made something? (stars for "finished" only then) */
export function meaningful(kind: ProjectKind, doc: any): boolean {
  if (validateDoc(kind, doc)) return false;
  switch (kind) {
    case 'drawing': case 'painting': return canvasEffort(doc as CanvasDoc) >= 5;
    case 'story': return countWords(storyText(doc)) >= 30;
    case 'poem': return doc.lines.filter((l: string) => countWords(l) > 0).length >= 4;
    case 'poster': return doc.layers.length >= 2;
    case 'colouring': return Object.keys(doc.fills).length >= 3;
    case 'pattern': return doc.mode === 'repeat' ? true : canvasEffort(doc.canvas) >= 3;
  }
  return false;
}

export const KIND_INFO: Record<ProjectKind, { emoji: string; name: Text }> = {
  drawing: { emoji: '✏️', name: L('Drawing', 'బొమ్మ గీయడం', 'चित्र बनाना') },
  painting: { emoji: '🖌️', name: L('Painting', 'రంగులు వేయడం', 'पेंटिंग') },
  story: { emoji: '📖', name: L('Story', 'కథ', 'कहानी') },
  poem: { emoji: '📝', name: L('Poem', 'కవిత', 'कविता') },
  poster: { emoji: '🪧', name: L('Poster', 'పోస్టర్', 'पोस्टर') },
  colouring: { emoji: '🖍️', name: L('Colouring', 'రంగులు నింపడం', 'रंग भरना') },
  pattern: { emoji: '🔷', name: L('Shapes & patterns', 'ఆకారాలు & నమూనాలు', 'आकार और पैटर्न') },
};

export interface BuiltInChallenge { id: string; period: 'daily' | 'weekly' | 'monthly'; kind: ProjectKind; title: Text; description: Text; deadline: string }
const DAILY: Omit<BuiltInChallenge, 'id' | 'period' | 'deadline'>[] = [
  { kind: 'drawing', title: L('Draw your favourite fruit', 'నీకు ఇష్టమైన పండు గీయి', 'अपना पसंदीदा फल बनाओ'), description: L('Use at least three colours.', 'కనీసం మూడు రంగులు వాడు.', 'कम से कम तीन रंग लगाओ।') },
  { kind: 'poem', title: L('A 4-line poem about the sky', 'ఆకాశం గురించి 4 పంక్తుల కవిత', 'आसमान पर 4 पंक्तियों की कविता'), description: L('Day sky or night sky — you choose.', 'పగటి ఆకాశం లేదా రాత్రి ఆకాశం — నీ ఇష్టం.', 'दिन का या रात का आसमान — तुम चुनो।') },
  { kind: 'colouring', title: L('Colour a page in only cool colours', 'చల్లని రంగులతో మాత్రమే ఒక పేజీ నింపు', 'सिर्फ़ ठंडे रंगों से एक पेज भरो'), description: L('Blues, greens and purples only.', 'నీలం, ఆకుపచ్చ, ఊదా మాత్రమే.', 'केवल नीला, हरा और बैंगनी।') },
  { kind: 'pattern', title: L('Make a mandala', 'ఒక మండలం చేయి', 'एक मंडल बनाओ'), description: L('Use the mandala tool and three shapes.', 'మండల సాధనం, మూడు ఆకారాలు వాడు.', 'मंडल टूल और तीन आकार लगाओ।') },
  { kind: 'painting', title: L('Paint a sunset', 'సూర్యాస్తమయం రంగులు వేయి', 'सूर्यास्त पेंट करो'), description: L('Try the watercolour brush.', 'వాటర్‌కలర్ బ్రష్ ప్రయత్నించు.', 'वॉटरकलर ब्रश आज़माओ।') },
  { kind: 'story', title: L('A story in 5 sentences', '5 వాక్యాల కథ', '5 वाक्यों की कहानी'), description: L('Beginning, middle and end.', 'మొదలు, మధ్య, ముగింపు.', 'शुरुआत, बीच और अंत।') },
  { kind: 'poster', title: L('Poster: one good habit', 'పోస్టర్: ఒక మంచి అలవాటు', 'पोस्टर: एक अच्छी आदत'), description: L('A big title and one picture.', 'పెద్ద శీర్షిక, ఒక బొమ్మ.', 'एक बड़ा शीर्षक और एक चित्र।') },
];
const WEEKLY: Omit<BuiltInChallenge, 'id' | 'period' | 'deadline'>[] = [
  { kind: 'poster', title: L('Save Water week', 'నీటి పొదుపు వారం', 'पानी बचाओ सप्ताह'), description: L('Make a poster your school could put up.', 'బడిలో పెట్టగలిగే పోస్టర్ చేయి.', 'ऐसा पोस्टर बनाओ जो स्कूल में लग सके।') },
  { kind: 'story', title: L('My village, 100 years from now', '100 ఏళ్ల తర్వాత నా ఊరు', '100 साल बाद मेरा गाँव'), description: L('At least 100 words.', 'కనీసం 100 పదాలు.', 'कम से कम 100 शब्द।') },
  { kind: 'drawing', title: L('Draw the solar system', 'సౌరకుటుంబాన్ని గీయి', 'सौरमंडल बनाओ'), description: L('All 8 planets in order.', '8 గ్రహాలూ క్రమంలో.', 'आठों ग्रह क्रम से।') },
];
const MONTHLY: Omit<BuiltInChallenge, 'id' | 'period' | 'deadline'>[] = [
  { kind: 'painting', title: L('My family', 'నా కుటుంబం', 'मेरा परिवार'), description: L('Paint the people you live with.', 'నీతో ఉండే వారిని రంగులతో వేయి.', 'जिनके साथ रहते हो उन्हें पेंट करो।') },
  { kind: 'poem', title: L('A festival poem', 'పండుగ కవిత', 'त्योहार कविता'), description: L('Any festival you love.', 'నీకు ఇష్టమైన ఏ పండుగైనా.', 'कोई भी पसंदीदा त्योहार।') },
];

const dayNo = (day: string) => Math.floor(Date.parse(`${day}T00:00:00Z`) / 86_400_000);
const addDays = (day: string, n: number) => new Date(Date.parse(`${day}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
/** Today's, this week's and this month's built-in challenges for an India day "YYYY-MM-DD". */
export function builtInChallenges(day: string): BuiltInChallenge[] {
  const dn = dayNo(day);
  const weekStart = addDays(day, -((new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7));
  const [y, m] = day.split('-').map(Number);
  const monthEnd = new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
  const w = Math.floor((dn + 3) / 7);
  return [
    { ...DAILY[dn % DAILY.length], id: `daily-${day}`, period: 'daily', deadline: day },
    { ...WEEKLY[w % WEEKLY.length], id: `weekly-${weekStart}`, period: 'weekly', deadline: addDays(weekStart, 6) },
    { ...MONTHLY[(y * 12 + m) % MONTHLY.length], id: `monthly-${day.slice(0, 7)}`, period: 'monthly', deadline: monthEnd },
  ];
}

export interface TeacherChallenge { id: string; title: string; description: string; kind: ProjectKind; deadline: string; section: string; reference: string; status: 'open' | 'closed'; grade: string; createdAt: string }
export function cleanChallenge(input: any): { error: string } | Omit<TeacherChallenge, 'id' | 'grade' | 'createdAt'> {
  const title = String(input?.title ?? '').trim().slice(0, 100);
  const description = String(input?.description ?? '').trim().slice(0, 1000);
  const reference = String(input?.reference ?? '').trim().slice(0, 300);
  const kind = String(input?.kind ?? '') as ProjectKind;
  const deadline = String(input?.deadline ?? '');
  const section = String(input?.section ?? 'all').trim().slice(0, 10) || 'all';
  const status = input?.status === 'closed' ? 'closed' : 'open';
  if (title.length < 3) return { error: 'Give the challenge a title.' };
  if (!PROJECT_KINDS.includes(kind)) return { error: 'Pick what the children should make.' };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(deadline) || Number.isNaN(Date.parse(deadline))) return { error: 'Pick a deadline.' };
  return { title, description, kind, deadline, section, reference, status };
}
export const isLate = (deadline: string, day: string) => day > deadline;

export interface Achievement { id: string; emoji: string; name: Text; earned: boolean }
export function achievements(projects: ProjectSummary[], submissions: number): Achievement[] {
  const finished = projects.filter((p) => p.status === 'finished');
  const kinds = new Set(finished.map((p) => p.kind));
  const count = (k: ProjectKind) => finished.filter((p) => p.kind === k).length;
  return [
    { id: 'first', emoji: '🌟', name: L('First creation', 'మొదటి సృష్టి', 'पहली रचना'), earned: finished.length >= 1 },
    { id: 'artist', emoji: '🎨', name: L('Young artist (5 artworks)', 'యువ చిత్రకారుడు (5 చిత్రాలు)', 'युवा कलाकार (5 चित्र)'), earned: count('drawing') + count('painting') + count('colouring') >= 5 },
    { id: 'author', emoji: '📚', name: L('Author (3 stories)', 'రచయిత (3 కథలు)', 'लेखक (3 कहानियाँ)'), earned: count('story') >= 3 },
    { id: 'poet', emoji: '🪶', name: L('Poet (3 poems)', 'కవి (3 కవితలు)', 'कवि (3 कविताएँ)'), earned: count('poem') >= 3 },
    { id: 'designer', emoji: '🪧', name: L('Designer (2 posters)', 'డిజైనర్ (2 పోస్టర్లు)', 'डिज़ाइनर (2 पोस्टर)'), earned: count('poster') >= 2 },
    { id: 'all_rounder', emoji: '🏅', name: L('All-rounder (5 kinds)', 'అన్నింటా (5 రకాలు)', 'हरफ़नमौला (5 प्रकार)'), earned: kinds.size >= 5 },
    { id: 'challenger', emoji: '🏆', name: L('Took a class challenge', 'తరగతి సవాలులో పాల్గొన్నాను', 'कक्षा चुनौती में भाग लिया'), earned: submissions >= 1 },
  ];
}
