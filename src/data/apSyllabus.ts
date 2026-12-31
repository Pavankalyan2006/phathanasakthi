// Andhra Pradesh State Syllabus (SCERT Andhra Pradesh / CSE AP / BSE AP)
// Classes 1–10 syllabus repository with explicit source verification status
// and supported mediums. Chapters that await full official PDF table-of-contents
// verification carry `verificationStatus: 'pending_verification'`.

import type { LabSubject } from './learnPlay';
import type { SyllabusBook, SyllabusChapter, SyllabusUnit } from './telanganaSyllabus';
import type { TextbookMedium } from './stateConfig';
import type { ContentProvenance, VerificationStatus } from './apSourceRegistry';

export interface ApSyllabusChapter extends SyllabusChapter {
  verificationStatus: VerificationStatus;
  provenance: ContentProvenance;
  semester?: 'Semester I' | 'Semester II' | 'Annual';
  sourceDocId: string;
}

export interface ApSyllabusUnit extends SyllabusUnit {
  chapters: ApSyllabusChapter[];
}

export interface ApSyllabusBook extends SyllabusBook {
  units: ApSyllabusUnit[];
  verificationStatus: VerificationStatus;
  provenance: ContentProvenance;
  sourceDocId: string;
  mediums: TextbookMedium[];
  stage: 'Foundational (1–2)' | 'Preparatory (3–5)' | 'Middle (6–8)' | 'Secondary (9–10)';
  notes?: string;
}

export const AP_SYLLABUS_SOURCE = 'SCERT Andhra Pradesh / CSE AP Textbooks (Classes 1–10)';

function apCh(
  no: number | string,
  title: string,
  opts: {
    labId?: string;
    verificationStatus?: VerificationStatus;
    provenance?: ContentProvenance;
    semester?: 'Semester I' | 'Semester II' | 'Annual';
    sourceDocId?: string;
  } = {}
): ApSyllabusChapter {
  return {
    no,
    title,
    ...(opts.labId ? { labId: opts.labId } : {}),
    verificationStatus: opts.verificationStatus || 'verified_official',
    provenance: opts.provenance || 'verified_official_ap',
    ...(opts.semester ? { semester: opts.semester } : {}),
    sourceDocId: opts.sourceDocId || 'ap-scert-secondary-9-10',
  };
}

function makeChList(
  items: (string | [string, string])[],
  verificationStatus: VerificationStatus,
  sourceDocId: string,
  provenance: ContentProvenance = 'verified_official_ap',
  semester?: 'Semester I' | 'Semester II' | 'Annual',
  start = 1
): ApSyllabusChapter[] {
  return items.map((item, i) =>
    Array.isArray(item)
      ? apCh(start + i, item[0], { labId: item[1], verificationStatus, provenance, semester, sourceDocId })
      : apCh(start + i, item, { verificationStatus, provenance, semester, sourceDocId })
  );
}

