import { SchoolInfo } from '../types';

// The school the seeded faculty/admin accounts belong to. Counts start at 0
// and grow from real enrolments. District & school metadata follow the
// Andhra Pradesh 26-district configuration (src/data/apDistricts.ts).
export const REAL_SCHOOLS: SchoolInfo[] = [
  {
    id: 'school_ap_vijayawada_101',
    name: 'Zilla Parishad Model High & Primary School, Vijayawada (Pilot)',
    code: 'ZPPS-AP-NTR-101',
    district: 'NTR District',
    state: 'Andhra Pradesh',
    board: 'SCERT Andhra Pradesh / BSE AP',
    type: 'Zilla Parishad School',
    totalStudents: 0,
    totalTeachers: 0,
    activeLanguageWings: ['Telugu (మాతృభాష)', 'English Medium', 'Bilingual (TE/EN)', 'Hindi (భాష)'],
    headmasterName: 'Headmaster (Configured Pilot Admin)',
    contactEmail: 'headmaster.ap@ap.gov.in',
    establishedYear: 1984,
  },
];

// Preserved legacy Telangana school metadata for reversible migration and historical records.
export const LEGACY_ARCHIVED_SCHOOLS: SchoolInfo[] = [
  {
    id: 'school_telangana_ktr',
    name: 'Zilla Parishad Primary School, Kothur (Legacy Archive)',
    code: 'ZPPS-TG-RR-104',
    district: 'Ranga Reddy',
    state: 'Telangana',
    board: 'State Primary School Board (Archived)',
    type: 'Government Primary',
    totalStudents: 0,
    totalTeachers: 0,
    activeLanguageWings: ['Telugu (మాతృభాష)', 'English Medium', 'Hindi (భాష)'],
    headmasterName: 'K. Venkateshwarlu, M.A., B.Ed.',
    contactEmail: 'zpps.kothur.rr@tg.gov.in',
    establishedYear: 1984,
  },
];
