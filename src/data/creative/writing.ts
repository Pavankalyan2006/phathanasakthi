// Story and poem documents, word/character counts and reading time. The child's own words
// are never changed or rewritten by the app; they stay in the language they wrote in.
import { L, type CreativeBand, type Text } from './types';

export interface StoryDoc { v: 1; paragraphs: string[] }
export interface PoemDoc { v: 1; lines: string[] }
export const MAX_STORY_CHARS = 20_000;
export const MAX_POEM_CHARS = 4_000;

export const newStory = (): StoryDoc => ({ v: 1, paragraphs: [''] });
export const newPoem = (): PoemDoc => ({ v: 1, lines: ['', '', '', ''] });

/** Words: runs of letters/marks/digits in any script (Telugu and Hindi vowel signs stay inside the word). */
export function countWords(text: string): number {
  const m = text.match(/[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N}'’-]*/gu);
  return m ? m.length : 0;
}
/** Characters the child typed, counting each Telugu/Hindi akshara part as one (no spaces). */
export const countChars = (text: string) => [...text.replace(/\s+/g, '')].length;
/** Minutes to read aloud at a child's pace (about 90 words a minute; at least 1 when there is text). */
export const readingMinutes = (words: number) => (words === 0 ? 0 : Math.max(1, Math.round(words / 90)));

export const storyText = (d: StoryDoc) => d.paragraphs.join('\n\n');
export const poemText = (d: PoemDoc) => d.lines.join('\n');

export function validateStory(d: any): string | null {
  if (!d || d.v !== 1 || !Array.isArray(d.paragraphs) || d.paragraphs.length > 200) return 'Unknown story format.';
  if (!d.paragraphs.every((p: any) => typeof p === 'string')) return 'Bad paragraph.';
  if (d.paragraphs.join('').length > MAX_STORY_CHARS) return 'The story is too long to save (20,000 characters).';
  return null;
}
export function validatePoem(d: any): string | null {
  if (!d || d.v !== 1 || !Array.isArray(d.lines) || d.lines.length > 200) return 'Unknown poem format.';
  if (!d.lines.every((p: any) => typeof p === 'string' && p.length <= 300)) return 'Bad line.';
  if (d.lines.join('').length > MAX_POEM_CHARS) return 'The poem is too long to save.';
  return null;
}

export const STORY_CATEGORIES: { id: string; name: Text }[] = [
  { id: 'adventure', name: L('Adventure', 'సాహసం', 'रोमांच') },
  { id: 'fantasy', name: L('Fantasy', 'కల్పన', 'कल्पना') },
  { id: 'scifi', name: L('Science fiction', 'విజ్ఞాన కల్పన', 'विज्ञान कथा') },
  { id: 'nature', name: L('Nature', 'ప్రకృతి', 'प्रकृति') },
  { id: 'friendship', name: L('Friendship', 'స్నేహం', 'दोस्ती') },
  { id: 'educational', name: L('Learning', 'విద్య', 'शिक्षा') },
  { id: 'moral', name: L('Moral story', 'నీతి కథ', 'नैतिक कहानी') },
  { id: 'historical', name: L('Historical fiction', 'చారిత్రక కల్పన', 'ऐतिहासिक कथा') },
];
export const POEM_CATEGORIES: { id: string; name: Text }[] = [
  { id: 'nature', name: L('Nature', 'ప్రకృతి', 'प्रकृति') },
  { id: 'friendship', name: L('Friendship', 'స్నేహం', 'दोस्ती') },
  { id: 'school', name: L('School', 'బడి', 'स्कूल') },
  { id: 'family', name: L('Family', 'కుటుంబం', 'परिवार') },
  { id: 'environment', name: L('Environment', 'పర్యావరణం', 'पर्यावरण') },
  { id: 'space', name: L('Space', 'అంతరిక్షం', 'अंतरिक्ष') },
  { id: 'inspiration', name: L('Inspiration', 'స్ఫూర్తి', 'प्रेरणा') },
  { id: 'festivals', name: L('Festivals', 'పండుగలు', 'त्योहार') },
];

/** Ideas to start from, per class band. They are suggestions only; nothing is written for the child. */
export const STORY_PROMPTS: Record<CreativeBand, Text[]> = {
  c1_2: [L('Draw and tell: my pet\'s funny day.', 'గీసి చెప్పు: నా పెంపుడు జంతువు సరదా రోజు.', 'बनाकर बताओ: मेरे पालतू का मज़ेदार दिन।'), L('A little seed wants to grow. What happens?', 'ఒక చిన్న విత్తనం పెరగాలనుకుంటుంది. ఏమవుతుంది?', 'एक छोटा बीज बड़ा होना चाहता है। क्या होता है?')],
  c3_4: [L('You find a door in the school wall that was never there before…', 'బడి గోడలో ఇంతకు ముందు లేని తలుపు కనిపిస్తుంది…', 'स्कूल की दीवार में पहले न रहा एक दरवाज़ा दिखता है…'), L('Two friends share one umbrella in the rain.', 'వానలో ఇద్దరు స్నేహితులు ఒకే గొడుగు పంచుకుంటారు.', 'बारिश में दो दोस्त एक छाता बाँटते हैं।')],
  c5_6: [L('A robot arrives in your village to help farmers. Tell its first week.', 'రైతులకు సహాయం చేయడానికి నీ ఊరికి ఒక రోబో వస్తుంది. దాని మొదటి వారం చెప్పు.', 'किसानों की मदद को तुम्हारे गाँव में एक रोबोट आता है। उसका पहला हफ़्ता बताओ।'), L('Write a story that ends with: "…and that is why we never waste water."', '"…అందుకే మనం నీళ్లు వృథా చేయం" అని ముగిసే కథ రాయి.', '"…इसीलिए हम पानी बर्बाद नहीं करते" पर खत्म होने वाली कहानी लिखो।')],
  c7_8: [L('An astronaut on the Moon finds a message in Telugu. Who left it?', 'చంద్రుడిపై ఒక వ్యోమగామికి తెలుగులో ఒక సందేశం దొరుకుతుంది. ఎవరు వదిలారు?', 'चाँद पर एक अंतरिक्ष यात्री को हिंदी में संदेश मिलता है। किसने छोड़ा?'), L('Tell a day in a village 200 years ago through a child\'s eyes.', '200 ఏళ్ల క్రితం ఒక పల్లెలో ఒక రోజును ఒక పిల్లవాడి కళ్లతో చెప్పు.', '200 साल पहले के गाँव का एक दिन एक बच्चे की आँखों से बताओ।')],
  c9_10: [L('Write about a choice where doing the right thing was hard.', 'సరైనది చేయడం కష్టమైన ఒక ఎంపిక గురించి రాయి.', 'ऐसे निर्णय पर लिखो जहाँ सही करना कठिन था।'), L('Science fiction: the last tree in a city of 2080.', 'విజ్ఞాన కల్పన: 2080 నగరంలో చివరి చెట్టు.', 'विज्ञान कथा: 2080 के शहर का आखिरी पेड़।')],
};
export const POEM_PROMPTS: Record<CreativeBand, Text[]> = {
  c1_2: [L('Four lines about the rain. Each line starts with "Rain…"', 'వాన గురించి నాలుగు పంక్తులు. ప్రతి పంక్తి "వాన…"తో మొదలు.', 'बारिश पर चार पंक्तियाँ। हर पंक्ति "बारिश…" से शुरू।')],
  c3_4: [L('A poem about your mother\'s kitchen: what do you hear, smell and see?', 'అమ్మ వంటగది గురించి కవిత: ఏమి వింటావు, వాసన చూస్తావు, చూస్తావు?', 'माँ की रसोई पर कविता: क्या सुनते, सूँघते, देखते हो?')],
  c5_6: [L('Write a poem where lines 2 and 4 rhyme, about the night sky.', 'రాత్రి ఆకాశం గురించి 2, 4 పంక్తులు ప్రాస కలిసే కవిత రాయి.', 'रात के आकाश पर कविता लिखो जिसमें पंक्ति 2 और 4 तुकांत हों।')],
  c7_8: [L('An acrostic poem: the first letters of the lines spell "EARTH".', 'పంక్తుల మొదటి అక్షరాలు ఒక పదం అయ్యేలా కవిత.', 'पंक्तियों के पहले अक्षरों से एक शब्द बनाती कविता।')],
  c9_10: [L('Free verse: what does freedom mean to you?', 'స్వేచ్ఛా ఛందం: స్వాతంత్ర్యం అంటే నీకు ఏమిటి?', 'मुक्त छंद: तुम्हारे लिए आज़ादी का क्या अर्थ है?')],
};
/** Short example poems written for the app (not copied from any book). */
export const POEM_EXAMPLES: Text[] = [
  L('The sun wakes up the paddy green,\nThe crows call out, the sky is clean,\nI pack my bag and run to school,\nThe morning breeze is soft and cool.',
    'సూర్యుడు లేపెను పచ్చని పొలం,\nకాకులు అరిచెను, నీలి గగనం,\nసంచీ సర్ది బడికి పరుగు,\nచల్లని గాలి, మనసుకు వెలుగు.',
    'सूरज जागे, खेत हरे,\nकौए बोले, आसमान भरे,\nबस्ता लेकर स्कूल चलूँ,\nठंडी हवा में मैं खिलूँ।'),
];
