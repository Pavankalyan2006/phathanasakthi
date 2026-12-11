// Barrel exports, unified multilingual search, and content governance registry for Human Body Explorer.

export * from './types';
export * from './strings';
export * from './externalParts';
export * from './organs';
export * from './skeletonMuscles';
export * from './systems';
export * from './sensesAndHealth';

import type { UiLang } from '../uiStrings';
import { EXTERNAL_BODY_PARTS } from './externalParts';
import { INTERNAL_ORGANS } from './organs';
import { SKELETON_MUSCLE_ITEMS } from './skeletonMuscles';
import { BODY_SYSTEMS } from './systems';
import { FIVE_SENSES, HEALTH_TOPICS } from './sensesAndHealth';
import { CONTENT_VERSION, tx, type AnatomyLayer, type ReviewStatus, type SectionId } from './types';

export interface AnatomySearchHit {
  section: SectionId;
  itemId: string;
  title: string;
  subtitle: string;
  layer?: AnatomyLayer;
}

export function searchAnatomy(rawQuery: string, lang: UiLang): AnatomySearchHit[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];
  const hits: AnatomySearchHit[] = [];

  const matches = (texts: Array<string | undefined>) =>
    texts.some((t) => (t || '').toLowerCase().includes(q));

  for (const p of EXTERNAL_BODY_PARTS) {
    if (
      matches([
        p.id,
        p.name.English,
        p.name.Telugu,
        p.name.Hindi,
        p.functionSummary.English,
        p.functionSummary[lang],
      ])
    ) {
      hits.push({
        section: 'external',
        itemId: p.id,
        title: tx(p.name, lang),
        subtitle: tx(p.functionSummary, lang),
        layer: 'external',
      });
    }
  }

  for (const o of INTERNAL_ORGANS) {
    if (
      matches([
        o.id,
        o.name.English,
        o.name.Telugu,
        o.name.Hindi,
        o.mainFunction.English,
        o.mainFunction[lang],
      ])
    ) {
      hits.push({
        section: 'organs',
        itemId: o.id,
        title: tx(o.name, lang),
        subtitle: tx(o.mainFunction, lang),
        layer: o.layer,
      });
    }
  }

  for (const s of SKELETON_MUSCLE_ITEMS) {
    if (matches([s.id, s.name.English, s.name.Telugu, s.name.Hindi, s.role.English, s.role[lang]])) {
      hits.push({
        section: 'skeleton',
        itemId: s.id,
        title: tx(s.name, lang),
        subtitle: tx(s.role, lang),
        layer: s.layer,
      });
    }
  }

  for (const sys of BODY_SYSTEMS) {
    if (matches([sys.id, sys.name.English, sys.name.Telugu, sys.name.Hindi, sys.purpose.English, sys.purpose[lang]])) {
      hits.push({
        section: 'systems',
        itemId: sys.id,
        title: tx(sys.name, lang),
        subtitle: tx(sys.purpose, lang),
        layer: sys.layer,
      });
    }
  }

  for (const sense of FIVE_SENSES) {
    if (
      matches([
        sense.id,
        sense.senseName.English,
        sense.senseName.Telugu,
        sense.senseName.Hindi,
        sense.organName.English,
        sense.organName[lang],
      ])
    ) {
      hits.push({
        section: 'senses',
        itemId: sense.id,
        title: `${tx(sense.senseName, lang)} — ${tx(sense.organName, lang)}`,
        subtitle: tx(sense.environmentDemo, lang),
        layer: 'external',
      });
    }
  }

  for (const h of HEALTH_TOPICS) {
    if (matches([h.id, h.title.English, h.title.Telugu, h.title.Hindi, h.summary.English, h.summary[lang]])) {
      hits.push({
        section: 'health',
        itemId: h.id,
        title: tx(h.title, lang),
        subtitle: tx(h.summary, lang),
        layer: 'external',
      });
    }
  }

  return hits.slice(0, 12);
}

export interface ContentGovernanceRecord {
  id: SectionId;
  title: string;
  itemCount: number;
  languages: string[];
  classBands: string[];
  source: string;
  reviewer: string;
  reviewDate: string;
  version: string;
  status: ReviewStatus;
  published: boolean;
  assetType: string;
  assetLicense: string;
}

