// Centralized Andhra Pradesh Education Source Registry & Verification Tracker.
// Every government framework, textbook series, circular, calendar, and exam
// pattern referenced in Pathana Shakthi must be registered here with explicit
// verification status and provenance so official content is never confused with
// supplementary Pathana Shakthi frameworks or AI-generated practice material.

export type VerificationStatus =
  | 'verified_official'
  | 'pending_verification'
  | 'supplementary';

export type ContentProvenance =
  | 'verified_official_ap'
  | 'pathana_shakthi_supplementary'
  | 'ai_generated_practice';

export type ApAuthority =
  | 'CSE AP'
  | 'SCERT AP'
  | 'Samagra Shiksha AP'
  | 'BSE AP'
  | 'NCERT / Ministry of Education'
  | 'Pathana Shakthi (221B Labs)';

export type ApDocumentType =
  | 'portal'
  | 'syllabus'
  | 'textbook'
  | 'workbook'
  | 'academic_calendar'
  | 'assessment_blueprint'
  | 'training_framework'
  | 'observation_framework'
  | 'circular';

export interface ApSourceDocument {
  id: string;
  title: string;
  authority: ApAuthority;
  state: 'Andhra Pradesh' | 'National (adopted by AP)';
  academicYear: string;
  issueDate: string;
  classes: string[];
  subjects: string[];
  mediums: string[];
  version: string;
  sourceUrl: string;
  accessDate: string;
  documentType: ApDocumentType;
  verificationStatus: VerificationStatus;
  provenance: ContentProvenance;
  licenseOrUsageNotes: string;
  pendingNote?: string;
}

export const AP_OFFICIAL_PORTALS = [
  {
    id: 'portal-cse-ap',
    name: 'Commissioner of School Education (CSE), Andhra Pradesh',
    url: 'https://cse.ap.gov.in/',
    scope: 'State academic circulars, textbooks public download, school administration orders, academic calendars.',
  },
  {
    id: 'portal-scert-ap',
    name: 'State Council of Educational Research and Training (SCERT AP)',
    url: 'https://scert.ap.gov.in/',
    scope: 'Classes 1–10 curriculum, textbooks (Telugu Thota, Blossoms, Maths Magic, Our World, Poorvi, SSC), teacher handbooks, academic calendars, training modules.',
  },
  {
    id: 'portal-samagra-shiksha-ap',
    name: 'Samagra Shiksha, Andhra Pradesh',
    url: 'https://samagrashiksha.ap.gov.in/',
    scope: 'FLN / NIPUN AP, Vidya Pravesh, Classroom-Based Assessments (CBA), Gnanaprakash / NISHTHA FLN, school monitoring.',
  },
  {
    id: 'portal-bse-ap',
    name: 'Board of Secondary Education (BSE), Andhra Pradesh',
    url: 'https://bse.ap.gov.in/',
    scope: 'Class 10 SSC public examination blueprints, timetables, model question papers, and grading rules.',
  },
] as const;

