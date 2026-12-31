import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isPlaceholderFirebaseValue,
  resolveFirebaseAdminConfig,
  getFirebaseAdmin,
} from './firebaseAdmin';
import { extractBearerToken } from './firebaseRoutes';

test('isPlaceholderFirebaseValue identifies empty and template values', () => {
  assert.equal(isPlaceholderFirebaseValue(undefined), true);
  assert.equal(isPlaceholderFirebaseValue(''), true);
  assert.equal(isPlaceholderFirebaseValue('  MY_FIREBASE_PROJECT_ID  '), true);
  assert.equal(isPlaceholderFirebaseValue('remixed-project-id'), true);
  assert.equal(isPlaceholderFirebaseValue('your-project-id'), true);
  assert.equal(isPlaceholderFirebaseValue('phathanasakthi'), false);
  assert.equal(
    isPlaceholderFirebaseValue('ai-studio-phathanasakthi-b86acbe1-5de4-40c1-bb29-82ebbb081281'),
    false,
  );
});

test('resolveFirebaseAdminConfig ignores MY_FIREBASE_PROJECT_ID and uses applet config', () => {
  const resolved = resolveFirebaseAdminConfig(
    { FIREBASE_PROJECT_ID: 'MY_FIREBASE_PROJECT_ID' },
    {
      projectId: 'phathanasakthi',
      firestoreDatabaseId: 'ai-studio-phathanasakthi-b86acbe1-5de4-40c1-bb29-82ebbb081281',
    },
  );
  assert.equal(resolved.configured, true);
  assert.equal(resolved.projectId, 'phathanasakthi');
  assert.equal(
    resolved.databaseId,
    'ai-studio-phathanasakthi-b86acbe1-5de4-40c1-bb29-82ebbb081281',
  );
});

test('resolveFirebaseAdminConfig treats (default) databaseId as undefined', () => {
  const resolved = resolveFirebaseAdminConfig(
    { FIREBASE_PROJECT_ID: 'custom-project', FIREBASE_DATABASE_ID: '(default)' },
    { projectId: 'phathanasakthi', firestoreDatabaseId: '(default)' },
  );
  assert.equal(resolved.projectId, 'custom-project');
  assert.equal(resolved.databaseId, undefined);
});

test('resolveFirebaseAdminConfig prefers service account project_id when provided', () => {
  const resolved = resolveFirebaseAdminConfig(
    {
      FIREBASE_PROJECT_ID: 'MY_FIREBASE_PROJECT_ID',
      FIREBASE_SERVICE_ACCOUNT_JSON: JSON.stringify({
        project_id: 'sa-project-123',
        client_email: 'test@sa-project-123.iam.gserviceaccount.com',
        private_key: '-----BEGIN PRIVATE KEY-----\nTEST\n-----END PRIVATE KEY-----\n',
      }),
    },
    { projectId: 'phathanasakthi' },
  );
  assert.equal(resolved.configured, true);
  assert.equal(resolved.projectId, 'sa-project-123');
});

test('extractBearerToken validates JWT format and rejects placeholder tokens', () => {
  assert.deepEqual(extractBearerToken(undefined), { token: null, malformed: false });
  assert.deepEqual(extractBearerToken(''), { token: null, malformed: false });
  assert.deepEqual(extractBearerToken('Basic abc123'), { token: null, malformed: false });
  assert.deepEqual(extractBearerToken('Bearer '), { token: null, malformed: false });

  assert.deepEqual(extractBearerToken('Bearer undefined'), { token: null, malformed: true });
  assert.deepEqual(extractBearerToken('Bearer null'), { token: null, malformed: true });
  assert.deepEqual(extractBearerToken('Bearer not-a-jwt'), { token: null, malformed: true });
  assert.deepEqual(extractBearerToken('Bearer a.b'), { token: null, malformed: true });
  assert.deepEqual(extractBearerToken('Bearer a..c'), { token: null, malformed: true });

  assert.deepEqual(extractBearerToken('Bearer aaa.bbb.ccc'), {
    token: 'aaa.bbb.ccc',
    malformed: false,
  });
});

test('getFirebaseAdmin initializes with applet projectId even when env has placeholder', () => {
  const prev = process.env.FIREBASE_PROJECT_ID;
  process.env.FIREBASE_PROJECT_ID = 'MY_FIREBASE_PROJECT_ID';
  try {
    const { auth, db } = getFirebaseAdmin();
    assert.equal(auth.app.options.projectId, 'phathanasakthi');
    assert.ok(db);
  } finally {
    if (prev === undefined) {
      delete process.env.FIREBASE_PROJECT_ID;
    } else {
      process.env.FIREBASE_PROJECT_ID = prev;
    }
  }
});