export const DEFAULT_CONTENT_GOVERNANCE: ContentGovernanceRecord[] = [
  {
    id: 'external',
    title: 'External Body Parts (23 parts)',
    itemCount: EXTERNAL_BODY_PARTS.length,
    languages: ['English', 'Telugu', 'Hindi'],
    classBands: ['Classes 1–2', 'Classes 3–4', 'Classes 5–6', 'Classes 7–8', 'Classes 9–10'],
    source: 'Written for this app to follow NCERT EVS & Science and SCERT Telangana topics; not yet checked against the textbooks',
    reviewer: 'Not reviewed yet',
    reviewDate: '',
    version: CONTENT_VERSION,
    status: 'needs_review',
    published: true,
    assetType: 'Procedural Three.js Composite Model + Interactive 2D SVG Fallback',
    assetLicense: 'Built in code in this repository (simple shapes, no third-party model)',
  },
  {
    id: 'organs',
    title: 'Internal Organs (10 vital organs)',
    itemCount: INTERNAL_ORGANS.length,
    languages: ['English', 'Telugu', 'Hindi'],
    classBands: ['Classes 1–2', 'Classes 3–4', 'Classes 5–6', 'Classes 7–8', 'Classes 9–10'],
    source: 'Written for this app to follow NCERT Science and SCERT Telangana Biology topics; not yet checked against the textbooks',
    reviewer: 'Not reviewed yet',
    reviewDate: '',
    version: CONTENT_VERSION,
    status: 'needs_review',
    published: true,
    assetType: 'Procedural Three.js Organ Geometries + Interactive 2D SVG Fallback',
    assetLicense: 'Built in code in this repository (simple shapes, no third-party model)',
  },
  {
    id: 'skeleton',
    title: 'Skeleton & Muscular System',
    itemCount: SKELETON_MUSCLE_ITEMS.length,
    languages: ['English', 'Telugu', 'Hindi'],
    classBands: ['Classes 1–2', 'Classes 3–4', 'Classes 5–6', 'Classes 7–8', 'Classes 9–10'],
    source: 'Written for this app to follow NCERT Science (Classes 5–10) topics; not yet checked against the textbooks',
    reviewer: 'Not reviewed yet',
    reviewDate: '',
    version: CONTENT_VERSION,
    status: 'needs_review',
    published: true,
    assetType: 'Procedural Three.js Skeletal & Muscular Layers + Interactive 2D SVG',
    assetLicense: 'Built in code in this repository (simple shapes, no third-party model)',
  },
  {
    id: 'systems',
    title: 'Human Body Systems (7 systems)',
    itemCount: BODY_SYSTEMS.length,
    languages: ['English', 'Telugu', 'Hindi'],
    classBands: ['Classes 1–2', 'Classes 3–4', 'Classes 5–6', 'Classes 7–8', 'Classes 9–10'],
    source: 'Written for this app to follow NCERT Science & Biology (Classes 5–10) topics; not yet checked against the textbooks',
    reviewer: 'Not reviewed yet',
    reviewDate: '',
    version: CONTENT_VERSION,
    status: 'needs_review',
    published: true,
    assetType: 'Layered 3D System Visualizations + Physiological Animations',
    assetLicense: 'Built in code in this repository (simple shapes, no third-party model)',
  },
  {
    id: 'senses',
    title: 'Five Senses (5 inclusive modules)',
    itemCount: FIVE_SENSES.length,
    languages: ['English', 'Telugu', 'Hindi'],
    classBands: ['Classes 1–2', 'Classes 3–4', 'Classes 5–6', 'Classes 7–8', 'Classes 9–10'],
    source: 'Written for this app to follow NCERT EVS & Science topics; not yet checked against the textbooks',
    reviewer: 'Not reviewed yet',
    reviewDate: '',
    version: CONTENT_VERSION,
    status: 'needs_review',
    published: true,
    assetType: '3D Highlighted Sensory Organs + Safe Everyday Scenario Cards',
    assetLicense: 'Built in code in this repository (simple shapes, no third-party model)',
  },
  {
    id: 'health',
    title: 'Health & Body Care (9 topics)',
    itemCount: HEALTH_TOPICS.length,
    languages: ['English', 'Telugu', 'Hindi'],
    classBands: ['Classes 1–2', 'Classes 3–4', 'Classes 5–6', 'Classes 7–8', 'Classes 9–10'],
    source: 'Written for this app to follow NCERT Science and WHO School Health Guidelines topics; not yet checked against the textbooks',
    reviewer: 'Not reviewed yet',
    reviewDate: '',
    version: CONTENT_VERSION,
    status: 'needs_review',
    published: true,
    assetType: 'Illustrated Educational Cards & Daily Habit Builder',
    assetLicense: 'Built in code in this repository (simple shapes, no third-party model)',
  },
];
