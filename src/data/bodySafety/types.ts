// My Body, My Safety: shared types (browser and server).
// Content is static code like the Exercises catalogue; Firestore keeps only
// the child's minimal progress (server/bodySafetyRoutes.ts). Nothing here
// asks a child about their own experiences, and nothing records which body
// region a child looked at.
import type { UiLang } from '../uiStrings';

export type Text = Record<UiLang, string>;
export const L = (English: string, Telugu: string, Hindi: string): Text => ({ English, Telugu, Hindi });
export const tx = (text: Text | undefined, lang: UiLang | undefined): string =>
  (text && ((lang && text[lang]) || text.English)) || '';

/** Class bands; each has its own explanations and focus topics. */
export type BandId = 'c1_2' | 'c3_4' | 'c5_6' | 'c7_8' | 'c9_10';
export const BANDS: BandId[] = ['c1_2', 'c3_4', 'c5_6', 'c7_8', 'c9_10'];

export type View = 'front' | 'back';

export type RegionId =
  | 'head_face'
  | 'arms_hands'
  | 'chest'
  | 'tummy'
  | 'private_front'
  | 'legs_feet'
  | 'back'
  | 'bottom';

/** A region of the clothed figure (semantic, independent of the drawing). */
export interface Region {
  id: RegionId;
  label: Text;
  /** Covered by a swimsuit / underwear: private. */
  private: boolean;
  views: View[];
}

/** What the panel shows for one region in one class band. */
export interface RegionLesson {
  about: Text;
  safe: Text[];
  unsafe: Text[];
}

/** Sections shared by every region of a band (feelings, what to do, who to tell). */
export interface BandLesson {
  title: Text;
  /** The teacher's welcome after "Hello, {name}!". */
  welcome: Text;
  /** Focus topics for this band, shown as cards and read by the teacher. */
  focus: { title: Text; text: Text }[];
  /** Extra line in the unsafe section of a private region. */
  privateRule: Text;
  /** Unsafe or unwanted touch signs that apply to every region. */
  unsafeSigns: Text[];
  feelings: Text[];
  whatToDo: Text[];
  whoToTell: Text[];
  /** Health and hygiene help, explained carefully. */
  careNote: Text;
}

export type OutfitStyle = 'frock' | 'pinafore' | 'kurta_pyjama' | 'uniform_skirt' | 'salwar_dupatta';
export type HairStyle = 'two_puffs' | 'two_plaits' | 'one_plait' | 'ponytail' | 'long_plait' | 'bun';

/** The drawn model for one class: proportions, outfit and how detailed the labels are. */
export interface ClassModel {
  classNum: number;
  band: BandId;
  /** Head height as a share of body height (younger = bigger head). */
  headRatio: number;
  /** Overall figure height inside the 0-100 x 0-200 drawing. */
  height: number;
  outfit: OutfitStyle;
  colors: { top: string; bottom: string; accent: string; hair: string; skin: string };
  hair: HairStyle;
  /** Simple one-word labels (Classes 1-2) or full labels. */
  labelDetail: 'simple' | 'full';
  /** Minimum hotspot size in drawing units (bigger for little children). */
  hotspotMin: number;
  regions: RegionId[];
}

export interface QuizQuestion {
  id: string;
  classNum: number;
  topic: QuizTopic;
  question: Text;
  options: Text[];
  /** Index of the one best answer. */
  answer: number;
  explanation: Text;
}

export type QuizTopic =
  | 'boundaries'
  | 'safe_touch'
  | 'unsafe_touch'
  | 'private_areas'
  | 'saying_no'
  | 'uncomfortable'
  | 'trusted_adults'
  | 'asking_help'
  | 'public_safety'
  | 'extra';

export const QUIZ_TOPICS: QuizTopic[] = [
  'boundaries',
  'safe_touch',
  'unsafe_touch',
  'private_areas',
  'saying_no',
  'uncomfortable',
  'trusted_adults',
  'asking_help',
  'public_safety',
  'extra',
];

export const QUESTIONS_PER_CLASS = 10;
/** Bump when questions change: stored scores belong to one version. */
export const BODY_SAFETY_CONTENT_VERSION = 1;
