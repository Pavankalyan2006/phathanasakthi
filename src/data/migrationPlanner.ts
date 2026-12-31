// Idempotent Telangana -> Andhra Pradesh Data Migration Planner & Rollback Engine.
// Pure domain logic (decoupled from Firebase/CLI/Express) so it can be unit-tested
// via node:test, previewed in dry-run mode by SuperAdmin, or executed via CLI.
//
// Strict Guarantees:
// 1. Student rewards, stars, badges, completedStoryIds, and reading streaks are PRESERVED.
// 2. Private student personal diary entries (`personal_diary`) are NEVER read, modified, or migrated.
// 3. Every migration plan emits a reversible RollbackManifest.

export type MigrationClassification =
  | 'reusable'
  | 'requires_ap_validation'
  | 'requires_remapping'
  | 'historical_only'
  | 'not_applicable'
  | 'archived';

export type MigrationRecordKind =
  | 'student_profile'
  | 'school_node'
  | 'textbook_reading'
  | 'curriculum_plan'
  | 'assessment_record'
  | 'personal_diary';

export interface MigrationInputSnapshot {
  schools: Array<{ id: string; state?: string; board?: string; district?: string; [k: string]: unknown }>;
  students: Array<{
    id: string;
    schoolId?: string;
    stars?: number;
    badges?: string[];
    completedStoryIds?: string[];
    stateCode?: string;
    [k: string]: unknown;
  }>;
  readings: Array<{
    id: string;
    schoolId?: string;
    stateCode?: string;
    academicYear?: string;
    sourceRegistryId?: string;
    verificationStatus?: string;
    [k: string]: unknown;
  }>;
  personalDiaryCount?: number;
}

export interface MigrationPlanItem {
  id: string;
  kind: MigrationRecordKind;
  classification: MigrationClassification;
  action: 'preserve_rewards' | 'remap_to_ap_school' | 'tag_ap_pending_validation' | 'archive_tg_record' | 'exclude_private_diary';
  beforeSummary: Record<string, unknown>;
  afterSummary: Record<string, unknown>;
}

export interface RollbackEntry {
  collection: 'schools' | 'students' | 'publishedReadings';
  docId: string;
  previousFields: Record<string, unknown>;
}

export interface MigrationPlanResult {
  planId: string;
  generatedAt: string;
  sourceState: 'tg';
  targetState: 'ap';
  targetAcademicYear: string;
  defaultApSchoolId: string;
  summary: {
    totalEvaluated: number;
    preservedStudentRewards: number;
    personalDiaryExcluded: number;
    byClassification: Record<MigrationClassification, number>;
  };
  items: MigrationPlanItem[];
  rollbackManifest: RollbackEntry[];
}

export function classifyRecordForApMigration(
  kind: MigrationRecordKind,
  record: Record<string, unknown>
): MigrationClassification {
  if (kind === 'personal_diary') return 'not_applicable';
  if (kind === 'student_profile') return 'reusable';
  if (kind === 'school_node') {
    const state = String(record.state || '').toLowerCase();
    return state.includes('telangana') || String(record.id || '').includes('telangana')
      ? 'historical_only'
      : 'reusable';
  }
  if (kind === 'textbook_reading') {
    const stateCode = String(record.stateCode || '').toLowerCase();
    if (stateCode === 'tg') return 'requires_ap_validation';
    if (stateCode === 'ap') return 'reusable';
    return 'requires_remapping';
  }
  if (kind === 'curriculum_plan' || kind === 'assessment_record') {
    return String(record.stateCode || '').toLowerCase() === 'tg' ? 'historical_only' : 'requires_remapping';
  }
  return 'archived';
}

