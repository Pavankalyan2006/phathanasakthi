// Character bible for the two cartoon instructors. Both have the same body,
// proportions and movements; they differ only in face, hair and colours, and
// a child may pick either one (or switch) — it never changes what they can
// learn. Rendered by src/components/exercises/InstructorFigure.tsx.
import { InstructorId, L, Text } from './types';

export interface Outfit {
  top: string;
  topShade: string;
  bottom: string;
  bottomShade: string;
  /** Short-sleeve colour when it differs from the shirt (the portraits' coloured sleeves). */
  sleeve?: string;
  sleeveShade?: string;
  /** Karate gi only: the cloth belt (a learning badge colour, never a rank). */
  belt?: string;
}

export interface InstructorCharacter {
  id: InstructorId;
  name: Text;
  /** "Girl instructor" / "Boy instructor" — how the picker describes the choice. */
  label: Text;
  skin: string;
  skinShade: string;
  hair: string;
  hairStyle: 'plait' | 'short';
  /** Full-body portrait (public/exercises/instructors/), used in the picker and intros. */
  portrait: string;
  ribbon?: string;
  outfits: { yoga: Outfit; karate: Outfit };
  /** One-line intro the instructor says when chosen. */
  hello: Text;
}

const GI: Outfit = { top: '#fbfaf6', topShade: '#ddd8cc', bottom: '#fbfaf6', bottomShade: '#ddd8cc', belt: '#e8a13a' };

export const INSTRUCTORS: Record<InstructorId, InstructorCharacter> = {
  tara: {
    id: 'tara',
    name: L('Tara', 'తార', 'तारा'),
    label: L('Girl instructor', 'అమ్మాయి శిక్షకురాలు', 'लड़की प्रशिक्षक'),
    skin: '#f0b98f',
    skinShade: '#d69a70',
    hair: '#3a2418',
    hairStyle: 'plait',
    ribbon: '#e04a9a',
    portrait: '/exercises/instructors/tara.webp',
    outfits: {
      // Matches the portrait: white T-shirt with pink sleeves, pink track pants.
      yoga: { top: '#fbf7f8', topShade: '#e2d9dc', sleeve: '#f05aae', sleeveShade: '#c9408c', bottom: '#f24fae', bottomShade: '#cf3a90' },
      karate: GI,
    },
    hello: L("Hi, I'm Tara! Let's move slowly and safely.", 'నమస్తే, నేను తార! నెమ్మదిగా, జాగ్రత్తగా చేద్దాం.', 'नमस्ते, मैं तारा हूँ! धीरे-धीरे और ध्यान से करेंगे।'),
  },
  veer: {
    id: 'veer',
    name: L('Veer', 'వీర్', 'वीर'),
    label: L('Boy instructor', 'అబ్బాయి శిక్షకుడు', 'लड़का प्रशिक्षक'),
    skin: '#f2ad80',
    skinShade: '#d69268',
    hair: '#2a1a12',
    hairStyle: 'short',
    portrait: '/exercises/instructors/veer.webp',
    outfits: {
      // Matches the portrait: white T-shirt with blue sleeves, blue track pants.
      yoga: { top: '#f7f8fb', topShade: '#d8dbe4', sleeve: '#2f62c9', sleeveShade: '#234b9c', bottom: '#1f4fb4', bottomShade: '#173d8c' },
      karate: GI,
    },
    hello: L("Hi, I'm Veer! Let's move slowly and safely.", 'నమస్తే, నేను వీర్! నెమ్మదిగా, జాగ్రత్తగా చేద్దాం.', 'नमस्ते, मैं वीर हूँ! धीरे-धीरे और ध्यान से करेंगे।'),
  },
};

/** The instructor a child sees before choosing (alternates by nothing personal). */
export const DEFAULT_INSTRUCTOR: InstructorId = 'tara';
export const INSTRUCTOR_IDS = Object.keys(INSTRUCTORS) as InstructorId[];
