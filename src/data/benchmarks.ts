// Government benchmarks Pathana Shakthi is built to, and the ways to partner —
// the same content as the pitch deck and brochure (Details page). Prices stay in the
// downloadable deck and brochure, never on the site.

export interface Benchmark {
  name: string;
  asks: string;
  meets: string;
}

export const BENCHMARKS: Benchmark[] = [
  { name: 'NIPUN Bharat & NIPUN AP', asks: 'Every child reads with understanding and does basic maths by the end of Class 3 (2026-27)', meets: 'Literacy and numeracy competencies tracked for every child from real work' },
  { name: 'NIPUN Bharat reading speed', asks: 'Class 2: 45–60 words correct per minute · Class 3: 60', meets: 'Timed oral reading in every chapter’s reading check, scored against the norm' },
  { name: 'SCERT AP & Vidya Pravesh (Pending Telugu ORF GO)', asks: 'Foundational Telugu & Class 1 school readiness (12-week bridge)', meets: 'Baseline–Endline FLN screening aligned with NIPUN AP & Samagra Shiksha AP' },
  { name: 'NEP 2020 & NCF-SE Bilingual Pedagogy', asks: 'Foundational learning in the mother tongue with Telugu–English clarity', meets: 'Telugu, English, Hindi & Bilingual support — read, heard and checked' },
  { name: 'SCERT Andhra Pradesh & BSE AP SSC', asks: 'AP SCERT Classes 1–10 textbooks, CBA 1–3 & Class 10 100-marks SSC blueprint', meets: 'Official syllabus references, workbook patterns & teacher-uploaded AP textbooks' },
  { name: 'AP Formative, Summative & CBA Rounds', asks: 'FA1–FA4, SA1–SA2, CBA 1–3 and FLN Baseline/Midline/Endline tracking', meets: 'Registers & assessments pre-filled from student activity; confirmed by teachers' },
];

export interface PartnerRoute {
  tag: string;
  icon: string;
  title: string;
  description: string;
}

export const PARTNER_ROUTES: PartnerRoute[] = [
  { tag: 'Primary', icon: '🏛️', title: 'State governments', description: 'FLN programmes under Samagra Shiksha, district by district.' },
  { tag: 'Bridge', icon: '🤝', title: 'CSR and foundations', description: 'Adopt-a-school and district programmes with measured reading gains.' },
  { tag: 'Expansion', icon: '🏫', title: 'Low-fee private schools', description: 'The same state textbooks and the same need, paid directly.' },
];