export const AP_SYLLABUS: Record<number, ApSyllabusBook[]> = {
  /* ============================== CLASS 1 ============================== */
  1: [
    {
      subject: 'Telugu',
      book: 'Telugu Thota – 1 (తెలుగు తోట – 1)',
      stage: 'Foundational (1–2)',
      mediums: ['Telugu', 'Bilingual (Telugu-English)'],
      verificationStatus: 'pending_verification',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-primary-1-5',
      notes: 'Official series & initial songs verified; full unit PDF TOC awaiting direct verification.',
      units: [
        {
          name: 'Semester I & II (Key Verified Lessons)',
          chapters: makeChList(
            ['పడవ (Padava)', 'మేలుకొలుపు (Melukolupu)', 'అరక (Araka)', 'ఆట (Aata)', 'ఇల్లు – ఈగ (Illu – Eega)', 'అమ్మ ఒడి (Amma Odi)', 'పాఠశాల పండుగ (Pathasala Panduga)'],
            'pending_verification',
            'ap-scert-primary-1-5'
          ),
        },
      ],
    },
    {
      subject: 'English',
      book: 'Blossoms – 1 (English Reader & Workbook)',
      stage: 'Foundational (1–2)',
      mediums: ['English', 'Bilingual (Telugu-English)'],
      verificationStatus: 'pending_verification',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-primary-1-5',
      units: [
        {
          name: 'Semester I & II Themes',
          chapters: makeChList(
            ['Me and My Family', 'Play Time', 'My School', 'Animals Around Us', 'Fruits and Vegetables'],
            'pending_verification',
            'ap-scert-primary-1-5'
          ),
        },
      ],
    },
    {
      subject: 'Maths',
      book: 'Maths Magic – 1 (Semester I & II)',
      stage: 'Foundational (1–2)',
      mediums: ['Telugu', 'English', 'Bilingual (Telugu-English)', 'Urdu'],
      verificationStatus: 'pending_verification',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-primary-1-5',
      units: [
        {
          name: 'Semester I & II Units',
          chapters: makeChList(
            ['Pre-Mathematical Concepts', 'Shapes Around Us', 'Numbers from 1 to 9', 'Addition up to 9', 'Subtraction up to 9', 'Numbers from 10 to 99', 'Measurement & Patterns'],
            'pending_verification',
            'ap-scert-primary-1-5'
          ),
        },
      ],
    },
    {
      subject: 'Hindi',
      book: 'Foundational Hindi Akshara Supplement (Class 1)',
      stage: 'Foundational (1–2)',
      mediums: ['Hindi', 'English'],
      verificationStatus: 'supplementary',
      provenance: 'pathana_shakthi_supplementary',
      sourceDocId: 'ap-scert-primary-1-5',
      notes: 'AP state primary Hindi typically begins formally in upper primary; early phonetic readiness provided as supplementary support.',
      units: [
        {
          name: 'Supplementary Phonics Readiness',
          chapters: makeChList(
            ['Swar & Akshara Sounds', 'Simple Two-Letter Words', 'Picture & Song Vocabulary'],
            'supplementary',
            'ap-scert-primary-1-5',
            'pathana_shakthi_supplementary'
          ),
        },
      ],
    },
  ],

  /* ============================== CLASS 2 ============================== */
  2: [
    {
      subject: 'Telugu',
      book: 'Telugu Thota – 2 (తెలుగు తోట – 2)',
      stage: 'Foundational (1–2)',
      mediums: ['Telugu', 'Bilingual (Telugu-English)'],
      verificationStatus: 'pending_verification',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-primary-1-5',
      units: [
        {
          name: 'Semester I & II Lessons',
          chapters: makeChList(
            ['వర్షాలు (Varsalu)', 'పరుగు పందెం (Parugu Pandem)', 'పద్యరత్నాలు (Padyaratnalu)', 'చందమామ కథలు (Chandamama Kathalu)', 'జాతీయ భావాలు (Jatiya Bhavalu)'],
            'pending_verification',
            'ap-scert-primary-1-5'
          ),
        },
      ],
    },
    {
      subject: 'English',
      book: 'Blossoms – 2 (English Reader & Workbook)',
      stage: 'Foundational (1–2)',
      mediums: ['English', 'Bilingual (Telugu-English)'],
      verificationStatus: 'pending_verification',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-primary-1-5',
      units: [
        {
          name: 'Semester I & II Units',
          chapters: makeChList(
            ['A Happy Child', 'The Clever Rabbit', 'The Little Bird', 'Going to the Zoo', 'Our National Symbols'],
            'pending_verification',
            'ap-scert-primary-1-5'
          ),
        },
      ],
    },
    {
      subject: 'Maths',
      book: 'Maths Magic – 2 (Semester I & II)',
      stage: 'Foundational (1–2)',
      mediums: ['Telugu', 'English', 'Bilingual (Telugu-English)', 'Urdu'],
      verificationStatus: 'pending_verification',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-primary-1-5',
      units: [
        {
          name: 'Semester I & II Units',
          chapters: makeChList(
            ['Shall We Count (2-Digit Numbers)', 'Place Value & Comparison', 'Addition with Regrouping', 'Subtraction with Borrowing', 'Introduction to Multiplication', 'Shapes, Length & Time'],
            'pending_verification',
            'ap-scert-primary-1-5'
          ),
        },
      ],
    },
    {
      subject: 'Hindi',
      book: 'Foundational Hindi Supplement (Class 2)',
      stage: 'Foundational (1–2)',
      mediums: ['Hindi', 'English'],
      verificationStatus: 'supplementary',
      provenance: 'pathana_shakthi_supplementary',
      sourceDocId: 'ap-scert-primary-1-5',
      units: [
        {
          name: 'Supplementary Matra Readiness',
          chapters: makeChList(
            ['Varnamala Review', 'Matra Signs & Word Building', 'Everyday Action Words'],
            'supplementary',
            'ap-scert-primary-1-5',
            'pathana_shakthi_supplementary'
          ),
        },
      ],
    },
  ],

  /* ============================== CLASS 3 ============================== */
  3: [
    {
      subject: 'Telugu',
      book: 'Telugu Thota – 3 (తెలుగు తోట – 3)',
      stage: 'Preparatory (3–5)',
      mediums: ['Telugu', 'Bilingual (Telugu-English)'],
      verificationStatus: 'pending_verification',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-primary-1-5',
      units: [
        {
          name: 'Semester I & II Lessons',
          chapters: makeChList(
            ['తెలుగు తల్లి (Telugu Talli)', 'పద్యరత్నాలు (Padyaratnalu)', 'మా ఊరి ఏరు (Ma Vuri Eru)', 'మేమే మేకపిల్ల (Meme Mekapilla)', 'పొడుపు విడుపు (Podupu Vidupu)'],
            'pending_verification',
            'ap-scert-primary-1-5'
          ),
        },
      ],
    },
    {
      subject: 'English',
      book: 'Blossoms – 3 (English Reader & Workbook)',
      stage: 'Preparatory (3–5)',
      mediums: ['English', 'Bilingual (Telugu-English)'],
      verificationStatus: 'pending_verification',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-primary-1-5',
      units: [
        {
          name: 'Semester I & II Units',
          chapters: makeChList(
            ['Tenali Rama (The Clever Minister)', 'The Loyal Mongoose', 'Help Me... Please!', 'The Good Samaritan'],
            'pending_verification',
            'ap-scert-primary-1-5'
          ),
        },
      ],
    },
    {
      subject: 'Maths',
      book: 'Maths Magic – 3 (Semester I & II)',
      stage: 'Preparatory (3–5)',
      mediums: ['Telugu', 'English', 'Bilingual (Telugu-English)'],
      verificationStatus: 'pending_verification',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-primary-1-5',
      units: [
        {
          name: 'Semester I & II Units',
          chapters: makeChList(
            ['Let’s Recall & 3-Digit Numbers', 'Addition & Subtraction up to 999', 'Multiplication & Division Basics', 'Fractions (Halves & Quarters)', 'Time, Money & Measurement', 'Data Handling & Patterns'],
            'pending_verification',
            'ap-scert-primary-1-5'
          ),
        },
      ],
    },
    {
      subject: 'Science',
      book: 'Our World – 3 (EVS, Semester I & II)',
      stage: 'Preparatory (3–5)',
      mediums: ['Telugu', 'English', 'Bilingual (Telugu-English)'],
      verificationStatus: 'pending_verification',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-primary-1-5',
      units: [
        {
          name: 'Environmental Studies (Semester I & II)',
          chapters: makeChList(
            ['Happy Family & Neighbours', 'Plants Around Us', 'Animals & Birds', 'Our Body & Clean Habits', 'Water & Shelter', 'Food We Eat'],
            'pending_verification',
            'ap-scert-primary-1-5'
          ),
        },
      ],
    },
    {
      subject: 'Social',
      book: 'Our World – 3 (Community & Festivals)',
      stage: 'Preparatory (3–5)',
      mediums: ['Telugu', 'English', 'Bilingual (Telugu-English)'],
      verificationStatus: 'pending_verification',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-primary-1-5',
      units: [
        {
          name: 'Community & Local Environment',
          chapters: makeChList(
            ['Our Village / Town & Helpers', 'Festivals We Celebrate', 'Directions & Neighbourhood Maps'],
            'pending_verification',
            'ap-scert-primary-1-5'
          ),
        },
      ],
    },
  ],

  /* ============================== CLASS 4 ============================== */
  4: [
    {
      subject: 'Telugu',
      book: 'Telugu Thota – 4 (తెలుగు తోట – 4)',
      stage: 'Preparatory (3–5)',
      mediums: ['Telugu', 'Bilingual (Telugu-English)'],
      verificationStatus: 'pending_verification',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-primary-1-5',
      units: [
        {
          name: 'Semester I & II Lessons',
          chapters: makeChList(
            ['దేశమును ప్రేమించుమన్నా (Desamunu Preminchumanna)', 'పడవ నడపవోయి (Padava Nadapavoyi)', 'పరివర్తన (Parivartana)', 'వీరగంధం (Veeragandham)', 'గొబ్బియల్లో గొబ్బియల్లో'],
            'pending_verification',
            'ap-scert-primary-1-5'
          ),
        },
      ],
    },
    {
      subject: 'English',
      book: 'Blossoms – 4 (English Reader & Workbook)',
      stage: 'Preparatory (3–5)',
      mediums: ['English', 'Bilingual (Telugu-English)'],
      verificationStatus: 'pending_verification',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-primary-1-5',
      units: [
        {
          name: 'Semester I & II Units',
          chapters: makeChList(
            ['A Trip of Memories (Horsley Hills)', 'Major Dhyan Chand', 'The Magic Fish', 'Swami Vivekananda', 'The Seed of Truth'],
            'pending_verification',
            'ap-scert-primary-1-5'
          ),
        },
      ],
    },
    {
      subject: 'Maths',
      book: 'Maths Magic – 4 (Semester I & II)',
      stage: 'Preparatory (3–5)',
      mediums: ['Telugu', 'English', 'Bilingual (Telugu-English)'],
      verificationStatus: 'pending_verification',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-primary-1-5',
      units: [
        {
          name: 'Semester I & II Units',
          chapters: makeChList(
            ['Large Numbers (4 & 5 Digits)', 'Addition & Subtraction Applications', 'Multiplication & Multiples', 'Division & Factors', 'Fractions & Symmetry', 'Perimeter, Weight & Volume'],
            'pending_verification',
            'ap-scert-primary-1-5'
          ),
        },
      ],
    },
    {
      subject: 'Science',
      book: 'Our World – 4 (EVS Science)',
      stage: 'Preparatory (3–5)',
      mediums: ['Telugu', 'English', 'Bilingual (Telugu-English)'],
      verificationStatus: 'pending_verification',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-primary-1-5',
      units: [
        {
          name: 'Living World & Natural Resources',
          chapters: makeChList(
            ['Plant Life & Seeds', 'Animal Habitats', 'Safe Drinking Water & Rivers', 'Soil & Agriculture', 'Health, Food & Nutrition'],
            'pending_verification',
            'ap-scert-primary-1-5'
          ),
        },
      ],
    },
    {
      subject: 'Social',
      book: 'Our World – 4 (EVS Social)',
      stage: 'Preparatory (3–5)',
      mediums: ['Telugu', 'English', 'Bilingual (Telugu-English)'],
      verificationStatus: 'pending_verification',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-primary-1-5',
      units: [
        {
          name: 'Andhra Pradesh & Public Institutions',
          chapters: makeChList(
            ['Mapping Our District & Andhra Pradesh', 'Public Institutions & Grama Sachivalayam', 'Cultural Crafts & Heritage of AP'],
            'pending_verification',
            'ap-scert-primary-1-5'
          ),
        },
      ],
    },
  ],

  /* ============================== CLASS 5 ============================== */
  5: [
    {
      subject: 'Telugu',
      book: 'Telugu Thota – 5 (తెలుగు తోట – 5)',
      stage: 'Preparatory (3–5)',
      mediums: ['Telugu', 'Bilingual (Telugu-English)'],
      verificationStatus: 'pending_verification',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-primary-1-5',
      units: [
        {
          name: 'Semester I & II Lessons',
          chapters: makeChList(
            ['ఏ దేశమేగినా (Ye Desamegina)', 'సాయం (Sayam)', 'కొండవాగు (Konda Vaagu)', 'జయగీతం (Jayageetham)', 'పెన్నేటి పాట (Penneti Paata)', 'తోలు బొమ్మలాట – ఒక జానపద కళ (Tolu Bommalaata)'],
            'pending_verification',
            'ap-scert-primary-1-5'
          ),
        },
      ],
    },
    {
      subject: 'English',
      book: 'Blossoms – 5 (English Reader & Workbook)',
      stage: 'Preparatory (3–5)',
      mediums: ['English', 'Bilingual (Telugu-English)'],
      verificationStatus: 'pending_verification',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-primary-1-5',
      units: [
        {
          name: 'Semester I & II Units',
          chapters: makeChList(
            ['Mallika Goes to School', 'A Birthday Letter', 'The Necklace', 'The Trap', 'The Wise Judge'],
            'pending_verification',
            'ap-scert-primary-1-5'
          ),
        },
      ],
    },
    {
      subject: 'Maths',
      book: 'Maths Magic – 5 (Semester I & II)',
      stage: 'Preparatory (3–5)',
      mediums: ['Telugu', 'English', 'Bilingual (Telugu-English)'],
      verificationStatus: 'pending_verification',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-primary-1-5',
      units: [
        {
          name: 'Semester I & II Units',
          chapters: makeChList(
            ['Bigger Numbers (Lakhs & Crores)', 'Operations & Word Problems', 'Factors, Multiples & HCF/LCM', 'Fractions & Decimals Intro', 'Angles, Area & Volume', 'Data Charts & Money'],
            'pending_verification',
            'ap-scert-primary-1-5'
          ),
        },
      ],
    },
    {
      subject: 'Science',
      book: 'Our World – 5 (EVS Science)',
      stage: 'Preparatory (3–5)',
      mediums: ['Telugu', 'English', 'Bilingual (Telugu-English)'],
      verificationStatus: 'pending_verification',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-primary-1-5',
      units: [
        {
          name: 'Human Body, Energy & Environment',
          chapters: makeChList(
            ['Human Organ Systems & Nutrition', 'Forests, Biodiversity & Climate', 'Energy, Solar & Renewable Sources', 'Disasters & Safety Preparedness'],
            'pending_verification',
            'ap-scert-primary-1-5'
          ),
        },
      ],
    },
    {
      subject: 'Social',
      book: 'Our World – 5 (EVS Social & India)',
      stage: 'Preparatory (3–5)',
      mediums: ['Telugu', 'English', 'Bilingual (Telugu-English)'],
      verificationStatus: 'pending_verification',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-primary-1-5',
      units: [
        {
          name: 'India, Constitution & Heritage',
          chapters: makeChList(
            ['States, Capitals & Physical Features of India', 'Constitutional Values & Rights', 'Freedom Movement Heroes'],
            'pending_verification',
            'ap-scert-primary-1-5'
          ),
        },
      ],
    },
  ],

  /* ============================== CLASS 6 ============================== */
  6: [
    {
      subject: 'English',
      book: 'Poorvi – Class 6 (AP SCERT / NCERT Aligned)',
      stage: 'Middle (6–8)',
      mediums: ['English'],
      verificationStatus: 'verified_official',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-middle-6-8',
      units: [
        { name: 'Unit 1: Fables and Folk Tales', chapters: makeChList(['A Bottle of Dew', 'The Raven and the Fox', 'Rama to the Rescue'], 'verified_official', 'ap-scert-middle-6-8') },
        { name: 'Unit 2: Friendship', chapters: makeChList(['The Unlikely Best Friends', 'A Friend’s Prayer', 'The Chair'], 'verified_official', 'ap-scert-middle-6-8', 'verified_official_ap', undefined, 4) },
        { name: 'Unit 3: Nurturing Nature', chapters: makeChList(['Neem Baba', 'What a Bird Thought', 'Spices That Heal Us'], 'verified_official', 'ap-scert-middle-6-8', 'verified_official_ap', undefined, 7) },
        { name: 'Unit 4: Sports and Wellness', chapters: makeChList(['Change of Heart', 'The Winner', 'Yoga: A Way of Life'], 'verified_official', 'ap-scert-middle-6-8', 'verified_official_ap', undefined, 10) },
        { name: 'Unit 5: Culture and Tradition', chapters: makeChList(['Hamara Bharat – Incredible India!', 'The Kites', 'Ila Sachani: Embroidering Dreams With Her Feet', 'National War Memorial'], 'verified_official', 'ap-scert-middle-6-8', 'verified_official_ap', undefined, 13) },
      ],
    },
    {
      subject: 'Maths',
      book: 'Mathematics – Class 6 (AP SCERT Semester I & II)',
      stage: 'Middle (6–8)',
      mediums: ['Telugu', 'English', 'Bilingual (Telugu-English)', 'Urdu'],
      verificationStatus: 'pending_verification',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-middle-6-8',
      units: [
        {
          name: 'Semester I & II Chapters',
          chapters: makeChList(
            [
              'Knowing Our Numbers',
              'Whole Numbers',
              'Playing with Numbers',
              'Basic Geometrical Ideas',
              'Measures of Lines and Angles',
              ['Integers', 'hs-integers'],
              ['Fractions and Decimals', 'hs-fractions'],
              'Data Handling',
              'Introduction to Algebra',
              'Perimeter and Area',
              'Ratio and Proportion',
              'Symmetry',
            ],
            'pending_verification',
            'ap-scert-middle-6-8'
          ),
        },
      ],
    },
    {
      subject: 'Science',
      book: 'General Science – Class 6 (AP SCERT Semester I & II)',
      stage: 'Middle (6–8)',
      mediums: ['Telugu', 'English', 'Bilingual (Telugu-English)', 'Urdu'],
      verificationStatus: 'pending_verification',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-middle-6-8',
      units: [
        {
          name: 'Semester I & II Chapters',
          chapters: makeChList(
            [
              'Components of Food',
              'Sorting Materials into Groups',
              'Separation of Substances',
              ['Getting to Know Plants', 'hs-photosynthesis'],
              'Body Movements',
              'The Living Organisms — Characteristics and Habitats',
              ['Motion and Measurement of Distances', 'hs-motion'],
              'Light, Shadows and Reflections',
              ['Electricity and Circuits', 'hs-circuits'],
              ['Fun with Magnets', 'hs-magnets'],
              'Air Around Us',
            ],
            'pending_verification',
            'ap-scert-middle-6-8'
          ),
        },
      ],
    },
    {
      subject: 'Social',
      book: 'Social Studies – Class 6 (AP SCERT Semester I & II)',
      stage: 'Middle (6–8)',
      mediums: ['Telugu', 'English', 'Bilingual (Telugu-English)', 'Urdu'],
      verificationStatus: 'pending_verification',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-middle-6-8',
      units: [
        {
          name: 'Semester I & II Themes',
          chapters: makeChList(
            [
              ['The Earth in the Solar System', 'hs-solar'],
              ['Globe: Latitudes and Longitudes', 'hs-globe'],
              ['Motions of the Earth', 'hs-seasons'],
              'Maps and Landforms',
              'Early Societies: Hunting-Gathering to Growing Food',
              'In the Earliest Cities & Kingdoms',
              ['Our Andhra Pradesh: Regions & Local Self-Government', 'hs-andhra-pradesh'],
              'Understanding Diversity & Livelihoods',
            ],
            'pending_verification',
            'ap-scert-middle-6-8'
          ),
        },
      ],
    },
    {
      subject: 'Telugu',
      book: 'AP SCERT Telugu – Class 6 (Semester I & II)',
      stage: 'Middle (6–8)',
      mediums: ['Telugu'],
      verificationStatus: 'pending_verification',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-middle-6-8',
      notes: 'Full AP SCERT Class 6 Telugu chapter index pending direct PDF TOC verification.',
      units: [
        {
          name: 'పాఠ్యాంశాలు (Pending PDF TOC Verification)',
          chapters: makeChList(
            ['మాతృభూమి & దేశభక్తి పద్యం', 'తెలుగు సంస్కృతి – జానపద కథలు', 'పర్యావరణం – ప్రకృతి గీతం', 'శాస్త్ర విజ్ఞానం – మహనీయుల జీవితాలు'],
            'pending_verification',
            'ap-scert-middle-6-8'
          ),
        },
      ],
    },
    {
      subject: 'Hindi',
      book: 'AP SCERT Hindi – Class 6 (Second Language)',
      stage: 'Middle (6–8)',
      mediums: ['Hindi'],
      verificationStatus: 'pending_verification',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-middle-6-8',
      notes: 'Full AP SCERT Class 6 Hindi unit list pending direct PDF TOC verification.',
      units: [
        {
          name: 'इकाइयाँ (Pending PDF TOC Verification)',
          chapters: makeChList(
            ['कविता और बालगीत', 'प्रेरक कहानियाँ', 'प्रकृति और पर्यावरण', 'हमारा देश भारत'],
            'pending_verification',
            'ap-scert-middle-6-8'
          ),
        },
      ],
    },
  ],

  /* ============================== CLASS 7 ============================== */
  7: [
    {
      subject: 'English',
      book: 'Poorvi – Class 7 (AP SCERT / NCERT Aligned)',
      stage: 'Middle (6–8)',
      mediums: ['English'],
      verificationStatus: 'verified_official',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-middle-6-8',
      units: [
        {
          name: 'Units & Readings',
          chapters: makeChList(
            [
              'The Day the River Spoke',
              'Try Again',
              'Three Days to See',
              'Animals, Birds, and Dr. Dolittle',
              'A Funny Man',
              'Say the Right Thing',
              'My Brother’s Great Invention',
              'Paper Boats',
              'The Tunnel',
              'A Homage to Our Brave Soldiers',
            ],
            'verified_official',
            'ap-scert-middle-6-8'
          ),
        },
      ],
    },
    {
      subject: 'Maths',
      book: 'Mathematics – Class 7 (AP SCERT Semester I & II)',
      stage: 'Middle (6–8)',
      mediums: ['Telugu', 'English', 'Bilingual (Telugu-English)', 'Urdu'],
      verificationStatus: 'pending_verification',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-middle-6-8',
      units: [
        {
          name: 'Semester I & II Chapters',
          chapters: makeChList(
            [
              ['Integers', 'hs-integers'],
              ['Fractions and Decimals', 'hs-fractions'],
              'Data Handling',
              ['Simple Equations', 'hs-balance'],
              ['Lines and Angles', 'hs-triangles'],
              ['The Triangle and Its Properties', 'hs-triangles'],
              'Comparing Quantities (Ratio & Percentage)',
              'Rational Numbers',
              'Perimeter and Area',
              'Algebraic Expressions',
              'Exponents and Powers',
              'Symmetry & Visualising Solid Shapes',
            ],
            'pending_verification',
            'ap-scert-middle-6-8'
          ),
        },
      ],
    },
    {
      subject: 'Science',
      book: 'General Science – Class 7 (AP SCERT Semester I & II)',
      stage: 'Middle (6–8)',
      mediums: ['Telugu', 'English', 'Bilingual (Telugu-English)', 'Urdu'],
      verificationStatus: 'pending_verification',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-middle-6-8',
      units: [
        {
          name: 'Semester I & II Chapters',
          chapters: makeChList(
            [
              ['Nutrition in Plants', 'hs-photosynthesis'],
              'Nutrition in Animals',
              'Heat',
              ['Acids, Bases and Salts', 'hs-acids'],
              'Physical and Chemical Changes',
              'Respiration in Organisms',
              ['Transportation in Animals and Plants', 'hs-heart'],
              'Reproduction in Plants',
              ['Motion and Time', 'hs-motion'],
              ['Electric Current and its Effects', 'hs-circuits'],
              ['Light', 'hs-refraction'],
              'Forests: Our Lifeline & Wastewater Story',
            ],
            'pending_verification',
            'ap-scert-middle-6-8'
          ),
        },
      ],
    },
    {
      subject: 'Social',
      book: 'Social Studies – Class 7 (AP SCERT Semester I & II)',
      stage: 'Middle (6–8)',
      mediums: ['Telugu', 'English', 'Bilingual (Telugu-English)', 'Urdu'],
      verificationStatus: 'pending_verification',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-middle-6-8',
      units: [
        {
          name: 'Semester I & II Themes',
          chapters: makeChList(
            [
              'Our Environment, Inside Our Earth & Changing Earth',
              ['Air, Weather & Seasons', 'hs-seasons'],
              ['Water & River Systems (Godavari, Krishna, Penna)', 'hs-andhra-pradesh'],
              'Medieval Kingdoms & Kakatiya / Vijayanagara Legacy',
              'On Equality & How the State Government Works',
              'Markets Around Us',
            ],
            'pending_verification',
            'ap-scert-middle-6-8'
          ),
        },
      ],
    },
    {
      subject: 'Telugu',
      book: 'AP SCERT Telugu – Class 7 (Semester I & II)',
      stage: 'Middle (6–8)',
      mediums: ['Telugu'],
      verificationStatus: 'pending_verification',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-middle-6-8',
      units: [
        {
          name: 'పాఠ్యాంశాలు (Pending PDF TOC Verification)',
          chapters: makeChList(
            ['శతక పద్యాలు – నీతిబోధ', 'ఆంధ్రుల కళలు – కూచిపూడి, కలంకారీ', 'గ్రామీణ జీవనం – పంటలు', 'మహనీయుల సందేశాలు'],
            'pending_verification',
            'ap-scert-middle-6-8'
          ),
        },
      ],
    },
    {
      subject: 'Hindi',
      book: 'AP SCERT Hindi – Class 7 (Second Language)',
      stage: 'Middle (6–8)',
      mediums: ['Hindi'],
      verificationStatus: 'pending_verification',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-middle-6-8',
      units: [
        {
          name: 'इकाइयाँ (Pending PDF TOC Verification)',
          chapters: makeChList(
            ['प्रकृति और मानव', 'साहस और सेवा', 'लोक कथाएँ', 'भारत की सांस्कृतिक एकता'],
            'pending_verification',
            'ap-scert-middle-6-8'
          ),
        },
      ],
    },
  ],

  /* ============================== CLASS 8 ============================== */
  8: [
    {
      subject: 'English',
      book: 'Poorvi – Class 8 (AP SCERT / NCERT Aligned)',
      stage: 'Middle (6–8)',
      mediums: ['English'],
      verificationStatus: 'verified_official',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-middle-6-8',
      units: [
        {
          name: 'Thematic Units',
          chapters: makeChList(
            ['Unit 1: Wit and Wisdom', 'Unit 2: Values and Dispositions (Major Somnath Sharma, PVC)', 'Unit 3: Mystery and Magic', 'Unit 4: Environment', 'Unit 5: Science and Curiosity'],
            'verified_official',
            'ap-scert-middle-6-8'
          ),
        },
      ],
    },
    {
      subject: 'Maths',
      book: 'Mathematics – Class 8 (AP SCERT / NCERT Aligned)',
      stage: 'Middle (6–8)',
      mediums: ['Telugu', 'English', 'Bilingual (Telugu-English)', 'Urdu'],
      verificationStatus: 'pending_verification',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-middle-6-8',
      units: [
        {
          name: 'Chapters',
          chapters: makeChList(
            [
              ['Rational Numbers', 'hs-fractions'],
              ['Linear Equations in One Variable', 'hs-balance'],
              ['Understanding Quadrilaterals', 'hs-triangles'],
              ['Data Handling & Probability', 'hs-probability'],
              'Squares and Square Roots',
              'Cubes and Cube Roots',
              'Comparing Quantities',
              'Algebraic Expressions and Identities',
              'Mensuration',
              'Exponents and Powers',
              'Direct and Inverse Proportions',
              ['Introduction to Graphs', 'hs-linegraph'],
            ],
            'pending_verification',
            'ap-scert-middle-6-8'
          ),
        },
      ],
    },
    {
      subject: 'Science',
      book: 'Physical Science – Class 8 (AP SCERT)',
      stage: 'Middle (6–8)',
      mediums: ['Telugu', 'English', 'Urdu'],
      verificationStatus: 'verified_official',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-middle-6-8',
      units: [
        {
          name: 'Physical Science Chapters',
          chapters: makeChList(
            [
              ['Force and Pressure', 'hs-motion'],
              'Friction',
              'Coal and Petroleum',
              'Combustion and Flame',
              'Sound',
              ['Chemical Effects of Electric Current', 'hs-circuits'],
              'Some Natural Phenomena',
              ['Light', 'hs-refraction'],
              ['Stars and the Solar System', 'hs-solar'],
            ],
            'verified_official',
            'ap-scert-middle-6-8'
          ),
        },
      ],
    },
    {
      subject: 'Science',
      book: 'Biological Science – Class 8 (AP SCERT)',
      stage: 'Middle (6–8)',
      mediums: ['Telugu', 'English', 'Urdu'],
      verificationStatus: 'pending_verification',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-middle-6-8',
      units: [
        {
          name: 'Biological Science Chapters',
          chapters: makeChList(
            [
              'Crop Production and Management',
              'Microorganisms: Friend and Foe',
              'Conservation of Plants and Animals',
              'Cell Structure and Functions',
              'Reproduction in Animals',
              'Reaching the Age of Adolescence',
            ],
            'pending_verification',
            'ap-scert-middle-6-8'
          ),
        },
      ],
    },
    {
      subject: 'Social',
      book: 'Social Studies – Class 8 (History, Geography & Civics)',
      stage: 'Middle (6–8)',
      mediums: ['Telugu', 'English', 'Urdu'],
      verificationStatus: 'pending_verification',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-middle-6-8',
      units: [
        {
          name: 'History (Our Pasts – III)',
          chapters: makeChList(
            ['From Trade to Territory', 'Ruling the Countryside', ['When People Rebel: 1857 and After', 'hs-freedom'], ['The Making of the National Movement: 1870s–1947', 'hs-freedom']],
            'pending_verification',
            'ap-scert-middle-6-8'
          ),
        },
        {
          name: 'Geography & Political Life',
          chapters: makeChList(
            ['Resources, Land, Soil & Water', 'Agriculture & Industries', 'The Indian Constitution & Parliament', ['Andhra Pradesh Resources & Districts', 'hs-andhra-pradesh']],
            'pending_verification',
            'ap-scert-middle-6-8',
            'verified_official_ap',
            undefined,
            5
          ),
        },
      ],
    },
    {
      subject: 'Telugu',
      book: 'AP SCERT Telugu – Class 8',
      stage: 'Middle (6–8)',
      mediums: ['Telugu'],
      verificationStatus: 'pending_verification',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-middle-6-8',
      units: [
        {
          name: 'పాఠ్యాంశాలు (Pending PDF TOC Verification)',
          chapters: makeChList(
            ['ఆంధ్ర వైభవం – చారిత్రక గీతం', 'తెలుగు భాషా సౌందర్యం', 'విజ్ఞానం మరియు సమాజం', 'కళలు, సంస్కృతి'],
            'pending_verification',
            'ap-scert-middle-6-8'
          ),
        },
      ],
    },
    {
      subject: 'Hindi',
      book: 'AP SCERT Hindi – Class 8 (Second Language)',
      stage: 'Middle (6–8)',
      mediums: ['Hindi'],
      verificationStatus: 'pending_verification',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-middle-6-8',
      units: [
        {
          name: 'इकाइयाँ (Pending PDF TOC Verification)',
          chapters: makeChList(
            ['ध्वनि एवं काव्य पाठ', 'स्वास्थ्य, खेल और विज्ञान', 'आदर्श नागरिकता', 'समाज सुधार और प्रेरणा'],
            'pending_verification',
            'ap-scert-middle-6-8'
          ),
        },
      ],
    },
  ],

  /* ============================== CLASS 9 ============================== */
  9: [
    {
      subject: 'English',
      book: 'Beehive & Moments – Class 9 (AP SCERT / NCERT Aligned)',
      stage: 'Secondary (9–10)',
      mediums: ['English'],
      verificationStatus: 'verified_official',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-secondary-9-10',
      units: [
        {
          name: 'Prose & Poetry',
          chapters: makeChList(
            ['The Fun They Had', 'The Sound of Music', 'The Little Girl', 'A Truly Beautiful Mind', 'My Childhood (Dr. A.P.J. Abdul Kalam)', 'Reach for the Top', 'Kathmandu', 'If I Were You'],
            'verified_official',
            'ap-scert-secondary-9-10'
          ),
        },
      ],
    },
    {
      subject: 'Maths',
      book: 'Mathematics – Class 9 (AP SCERT / NCERT Aligned)',
      stage: 'Secondary (9–10)',
      mediums: ['Telugu', 'English', 'Urdu'],
      verificationStatus: 'verified_official',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-secondary-9-10',
      units: [
        {
          name: 'Chapters',
          chapters: makeChList(
            [
              'Number Systems',
              'Polynomials',
              ['Coordinate Geometry', 'hs-linegraph'],
              ['Linear Equations in Two Variables', 'hs-pairgraph'],
              'Introduction to Euclid’s Geometry',
              ['Lines and Angles', 'hs-triangles'],
              ['Triangles', 'hs-triangles'],
              'Quadrilaterals',
              'Circles',
              'Heron’s Formula',
              'Surface Areas and Volumes',
              ['Statistics & Probability', 'hs-probability'],
            ],
            'verified_official',
            'ap-scert-secondary-9-10'
          ),
        },
      ],
    },
    {
      subject: 'Science',
      book: 'Physical Science – Class 9 (AP SCERT)',
      stage: 'Secondary (9–10)',
      mediums: ['Telugu', 'English', 'Urdu'],
      verificationStatus: 'verified_official',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-secondary-9-10',
      units: [
        {
          name: 'Physics & Chemistry Chapters',
          chapters: makeChList(
            [
              'Matter in Our Surroundings',
              'Is Matter Around Us Pure?',
              ['Atoms and Molecules', 'hs-atom'],
              ['Structure of the Atom', 'hs-atom'],
              ['Motion', 'hs-motion'],
              ['Force and Laws of Motion', 'hs-motion'],
              'Gravitation',
              'Work and Energy',
              'Sound',
            ],
            'verified_official',
            'ap-scert-secondary-9-10'
          ),
        },
      ],
    },
    {
      subject: 'Science',
      book: 'Biological Science – Class 9 (AP SCERT)',
      stage: 'Secondary (9–10)',
      mediums: ['Telugu', 'English', 'Urdu'],
      verificationStatus: 'verified_official',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-secondary-9-10',
      units: [
        {
          name: 'Biology Chapters',
          chapters: makeChList(
            ['The Fundamental Unit of Life (Cell)', 'Tissues', 'Diversity in Living Organisms', 'Why Do We Fall Ill?', 'Natural Resources', 'Improvement in Food Resources'],
            'verified_official',
            'ap-scert-secondary-9-10'
          ),
        },
      ],
    },
    {
      subject: 'Social',
      book: 'Social Studies – Class 9 (History, Geography, Civics, Economics)',
      stage: 'Secondary (9–10)',
      mediums: ['Telugu', 'English', 'Urdu'],
      verificationStatus: 'verified_official',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-secondary-9-10',
      units: [
        { name: 'Geography: Contemporary India – I', chapters: makeChList(['India — Size and Location', 'Physical Features of India', ['Drainage & River Basins', 'hs-andhra-pradesh'], ['Climate & Monsoon', 'hs-seasons'], 'Population'], 'verified_official', 'ap-scert-secondary-9-10') },
        { name: 'History: India and the Contemporary World – I', chapters: makeChList(['The French Revolution', 'Socialism in Europe and the Russian Revolution', 'Nazism and the Rise of Hitler'], 'verified_official', 'ap-scert-secondary-9-10', 'verified_official_ap', undefined, 6) },
        { name: 'Democratic Politics & Economics', chapters: makeChList(['What is Democracy? Why Democracy?', 'Constitutional Design & Electoral Politics', 'People as Resource & Poverty as a Challenge'], 'verified_official', 'ap-scert-secondary-9-10', 'verified_official_ap', undefined, 9) },
      ],
    },
    {
      subject: 'Telugu',
      book: 'AP SCERT Telugu – Class 9',
      stage: 'Secondary (9–10)',
      mediums: ['Telugu'],
      verificationStatus: 'pending_verification',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-secondary-9-10',
      units: [
        {
          name: 'పాఠ్యాంశాలు (Pending PDF TOC Verification)',
          chapters: makeChList(
            ['శాంతి కాంక్ష', 'స్వభాష – నన్నయ / తిక్కన పద్య వైభవం', 'ప్రకృతి – సాహిత్యం', 'సేవా ధర్మం'],
            'pending_verification',
            'ap-scert-secondary-9-10'
          ),
        },
      ],
    },
    {
      subject: 'Hindi',
      book: 'AP SCERT Hindi – Class 9 (Second Language)',
      stage: 'Secondary (9–10)',
      mediums: ['Hindi'],
      verificationStatus: 'pending_verification',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-secondary-9-10',
      units: [
        {
          name: 'इकाइयाँ (Pending PDF TOC Verification)',
          chapters: makeChList(
            ['जिस देश में गंगा बहती है', 'गाने वाली चिड़िया', 'बदलें अपनी सोच', 'प्रकृति की सीख'],
            'pending_verification',
            'ap-scert-secondary-9-10'
          ),
        },
      ],
    },
  ],

  /* ============================== CLASS 10 (SSC) ============================== */
  10: [
    {
      subject: 'English',
      book: 'First Flight & Footprints Without Feet – Class 10 (AP SSC)',
      stage: 'Secondary (9–10)',
      mediums: ['English'],
      verificationStatus: 'verified_official',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-secondary-9-10',
      units: [
        {
          name: 'Prose (First Flight)',
          chapters: makeChList(
            [
              'A Letter to God',
              'Nelson Mandela: Long Walk to Freedom',
              'Two Stories about Flying',
              'From the Diary of Anne Frank',
              'Glimpses of India',
              'Mijbil the Otter',
              'Madam Rides the Bus',
              'The Sermon at Benares',
              'The Proposal',
            ],
            'verified_official',
            'ap-scert-secondary-9-10'
          ),
        },
        {
          name: 'Poetry (First Flight)',
          chapters: makeChList(
            [
              'Dust of Snow & Fire and Ice',
              'A Tiger in the Zoo',
              'How to Tell Wild Animals & The Ball Poem',
              'Amanda!',
              'The Trees',
              'Fog',
              'The Tale of Custard the Dragon',
              'For Anne Gregory',
            ],
            'verified_official',
            'ap-scert-secondary-9-10',
            'verified_official_ap',
            undefined,
            10
          ),
        },
      ],
    },
    {
      subject: 'Telugu',
      book: 'Telugu Parimalam (తెలుగు పరిమళం) – Class 10 (AP SSC First Language)',
      stage: 'Secondary (9–10)',
      mediums: ['Telugu'],
      verificationStatus: 'verified_official',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-secondary-9-10',
      units: [
        {
          name: 'పాఠ్యాంశాలు (First Language Telugu)',
          chapters: makeChList(
            [
              'ప్రత్యక్ష దైవాలు (Pratyaksha Daivalu)',
              'బతుకు గంప (Batuku Gampa)',
              'శతక మాధుర్యం (Sataka Madhuryam)',
              'ఉపన్యాస కళ (Upanyasa Kala)',
              'జలియన్ వాలా బాగ్ (Jaliyan Vala Bagh)',
              'ప్రకృతి సందేశం (Prakruti Sandesam)',
              'చేజారిన బాల్యం (Chejarina Balyam)',
              'జీవని (Jeevani)',
              'రాజధర్మం (Raja Dharmam)',
            ],
            'verified_official',
            'ap-scert-secondary-9-10'
          ),
        },
      ],
    },
    {
      subject: 'Hindi',
      book: 'Sugandh-2 (సుగంధ్-2) – Class 10 (AP SSC Second Language)',
      stage: 'Secondary (9–10)',
      mediums: ['Hindi'],
      verificationStatus: 'verified_official',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-secondary-9-10',
      units: [
        {
          name: 'इकाई I & II',
          chapters: makeChList(
            [
              'बरसते बादल (कविता – सुमित्रानंदन पंत)',
              'ईदगाह (कहानी – मुंशी प्रेमचंद)',
              'हम भारतवासी (कविता – आर. पी. निशंक)',
              'कण-कण का अधिकारी (कविता – दिनकर)',
              'लोकगीत (निबंध – भगवतशरण उपाध्याय)',
              'अंतर्राष्ट्रीय स्तर पर हिंदी (पत्र)',
            ],
            'verified_official',
            'ap-scert-secondary-9-10'
          ),
        },
      ],
    },
    {
      subject: 'Maths',
      book: 'Mathematics – Class 10 (AP SSC / NCERT Aligned)',
      stage: 'Secondary (9–10)',
      mediums: ['Telugu', 'English', 'Urdu'],
      verificationStatus: 'verified_official',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-secondary-9-10',
      units: [
        {
          name: 'Chapters',
          chapters: makeChList(
            [
              'Real Numbers',
              ['Polynomials & Sets Bridge', 'hs-sets'],
              ['Pair of Linear Equations in Two Variables', 'hs-pairgraph'],
              ['Quadratic Equations', 'hs-quadratic'],
              'Arithmetic Progressions',
              ['Triangles', 'hs-triangles'],
              ['Coordinate Geometry', 'hs-linegraph'],
              ['Introduction to Trigonometry', 'hs-trig'],
              ['Some Applications of Trigonometry', 'hs-trig'],
              'Circles',
              'Areas Related to Circles',
              'Surface Areas and Volumes',
              'Statistics',
              ['Probability', 'hs-probability'],
            ],
            'verified_official',
            'ap-scert-secondary-9-10'
          ),
        },
      ],
    },
    {
      subject: 'Science',
      book: 'Physical Science – Class 10 (AP SSC Paper-I: 50 Marks)',
      stage: 'Secondary (9–10)',
      mediums: ['Telugu', 'English', 'Urdu'],
      verificationStatus: 'verified_official',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-secondary-9-10',
      units: [
        {
          name: 'Physics & Chemistry Chapters',
          chapters: makeChList(
            [
              'Chemical Reactions and Equations',
              ['Acids, Bases and Salts', 'hs-acids'],
              'Metals and Non-metals',
              ['Carbon and its Compounds', 'hs-atom'],
              ['Light – Reflection and Refraction', 'hs-refraction'],
              ['The Human Eye and the Colourful World', 'hs-lens'],
              ['Electricity', 'hs-circuits'],
              ['Magnetic Effects of Electric Current', 'hs-magnets'],
            ],
            'verified_official',
            'ap-scert-secondary-9-10'
          ),
        },
      ],
    },
    {
      subject: 'Science',
      book: 'Biological Science – Class 10 (AP SSC Paper-II: 50 Marks)',
      stage: 'Secondary (9–10)',
      mediums: ['Telugu', 'English', 'Urdu'],
      verificationStatus: 'verified_official',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-secondary-9-10',
      units: [
        {
          name: 'Biology Chapters',
          chapters: makeChList(
            [
              ['Life Processes (Nutrition, Respiration & Circulation)', 'hs-photosynthesis'],
              ['Control and Coordination & Heart Transport', 'hs-heart'],
              'How do Organisms Reproduce?',
              'Heredity',
              'Our Environment',
            ],
            'verified_official',
            'ap-scert-secondary-9-10'
          ),
        },
      ],
    },
    {
      subject: 'Social',
      book: 'Social Studies – Class 10 (AP SSC)',
      stage: 'Secondary (9–10)',
      mediums: ['Telugu', 'English', 'Urdu'],
      verificationStatus: 'verified_official',
      provenance: 'verified_official_ap',
      sourceDocId: 'ap-scert-secondary-9-10',
      units: [
        {
          name: 'Geography: Contemporary India – II',
          chapters: makeChList(
            [
              'Resources and Development',
              'Forest and Wildlife Resources',
              ['Water Resources & Andhra Pradesh River Basins', 'hs-andhra-pradesh'],
              'Agriculture, Minerals & Manufacturing Industries',
              ['Lifelines of National Economy & Global Latitudes', 'hs-globe'],
            ],
            'verified_official',
            'ap-scert-secondary-9-10'
          ),
        },
        {
          name: 'History: India and the Contemporary World – II',
          chapters: makeChList(
            [
              'The Rise of Nationalism in Europe',
              ['Nationalism in India', 'hs-freedom'],
              'The Making of a Global World & Print Culture',
            ],
            'verified_official',
            'ap-scert-secondary-9-10',
            'verified_official_ap',
            undefined,
            6
          ),
        },
        {
          name: 'Democratic Politics – II & Economics',
          chapters: makeChList(
            [
              'Power Sharing & Federalism',
              'Gender, Religion, Caste & Political Parties',
              'Development & Sectors of the Indian Economy',
              'Money, Credit & Globalisation',
            ],
            'verified_official',
            'ap-scert-secondary-9-10',
            'verified_official_ap',
            undefined,
            9
          ),
        },
      ],
    },
  ],
};

function gradeNumberOf(grade: string | undefined): number {
  const m = String(grade || '').match(/\d+/);
  return m ? Number(m[0]) : 0;
}

export function apSyllabusFor(grade: string | undefined, subject?: string): ApSyllabusBook[] {
  const list = AP_SYLLABUS[gradeNumberOf(grade)] || [];
  if (!subject) return list;
  return list.filter((b) => b.subject === subject);
}

export function apSyllabusLabIds(grade: string | undefined): Set<string> {
  const ids = new Set<string>();
  for (const book of AP_SYLLABUS[gradeNumberOf(grade)] || []) {
    for (const unit of book.units) {
      for (const c of unit.chapters) if (c.labId) ids.add(c.labId);
    }
  }
  return ids;
}
