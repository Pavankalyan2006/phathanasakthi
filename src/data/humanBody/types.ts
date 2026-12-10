// Shared types for Pathana Shakthi — Human Body Explorer (Classes 1–10).
// Kept completely separate from Body Safety & Awareness data and records.

import type { UiLang } from '../uiStrings';

export type BodyBand = 'c1_2' | 'c3_4' | 'c5_6' | 'c7_8' | 'c9_10';

export type LocalizedText = Record<UiLang, string>;

export type SectionId = 'external' | 'organs' | 'skeleton' | 'systems' | 'senses' | 'health';

export type AnatomyLayer =
  | 'external'
  | 'skeleton'
  | 'muscular'
  | 'nervous'
  | 'circulatory'
  | 'respiratory'
  | 'digestive'
  | 'urinary'
  | 'organs';

export type CameraView = 'front' | 'back' | 'left' | 'right';

export type AnimationMode =
  | 'idle'
  | 'heartbeat'
  | 'breathing'
  | 'digestion'
  | 'muscle'
  | 'nervous'
  | 'skeleton';

export type BodySystemId =
  | 'skeletal'
  | 'muscular'
  | 'nervous'
  | 'circulatory'
  | 'respiratory'
  | 'digestive'
  | 'urinary';

export type ReviewStatus = 'approved' | 'needs_review' | 'draft' | 'retired';

export interface ContentMeta {
  source: string;
  reviewer: string;
  reviewDate: string;
  version: string;
  status: ReviewStatus;
}

export interface QuickCheckQuestion {
  prompt: LocalizedText;
  options: LocalizedText[];
  correctIndex: number;
  explanation: LocalizedText;
}

export interface BandedText {
  c1_2: LocalizedText;
  c3_4: LocalizedText;
  c5_6: LocalizedText;
  c7_8: LocalizedText;
  c9_10: LocalizedText;
}

export interface ExternalBodyPart {
  id: string;
  meshId: string;
  name: LocalizedText;
  pronunciation: string;
  regionGroup: 'head' | 'torso' | 'arms' | 'legs' | 'surface';
  cameraView: CameraView;
  location: LocalizedText;
  functionSummary: LocalizedText;
  explanation: BandedText;
  example: LocalizedText;
  relatedParts: string[];
  animationMode?: AnimationMode;
  checkQuestion: QuickCheckQuestion;
  meta: ContentMeta;
}

export interface InternalOrgan {
  id: string;
  meshId: string;
  name: LocalizedText;
  pronunciation: string;
  location: LocalizedText;
  mainFunction: LocalizedText;
  howItWorks: BandedText;
  relatedSystems: BodySystemId[];
  layer: AnatomyLayer;
  animationMode: AnimationMode;
  animationSteps: LocalizedText[];
  facts: LocalizedText[];
  analogy?: LocalizedText;
  checkQuestion: QuickCheckQuestion;
  meta: ContentMeta;
}

export interface SkeletonMuscleItem {
  id: string;
  meshId: string;
  kind: 'bone' | 'muscle' | 'joint';
  name: LocalizedText;
  pronunciation: string;
  layer: 'skeleton' | 'muscular';
  location: LocalizedText;
  role: LocalizedText;
  explanation: BandedText;
  movementConnection: LocalizedText;
  animationMode: 'skeleton' | 'muscle';
  meta: ContentMeta;
}

export interface BodySystemInfo {
  id: BodySystemId;
  name: LocalizedText;
  layer: AnatomyLayer;
  animationMode: AnimationMode;
  purpose: LocalizedText;
  explanation: BandedText;
  mainOrgans: LocalizedText[];
  organIds: string[];
  steps: LocalizedText[];
  interactions: LocalizedText[];
  everydayExample: LocalizedText;
  activityTitle: LocalizedText;
  activitySteps: LocalizedText[];
  meta: ContentMeta;
}

export interface SenseModule {
  id: 'sight' | 'hearing' | 'smell' | 'taste' | 'touch';
  organPartId: string;
  senseName: LocalizedText;
  organName: LocalizedText;
  howItHelps: BandedText;
  environmentDemo: LocalizedText;
  safeScenarios: Array<{
    prompt: LocalizedText;
    choices: LocalizedText[];
    correctIndex: number;
    feedback: LocalizedText;
  }>;
  accessibilityNote: LocalizedText;
  meta: ContentMeta;
}

export interface HealthTopic {
  id: string;
  title: LocalizedText;
  summary: LocalizedText;
  explanation: BandedText;
  dailyHabits: LocalizedText[];
  scienceReason: LocalizedText;
  quizTip: LocalizedText;
  meta: ContentMeta;
}

export type QuizQuestionKind = 'mcq' | 'identify' | 'match' | 'label' | 'true_false';

export interface QuizQuestion {
  id: string;
  category: SectionId;
  kind: QuizQuestionKind;
  minBand: BodyBand;
  prompt: LocalizedText;
  targetPartId?: string;
  targetLayer?: AnatomyLayer;
  visualDescription?: LocalizedText;
  options: LocalizedText[];
  correctIndex: number;
  explanation: LocalizedText;
  /** Show the body model with targetPartId lit up (3D, or the drawing without WebGL). */
  showModel?: boolean;
  cameraView?: CameraView;
  /** Made from the section's own banded explanations (quizGenerated.ts), not hand-written. */
  generated?: boolean;
}

export interface QuizAttemptRecord {
  id: string;
  category: SectionId;
  classNum: number;
  score: number;
  total: number;
  percentage: number;
  version: string;
  questionIds: string[];
  completedAt: string;
}

