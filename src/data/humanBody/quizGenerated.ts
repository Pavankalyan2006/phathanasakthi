// Class-band quiz questions made from the module's own content (no AI, no new facts).
//
// Every learning item (body part, organ, bone/muscle group, system, sense, health habit) already has
// an explanation written for each class band in English, Telugu and Hindi. Each one becomes a
// "Which … is this about?" question for that band: the item's name is masked out of the text and the
// wrong options are other items of the same section whose names do not appear in it. Body parts,
// organs and bone/muscle groups also get a "which part is highlighted on the 3D model?" question.
//
// Questions are deterministic (options ordered by a hash of the question id), so the browser and the
// server build exactly the same question and the server can score it.

import { EXTERNAL_BODY_PARTS } from './externalParts';
import { INTERNAL_ORGANS } from './organs';
import { SKELETON_MUSCLE_ITEMS } from './skeletonMuscles';
import { BODY_SYSTEMS } from './systems';
import { FIVE_SENSES, HEALTH_TOPICS } from './sensesAndHealth';
import type {
  AnatomyLayer,
  BandedText,
  BodyBand,
  CameraView,
  LocalizedText,
  QuizQuestion,
  SectionId,
} from './types';

const LANGS = ['English', 'Telugu', 'Hindi'] as const;
type Lang = (typeof LANGS)[number];

export const MASK = '____';

interface Item {
  id: string;
  name: LocalizedText;
  text: BandedText;
  summary: LocalizedText;
  /** For the 3D question: what to highlight and where to look from. */
  model?: { layer: AnatomyLayer; view: CameraView; where: LocalizedText };
}

const PROMPTS: Record<SectionId, LocalizedText> = {
  external: {
    English: 'Which body part is this about?',
    Telugu: 'ఇది ఏ శరీర భాగం గురించి?',
    Hindi: 'यह शरीर के किस अंग के बारे में है?',
  },
  organs: {
    English: 'Which organ is this about?',
    Telugu: 'ఇది ఏ అవయవం గురించి?',
    Hindi: 'यह किस अंग के बारे में है?',
  },
  skeleton: {
    English: 'Which bones, muscles or joints is this about?',
    Telugu: 'ఇది ఏ ఎముకలు, కండరాలు లేదా కీళ్ళ గురించి?',
    Hindi: 'यह किन हड्डियों, मांसपेशियों या जोड़ों के बारे में है?',
  },
  systems: {
    English: 'Which body system is this about?',
    Telugu: 'ఇది ఏ శరీర వ్యవస్థ గురించి?',
    Hindi: 'यह शरीर के किस तंत्र के बारे में है?',
  },
  senses: {
    English: 'Which sense is this about?',
    Telugu: 'ఇది ఏ ఇంద్రియం గురించి?',
    Hindi: 'यह किस इंद्रिय के बारे में है?',
  },
  health: {
    English: 'Which healthy habit is this about?',
    Telugu: 'ఇది ఏ ఆరోగ్య అలవాటు గురించి?',
    Hindi: 'यह किस स्वस्थ आदत के बारे में है?',
  },
};

const MODEL_PROMPT: LocalizedText = {
  English: 'Look at the model. Which part is glowing?',
  Telugu: 'నమూనాను చూడండి. ఏ భాగం మెరుస్తోంది?',
  Hindi: 'मॉडल को देखिए। कौन-सा भाग चमक रहा है?',
};

const WHERE_PREFIX: LocalizedText = {
  English: 'The glowing part: ',
  Telugu: 'మెరుస్తున్న భాగం: ',
  Hindi: 'चमकता भाग: ',
};

function sectionItems(section: SectionId): Item[] {
  switch (section) {
    case 'external':
      return EXTERNAL_BODY_PARTS.map((p) => ({
        id: p.id,
        name: p.name,
        text: p.explanation,
        summary: p.functionSummary,
        // Skin is shown on several meshes at once, so it can't be pointed at on its own.
        model: p.id === 'skin' ? undefined : { layer: 'external', view: p.cameraView, where: p.location },
      }));
    case 'organs':
      return INTERNAL_ORGANS.map((o) => ({
        id: o.id,
        name: o.name,
        text: o.howItWorks,
        summary: o.mainFunction,
        model: { layer: o.layer, view: 'front', where: o.location },
      }));
    case 'skeleton':
      return SKELETON_MUSCLE_ITEMS.map((s) => ({
        id: s.id,
        name: s.name,
        text: s.explanation,
        summary: s.role,
        // Overviews light up several meshes; they are not one part to point at.
        model: s.id.endsWith('_overview') ? undefined : { layer: s.layer, view: 'front', where: s.location },
      }));
    case 'systems':
      return BODY_SYSTEMS.map((s) => ({ id: s.id, name: s.name, text: s.explanation, summary: s.purpose }));
    case 'senses':
      return FIVE_SENSES.map((s) => ({
        id: s.id,
        name: s.senseName,
        text: s.howItHelps,
        summary: {
          English: `${s.senseName.English} — ${s.organName.English}`,
          Telugu: `${s.senseName.Telugu} — ${s.organName.Telugu}`,
          Hindi: `${s.senseName.Hindi} — ${s.organName.Hindi}`,
        },
      }));
    case 'health':
      return HEALTH_TOPICS.map((h) => ({ id: h.id, name: h.title, text: h.explanation, summary: h.summary }));
  }
}

