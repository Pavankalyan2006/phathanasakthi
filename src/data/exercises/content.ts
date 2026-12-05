// Admin edits of the built-in episodes (Firestore `exerciseContent/{episodeId}`),
// shared by the superadmin editor and the server. An override can change the
// title, introduction and step wording (each language), add safety lines and
// point to approved media. It cannot remove the built-in safety lines, and it
// is only shown to children once published with a named safety reviewer.
// Archived = retired (kept for the audit trail, the built-in text shows again).
import { allEpisodes, episodeById } from './catalogue';
import { ExerciseEpisode, ExerciseModule, Text } from './types';
import { UI_LANGS } from '../uiStrings';

export type ContentStatus = 'draft' | 'published' | 'archived';
export const CONTENT_STATUSES: ContentStatus[] = ['draft', 'published', 'archived'];

export interface ContentOverride {
  episodeId: string;
  status: ContentStatus;
  title?: Partial<Text>;
  intro?: Partial<Text>;
  /** Step wording by index into episode.steps (0-based). */
  steps?: Record<string, Partial<Text>>;
  /** Safety lines added after the built-in ones. */
  extraSafety?: Partial<Text>[];
  media?: { videoUrl?: string | null; lottieUrl?: string | null; posterUrl?: string | null };
  /** Who checked the safety of this text (required to publish). */
  safetyReviewedBy?: string;
  version?: number;
  updatedAt?: string;
  updatedBy?: string;
}

const MAX_LINE = 300;
const MAX_TITLE = 120;

/** English wording that must never appear in a step (checked before saving). */
export const UNSAFE_STEP_WORDS: Record<ExerciseModule, RegExp> = {
  karate:
    /\b(spar|sparring|partner|opponent|fight (?:someone|back|him|her|them)|(?:hit|punch|kick|strike|push) (?:someone|a person|him|her|them|your (?:friend|brother|sister))|choke|chokes?|takedown|throw (?:someone|him|her|them)|weapons?|knife|nunchaku)\b/i,
  yoga: /\b(hold (?:your|the) breath|headstand|handstand|shoulder ?stand|forcefully|force (?:your|it)|bounce|as far as (?:you can|possible)|lose weight|weight loss|cures?|treats? (?:illness|disease))\b/i,
};

export function unsafeWording(module: ExerciseModule, text: string): string | null {
  const m = UNSAFE_STEP_WORDS[module].exec(text || '');
  return m ? m[0] : null;
}

const httpsUrl = (v: unknown) => typeof v === 'string' && v.length <= 500 && /^https:\/\/[^\s<>"']+$/i.test(v);

const cleanText = (v: unknown, max: number): Partial<Text> | undefined => {
  if (!v || typeof v !== 'object') return undefined;
  const out: Partial<Text> = {};
  for (const lang of UI_LANGS) {
    const s = (v as any)[lang];
    if (typeof s === 'string' && s.trim()) out[lang] = s.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);
  }
  return Object.keys(out).length ? out : undefined;
};

/**
 * Cleans an override from a request and checks it. Returns the clean override
 * or a list of problems (shown to the editor).
 */
