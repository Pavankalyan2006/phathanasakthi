// Run with: npx tsx --test src/data/migrationPlanner.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  applyMigrationToSnapshot,
  classifyRecordForApMigration,
  planTelanganaToApMigration,
  rollbackMigrationOnSnapshot,
  type MigrationInputSnapshot,
} from './migrationPlanner';

test('classifies Telangana vs AP vs private diary records accurately', () => {
  assert.equal(classifyRecordForApMigration('personal_diary', { id: 'd1' }), 'not_applicable');
  assert.equal(classifyRecordForApMigration('student_profile', { id: 's1', stars: 40 }), 'reusable');
  assert.equal(classifyRecordForApMigration('school_node', { id: 'school_telangana_ktr', state: 'Telangana' }), 'historical_only');
  assert.equal(classifyRecordForApMigration('textbook_reading', { id: 'r1', stateCode: 'tg' }), 'requires_ap_validation');
  assert.equal(classifyRecordForApMigration('textbook_reading', { id: 'r2', stateCode: 'ap' }), 'reusable');
});

test('migration plan preserves student rewards, excludes personal diary, and supports clean rollback', () => {
  const initial: MigrationInputSnapshot = {
    schools: [
      { id: 'school_telangana_ktr', state: 'Telangana', active: true },
      { id: 'school_ap_vijayawada_101', state: 'Andhra Pradesh', active: true },
    ],
    students: [
      {
        id: 'st_1',
        schoolId: 'school_telangana_ktr',
        stars: 145,
        badges: ['streak_7', 'reader_gold'],
        completedStoryIds: ['reading_1', 'reading_2'],
      },
    ],
    readings: [
      { id: 'rd_1', stateCode: 'tg', verificationStatus: 'verified_official' },
    ],
    personalDiaryCount: 12,
  };

  const plan = planTelanganaToApMigration(initial);
  assert.equal(plan.summary.preservedStudentRewards, 1);
  assert.equal(plan.summary.personalDiaryExcluded, 12);
  assert.equal(plan.summary.byClassification.not_applicable, 12);
  assert.ok(plan.items.some((i) => i.id === 'personal_diary_isolation_guard' && i.action === 'exclude_private_diary'));

  const migrated = applyMigrationToSnapshot(initial, plan);
  assert.equal(migrated.schools[0].active, false);
  assert.equal(migrated.schools[1].active, true);
  assert.equal(migrated.students[0].schoolId, 'school_ap_vijayawada_101');
  assert.equal(migrated.students[0].stateCode, 'ap');
  assert.equal(migrated.students[0].stars, 145);
  assert.deepEqual(migrated.students[0].badges, ['streak_7', 'reader_gold']);
  assert.deepEqual(migrated.students[0].completedStoryIds, ['reading_1', 'reading_2']);
  assert.equal(migrated.readings[0].verificationStatus, 'pending_verification');

  const rolledBack = rollbackMigrationOnSnapshot(migrated, plan.rollbackManifest);
  assert.equal(rolledBack.schools[0].active, true);
  assert.equal(rolledBack.students[0].schoolId, 'school_telangana_ktr');
  assert.equal(rolledBack.students[0].stars, 145);
  assert.equal(rolledBack.readings[0].stateCode, 'tg');
});
