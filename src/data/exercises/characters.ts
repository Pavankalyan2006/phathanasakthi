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
    skin: '#b07552',
    skinShade: '#94603f',
    hair: '#2a1c15',
    hairStyle: 'plait',
    ribbon: '#e4572e',
    outfits: {
      yoga: { top: '#7b5cc6', topShade: '#5f45a3', bottom: '#3d3768', bottomShade: '#2c2850' },
      karate: GI,
    },
    hello: L("Hi, I'm Tara! Let's move slowly and safely.", 'నమస్తే, నేను తార! నెమ్మదిగా, జాగ్రత్తగా చేద్దాం.', 'नमस्ते, मैं तारा हूँ! धीरे-धीरे और ध्यान से करेंगे।'),
  },
  veer: {
    id: 'veer',
    name: L('Veer', 'వీర్', 'वीर'),
    label: L('Boy instructor', 'అబ్బాయి శిక్షకుడు', 'लड़का प्रशिक्षक'),
    skin: '#8f5c3c',
    skinShade: '#744a30',
    hair: '#1d1511',
    hairStyle: 'short',
    outfits: {
      yoga: { top: '#2f9e8f', topShade: '#237a6e', bottom: '#2d4760', bottomShade: '#203449' },
      karate: GI,
    },
    hello: L("Hi, I'm Veer! Let's move slowly and safely.", 'నమస్తే, నేను వీర్! నెమ్మదిగా, జాగ్రత్తగా చేద్దాం.', 'नमस्ते, मैं वीर हूँ! धीरे-धीरे और ध्यान से करेंगे।'),
  },
};

/** The instructor a child sees before choosing (alternates by nothing personal). */
export const DEFAULT_INSTRUCTOR: InstructorId = 'tara';
