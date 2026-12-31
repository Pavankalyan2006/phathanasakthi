// State-aware syllabus router. Delegates to AP_SYLLABUS (default active state)
// or TELANGANA_SYLLABUS (when explicitly switched to legacy archive mode).

import { getActiveStateProfile, type StateCode } from './stateConfig';
import {
  AP_SYLLABUS,
  AP_SYLLABUS_SOURCE,
  apSyllabusFor,
  apSyllabusLabIds,
  type ApSyllabusBook,
} from './apSyllabus';
import {
  SYLLABUS_SOURCE as TG_SYLLABUS_SOURCE,
  TELANGANA_SYLLABUS,
  syllabusFor as tgSyllabusFor,
  syllabusLabIds as tgSyllabusLabIds,
  syllabusTitleKey,
  type SyllabusBook,
  type SyllabusChapter,
  type SyllabusUnit,
} from './telanganaSyllabus';

export { syllabusTitleKey };
export type { SyllabusBook, SyllabusChapter, SyllabusUnit };

export function activeSyllabusSource(stateOverride?: StateCode): string {
  const code = getActiveStateProfile(stateOverride).code;
  return code === 'ap' ? AP_SYLLABUS_SOURCE : TG_SYLLABUS_SOURCE;
}

export function activeSyllabusFor(
  grade: string | undefined,
  subject: string,
  stateOverride?: StateCode
): (SyllabusBook | ApSyllabusBook)[] {
  const code = getActiveStateProfile(stateOverride).code;
  if (code === 'ap') return apSyllabusFor(grade, subject);
  return tgSyllabusFor(grade, subject);
}

export function activeSyllabusAllForGrade(
  grade: string | undefined,
  stateOverride?: StateCode
): (SyllabusBook | ApSyllabusBook)[] {
  const code = getActiveStateProfile(stateOverride).code;
  const n = Number(String(grade || '').match(/\d+/)?.[0] || 0);
  if (code === 'ap') return AP_SYLLABUS[n] || [];
  return TELANGANA_SYLLABUS[n] || [];
}

export function activeSyllabusLabIds(grade: string | undefined, stateOverride?: StateCode): Set<string> {
  const code = getActiveStateProfile(stateOverride).code;
  if (code === 'ap') return apSyllabusLabIds(grade);
  return tgSyllabusLabIds(grade);
}
