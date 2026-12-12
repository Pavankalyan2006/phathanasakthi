// Creative Studio: shared types and validation for the browser and the server.
// A project stores an editable document (drawing operations, text, poster layers,
// colouring fills or pattern settings) — never only a flat image — plus a small JPEG
// thumbnail. Projects are private to the child; nothing is shared unless they choose.
import type { UiLang } from '../uiStrings';
import { L, tx, classNumOf, type Text } from '../geography/types';

export { L, tx, classNumOf };
export type { Text, UiLang };

export type ProjectKind = 'drawing' | 'painting' | 'story' | 'poem' | 'poster' | 'colouring' | 'pattern';
export const PROJECT_KINDS: ProjectKind[] = ['drawing', 'painting', 'story', 'poem', 'poster', 'colouring', 'pattern'];
export type ProjectStatus = 'draft' | 'finished';

export interface ProjectSummary {
  id: string;
  kind: ProjectKind;
  title: string;
  category: string;
  status: ProjectStatus;
  sharedWithTeacher: boolean;
  thumb: string | null;
  challengeId: string | null;
  createdAt: string;
  updatedAt: string;
  size: number;
}
export interface Project extends ProjectSummary { doc: any }

export type CreativeBand = 'c1_2' | 'c3_4' | 'c5_6' | 'c7_8' | 'c9_10';
export const bandOf = (classNum: number): CreativeBand =>
  classNum <= 2 ? 'c1_2' : classNum <= 4 ? 'c3_4' : classNum <= 6 ? 'c5_6' : classNum <= 8 ? 'c7_8' : 'c9_10';

/** Storage limits (Firestore documents are at most 1 MiB). */
export const LIMITS = {
  docBytes: 650_000,
  thumbBytes: 160_000,
  title: 80,
  projectsPerStudent: 300,
};

export const COLOUR_RE = /^#[0-9a-f]{6}$/i;
export const cleanTitle = (s: unknown) => String(s ?? '').replace(/[\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, LIMITS.title);
export const isThumb = (s: unknown): s is string => typeof s === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s) && s.length <= LIMITS.thumbBytes;
export const byteLength = (s: string) => (typeof TextEncoder !== 'undefined' ? new TextEncoder().encode(s).length : s.length * 3);