export function checkOverride(raw: any, publishing: boolean): { override: ContentOverride } | { errors: string[] } {
  const errors: string[] = [];
  const episode = episodeById(String(raw?.episodeId || ''));
  if (!episode) return { errors: ['Unknown episode.'] };
  const override: ContentOverride = { episodeId: episode.id, status: 'draft' };
  const title = cleanText(raw?.title, MAX_TITLE);
  const intro = cleanText(raw?.intro, MAX_LINE);
  if (title) override.title = title;
  if (intro) override.intro = intro;
  if (raw?.steps && typeof raw.steps === 'object') {
    const steps: Record<string, Partial<Text>> = {};
    for (const [k, v] of Object.entries(raw.steps)) {
      const i = Number(k);
      if (!Number.isInteger(i) || i < 0 || i >= episode.steps.length) {
        errors.push(`Step ${k} does not exist in this episode.`);
        continue;
      }
      const t = cleanText(v, MAX_LINE);
      if (!t) continue;
      const bad = t.English ? unsafeWording(episode.module, t.English) : null;
      if (bad) errors.push(`Step ${i + 1} contains "${bad}", which is not allowed in ${episode.module} steps.`);
      steps[String(i)] = t;
    }
    if (Object.keys(steps).length) override.steps = steps;
  }
  if (Array.isArray(raw?.extraSafety)) {
    const lines = raw.extraSafety.map((v: unknown) => cleanText(v, MAX_LINE)).filter(Boolean) as Partial<Text>[];
    if (lines.length > 5) errors.push('At most 5 extra safety lines.');
    if (lines.some((l) => !l.English)) errors.push('Every extra safety line needs English.');
    if (lines.length) override.extraSafety = lines.slice(0, 5);
  }
  if (raw?.media && typeof raw.media === 'object') {
    const media: ContentOverride['media'] = {};
    for (const key of ['videoUrl', 'lottieUrl', 'posterUrl'] as const) {
      const v = raw.media[key];
      if (v === null || v === undefined || v === '') continue;
      if (!httpsUrl(v)) errors.push(`${key} must be an https:// link.`);
      else media[key] = v;
    }
    if (media.videoUrl && !/\.(mp4|webm)(\?|$)/i.test(media.videoUrl)) errors.push('The video must be an .mp4 or .webm file.');
    if (media.lottieUrl && !/\.(json|lottie)(\?|$)/i.test(media.lottieUrl)) errors.push('The animation must be a .json or .lottie file.');
    if (media.posterUrl && !/\.(jpe?g|png|webp)(\?|$)/i.test(media.posterUrl)) errors.push('The poster must be a .jpg, .png or .webp picture.');
    if (Object.keys(media).length) override.media = media;
  }
  for (const [name, t] of [['Title', title], ['Introduction', intro]] as const) {
    if (t && !t.English) errors.push(`${name} needs English (the fallback language).`);
  }
  const reviewer = typeof raw?.safetyReviewedBy === 'string' ? raw.safetyReviewedBy.trim().slice(0, 80) : '';
  if (reviewer) override.safetyReviewedBy = reviewer;
  if (publishing) {
    if (!reviewer || reviewer.length < 3) errors.push('Name the person who checked the safety of this text before publishing.');
    const changed = override.title || override.intro || override.steps || override.extraSafety || override.media;
    if (!changed) errors.push('Nothing is changed from the built-in episode.');
  }
  return errors.length ? { errors } : { override };
}

const merge = (base: Text, over?: Partial<Text>): Text => (over ? { ...base, ...over } : base);

/** The episode as children see it with a published override applied. */
export function applyOverride(episode: ExerciseEpisode, override: ContentOverride | null | undefined): ExerciseEpisode {
  if (!override || override.status !== 'published' || override.episodeId !== episode.id) return episode;
  const fill = (t: Partial<Text>): Text => ({ English: t.English || '', Telugu: t.Telugu || t.English || '', Hindi: t.Hindi || t.English || '' });
  return {
    ...episode,
    title: merge(episode.title, override.title),
    intro: merge(episode.intro, override.intro),
    steps: episode.steps.map((s, i) => (override.steps?.[String(i)] ? { ...s, text: merge(s.text, override.steps[String(i)]) } : s)),
    safety: [...episode.safety, ...(override.extraSafety || []).map(fill)],
    media: {
      ...episode.media,
      videoUrl: override.media?.videoUrl || null,
      lottieUrl: override.media?.lottieUrl || null,
      posterUrl: override.media?.posterUrl || null,
    },
    edited: true,
  };
}

/** Every built-in step's English wording passes the unsafe-word check (unit tested). */
export const builtInUnsafeSteps = (): string[] =>
  allEpisodes().flatMap((e) =>
    [e.warmup, ...e.steps, e.cooldown]
      .map((s) => (unsafeWording(e.module, s.text.English) ? `${e.id}: ${s.text.English}` : ''))
      .filter(Boolean),
  );
