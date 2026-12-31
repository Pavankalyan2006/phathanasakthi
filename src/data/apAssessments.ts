// Andhra Pradesh Assessment Engine & Blueprints:
// - FLN Baseline / Midline / Endline (NIPUN AP & Vidya Pravesh)
// - Classroom-Based Assessments (CBA-1, CBA-2, CBA-3 - Samagra Shiksha AP)
// - Formative Assessments (FA-1 to FA-4) & Summative Assessments (SA-1, SA-2)
// - BSE AP Class 10 SSC 100-Marks Blueprint (including 50 Physical + 50 Biological Science)
import type { ContentProvenance, VerificationStatus } from './apSourceRegistry';

export type ApAssessmentCycleId =
  | 'fln_baseline'
  | 'fln_midline'
  | 'fln_endline'
  | 'cba_1'
  | 'cba_2'
  | 'cba_3'
  | 'fa_1'
  | 'fa_2'
  | 'sa_1'
  | 'fa_3'
  | 'fa_4'
  | 'sa_2'
  | 'ssc_public';

export type AssessmentItemKind =
  | 'mcq'
  | 'fill_blank'
  | 'match_following'
  | 'true_false'
  | 'short_answer'
  | 'long_answer'
  | 'diagram_map'
  | 'oral_reading'
  | 'practical_project';

export interface ApAssessmentTemplate {
  id: ApAssessmentCycleId;
  name: string;
  shortLabel: string;
  grades: string[];
  authority: 'SCERT AP' | 'Samagra Shiksha AP' | 'BSE AP';
  durationMinutes: number;
  totalMarks: number;
  itemKinds: AssessmentItemKind[];
  verificationStatus: VerificationStatus;
  provenance: ContentProvenance;
  sourceDocId: string;
  description: string;
}

export interface SscPaperBlueprint {
  subject: string;
  totalMarks: number;
  durationMinutes: number;
  readingTimeMinutes: number;
  sections: { name: string; marks: number; notes: string }[];
  verificationStatus: VerificationStatus;
  provenance: ContentProvenance;
  sourceDocId: string;
}

export const AP_ASSESSMENT_TEMPLATES: ApAssessmentTemplate[] = [
  {
    id: 'fln_baseline',
    name: 'FLN Baseline Assessment (Vidya Pravesh / NIPUN AP)',
    shortLabel: 'FLN Baseline',
    grades: ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5'],
    authority: 'Samagra Shiksha AP',
    durationMinutes: 30,
    totalMarks: 20,
    itemKinds: ['oral_reading', 'fill_blank', 'match_following'],
    verificationStatus: 'pending_verification',
    provenance: 'verified_official_ap',
    sourceDocId: 'ap-fln-cba-framework',
    description: 'Early-year diagnostic screening for akshara/phonics, word reading, WCPM fluency, and number sense.',
  },
  {
    id: 'cba_1',
    name: 'Classroom-Based Assessment 1 (CBA-1)',
    shortLabel: 'CBA-1',
    grades: ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8'],
    authority: 'Samagra Shiksha AP',
    durationMinutes: 60,
    totalMarks: 25,
    itemKinds: ['mcq', 'fill_blank', 'short_answer'],
    verificationStatus: 'pending_verification',
    provenance: 'verified_official_ap',
    sourceDocId: 'ap-fln-cba-framework',
    description: 'OMR/classroom diagnostic check measuring grade-level learning outcomes aligned with SCERT AP.',
  },
  {
    id: 'cba_2',
    name: 'Classroom-Based Assessment 2 (CBA-2)',
    shortLabel: 'CBA-2',
    grades: ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8'],
    authority: 'Samagra Shiksha AP',
    durationMinutes: 60,
    totalMarks: 25,
    itemKinds: ['mcq', 'fill_blank', 'short_answer'],
    verificationStatus: 'pending_verification',
    provenance: 'verified_official_ap',
    sourceDocId: 'ap-fln-cba-framework',
    description: 'Mid-year competency check identifying remediation groups across language, maths, and science.',
  },
  {
    id: 'cba_3',
    name: 'Classroom-Based Assessment 3 (CBA-3)',
    shortLabel: 'CBA-3',
    grades: ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8'],
    authority: 'Samagra Shiksha AP',
    durationMinutes: 60,
    totalMarks: 25,
    itemKinds: ['mcq', 'fill_blank', 'short_answer'],
    verificationStatus: 'pending_verification',
    provenance: 'verified_official_ap',
    sourceDocId: 'ap-fln-cba-framework',
    description: 'End-of-year competency check prior to promotion and summer readiness.',
  },
  {
    id: 'fa_1',
    name: 'Formative Assessment 1–4 (FA Cycle — 20 Marks Internal Rubric)',
    shortLabel: 'FA-1 / FA-2 / FA-3 / FA-4',
    grades: ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'],
    authority: 'SCERT AP',
    durationMinutes: 45,
    totalMarks: 20,
    itemKinds: ['oral_reading', 'short_answer', 'practical_project', 'mcq'],
    verificationStatus: 'verified_official',
    provenance: 'verified_official_ap',
    sourceDocId: 'ap-calendar-2026-27',
    description: '4 AP formative tools: child participation/lab work (5), written notebooks (5), project work (5), slip test (5).',
  },
  {
    id: 'sa_1',
    name: 'Summative Assessment 1 & 2 (SA-1 / SA-2 Term Exam)',
    shortLabel: 'SA-1 / SA-2',
    grades: ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9'],
    authority: 'SCERT AP',
    durationMinutes: 150,
    totalMarks: 80,
    itemKinds: ['mcq', 'fill_blank', 'match_following', 'true_false', 'short_answer', 'long_answer', 'diagram_map'],
    verificationStatus: 'verified_official',
    provenance: 'verified_official_ap',
    sourceDocId: 'ap-calendar-2026-27',
    description: 'Term written examination evaluated alongside 20 marks FA internal weightage.',
  },
  {
    id: 'ssc_public',
    name: 'BSE AP Class 10 SSC Public Examination Pattern (100 Marks)',
    shortLabel: 'SSC Class 10',
    grades: ['Class 10'],
    authority: 'BSE AP',
    durationMinutes: 195, // 3 hours + 15 min reading
    totalMarks: 100,
    itemKinds: ['mcq', 'fill_blank', 'match_following', 'short_answer', 'long_answer', 'diagram_map'],
    verificationStatus: 'verified_official',
    provenance: 'verified_official_ap',
    sourceDocId: 'ap-bse-ssc-blueprint',
    description: '100-marks external SSC pattern (3h 15m). General Science splits into Physical Science (50) & Biological Science (50).',
  },
];

