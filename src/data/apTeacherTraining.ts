// Andhra Pradesh Teacher Training & Capacity-Building Modules
// Covers NISHTHA 3.0 (FLN), Vidya Pravesh (12-Week Grade 1 School Readiness),
// Gnanaprakash / DIKSHA AP, 75-Day FLN Campaign, and Pathana Shakthi
// classroom micro-guides.
// IMPORTANT: Completion records in Pathana Shakthi are platform-internal
// progress tracking and do NOT constitute official government certification.
import type { ContentProvenance, VerificationStatus } from './apSourceRegistry';

export interface ApTrainingModule {
  id: string;
  program: 'NISHTHA 3.0 FLN' | 'Vidya Pravesh' | 'Gnanaprakash / DIKSHA' | '75-Day FLN Campaign' | 'Pathana Shakthi Practice';
  title: string;
  nativeTitle?: string;
  grades: string[];
  estimatedMinutes: number;
  objectives: string[];
  classroomSteps: string[];
  verificationStatus: VerificationStatus;
  provenance: ContentProvenance;
  sourceDocId: string;
  sourceUrl: string;
}

export const AP_TRAINING_DISCLAIMER =
  'Pathana Shakthi training completion records are platform-internal professional practice records and are NOT an official CSE AP, SCERT AP, DIKSHA, or NISHTHA government certification.';

export const AP_TRAINING_MODULES: ApTrainingModule[] = [
  {
    id: 'nishtha-fln-01',
    program: 'NISHTHA 3.0 FLN',
    title: 'Foundational Literacy & Numeracy: Shifting to Competency-Based Classrooms',
    nativeTitle: 'నిష్ఠ 3.0 — పునాది అక్షరాస్యత & గణిత సామర్థ్యాలు',
    grades: ['Class 1', 'Class 2', 'Class 3'],
    estimatedMinutes: 35,
    objectives: [
      'Map daily lesson time across oral language, decoding, reading comprehension, and writing.',
      'Use NIPUN Bharat / Samagra Shiksha AP WCPM benchmarks gently without ranking young children.',
    ],
    classroomSteps: [
      'Open each period with 5 minutes of picture talk and Telugu/English oral interaction.',
      'Model target sounds/aksharas on the board; let pairs identify words in Telugu Thota or Blossoms.',
      'Record weekly FLN observations inside Pathana Shakthi Assessments tab.',
    ],
    verificationStatus: 'pending_verification',
    provenance: 'verified_official_ap',
    sourceDocId: 'ap-teacher-training-nishtha',
    sourceUrl: 'https://scert.ap.gov.in/',
  },
  {
    id: 'vidya-pravesh-12wk',
    program: 'Vidya Pravesh',
    title: 'Vidya Pravesh: 12-Week Play-Based Class 1 School Readiness Module',
    nativeTitle: 'విద్యా ప్రవేశ్ — 1వ తరగతి 12 వారాల సన్నద్ధత',
    grades: ['Class 1'],
    estimatedMinutes: 40,
    objectives: [
      'Ease children into school routines using stories, rhymes, clay/drawing, and sorting games.',
      'Bridge home Telugu dialects with classroom reading and pre-number concepts.',
    ],
    classroomSteps: [
      'Organize morning circle time with weather, calendar, and bilingual name cards.',
      'Use tactile sorting (stones, seeds, sticks) before formal digit writing in Maths Magic 1.',
      'Use Pathana Shakthi Learn & Play + Creative Studio on No Bag Day Saturdays.',
    ],
    verificationStatus: 'pending_verification',
    provenance: 'verified_official_ap',
    sourceDocId: 'ap-fln-cba-framework',
    sourceUrl: 'https://samagrashiksha.ap.gov.in/',
  },
  {
    id: 'gnanaprakash-diksha-ap',
    program: 'Gnanaprakash / DIKSHA',
    title: 'Bilingual Textbook Pedagogy (Telugu-English Parallel Print & DIKSHA QR Links)',
    nativeTitle: 'ద్విభాషా పాఠ్యపుస్తక బోధన & డిక్షా క్యూఆర్ వినియోగం',
    grades: ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8'],
    estimatedMinutes: 30,
    objectives: [
      'Scaffold conceptual understanding in Telugu alongside English terminology.',
      'Integrate OCR-ingested bilingual textbooks and audio read-alouds in mixed-ability classrooms.',
    ],
    classroomSteps: [
      'Introduce the core concept in clear Telugu so every child grasps the meaning first.',
      'Connect key English terms from facing textbook pages using Pathana Shakthi spotlight vocabulary.',
      'Assign short listen-first / read-aloud practice to children who need decoding reinforcement.',
    ],
    verificationStatus: 'pending_verification',
    provenance: 'verified_official_ap',
    sourceDocId: 'ap-teacher-training-nishtha',
    sourceUrl: 'https://scert.ap.gov.in/',
  },
  {
    id: 'fln-75-day-campaign',
    program: '75-Day FLN Campaign',
    title: '75-Day FLN Acceleration Campaign: Targeted Remediation Playbook',
    nativeTitle: '75 రోజుల ఎఫ్.ఎల్.ఎన్ వేగవంతమైన అభ్యసన కార్యక్రమం',
    grades: ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5'],
    estimatedMinutes: 30,
    objectives: [
      'Group learners by reading readiness (Akshara, Word, Sentence, Story) for daily 30-minute booster time.',
      'Track growth between Baseline and Endline CBA/FLN diagnostics.',
    ],
    classroomSteps: [
      'Run the quick FLN check on 3–5 struggling readers each Friday.',
      'Pair Developing readers with Story-level buddies for paired echo reading.',
      'Export endline growth CSV for School Headmaster review.',
    ],
    verificationStatus: 'pending_verification',
    provenance: 'verified_official_ap',
    sourceDocId: 'ap-fln-cba-framework',
    sourceUrl: 'https://samagrashiksha.ap.gov.in/',
  },
  {
    id: 'ps-secondary-cba-ssc',
    program: 'Pathana Shakthi Practice',
    title: 'Using CBA Insights & BSE AP SSC 100-Marks Blueprints for Classes 6–10',
    nativeTitle: 'సీబీఏ & పదవ తరగతి ఎస్.ఎస్.సి బ్లూప్రింట్ ప్రణాళిక',
    grades: ['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'],
    estimatedMinutes: 25,
    objectives: [
      'Interpret CBA item performance gaps across Classes 6–8.',
      'Balance Physical Science (50M) and Biological Science (50M) diagrams & inquiry practice in Class 10.',
    ],
    classroomSteps: [
      'Review Class Curriculum Map to spot late or weak learning outcomes.',
      'Assign interactive Science/Maths labs before Paper I/II unit tests.',
    ],
    verificationStatus: 'supplementary',
    provenance: 'pathana_shakthi_supplementary',
    sourceDocId: 'ap-bse-ssc-blueprint',
    sourceUrl: 'https://bse.ap.gov.in/',
  },
];
