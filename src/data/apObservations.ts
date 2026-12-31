// Pathana Shakthi Supplementary Classroom Observation Framework (Andhra Pradesh)
// Covers 20 classroom observation indicators across 4 pedagogical domains.
// Strictly role-restricted (`faculty` self/school-peer optional, `admin` HM,
// `superadmin` governance). NEVER exposed publicly and NEVER used for public
// teacher or school rankings.
import type { ContentProvenance, VerificationStatus } from './apSourceRegistry';
import type { UserRole } from '../types';

export const AP_OBSERVATION_FRAMEWORK_META = {
  id: 'ps-ap-observation-framework',
  title: 'Pathana Shakthi Supplementary Classroom Observation Framework (AP)',
  verificationStatus: 'supplementary' as VerificationStatus,
  provenance: 'pathana_shakthi_supplementary' as ContentProvenance,
  pendingNote:
    'Official SCERT AP / Samagra Shiksha AP classroom inspection rubric pending official GO verification. Used solely for constructive school academic mentoring.',
  privacyRule:
    'Role-restricted to authorized school teachers, headmasters, and state superadmins; never public and never aggregated into public teacher or school rankings.',
};

export interface ObservationIndicator {
  id: string;
  domain:
    | 'Planning & Readiness'
    | 'Pedagogy & Engagement'
    | 'Foundational & Subject Rigor'
    | 'Environment, Safety & Inclusivity';
  label: string;
  prompt: string;
}

export const AP_OBSERVATION_INDICATORS: ObservationIndicator[] = [
  // Domain 1: Planning & Readiness (1–5)
  { id: 'obs-01', domain: 'Planning & Readiness', label: 'Lesson Plan Alignment', prompt: 'Lesson objective clearly connects to the SCERT AP chapter and class level.' },
  { id: 'obs-02', domain: 'Planning & Readiness', label: 'Teacher Readiness', prompt: 'Required textbook pages, activities, and materials are prepared before period start.' },
  { id: 'obs-03', domain: 'Planning & Readiness', label: 'TLM Usage', prompt: 'Appropriate physical or visual TLM (flashcards, number kits, charts) is actively used.' },
  { id: 'obs-04', domain: 'Planning & Readiness', label: 'Time Management', prompt: 'Period transitions smoothly across warm-up, explanation, practice, and recap.' },
  { id: 'obs-05', domain: 'Planning & Readiness', label: 'Chalkboard / Visual Organization', prompt: 'Board/screen work is legible, structured, and models correct Telugu/English spelling.' },

  // Domain 2: Pedagogy & Engagement (6–10)
  { id: 'obs-06', domain: 'Pedagogy & Engagement', label: 'Student Active Participation', prompt: 'Most learners respond, read, or handle materials rather than passively listening.' },
  { id: 'obs-07', domain: 'Pedagogy & Engagement', label: 'Open-Ended Questioning', prompt: 'Teacher asks why/how questions and allows wait-time for thoughtful answers.' },
  { id: 'obs-08', domain: 'Pedagogy & Engagement', label: 'Peer / Group Collaboration', prompt: 'Pairs or small groups work together constructively during practice.' },
  { id: 'obs-09', domain: 'Pedagogy & Engagement', label: 'Bilingual Clarity', prompt: 'Concept is clarified clearly in mother tongue (Telugu/home language) while building English terms.' },
  { id: 'obs-10', domain: 'Pedagogy & Engagement', label: 'Digital & Visual Aid Integration', prompt: 'Interactive simulations, audio read-alouds, or DIKSHA/Pathana Shakthi aids enhance understanding.' },

  // Domain 3: Foundational & Subject Rigor (11–15)
  { id: 'obs-11', domain: 'Foundational & Subject Rigor', label: 'Dedicated Reading Time', prompt: 'Students practice guided, choral, or individual aloud reading of connected text.' },
  { id: 'obs-12', domain: 'Foundational & Subject Rigor', label: 'Guided Writing Practice', prompt: 'Students get time to write sentences, solve steps, or record science notes independently.' },
  { id: 'obs-13', domain: 'Foundational & Subject Rigor', label: 'Numeracy / Science Hands-on Check', prompt: 'Concepts (place value, operations, experiments, diagrams) are demonstrated concretely.' },
  { id: 'obs-14', domain: 'Foundational & Subject Rigor', label: 'Formative Feedback', prompt: 'Teacher checks notebooks/responses live and gives specific, encouraging corrections.' },
  { id: 'obs-15', domain: 'Foundational & Subject Rigor', label: 'Remedial Scaffolding', prompt: 'Beginning/struggling learners receive simplified prompts or targeted support during class.' },

  // Domain 4: Environment, Safety & Inclusivity (16–20)
  { id: 'obs-16', domain: 'Environment, Safety & Inclusivity', label: 'Warm & Encouraging Climate', prompt: 'Classroom tone is respectful; mistakes are treated as normal learning steps.' },
  { id: 'obs-17', domain: 'Environment, Safety & Inclusivity', label: 'Equitable Attention & Inclusion', prompt: 'Girls, back-row learners, and diverse ability learners are equally encouraged.' },
  { id: 'obs-18', domain: 'Environment, Safety & Inclusivity', label: 'Classroom Organization & Cleanliness', prompt: 'Seating, print displays, and reading corner are tidy, safe, and accessible.' },
  { id: 'obs-19', domain: 'Environment, Safety & Inclusivity', label: 'No Bag Day / Joyful Activity Readiness', prompt: 'Creative arts, stories, yoga/movement, or curiosity labs are integrated appropriately.' },
  { id: 'obs-20', domain: 'Environment, Safety & Inclusivity', label: 'Follow-up & Support Action', prompt: 'Clear home/practice task and concrete next coaching support action noted.' },
];

export type ObservationRating = 'not_observed' | 'emerging' | 'practicing' | 'strong';

export interface ClassroomObservationRecord {
  id: string;
  schoolId: string;
  academicYear: string;
  grade: string;
  subject: string;
  observedTeacherName: string;
  observerUid: string;
  observerName: string;
  observerRole: 'faculty' | 'admin' | 'superadmin';
  date: string; // YYYY-MM-DD
  ratings: Record<string, ObservationRating>;
  strengths: string;
  supportActions: string;
  frameworkId: string;
  verificationStatus: VerificationStatus;
  createdAt: string;
}

export function canAccessObservation(
  role: UserRole | undefined,
  userSchoolId: string | undefined,
  record?: Pick<ClassroomObservationRecord, 'schoolId'>
): boolean {
  if (!role || role === 'student') return false;
  if (role === 'superadmin') return true;
  if (role !== 'admin' && role !== 'faculty') return false;
  if (!record) return true;
  return !userSchoolId || record.schoolId === userSchoolId;
}

export function summarizeObservation(ratings: Record<string, ObservationRating>): {
  observed: number;
  strong: number;
  practicing: number;
  emerging: number;
} {
  const vals = Object.values(ratings || {});
  return {
    observed: vals.filter((v) => v !== 'not_observed').length,
    strong: vals.filter((v) => v === 'strong').length,
    practicing: vals.filter((v) => v === 'practicing').length,
    emerging: vals.filter((v) => v === 'emerging').length,
  };
}