export const BSE_AP_SSC_BLUEPRINTS: SscPaperBlueprint[] = [
  {
    subject: 'Telugu (First Language)',
    totalMarks: 100,
    durationMinutes: 195,
    readingTimeMinutes: 15,
    sections: [
      { name: 'Avagahana - Pratisandana (Reading Comprehension)', marks: 32, notes: 'Seen/unseen passages, poems & grammar reflection' },
      { name: 'Vyaktikarana - Srujanatmakata (Expression & Creative Writing)', marks: 36, notes: 'Short/long textbook answers, essays, letters' },
      { name: 'Bhashamsalu (Vocabulary & Grammar)', marks: 32, notes: 'Sandhulu, Samasalu, Alankaralu, Chandassu, meanings' },
    ],
    verificationStatus: 'verified_official',
    provenance: 'verified_official_ap',
    sourceDocId: 'ap-bse-ssc-blueprint',
  },
  {
    subject: 'English (First Flight / Footprints)',
    totalMarks: 100,
    durationMinutes: 195,
    readingTimeMinutes: 15,
    sections: [
      { name: 'Section A: Reading Comprehension', marks: 30, notes: 'Textual passages, unseen passages & stanza/poem questions' },
      { name: 'Section B: Grammar & Vocabulary', marks: 40, notes: 'Editing, relative clauses, passive voice, reported speech, cloze' },
      { name: 'Section C: Creative Expression', marks: 30, notes: 'Conversation, diary, formal letter, speech, biographical sketch' },
    ],
    verificationStatus: 'verified_official',
    provenance: 'verified_official_ap',
    sourceDocId: 'ap-bse-ssc-blueprint',
  },
  {
    subject: 'Mathematics',
    totalMarks: 100,
    durationMinutes: 195,
    readingTimeMinutes: 15,
    sections: [
      { name: 'Section I: Very Short Answer (12 × 1M)', marks: 12, notes: 'Objective, definitions, quick calculations' },
      { name: 'Section II: Short Answer (8 × 2M)', marks: 16, notes: '2-mark procedural & reasoning problems' },
      { name: 'Section III: Medium Answer (8 × 4M)', marks: 32, notes: 'Proofs, applications, word problems' },
      { name: 'Section IV: Essay / Long Answer (5 × 8M, internal choice)', marks: 40, notes: 'Graphs, theorems, constructions, statistics' },
    ],
    verificationStatus: 'verified_official',
    provenance: 'verified_official_ap',
    sourceDocId: 'ap-bse-ssc-blueprint',
  },
  {
    subject: 'General Science (Physical Science 50M + Biological Science 50M)',
    totalMarks: 100,
    durationMinutes: 195,
    readingTimeMinutes: 15,
    sections: [
      { name: 'Paper I — Physical Science (Physics & Chemistry)', marks: 50, notes: 'VSA (1M), SA (2M), Medium (4M), Long Answer + Diagrams (8M)' },
      { name: 'Paper II — Biological Science (Biology)', marks: 50, notes: 'VSA (1M), SA (2M), Medium (4M), Long Answer + Labeled Diagrams (8M)' },
    ],
    verificationStatus: 'verified_official',
    provenance: 'verified_official_ap',
    sourceDocId: 'ap-bse-ssc-blueprint',
  },
  {
    subject: 'Social Studies (History, Geography, Civics, Economics)',
    totalMarks: 100,
    durationMinutes: 195,
    readingTimeMinutes: 15,
    sections: [
      { name: 'Section I–III: Objective, Short & Analytical Questions', marks: 52, notes: '1M, 2M & 4M across 4 Social strands' },
      { name: 'Section IV: Long Answer & Map Pointing (8M questions)', marks: 48, notes: 'Includes India & World map pointing (AP/national landmarks)' },
    ],
    verificationStatus: 'verified_official',
    provenance: 'verified_official_ap',
    sourceDocId: 'ap-bse-ssc-blueprint',
  },
];

export const ITEM_KIND_LABELS: Record<AssessmentItemKind, string> = {
  mcq: 'Multiple Choice (MCQ)',
  fill_blank: 'Fill in the Blanks',
  match_following: 'Match the Following',
  true_false: 'True / False',
  short_answer: 'Very Short / Short Answer',
  long_answer: 'Essay / Long Answer',
  diagram_map: 'Labeled Diagrams & Map Pointing',
  oral_reading: 'Oral Fluency / WCPM Check',
  practical_project: 'Lab Practical / Project Rubric',
};

export function assessmentsForGrade(grade: string): ApAssessmentTemplate[] {
  return AP_ASSESSMENT_TEMPLATES.filter((t) => t.grades.includes(grade));
}