export interface CategoryQuizSummary {
  attempts: number;
  bestScore: number | null;
  lastScore: number | null;
  rewarded: boolean;
  completedAt: string | null;
}

export interface HumanBodyProgress {
  classNum: number;
  sectionsVisited: SectionId[];
  partsStudied: string[];
  organsLearned: string[];
  systemsCompleted: BodySystemId[];
  sensesCompleted: string[];
  healthTopicsRead: string[];
  activitiesCompleted: string[];
  lessonsRewarded: SectionId[];
  quizzes: Record<SectionId, CategoryQuizSummary>;
  history: QuizAttemptRecord[];
  contentVersion: string;
  updatedAt: string;
}

export const BODY_BANDS: BodyBand[] = ['c1_2', 'c3_4', 'c5_6', 'c7_8', 'c9_10'];

export const SECTION_IDS: SectionId[] = ['external', 'organs', 'skeleton', 'systems', 'senses', 'health'];

export const ANATOMY_LAYERS: AnatomyLayer[] = [
  'external',
  'skeleton',
  'muscular',
  'nervous',
  'circulatory',
  'respiratory',
  'digestive',
  'urinary',
  'organs',
];

export const CONTENT_VERSION = '2026.1';

export function classNumOf(grade?: string | null): number | null {
  const m = String(grade || '').match(/\b(10|[1-9])\b/);
  return m ? Number(m[1]) : null;
}

export function bandOf(classNum: number | null | undefined): BodyBand {
  const n = classNum || 1;
  if (n <= 2) return 'c1_2';
  if (n <= 4) return 'c3_4';
  if (n <= 6) return 'c5_6';
  if (n <= 8) return 'c7_8';
  return 'c9_10';
}

export function tx(text: LocalizedText | undefined | null, lang: UiLang): string {
  if (!text) return '';
  return text[lang] || text.English || '';
}

export function bandTx(banded: BandedText, band: BodyBand, lang: UiLang): string {
  return tx(banded[band] || banded.c1_2, lang);
}

export const BAND_META: Record<
  BodyBand,
  { label: LocalizedText; levelName: LocalizedText; focus: LocalizedText; classes: string }
> = {
  c1_2: {
    classes: 'Classes 1–2',
    label: { English: 'Classes 1–2', Telugu: '1–2 తరగతులు', Hindi: 'कक्षा 1–2' },
    levelName: { English: 'Discover', Telugu: 'తెలుసుకో', Hindi: 'खोजें' },
    focus: {
      English: 'External body parts, five senses, simple functions and daily hygiene',
      Telugu: 'బాహ్య అవయవాలు, పంచేంద్రియాలు, సులభమైన పనులు మరియు పరిశుభ్రత',
      Hindi: 'बाहरी अंग, पाँच इंद्रियाँ, सरल कार्य और स्वच्छता',
    },
  },
  c3_4: {
    classes: 'Classes 3–4',
    label: { English: 'Classes 3–4', Telugu: '3–4 తరగతులు', Hindi: 'कक्षा 3–4' },
    levelName: { English: 'Understand', Telugu: 'అర్థం చేసుకో', Hindi: 'समझें' },
    focus: {
      English: 'Body part roles, major internal organs and healthy habits',
      Telugu: 'అవయవాల పనులు, ప్రధాన అంతర్గత అవయవాలు మరియు మంచి అలవాట్లు',
      Hindi: 'अंगों के कार्य, प्रमुख आंतरिक अंग और स्वस्थ आदतें',
    },
  },
  c5_6: {
    classes: 'Classes 5–6',
    label: { English: 'Classes 5–6', Telugu: '5–6 తరగతులు', Hindi: 'कक्षा 5–6' },
    levelName: { English: 'Explore', Telugu: 'అన్వేషించు', Hindi: 'अन्वेषण करें' },
    focus: {
      English: 'Internal organs, skeleton, muscles and how body systems work together',
      Telugu: 'అంతర్గత అవయవాలు, అస్థిపంజరం, కండరాలు మరియు శరీర వ్యవస్థలు',
      Hindi: 'आंतरिक अंग, कंकाल, मांसपेशियाँ और शरीर के तंत्र',
    },
  },
  c7_8: {
    classes: 'Classes 7–8',
    label: { English: 'Classes 7–8', Telugu: '7–8 తరగతులు', Hindi: 'कक्षा 7–8' },
    levelName: { English: 'Explain', Telugu: 'వివరించు', Hindi: 'समझाएँ' },
    focus: {
      English: 'Detailed organ functions, circulatory, respiratory, digestive and nervous systems',
      Telugu: 'వివరమైన అవయవ విధులు, రక్తప్రసరణ, శ్వాసకోశ, జీర్ణ మరియు నాడీ వ్యవస్థలు',
      Hindi: 'अंगों के विस्तृत कार्य, परिसंचरण, श्वसन, पाचन और तंत्रिका तंत्र',
    },
  },
  c9_10: {
    classes: 'Classes 9–10',
    label: { English: 'Classes 9–10', Telugu: '9–10 తరగతులు', Hindi: 'कक्षा 9–10' },
    levelName: { English: 'Apply', Telugu: 'అన్వయించు', Hindi: 'प्रयोग करें' },
    focus: {
      English: 'Anatomy, physiology, biological processes, homeostasis and health science',
      Telugu: 'శరీర నిర్మాణ శాస్త్రం, శరీరధర్మ శాస్త్రం, జీవ ప్రక్రియలు మరియు హోమియోస్టాసిస్',
      Hindi: 'शरीर रचना विज्ञान, कार्यिकी, जैविक प्रक्रियाएँ और समस्थापन',
    },
  },
};
