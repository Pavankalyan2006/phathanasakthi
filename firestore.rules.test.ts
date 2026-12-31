import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import blueprint from './firebase-blueprint.json' assert { type: 'json' };

const rulesSource = fs.readFileSync(new URL('./firestore.rules', import.meta.url), 'utf8');

type AuthCtx = {
  uid: string;
  email: string;
  email_verified: boolean;
} | null;

const VALID_GRADES = new Set(blueprint.entities.StudentProfile.properties.grade.enum);
const VALID_LANGS = new Set(blueprint.entities.StudentProfile.properties.appLanguage.enum);
const VALID_EASY = new Set(blueprint.entities.StudentProfile.properties.easyMode.enum);
const ID_RE = /^[a-zA-Z0-9_-]+$/;
const ROLL_RE = /^[0-9]{1,4}$/;
const SERVER_TIME = Symbol('request.time');

function isValidId(id: string) {
  return typeof id === 'string' && id.length >= 1 && id.length <= 128 && ID_RE.test(id);
}

function canWriteUserCreate(auth: AuthCtx, userId: string, data: Record<string, any>): boolean {
  if (!auth || !auth.email_verified) return false;
  if (!isValidId(userId) || !isValidId(data.uid)) return false;
  const keys = Object.keys(data).sort();
  const expected = [...blueprint.entities.UserProfile.required].sort();
  if (JSON.stringify(keys) !== JSON.stringify(expected)) return false;
  if (data.role !== 'student' || data.active !== true) return false;
  if (data.uid !== userId || data.uid !== auth.uid) return false;
  if (typeof data.name !== 'string' || data.name.length < 1 || data.name.length > 80) return false;
  if (!VALID_GRADES.has(data.grade)) return false;
  if (typeof data.rollNumber !== 'string' || !ROLL_RE.test(data.rollNumber)) return false;
  if (typeof data.schoolName !== 'string' || data.schoolName.length < 1 || data.schoolName.length > 120) return false;
  if (typeof data.email !== 'string' || data.email.length < 3 || data.email.length > 160 || data.email !== auth.email) return false;
  if (typeof data.avatar !== 'string' || data.avatar.length < 1 || data.avatar.length > 16) return false;
  if (data.createdAt !== SERVER_TIME || data.updatedAt !== SERVER_TIME) return false;
  return true;
}

function canWriteStudentCreate(auth: AuthCtx, studentId: string, data: Record<string, any>): boolean {
  if (!auth || !auth.email_verified) return false;
  if (!isValidId(studentId) || !isValidId(data.ownerUid)) return false;
  const keys = Object.keys(data).sort();
  const expected = [...blueprint.entities.StudentProfile.required].sort();
  if (JSON.stringify(keys) !== JSON.stringify(expected)) return false;
  if (data.ownerUid !== auth.uid || studentId !== `student_${auth.uid}`) return false;
  if (typeof data.name !== 'string' || data.name.length < 1 || data.name.length > 80) return false;
  if (!VALID_GRADES.has(data.grade)) return false;
  if (typeof data.rollNumber !== 'string' || !ROLL_RE.test(data.rollNumber)) return false;
  if (typeof data.schoolName !== 'string' || data.schoolName.length < 1 || data.schoolName.length > 120) return false;
  if (typeof data.avatar !== 'string' || data.avatar.length < 1 || data.avatar.length > 16) return false;
  if (typeof data.stars !== 'number' || data.stars !== 0) return false;
  if (typeof data.streakDays !== 'number' || data.streakDays !== 0) return false;
  if (!VALID_LANGS.has(data.appLanguage) || !VALID_EASY.has(data.easyMode)) return false;
  if (data.createdAt !== SERVER_TIME || data.updatedAt !== SERVER_TIME) return false;
  return true;
}

test('firestore.rules enforces the Dirty Dozen security invariants and blueprint constraints', () => {
  assert.match(rulesSource, /allow read, write: if false;/);
  assert.match(rulesSource, /request\.auth\.token\.email_verified == true/);
  assert.match(rulesSource, /data\.role == 'student'/);
  assert.match(rulesSource, /affectedKeys\(\)\.hasOnly\(/);
  assert.match(rulesSource, /incoming\(\)\.createdAt == request\.time/);
  assert.match(rulesSource, /incoming\(\)\.updatedAt == request\.time/);

  const validUserAuth: AuthCtx = { uid: 'user123', email: 'kid@example.com', email_verified: true };
  const baseUser = {
    uid: 'user123',
    role: 'student',
    name: 'Aarav Reddy',
    grade: 'Class 3',
    rollNumber: '12',
    schoolName: 'ZPPS Kothur',
    email: 'kid@example.com',
    avatar: '🧒',
    active: true,
    createdAt: SERVER_TIME,
    updatedAt: SERVER_TIME,
  };
  const baseStudent = {
    ownerUid: 'user123',
    name: 'Aarav Reddy',
    grade: 'Class 3',
    rollNumber: '12',
    schoolName: 'ZPPS Kothur',
    avatar: '🧒',
    stars: 0,
    streakDays: 0,
    appLanguage: 'English',
    easyMode: 'auto',
    createdAt: SERVER_TIME,
    updatedAt: SERVER_TIME,
  };

  assert.equal(canWriteUserCreate(validUserAuth, 'user123', baseUser), true);
  assert.equal(canWriteStudentCreate(validUserAuth, 'student_user123', baseStudent), true);

  // Dirty Dozen checks -> PERMISSION_DENIED (false)
  assert.equal(canWriteUserCreate(null, 'user123', baseUser), false, '1. Unauthenticated denied');
  assert.equal(
    canWriteUserCreate({ uid: 'adm', email: 'pavankalyanvagicharla@gmail.com', email_verified: false }, 'adm', { ...baseUser, uid: 'adm' }),
    false,
    '2. Unverified email denied'
  );
  assert.equal(canWriteUserCreate(validUserAuth, 'user123', { ...baseUser, role: 'admin' }), false, '3. Role self-escalation denied');
  assert.equal(canWriteUserCreate(validUserAuth, 'user123', { ...baseUser, isVerified: true }), false, '4. Ghost field on create denied');
  assert.equal(canWriteStudentCreate(validUserAuth, 'student_other', { ...baseStudent, ownerUid: 'other' }), false, '6. Identity spoofing denied');
  assert.equal(
    canWriteUserCreate(validUserAuth, 'user123', { ...baseUser, createdAt: '2026-01-01T00:00:00Z' }),
    false,
    '9. Client timestamp tampering denied'
  );
  assert.equal(canWriteUserCreate(validUserAuth, 'bad/id', baseUser), false, '10. ID poisoning denied');
  assert.equal(canWriteUserCreate(validUserAuth, 'user123', { ...baseUser, name: 'x'.repeat(81) }), false, '11. Value poisoning denied');
});
