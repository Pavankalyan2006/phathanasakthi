// Andhra Pradesh State Academic Calendar (2025-26 Archived & 2026-27 Active)
// Official CSE / SCERT AP school calendar events plus helpers for Saturday
// "No Bag Day" detection, working-day checks, and school-level custom events.
import type { ContentProvenance, VerificationStatus } from './apSourceRegistry';

export type CalendarEventCategory =
  | 'reopening'
  | 'exam_fa'
  | 'exam_sa'
  | 'exam_cba'
  | 'exam_ssc'
  | 'vacation'
  | 'no_bag_day'
  | 'observance'
  | 'school_custom';

export interface ApCalendarEvent {
  id: string;
  academicYear: string;
  title: string;
  nativeTitle?: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  category: CalendarEventCategory;
  scope: 'state_ap' | 'school_local';
  readOnly: boolean;
  verificationStatus: VerificationStatus;
  provenance: ContentProvenance;
  sourceDocId: string;
  notes?: string;
}

export const AP_ACADEMIC_YEAR_SUMMARIES: Record<
  string,
  {
    academicYear: string;
    workingDays: number;
    holidays: number;
    reopeningDate: string;
    lastWorkingDay: string;
    noBagDayPolicy: string;
    sourceDocId: string;
    verificationStatus: VerificationStatus;
  }
> = {
  '2026-27': {
    academicYear: '2026-27',
    workingDays: 229,
    holidays: 87,
    reopeningDate: '2026-06-12',
    lastWorkingDay: '2027-04-23',
    noBagDayPolicy: 'Every Saturday is observed as No Bag Day across AP government & aided schools (Classes 1–10).',
    sourceDocId: 'ap-calendar-2026-27',
    verificationStatus: 'verified_official',
  },
  '2025-26': {
    academicYear: '2025-26',
    workingDays: 233,
    holidays: 83,
    reopeningDate: '2025-06-12',
    lastWorkingDay: '2026-04-24',
    noBagDayPolicy: 'Every Saturday observed as No Bag Day.',
    sourceDocId: 'ap-calendar-2025-26',
    verificationStatus: 'verified_official',
  },
};

export const AP_STATE_CALENDAR_EVENTS: ApCalendarEvent[] = [
  // 2026-27 Active AP Calendar
  {
    id: 'ap-2627-reopening',
    academicYear: '2026-27',
    title: 'Schools Reopening Day (2026–27 Academic Year)',
    nativeTitle: 'పాఠశాలల పునఃప్రారంభం (2026–27)',
    startDate: '2026-06-12',
    endDate: '2026-06-12',
    category: 'reopening',
    scope: 'state_ap',
    readOnly: true,
    verificationStatus: 'verified_official',
    provenance: 'verified_official_ap',
    sourceDocId: 'ap-calendar-2026-27',
    notes: 'Vidya Pravesh (12-week Class 1 readiness) & FLN Baseline window opens.',
  },
  {
    id: 'ap-2627-fa1',
    academicYear: '2026-27',
    title: 'Formative Assessment 1 (FA-1)',
    nativeTitle: 'ఫార్మేటివ్ అసెస్‌మెంట్ 1 (FA-1)',
    startDate: '2026-08-03',
    endDate: '2026-08-07',
    category: 'exam_fa',
    scope: 'state_ap',
    readOnly: true,
    verificationStatus: 'verified_official',
    provenance: 'verified_official_ap',
    sourceDocId: 'ap-calendar-2026-27',
  },
  {
    id: 'ap-2627-fa2',
    academicYear: '2026-27',
    title: 'Formative Assessment 2 (FA-2)',
    nativeTitle: 'ఫార్మేటివ్ అసెస్‌మెంట్ 2 (FA-2)',
    startDate: '2026-10-05',
    endDate: '2026-10-08',
    category: 'exam_fa',
    scope: 'state_ap',
    readOnly: true,
    verificationStatus: 'verified_official',
    provenance: 'verified_official_ap',
    sourceDocId: 'ap-calendar-2026-27',
  },
  {
    id: 'ap-2627-dasara',
    academicYear: '2026-27',
    title: 'Dasara Vacation',
    nativeTitle: 'దసరా సెలవులు',
    startDate: '2026-10-12',
    endDate: '2026-10-21',
    category: 'vacation',
    scope: 'state_ap',
    readOnly: true,
    verificationStatus: 'verified_official',
    provenance: 'verified_official_ap',
    sourceDocId: 'ap-calendar-2026-27',
  },
  {
    id: 'ap-2627-sa1',
    academicYear: '2026-27',
    title: 'Summative Assessment 1 (SA-1 / CBA-1 Window)',
    nativeTitle: 'సమ్మేటివ్ అసెస్‌మెంట్ 1 (SA-1)',
    startDate: '2026-11-09',
    endDate: '2026-11-20',
    category: 'exam_sa',
    scope: 'state_ap',
    readOnly: true,
    verificationStatus: 'verified_official',
    provenance: 'verified_official_ap',
    sourceDocId: 'ap-calendar-2026-27',
  },
  {
    id: 'ap-2627-fa3',
    academicYear: '2026-27',
    title: 'Formative Assessment 3 (FA-3)',
    nativeTitle: 'ఫార్మేటివ్ అసెస్‌మెంట్ 3 (FA-3)',
    startDate: '2027-01-04',
    endDate: '2027-01-07',
    category: 'exam_fa',
    scope: 'state_ap',
    readOnly: true,
    verificationStatus: 'verified_official',
    provenance: 'verified_official_ap',
    sourceDocId: 'ap-calendar-2026-27',
  },
  {
    id: 'ap-2627-sankranthi',
    academicYear: '2026-27',
    title: 'Sankranthi Vacation',
    nativeTitle: 'సంక్రాంతి సెలవులు',
    startDate: '2027-01-11',
    endDate: '2027-01-17',
    category: 'vacation',
    scope: 'state_ap',
    readOnly: true,
    verificationStatus: 'verified_official',
    provenance: 'verified_official_ap',
    sourceDocId: 'ap-calendar-2026-27',
  },
  {
    id: 'ap-2627-fa4',
    academicYear: '2026-27',
    title: 'Formative Assessment 4 (FA-4 — Provisional Window)',
    nativeTitle: 'ఫార్మేటివ్ అసెస్‌మెంట్ 4 (FA-4)',
    startDate: '2027-02-22',
    endDate: '2027-02-26',
    category: 'exam_fa',
    scope: 'state_ap',
    readOnly: true,
    verificationStatus: 'pending_verification',
    provenance: 'verified_official_ap',
    sourceDocId: 'ap-calendar-2026-27',
    notes: 'Exact FA-4 window pending official CSE AP circular amendment verification.',
  },
  {
    id: 'ap-2627-ssc',
    academicYear: '2026-27',
    title: 'BSE AP Class 10 SSC Public Examinations (Provisional March Window)',
    nativeTitle: 'పదవ తరగతి పబ్లిక్ పరీక్షలు (BSE AP)',
    startDate: '2027-03-16',
    endDate: '2027-03-31',
    category: 'exam_ssc',
    scope: 'state_ap',
    readOnly: true,
    verificationStatus: 'pending_verification',
    provenance: 'verified_official_ap',
    sourceDocId: 'ap-bse-ssc-blueprint',
    notes: 'Exact 2027 date-sheet pending BSE AP official notification.',
  },
  {
    id: 'ap-2627-sa2',
    academicYear: '2026-27',
    title: 'Summative Assessment 2 (SA-2 / Final Term — Provisional Window)',
    nativeTitle: 'సమ్మేటివ్ అసెస్‌మెంట్ 2 (SA-2)',
    startDate: '2027-04-08',
    endDate: '2027-04-20',
    category: 'exam_sa',
    scope: 'state_ap',
    readOnly: true,
    verificationStatus: 'pending_verification',
    provenance: 'verified_official_ap',
    sourceDocId: 'ap-calendar-2026-27',
    notes: 'Exact SA-2 dates pending official CSE AP circular verification.',
  },
  // 2025-26 Archived AP Calendar
  {
    id: 'ap-2526-summary',
    academicYear: '2025-26',
    title: 'AP 2025–26 Academic Session (233 Working Days, 83 Holidays)',
    nativeTitle: 'ఏపీ 2025–26 విద్యా సంవత్సరం',
    startDate: '2025-06-12',
    endDate: '2026-04-24',
    category: 'reopening',
    scope: 'state_ap',
    readOnly: true,
    verificationStatus: 'verified_official',
    provenance: 'verified_official_ap',
    sourceDocId: 'ap-calendar-2025-26',
  },
];