export const AP_SOURCE_REGISTRY: ApSourceDocument[] = [
  {
    id: 'ap-cse-textbooks-portal',
    title: 'CSE AP Academic & Bilingual Textbooks Public Portal',
    authority: 'CSE AP',
    state: 'Andhra Pradesh',
    academicYear: '2025-26 / 2026-27',
    issueDate: '2025-06-01',
    classes: ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'],
    subjects: ['Telugu', 'English', 'Hindi', 'Maths', 'Science', 'Social'],
    mediums: ['Telugu', 'English', 'Bilingual (Telugu-English)', 'Hindi', 'Urdu'],
    version: '2025-26 Edition',
    sourceUrl: 'https://cse.ap.gov.in/loadacademictextbookpublicview',
    accessDate: '2026-12-16',
    documentType: 'portal',
    verificationStatus: 'verified_official',
    provenance: 'verified_official_ap',
    licenseOrUsageNotes: 'Government textbook repository; link only or store teacher-uploaded authorized copies with attribution.',
  },
  {
    id: 'ap-scert-primary-1-5',
    title: 'AP SCERT Primary Textbooks (Telugu Thota, Blossoms, Maths Magic, Our World)',
    authority: 'SCERT AP',
    state: 'Andhra Pradesh',
    academicYear: '2025-26 / 2026-27',
    issueDate: '2025-06-01',
    classes: ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5'],
    subjects: ['Telugu', 'English', 'Maths', 'EVS / Our World'],
    mediums: ['Telugu', 'English', 'Bilingual (Telugu-English)', 'Urdu', 'Kannada', 'Odia', 'Tamil'],
    version: 'Semester I & II Series',
    sourceUrl: 'https://scert.ap.gov.in/',
    accessDate: '2026-12-16',
    documentType: 'textbook',
    verificationStatus: 'pending_verification',
    provenance: 'verified_official_ap',
    licenseOrUsageNotes: 'Series titles and Semester I/II structure verified via CSE/SCERT search; full unit-by-unit official PDF table of contents pending direct PDF verification upload by State Admin.',
    pendingNote: 'Pending direct PDF table-of-contents verification for every Class 1–5 semester workbook from cse.ap.gov.in.',
  },
  {
    id: 'ap-scert-middle-6-8',
    title: 'AP SCERT Classes 6–8 Semester Textbooks & Poorvi / NCERT-Aligned Editions',
    authority: 'SCERT AP',
    state: 'Andhra Pradesh',
    academicYear: '2025-26 / 2026-27',
    issueDate: '2025-06-01',
    classes: ['Class 6', 'Class 7', 'Class 8'],
    subjects: ['Telugu', 'English', 'Hindi', 'Maths', 'Science', 'Social'],
    mediums: ['Telugu', 'English', 'Bilingual (Telugu-English)', 'Urdu'],
    version: '2025-26 NCF-SE Aligned',
    sourceUrl: 'https://scert.ap.gov.in/',
    accessDate: '2026-12-16',
    documentType: 'syllabus',
    verificationStatus: 'pending_verification',
    provenance: 'verified_official_ap',
    licenseOrUsageNotes: 'Class 6–8 Poorvi (English), Maths, General Science/Physical & Biological Science, and Social Studies series verified via public AP/NCERT summaries; full chapter PDFs await direct official upload.',
    pendingNote: 'Pending direct PDF verification of Class 6–8 AP Telugu and Hindi (Sugandh) complete unit tables from scert.ap.gov.in.',
  },
  {
    id: 'ap-scert-secondary-9-10',
    title: 'AP SCERT Classes 9–10 Textbooks (First Flight, Telugu Parimalam, Physical & Biological Science, Social)',
    authority: 'SCERT AP',
    state: 'Andhra Pradesh',
    academicYear: '2025-26 / 2026-27',
    issueDate: '2025-06-01',
    classes: ['Class 9', 'Class 10'],
    subjects: ['Telugu', 'English', 'Hindi', 'Maths', 'Science', 'Social'],
    mediums: ['Telugu', 'English', 'Hindi', 'Urdu'],
    version: 'SSC / NCF-Aligned',
    sourceUrl: 'https://scert.ap.gov.in/',
    accessDate: '2026-12-16',
    documentType: 'syllabus',
    verificationStatus: 'verified_official',
    provenance: 'verified_official_ap',
    licenseOrUsageNotes: 'Chapter indexes verified for Class 10 English (First Flight), Maths, Physical Science, Biological Science, Social Studies (History/Geo/Civics/Econ), Telugu Parimalam, and 2nd Lang Hindi; individual medium PDFs uploaded by authorized school faculty.',
  },
  {
    id: 'ap-calendar-2025-26',
    title: 'AP School Academic Calendar 2025-26 (233 Working Days, 83 Holidays)',
    authority: 'SCERT AP',
    state: 'Andhra Pradesh',
    academicYear: '2025-26',
    issueDate: '2025-06-12',
    classes: ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'],
    subjects: ['All'],
    mediums: ['Telugu', 'English'],
    version: '2025-26 Archive',
    sourceUrl: 'https://cse.ap.gov.in/',
    accessDate: '2026-12-16',
    documentType: 'academic_calendar',
    verificationStatus: 'verified_official',
    provenance: 'verified_official_ap',
    licenseOrUsageNotes: 'Historical AP academic calendar preserved for multi-year archive analytics.',
  },
  {
    id: 'ap-calendar-2026-27',
    title: 'AP School Academic Calendar 2026-27 (229 Working Days, No Bag Day Saturdays, FA/SA Schedule)',
    authority: 'SCERT AP',
    state: 'Andhra Pradesh',
    academicYear: '2026-27',
    issueDate: '2026-06-01',
    classes: ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'],
    subjects: ['All'],
    mediums: ['Telugu', 'English'],
    version: '2026-27 Active',
    sourceUrl: 'https://cse.ap.gov.in/',
    accessDate: '2026-12-16',
    documentType: 'academic_calendar',
    verificationStatus: 'verified_official',
    provenance: 'verified_official_ap',
    licenseOrUsageNotes: 'Verified reopening (12 June 2026), FA1 (Aug 3–7), FA2 (Oct 5–8), Dasara (Oct 12–21), SA1 (Nov 9–20), FA3 (Jan 4–7), Sankranthi (Jan 11–17), Saturdays = No Bag Day; FA4/SA2 exact dates pending official CSE AP circular amendment verification.',
    pendingNote: 'FA4 and SA2 exact closing-term dates subject to official CSE AP academic circular verification.',
  },
  {
    id: 'ap-bse-ssc-blueprint',
    title: 'BSE AP Class 10 SSC Public Examination Pattern (100 Marks / Physical + Biological Science Split)',
    authority: 'BSE AP',
    state: 'Andhra Pradesh',
    academicYear: '2025-26 / 2026-27',
    issueDate: '2025-11-01',
    classes: ['Class 10'],
    subjects: ['Telugu', 'English', 'Hindi', 'Maths', 'Science', 'Social'],
    mediums: ['Telugu', 'English', 'Hindi', 'Urdu'],
    version: 'SSC 2026-27 Blueprint',
    sourceUrl: 'https://bse.ap.gov.in/',
    accessDate: '2026-12-16',
    documentType: 'assessment_blueprint',
    verificationStatus: 'verified_official',
    provenance: 'verified_official_ap',
    licenseOrUsageNotes: 'Verified 100-marks SSC subject blueprint (3 hours + 15 min reading; Science 50 Physical + 50 Biological). Exact 2027 March timetable marked pending verification until BSE AP notification.',
  },
  {
    id: 'ap-fln-cba-framework',
    title: 'Samagra Shiksha AP FLN, NIPUN Bharat, Vidya Pravesh & CBA (Classroom-Based Assessment) Framework',
    authority: 'Samagra Shiksha AP',
    state: 'Andhra Pradesh',
    academicYear: '2025-26 / 2026-27',
    issueDate: '2025-07-01',
    classes: ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8'],
    subjects: ['Telugu', 'English', 'Maths', 'Science', 'Social'],
    mediums: ['Telugu', 'English'],
    version: '2026-27 Active',
    sourceUrl: 'https://samagrashiksha.ap.gov.in/',
    accessDate: '2026-12-16',
    documentType: 'training_framework',
    verificationStatus: 'pending_verification',
    provenance: 'verified_official_ap',
    licenseOrUsageNotes: 'Vidya Pravesh (12-week school readiness), NIPUN Bharat ORF targets (Class 2: 45–60 wcpm, Class 3: 60 wcpm), NISHTHA 3.0 FLN, 75-Day FLN Campaign, and CBA-1/2/3 verified from public summaries. State-specific Telugu ORF circular pending official PDF verification.',
    pendingNote: 'Official SCERT AP Telugu-specific WCPM ORF circular & CBA item weightage GO pending direct PDF upload.',
  },
  {
    id: 'ap-teacher-training-nishtha',
    title: 'AP SCERT / DIKSHA / NISHTHA 3.0 & Gnanaprakash Teacher Training Modules',
    authority: 'SCERT AP',
    state: 'Andhra Pradesh',
    academicYear: '2025-26 / 2026-27',
    issueDate: '2025-06-15',
    classes: ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'],
    subjects: ['All'],
    mediums: ['Telugu', 'English'],
    version: 'NISHTHA / DIKSHA AP',
    sourceUrl: 'https://scert.ap.gov.in/',
    accessDate: '2026-12-16',
    documentType: 'training_framework',
    verificationStatus: 'pending_verification',
    provenance: 'verified_official_ap',
    licenseOrUsageNotes: 'Pathana Shakthi supplements NISHTHA 3.0 / Vidya Pravesh tracking; Pathana Shakthi completion badges are internal platform records, NOT official government certification.',
    pendingNote: 'SCERT AP 2026-27 annual in-service training calendar circular pending official download.',
  },
  {
    id: 'ps-ap-observation-framework',
    title: 'Pathana Shakthi Supplementary Classroom Observation & Academic Monitoring Framework (AP)',
    authority: 'Pathana Shakthi (221B Labs)',
    state: 'Andhra Pradesh',
    academicYear: '2026-27',
    issueDate: '2026-12-16',
    classes: ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'],
    subjects: ['All'],
    mediums: ['Telugu', 'English', 'Hindi'],
    version: 'v1.0 Supplementary',
    sourceUrl: 'https://scert.ap.gov.in/',
    accessDate: '2026-12-16',
    documentType: 'observation_framework',
    verificationStatus: 'supplementary',
    provenance: 'pathana_shakthi_supplementary',
    licenseOrUsageNotes: 'Clearly labeled Pathana Shakthi Supplementary Observation Framework covering academic & classroom pedagogy indicators. Does not claim to be an official SCERT AP inspection circular.',
    pendingNote: 'Official SCERT AP / Samagra Shiksha AP classroom inspection rubric pending official GO verification.',
  },
];

export function getSourceDocument(id: string): ApSourceDocument | undefined {
  return AP_SOURCE_REGISTRY.find((d) => d.id === id);
}

export function pendingVerificationDocuments(list: ApSourceDocument[] = AP_SOURCE_REGISTRY): ApSourceDocument[] {
  return list.filter((d) => d.verificationStatus === 'pending_verification');
}

export function provenanceLabel(p: ContentProvenance): { badge: string; tone: 'emerald' | 'sky' | 'violet'; text: string } {
  if (p === 'verified_official_ap') {
    return { badge: 'Official AP Curriculum Reference', tone: 'emerald', text: 'Aligned with CSE / SCERT / Samagra Shiksha / BSE AP sources' };
  }
  if (p === 'ai_generated_practice') {
    return { badge: 'AI-Generated Practice', tone: 'violet', text: 'AI-created practice material; review by teacher recommended' };
  }
  return { badge: 'Pathana Shakthi Supplementary', tone: 'sky', text: 'Supplementary teaching aid — not an official government circular or textbook' };
}
