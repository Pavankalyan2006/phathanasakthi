// Idempotent Telangana -> Andhra Pradesh Data Migration CLI
// Usage:
//   npx tsx scripts/migrateTelanganaToAp.ts --dry-run
//   npx tsx scripts/migrateTelanganaToAp.ts --apply
//   npx tsx scripts/migrateTelanganaToAp.ts --rollback --manifest <path-to-manifest.json>
//
// Preserves all student rewards (stars, badges, completed stories, streaks)
// and strictly NEVER accesses or alters private student personal diaries.
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { getFirebaseAdmin } from '../server/firebaseAdmin';
import { LEGACY_ARCHIVED_SCHOOLS, REAL_SCHOOLS } from '../src/data/schoolsData';
import {
  applyMigrationToSnapshot,
  planTelanganaToApMigration,
  rollbackMigrationOnSnapshot,
  type MigrationInputSnapshot,
  type RollbackEntry,
} from '../src/data/migrationPlanner';

dotenv.config();

async function main() {
  const args = process.argv.slice(2);
  const mode = args.includes('--apply') ? 'apply' : args.includes('--rollback') ? 'rollback' : 'dry-run';
  const manifestFlagIdx = args.indexOf('--manifest');
  const manifestPath =
    manifestFlagIdx >= 0 && args[manifestFlagIdx + 1]
      ? path.resolve(args[manifestFlagIdx + 1])
      : path.resolve('.tmp/ap-migration-rollback-latest.json');

  console.log(`[AP Migration] Mode: ${mode.toUpperCase()}`);

  const snapshot: MigrationInputSnapshot = {
    schools: [...REAL_SCHOOLS, ...LEGACY_ARCHIVED_SCHOOLS].map((s) => ({ ...s })),
    students: [],
    readings: [],
    personalDiaryCount: 0,
  };

  let db: ReturnType<typeof getFirebaseAdmin>['db'] | null = null;
  try {
    db = getFirebaseAdmin().db;
    const [studentSnap, readingSnap] = await Promise.all([
      db.collection('students').limit(2000).get(),
      db.collection('publishedReadings').select('schoolId', 'stateCode', 'academicYear', 'verificationStatus').limit(2000).get(),
    ]);
    snapshot.students = studentSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) }));
    snapshot.readings = readingSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) }));
  } catch (err: any) {
    console.warn(`[AP Migration] Live Firestore unavailable (${err?.message || 'offline'}); running against local repository snapshot.`);
    db = null;
  }

  if (mode === 'rollback') {
    if (!fs.existsSync(manifestPath)) {
      console.error(`[AP Migration] Rollback manifest not found at ${manifestPath}`);
      process.exit(1);
    }
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as RollbackEntry[];
    if (db) {
      for (const entry of manifest) {
        await db.collection(entry.collection).doc(entry.docId).set(entry.previousFields, { merge: true });
      }
    } else {
      rollbackMigrationOnSnapshot(snapshot, manifest);
    }
    console.log(`[AP Migration] Rolled back ${manifest.length} records from ${manifestPath}`);
    return;
  }

  const plan = planTelanganaToApMigration(snapshot);
  console.log('[AP Migration] Summary:', JSON.stringify(plan.summary, null, 2));

  if (mode === 'dry-run') {
    console.log('[AP Migration] Dry-run complete. Re-run with --apply to commit changes.');
    return;
  }

  fs.mkdirSync(path.dirname(manifestPath), { recursive: true });
  fs.writeFileSync(manifestPath, JSON.stringify(plan.rollbackManifest, null, 2));
  console.log(`[AP Migration] Rollback manifest written to ${manifestPath}`);

  if (db) {
    for (const item of plan.items) {
      if (item.kind === 'student_profile') {
        await db.collection('students').doc(item.id).set(
          {
            schoolId: item.afterSummary.schoolId,
            stateCode: 'ap',
            academicYear: plan.targetAcademicYear,
            updatedAt: new Date().toISOString(),
          },
          { merge: true }
        );
      } else if (item.kind === 'textbook_reading') {
        await db.collection('publishedReadings').doc(item.id).set(
          {
            stateCode: item.afterSummary.stateCode,
            academicYear: item.afterSummary.academicYear,
            verificationStatus: 'pending_verification',
          },
          { merge: true }
        );
      }
    }
    console.log(`[AP Migration] Applied ${plan.items.length} updates to Firestore. Personal diaries untouched.`);
  } else {
    applyMigrationToSnapshot(snapshot, plan);
    console.log('[AP Migration] Applied in-memory preview (Firestore unavailable).');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