/** Returns true if a YYYY-MM-DD date falls on a Saturday ("No Bag Day" policy in AP). */
export function isNoBagDaySaturday(isoDate: string): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate || '').trim());
  if (!m) return false;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return d.getUTCDay() === 6;
}

/** Returns true when a YYYY-MM-DD date falls inside any vacation event in the calendar. */
export function isCalendarVacationDate(
  isoDate: string,
  academicYear: string,
  extraEvents: ApCalendarEvent[] = []
): boolean {
  const all = [...AP_STATE_CALENDAR_EVENTS, ...extraEvents].filter((e) => e.academicYear === academicYear);
  return all.some((e) => e.category === 'vacation' && isoDate >= e.startDate && isoDate <= e.endDate);
}

/** Merge immutable official AP state events with school-level custom events. */
export function mergeCalendarEvents(
  academicYear: string,
  schoolEvents: ApCalendarEvent[] = []
): ApCalendarEvent[] {
  const state = AP_STATE_CALENDAR_EVENTS.filter((e) => e.academicYear === academicYear);
  const local = schoolEvents
    .filter((e) => e.academicYear === academicYear)
    .map((e) => ({ ...e, scope: 'school_local' as const, readOnly: false }));
  return [...state, ...local].sort((a, b) => a.startDate.localeCompare(b.startDate));
}

/** Returns day status badge metadata for any date (No Bag Day, Exam, Vacation, Working Day). */
export function dayCalendarStatus(
  isoDate: string,
  academicYear: string,
  schoolEvents: ApCalendarEvent[] = []
): {
  isSunday: boolean;
  isNoBagDay: boolean;
  isVacation: boolean;
  events: ApCalendarEvent[];
} {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate || '').trim());
  const isSunday = m ? new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]))).getUTCDay() === 0 : false;
  const events = mergeCalendarEvents(academicYear, schoolEvents).filter(
    (e) => isoDate >= e.startDate && isoDate <= e.endDate
  );
  const isVacation = events.some((e) => e.category === 'vacation');
  const isNoBagDay = !isSunday && !isVacation && isNoBagDaySaturday(isoDate);
  return { isSunday, isNoBagDay, isVacation, events };
}
