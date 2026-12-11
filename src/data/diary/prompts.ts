// Reflection prompts for the Personal Learning Diary, by class band. Every prompt
// is optional and can be skipped; answers stay in the child's private diary.
import type { UiLang } from '../uiStrings';

export type DiaryBand = '1-2' | '3-4' | '5-6' | '7-8' | '9-10';

export function diaryBand(classNum: number): DiaryBand {
  if (classNum <= 2) return '1-2';
  if (classNum <= 4) return '3-4';
  if (classNum <= 6) return '5-6';
  if (classNum <= 8) return '7-8';
  return '9-10';
}

export interface ReflectionPrompt {
  id: string;
  text: Record<UiLang, string>;
}

const p = (id: string, en: string, te: string, hi: string): ReflectionPrompt => ({ id, text: { English: en, Telugu: te, Hindi: hi } });

export const REFLECTION_PROMPTS: Record<DiaryBand, ReflectionPrompt[]> = {
  '1-2': [
    p('b12_new', 'What new thing did I learn today?', 'ఈ రోజు నేను నేర్చుకున్న కొత్త విషయం ఏమిటి?', 'आज मैंने कौन-सी नई बात सीखी?'),
    p('b12_enjoy', 'What did I enjoy?', 'నాకు ఏది నచ్చింది?', 'मुझे क्या अच्छा लगा?'),
    p('b12_tomorrow', 'What do I want to learn tomorrow?', 'రేపు నేను ఏమి నేర్చుకోవాలనుకుంటున్నాను?', 'कल मैं क्या सीखना चाहता/चाहती हूँ?'),
  ],
  '3-4': [
    p('b34_learn', 'What did I learn?', 'నేను ఏమి నేర్చుకున్నాను?', 'मैंने क्या सीखा?'),
    p('b34_activity', 'Which activity was interesting?', 'ఏ కార్యకలాపం ఆసక్తిగా అనిపించింది?', 'कौन-सी गतिविधि रोचक लगी?'),
    p('b34_question', 'What question do I still have?', 'నాకు ఇంకా ఏ ప్రశ్న మిగిలి ఉంది?', 'मेरे मन में अभी कौन-सा प्रश्न बाकी है?'),
  ],
  '5-6': [
    p('b56_understood', 'Which topic did I understand?', 'నాకు ఏ అంశం అర్థమైంది?', 'मुझे कौन-सा विषय समझ आया?'),
    p('b56_practice', 'Which topic needs more practice?', 'ఏ అంశానికి ఇంకా సాధన కావాలి?', 'किस विषय का और अभ्यास चाहिए?'),
    p('b56_mistake', 'What mistake did I correct?', 'నేను ఏ తప్పును సరిదిద్దుకున్నాను?', 'मैंने कौन-सी गलती सुधारी?'),
  ],
  '7-8': [
    p('b78_strategy', 'Which learning strategy helped me?', 'ఏ అభ్యాస పద్ధతి నాకు సహాయపడింది?', 'सीखने के किस तरीके ने मेरी मदद की?'),
    p('b78_improve', 'How can I improve my understanding?', 'నా అవగాహనను ఎలా మెరుగుపరచుకోవచ్చు?', 'मैं अपनी समझ कैसे बेहतर कर सकता/सकती हूँ?'),
    p('b78_connect', 'How does this topic connect to another subject?', 'ఈ అంశం మరో సబ్జెక్టుతో ఎలా ముడిపడి ఉంది?', 'यह विषय किसी दूसरे विषय से कैसे जुड़ा है?'),
  ],
  '9-10': [
    p('b910_evidence', 'What evidence shows that I understand this topic?', 'నాకు ఈ అంశం అర్థమైందని ఏ ఆధారం చూపిస్తుంది?', 'कौन-सा प्रमाण दिखाता है कि मुझे यह विषय समझ आया?'),
    p('b910_revise', 'Which concepts require revision?', 'ఏ భావనలను మళ్ళీ చదవాలి?', 'किन अवधारणाओं को दोहराने की ज़रूरत है?'),
    p('b910_target', 'What is my next preparation target?', 'నా తదుపరి తయారీ లక్ష్యం ఏమిటి?', 'मेरी तैयारी का अगला लक्ष्य क्या है?'),
    p('b910_measure', 'How will I measure improvement?', 'నా మెరుగుదలను ఎలా కొలుస్తాను?', 'मैं अपना सुधार कैसे मापूँगा/मापूँगी?'),
  ],
};

export const promptsFor = (classNum: number) => REFLECTION_PROMPTS[diaryBand(classNum)];
export const ALL_PROMPT_IDS = new Set(Object.values(REFLECTION_PROMPTS).flat().map((x) => x.id));