export function planTelanganaToApMigration(
  snapshot: MigrationInputSnapshot,
  options: { targetAcademicYear?: string; defaultApSchoolId?: string } = {}
): MigrationPlanResult {
  const targetAcademicYear = options.targetAcademicYear || '2026-27';
  const defaultApSchoolId = options.defaultApSchoolId || 'school_ap_vijayawada_101';
  const items: MigrationPlanItem[] = [];
  const rollbackManifest: RollbackEntry[] = [];
  const byClassification: Record<MigrationClassification, number> = {
    reusable: 0,
    requires_ap_validation: 0,
    requires_remapping: 0,
    historical_only: 0,
    not_applicable: 0,
    archived: 0,
  };

  for (const s of snapshot.schools || []) {
    const cls = classifyRecordForApMigration('school_node', s);
    byClassification[cls]++;
    if (cls === 'historical_only') {
      items.push({
        id: s.id,
        kind: 'school_node',
        classification: cls,
        action: 'archive_tg_record',
        beforeSummary: { state: s.state || null, board: s.board || null },
        afterSummary: { state: s.state || 'Telangana', archivedReason: 'Preserved legacy TS node while routing active defaults to AP', active: false },
      });
      rollbackManifest.push({
        collection: 'schools',
        docId: s.id,
        previousFields: { active: s.active ?? true, state: s.state ?? 'Telangana' },
      });
    }
  }

  let preservedStudentRewards = 0;
  for (const st of snapshot.students || []) {
    const cls = classifyRecordForApMigration('student_profile', st);
    byClassification[cls]++;
    preservedStudentRewards++;
    const needsSchoolRemap = st.schoolId === 'school_telangana_ktr' || !st.schoolId;
    items.push({
      id: st.id,
      kind: 'student_profile',
      classification: needsSchoolRemap ? 'requires_remapping' : cls,
      action: needsSchoolRemap ? 'remap_to_ap_school' : 'preserve_rewards',
      beforeSummary: {
        schoolId: st.schoolId || null,
        stateCode: st.stateCode || null,
        stars: st.stars ?? 0,
        completedCount: Array.isArray(st.completedStoryIds) ? st.completedStoryIds.length : 0,
      },
      afterSummary: {
        schoolId: needsSchoolRemap ? defaultApSchoolId : st.schoolId,
        stateCode: 'ap',
        academicYear: targetAcademicYear,
        stars: st.stars ?? 0,
        badges: st.badges || [],
        completedStoryIds: st.completedStoryIds || [],
      },
    });
    if (needsSchoolRemap || st.stateCode !== 'ap') {
      rollbackManifest.push({
        collection: 'students',
        docId: st.id,
        previousFields: {
          schoolId: st.schoolId ?? null,
          stateCode: st.stateCode ?? null,
        },
      });
    }
  }

  for (const r of snapshot.readings || []) {
    const cls = classifyRecordForApMigration('textbook_reading', r);
    byClassification[cls]++;
    if (cls !== 'reusable') {
      items.push({
        id: r.id,
        kind: 'textbook_reading',
        classification: cls,
        action: 'tag_ap_pending_validation',
        beforeSummary: {
          stateCode: r.stateCode || null,
          academicYear: r.academicYear || null,
          verificationStatus: r.verificationStatus || null,
        },
        afterSummary: {
          stateCode: r.stateCode || 'ap',
          academicYear: r.academicYear || targetAcademicYear,
          verificationStatus: 'pending_verification',
          migrationNote: 'Tagged during Telangana -> AP migration for faculty verification.',
        },
      });
      rollbackManifest.push({
        collection: 'publishedReadings',
        docId: r.id,
        previousFields: {
          stateCode: r.stateCode ?? null,
          academicYear: r.academicYear ?? null,
          verificationStatus: r.verificationStatus ?? null,
        },
      });
    }
  }

  const diaryCount = Math.max(0, Number(snapshot.personalDiaryCount || 0));
  if (diaryCount > 0) {
    byClassification.not_applicable += diaryCount;
    items.push({
      id: 'personal_diary_isolation_guard',
      kind: 'personal_diary',
      classification: 'not_applicable',
      action: 'exclude_private_diary',
      beforeSummary: { entriesCount: diaryCount },
      afterSummary: { untouched: true, reason: 'Student personal diaries are private and strictly isolated from migrations/exports.' },
    });
  }

  return {
    planId: `mig_tg_ap_${Date.now()}`,
    generatedAt: new Date().toISOString(),
    sourceState: 'tg',
    targetState: 'ap',
    targetAcademicYear,
    defaultApSchoolId,
    summary: {
      totalEvaluated: (snapshot.schools?.length || 0) + (snapshot.students?.length || 0) + (snapshot.readings?.length || 0),
      preservedStudentRewards,
      personalDiaryExcluded: diaryCount,
      byClassification,
    },
    items,
    rollbackManifest,
  };
}

export function applyMigrationToSnapshot(
  snapshot: MigrationInputSnapshot,
  plan: MigrationPlanResult
): MigrationInputSnapshot {
  const next: MigrationInputSnapshot = {
    schools: snapshot.schools.map((s) => ({ ...s })),
    students: snapshot.students.map((st) => ({ ...st })),
    readings: snapshot.readings.map((r) => ({ ...r })),
    personalDiaryCount: snapshot.personalDiaryCount,
  };

  for (const item of plan.items) {
    if (item.kind === 'school_node' && item.action === 'archive_tg_record') {
      const target = next.schools.find((s) => s.id === item.id);
      if (target) target.active = false;
    } else if (item.kind === 'student_profile') {
      const target = next.students.find((s) => s.id === item.id);
      if (target) {
        if (item.action === 'remap_to_ap_school') {
          target.schoolId = plan.defaultApSchoolId;
        }
        target.stateCode = 'ap';
        target.academicYear = plan.targetAcademicYear;
        // Rewards strictly untouched
      }
    } else if (item.kind === 'textbook_reading' && item.action === 'tag_ap_pending_validation') {
      const target = next.readings.find((r) => r.id === item.id);
      if (target) {
        target.stateCode = String(item.afterSummary.stateCode || 'ap');
        target.academicYear = String(item.afterSummary.academicYear || plan.targetAcademicYear);
        target.verificationStatus = 'pending_verification';
      }
    }
  }
  return next;
}

export function rollbackMigrationOnSnapshot(
  snapshot: MigrationInputSnapshot,
  manifest: RollbackEntry[]
): MigrationInputSnapshot {
  const next: MigrationInputSnapshot = {
    schools: snapshot.schools.map((s) => ({ ...s })),
    students: snapshot.students.map((st) => ({ ...st })),
    readings: snapshot.readings.map((r) => ({ ...r })),
    personalDiaryCount: snapshot.personalDiaryCount,
  };

  for (const entry of manifest) {
    const list =
      entry.collection === 'schools'
        ? next.schools
        : entry.collection === 'students'
          ? next.students
          : next.readings;
    const doc = list.find((item) => item.id === entry.docId);
    if (!doc) continue;
    for (const [k, v] of Object.entries(entry.previousFields)) {
      if (v === null) delete doc[k];
      else doc[k] = v;
    }
  }
  return next;
}
