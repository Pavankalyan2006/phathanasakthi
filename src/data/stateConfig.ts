// State & Academic-Year Configuration Engine for Pathana Shakthi.
// Defaults to Andhra Pradesh (AP) for Academic Year 2026-27, while preserving
// Academic Year 2025-26 and legacy Telangana state profile for archived data
// and reversible migration workflows.

export type StateCode = 'ap' | 'tg';

export type TextbookMedium =
  | 'Telugu'
  | 'English'
  | 'Hindi'
  | 'Urdu'
  | 'Bilingual (Telugu-English)';

export interface AcademicYearConfig {
  id: string; // e.g. '2026-27'
  label: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  status: 'active' | 'archived' | 'upcoming';
  workingDays?: number;
  holidays?: number;
  sourceDocId?: string;
}

export interface StateProfile {
  code: StateCode;
  name: string;
  nativeName: string;
  capital: string;
  departmentName: string;
  scertName: string;
  samagraShikshaName: string;
  boardName: string;
  flnMissionName: string;
  supportedMediums: TextbookMedium[];
  defaultSchoolId: string;
  legacySchoolIds: string[];
  officialPortals: { label: string; url: string }[];
  status: 'active' | 'archived';
}

export const STATE_PROFILES: Record<StateCode, StateProfile> = {
  ap: {
    code: 'ap',
    name: 'Andhra Pradesh',
    nativeName: 'ఆంధ్రప్రదేశ్',
    capital: 'Amaravati',
    departmentName: 'Department of School Education (CSE), Andhra Pradesh',
    scertName: 'SCERT Andhra Pradesh',
    samagraShikshaName: 'Samagra Shiksha Andhra Pradesh',
    boardName: 'BSE Andhra Pradesh (SSC) / SCERT AP',
    flnMissionName: 'NIPUN AP / Samagra Shiksha AP FLN & Vidya Pravesh',
    supportedMediums: ['Telugu', 'English', 'Bilingual (Telugu-English)', 'Hindi', 'Urdu'],
    defaultSchoolId: 'school_ap_vijayawada_101',
    legacySchoolIds: ['school_telangana_ktr'],
    officialPortals: [
      { label: 'CSE AP', url: 'https://cse.ap.gov.in/' },
      { label: 'SCERT AP', url: 'https://scert.ap.gov.in/' },
      { label: 'Samagra Shiksha AP', url: 'https://samagrashiksha.ap.gov.in/' },
      { label: 'BSE AP', url: 'https://bse.ap.gov.in/' },
    ],
    status: 'active',
  },
  tg: {
    code: 'tg',
    name: 'Telangana (Legacy Archive)',
    nativeName: 'తెలంగాణ (ఆర్కైవ్)',
    capital: 'Hyderabad',
    departmentName: 'Department of School Education, Telangana',
    scertName: 'SCERT Telangana (Legacy Archive)',
    samagraShikshaName: 'Samagra Shiksha Telangana',
    boardName: 'Telangana State Board (Archived)',
    flnMissionName: 'Tholimettu (Telangana Legacy)',
    supportedMediums: ['Telugu', 'English', 'Hindi', 'Urdu'],
    defaultSchoolId: 'school_telangana_ktr',
    legacySchoolIds: [],
    officialPortals: [{ label: 'SCERT Telangana', url: 'https://scert.telangana.gov.in/' }],
    status: 'archived',
  },
};

export const DEFAULT_ACADEMIC_YEARS: AcademicYearConfig[] = [
  {
    id: '2026-27',
    label: 'Academic Year 2026–27 (Active AP Calendar)',
    startDate: '2026-06-12',
    endDate: '2027-04-23',
    status: 'active',
    workingDays: 229,
    holidays: 87,
    sourceDocId: 'ap-calendar-2026-27',
  },
  {
    id: '2025-26',
    label: 'Academic Year 2025–26 (AP Archive)',
    startDate: '2025-06-12',
    endDate: '2026-04-24',
    status: 'archived',
    workingDays: 233,
    holidays: 83,
    sourceDocId: 'ap-calendar-2025-26',
  },
];

export interface PlatformStateRuntimeConfig {
  activeState: StateCode;
  activeAcademicYear: string;
  academicYears: AcademicYearConfig[];
  updatedAt: string;
}

const CONFIG_STORAGE_KEY = 'pathana_shakthi_state_config_v1';

const DEFAULT_RUNTIME_CONFIG: PlatformStateRuntimeConfig = {
  activeState: 'ap',
  activeAcademicYear: '2026-27',
  academicYears: DEFAULT_ACADEMIC_YEARS,
  updatedAt: '2026-12-16T00:00:00.000Z',
};

let memoryConfig: PlatformStateRuntimeConfig = { ...DEFAULT_RUNTIME_CONFIG };

export function getPlatformStateConfig(): PlatformStateRuntimeConfig {
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(CONFIG_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && (parsed.activeState === 'ap' || parsed.activeState === 'tg') && typeof parsed.activeAcademicYear === 'string') {
          memoryConfig = {
            activeState: parsed.activeState,
            activeAcademicYear: parsed.activeAcademicYear,
            academicYears: Array.isArray(parsed.academicYears) && parsed.academicYears.length
              ? parsed.academicYears
              : DEFAULT_ACADEMIC_YEARS,
            updatedAt: parsed.updatedAt || DEFAULT_RUNTIME_CONFIG.updatedAt,
          };
        }
      }
    } catch {
      // Ignore storage read errors
    }
  }
  return memoryConfig;
}

export function setPlatformStateConfig(next: Partial<PlatformStateRuntimeConfig>): PlatformStateRuntimeConfig {
  const current = getPlatformStateConfig();
  const merged: PlatformStateRuntimeConfig = {
    activeState: next.activeState === 'tg' ? 'tg' : next.activeState === 'ap' ? 'ap' : current.activeState,
    activeAcademicYear: next.activeAcademicYear || current.activeAcademicYear,
    academicYears: Array.isArray(next.academicYears) && next.academicYears.length ? next.academicYears : current.academicYears,
    updatedAt: new Date().toISOString(),
  };
  memoryConfig = merged;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(merged));
    } catch {
      // Ignore storage write errors
    }
  }
  return merged;
}

export function addAcademicYearConfig(year: AcademicYearConfig): PlatformStateRuntimeConfig {
  const current = getPlatformStateConfig();
  const existing = current.academicYears.filter((y) => y.id !== year.id);
  const nextYears = [year, ...existing].sort((a, b) => b.id.localeCompare(a.id));
  return setPlatformStateConfig({
    academicYears: nextYears,
    activeAcademicYear: year.status === 'active' ? year.id : current.activeAcademicYear,
  });
}

export function getActiveStateProfile(overrideState?: StateCode): StateProfile {
  const code = overrideState || getPlatformStateConfig().activeState;
  return STATE_PROFILES[code] || STATE_PROFILES.ap;
}

export function getActiveAcademicYearConfig(): AcademicYearConfig {
  const cfg = getPlatformStateConfig();
  return (
    cfg.academicYears.find((y) => y.id === cfg.activeAcademicYear) ||
    cfg.academicYears[0] ||
    DEFAULT_ACADEMIC_YEARS[0]
  );
}

/** Resolve legacy school IDs (e.g. school_telangana_ktr) to active AP school if needed during transition. */
export function resolveSchoolId(schoolId?: string): string {
  const profile = getActiveStateProfile();
  if (!schoolId) return profile.defaultSchoolId;
  if (profile.code === 'ap' && profile.legacySchoolIds.includes(schoolId)) {
    return profile.defaultSchoolId;
  }
  return schoolId;
}