const ENGLISH_STOP = new Set(['and', 'the', 'of', 'a', 'an', '&']);
const IRREGULAR: Record<string, string> = { feet: 'foot', teeth: 'tooth' };
/** Combining vowel signs / virama of Telugu and Devanagari (an inflected word drops or changes them). */
const VOWEL_SIGN = /[ऀ-ःऺ-ॏఀ-ఃా-్]$/u;

/** The words of a name that should not appear in its question, with simple stems. */
export function nameTokens(name: string, lang: Lang): string[] {
  const words = name
    .split(/[\s()/,&—–-]+/u)
    .map((w) => w.trim())
    .filter((w) => w.length >= 2);
  const out = new Set<string>();
  for (const raw of words) {
    if (lang === 'English') {
      const w = raw.toLowerCase();
      if (ENGLISH_STOP.has(w)) continue;
      out.add(w);
      if (IRREGULAR[w]) out.add(IRREGULAR[w]);
      if (w.length > 3 && w.endsWith('s')) out.add(w.slice(0, -1));
    } else {
      out.add(raw);
      const chars = Array.from(raw);
      if (chars.length >= 4 && VOWEL_SIGN.test(raw)) out.add(chars.slice(0, -1).join(''));
    }
  }
  // Longest first, so a stem never cuts a longer word in half.
  return [...out].sort((a, b) => b.length - a.length);
}

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Word-start pattern for a token: Latin words on word boundaries (with any ending), Indic words after a
 * space or punctuation. An Indic token takes the rest of its word with it (endings attach to the word),
 * unless `exact`: then it must be the whole word, so a shared word like "तंत्र" (system) never swallows
 * "तंत्रिका" (nerve).
 */
function tokenPattern(token: string, lang: Lang, exact = false): RegExp {
  if (lang === 'English') return new RegExp(`\\b${escapeRe(token)}[a-z]*`, 'gi');
  const rest = exact ? '(?![\\p{L}\\p{M}])' : '[\\p{L}\\p{M}]*';
  return new RegExp(`(^|[\\s(\\[“"'‘—–,.;:!?-])${escapeRe(token)}${rest}`, 'gu');
}

/**
 * Masks every word of `name` in `text`. Words in `distinct` (the ones that name only this item) are
 * masked with their endings; the others only where they stand as a whole word.
 */
export function maskName(text: string, name: string, lang: Lang, distinct?: Set<string>): string {
  let out = text;
  for (const token of nameTokens(name, lang)) {
    const re = tokenPattern(token, lang, Boolean(distinct && !distinct.has(token)));
    out = lang === 'English' ? out.replace(re, MASK) : out.replace(re, (_m, pre: string) => `${pre}${MASK}`);
  }
  return out;
}

export function mentions(text: string, name: string, lang: Lang, only?: Set<string>): boolean {
  return nameTokens(name, lang).some((t) => (!only || only.has(t)) && tokenPattern(t, lang).test(text));
}

/** Tokens shared by two or more names of a section ("system", "muscles", "पैर"): they don't identify an item. */
function distinctiveTokens(items: Item[], lang: Lang): Set<string> {
  const count = new Map<string, number>();
  for (const it of items) for (const t of new Set(nameTokens(it.name[lang], lang))) count.set(t, (count.get(t) || 0) + 1);
  return new Set([...count].filter(([, n]) => n === 1).map(([t]) => t));
}

function distinctByLang(items: Item[]): Record<Lang, Set<string>> {
  return Object.fromEntries(LANGS.map((l) => [l, distinctiveTokens(items, l)])) as Record<Lang, Set<string>>;
}

/** FNV-1a: a small stable hash so option order is the same on the browser and the server. */
export function hashString(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Deterministic pseudo-random generator (mulberry32). */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededShuffle<T>(list: T[], seed: number): T[] {
  const rnd = seededRandom(seed);
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function localize(fn: (lang: Lang) => string): LocalizedText {
  return { English: fn('English'), Telugu: fn('Telugu'), Hindi: fn('Hindi') };
}

/**
 * Neighbouring items that one text can honestly describe both of (a text about hands mentions what
 * fingers do; personal hygiene includes handwashing): they are never each other's wrong option.
 */
const CONFUSABLE: Array<[string, string[]]> = [
  ['head', ['hair', 'eyes', 'ears', 'nose', 'mouth', 'teeth', 'neck']],
  ['mouth', ['teeth', 'nose']],
  ['arms', ['elbows', 'wrists', 'hands', 'shoulders', 'fingers']],
  ['hands', ['fingers', 'wrists', 'elbows']],
  ['legs', ['knees', 'ankles', 'feet', 'toes']],
  ['feet', ['toes', 'ankles']],
  ['chest', ['back', 'abdomen', 'shoulders']],
  ['back', ['shoulders', 'neck']],
  ['skin', ['hair', 'hands', 'fingers']],
  ['small_intestine', ['large_intestine', 'stomach']],
  ['stomach', ['large_intestine', 'liver', 'pancreas']],
  ['liver', ['pancreas']],
  ['kidneys', ['bladder']],
  ['skeleton_overview', ['skull', 'spine', 'rib_cage', 'pelvis', 'arm_bones', 'leg_bones', 'joints_overview']],
  ['joints_overview', ['arm_bones', 'leg_bones', 'spine']],
  ['arm_bones', ['biceps_triceps']],
  ['leg_bones', ['quadriceps_hamstrings', 'pelvis']],
  ['core_muscles', ['spine', 'rib_cage']],
  ['skeletal', ['muscular']],
  ['circulatory', ['respiratory']],
  ['hygiene', ['handwashing', 'dental', 'prevention']],
  ['handwashing', ['prevention']],
  ['nutrition', ['hydration']],
  ['exercise', ['posture', 'sleep']],
];

const CONFUSABLE_PAIRS = new Set(
  CONFUSABLE.flatMap(([a, list]) => list.flatMap((b) => [`${a}|${b}`, `${b}|${a}`]))
);

export function confusable(a: string, b: string): boolean {
  return CONFUSABLE_PAIRS.has(`${a}|${b}`);
}

/** Three wrong options whose names are not in the shown text (in any language), or null if there are not enough. */
function pickDistractors(items: Item[], correct: Item, shown: LocalizedText[], seed: number): Item[] | null {
  const distinct = distinctByLang(items);
  const ok = items.filter(
    (it) =>
      it.id !== correct.id &&
      !confusable(it.id, correct.id) &&
      LANGS.every((l) => it.name[l] !== correct.name[l]) &&
      !shown.some((t) => LANGS.some((l) => mentions(t[l], it.name[l], l, distinct[l])))
  );
  if (ok.length < 3) return null;
  return seededShuffle(ok, seed).slice(0, 3);
}

function buildQuestion(
  id: string,
  section: SectionId,
  band: BodyBand,
  correct: Item,
  wrong: Item[],
  prompt: LocalizedText,
  extra: Partial<QuizQuestion>
): QuizQuestion {
  const options = seededShuffle([correct, ...wrong], hashString(`${id}:options`));
  return {
    id,
    category: section,
    kind: 'mcq',
    minBand: band,
    prompt,
    options: options.map((o) => o.name),
    correctIndex: options.indexOf(correct),
    explanation: localize((l) => `${correct.name[l]}: ${correct.summary[l]}`),
    generated: true,
    ...extra,
  };
}

/** "Which … is this about?" questions written from each item's explanation for this class band. */
export function describeQuestions(section: SectionId, band: BodyBand): QuizQuestion[] {
  const items = sectionItems(section);
  const distinct = distinctByLang(items);
  const out: QuizQuestion[] = [];
  for (const item of items) {
    const text = localize((l) => maskName(item.text[band][l], item.name[l], l, distinct[l]));
    // A name still visible (in any language) would give the answer away: leave that question out.
    if (LANGS.some((l) => mentions(text[l], item.name[l], l, distinct[l]))) continue;
    const id = `gen_${section}_${item.id}_${band}`;
    const wrong = pickDistractors(items, item, [text], hashString(id));
    if (!wrong) continue;
    const prompt = localize((l) => `${PROMPTS[section][l]}\n“${text[l]}”`);
    out.push(buildQuestion(id, section, band, item, wrong, prompt, {}));
  }
  return out;
}

/** "Which part is glowing on the model?" — the quiz shows the 3D (or drawn) body with the part lit up. */
export function modelQuestions(section: SectionId): QuizQuestion[] {
  const items = sectionItems(section);
  const distinct = distinctByLang(items);
  const out: QuizQuestion[] = [];
  for (const item of items) {
    if (!item.model) continue;
    const where = localize((l) => maskName(item.model!.where[l], item.name[l], l, distinct[l]));
    if (LANGS.some((l) => mentions(where[l], item.name[l], l, distinct[l]))) continue;
    const id = `gen_${section}_${item.id}_model`;
    const wrong = pickDistractors(
      items.filter((it) => it.model),
      item,
      [where],
      hashString(id)
    );
    if (!wrong) continue;
    out.push(
      buildQuestion(id, section, 'c1_2', item, wrong, MODEL_PROMPT, {
        kind: 'identify',
        targetPartId: item.id,
        targetLayer: item.model.layer,
        cameraView: item.model.view,
        showModel: true,
        visualDescription: localize((l) => `${WHERE_PREFIX[l]}${where[l]}`),
      })
    );
  }
  return out;
}
