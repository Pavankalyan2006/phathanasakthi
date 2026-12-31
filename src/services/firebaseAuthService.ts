import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithCustomToken,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type UserCredential,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  firebaseAuth,
  firebaseDb,
  handleFirestoreError,
  isFirebaseConfigured,
  OperationType,
} from './firebase';
import { GradeLevel, UserRole, UserSession } from '../types';

const VALID_GRADES = new Set<GradeLevel>([
  'Class 1',
  'Class 2',
  'Class 3',
  'Class 4',
  'Class 5',
  'Class 6',
  'Class 7',
  'Class 8',
  'Class 9',
  'Class 10',
]);

const sanitizeGrade = (grade?: string): GradeLevel =>
  grade && VALID_GRADES.has(grade as GradeLevel) ? (grade as GradeLevel) : 'Class 1';

const sanitizeRollNumber = (roll?: string): string => {
  const digits = (roll || '').replace(/\D/g, '').slice(0, 4);
  return digits.length >= 1 ? digits : '1';
};

const sanitizeText = (value: string | undefined | null, fallback: string, maxLen: number): string => {
  const trimmed = (value || '').trim();
  return (trimmed || fallback).slice(0, maxLen);
};

const requireAuth = () => {
  if (!isFirebaseConfigured || !firebaseAuth) {
    throw new Error(
      'Firebase is not configured. Check firebase-applet-config.json or .env.'
    );
  }

  return firebaseAuth;
};

const requireDb = () => {
  if (!isFirebaseConfigured || !firebaseDb) {
    throw new Error('Cloud Firestore is not initialized.');
  }
  return firebaseDb;
};

const getBackendSession = async (
  credential: UserCredential
): Promise<UserSession> => {
  const idToken = await credential.user.getIdToken(true);

  const response = await fetch('/api/auth/me', {
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
  });

  const data = await response.json();

  if (!response.ok || !data.session) {
    throw new Error(
      data.error ||
        'The Firebase account is not linked to a Pathana Shakthi profile.'
    );
  }

  return data.session as UserSession;
};

// Firebase's own messages ("Firebase: Error (auth/invalid-credential).")
// mean nothing to a teacher; say what actually went wrong.
const friendlyAuthError = (error: unknown): Error => {
  const code = (error as { code?: string })?.code || '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
    case 'auth/invalid-login-credentials':
      return new Error('Incorrect password or PIN. Please check it and try again.');
    case 'auth/too-many-requests':
      return new Error('Too many wrong attempts. Please wait a few minutes and try again.');
    case 'auth/network-request-failed':
      return new Error('No internet connection to the login server. Please check your network and try again.');
    case 'auth/user-disabled':
      return new Error('This account has been disabled. Please contact your school administrator.');
    case 'auth/popup-closed-by-user':
      return new Error('Google sign-in popup was closed before finishing. Please try again.');
    case 'auth/popup-blocked':
      return new Error('Popup was blocked by the browser. Please allow popups and try again.');
    default:
      return error instanceof Error ? error : new Error('Unable to sign in.');
  }
};

const isWrongCredential = (error: unknown) =>
  ['auth/invalid-credential', 'auth/wrong-password', 'auth/invalid-login-credentials'].includes(
    (error as { code?: string })?.code || ''
  );

export const firebaseAuthService = {
  async loginWithPassword(
    email: string,
    password: string,
    role: Exclude<UserRole, 'student'>
  ): Promise<UserSession> {
    const auth = requireAuth();

    let credential: UserCredential;
    try {
      credential = await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (error) {
      // Phone keyboards often add a trailing space to a typed PIN.
      if (isWrongCredential(error) && password.trim() && password.trim() !== password) {
        try {
          credential = await signInWithEmailAndPassword(auth, email.trim(), password.trim());
        } catch (retryError) {
          throw friendlyAuthError(retryError);
        }
      } else {
        throw friendlyAuthError(error);
      }
    }

    const session = await getBackendSession(credential);

    if (session.role !== role) {
      await signOut(auth);

      throw new Error(
        `This account is not authorized for the ${role} workspace.`
      );
    }

    return session;
  },

  // Instant Student Login via Google Sign-In + Firestore profile persistence.
  async loginStudentWithGoogle(options?: {
    grade?: string;
    rollNumber?: string;
    schoolName?: string;
  }): Promise<UserSession> {
    const auth = requireAuth();
    const db = requireDb();

    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });

    let credential: UserCredential;
    try {
      credential = await signInWithPopup(auth, provider);
    } catch (error) {
      throw friendlyAuthError(error);
    }

    const user = credential.user;
    if (!user.emailVerified || !user.email) {
      await signOut(auth);
      throw new Error('Please sign in with a verified Google account.');
    }

    const uid = user.uid;
    const studentId = `student_${uid}`;
    const userPath = `users/${uid}`;
    const studentPath = `students/${studentId}`;

    const chosenGrade = options?.grade ? sanitizeGrade(options.grade) : undefined;
    const chosenRoll = options?.rollNumber?.trim()
      ? sanitizeRollNumber(options.rollNumber)
      : undefined;
    const chosenSchool = options?.schoolName?.trim()
      ? sanitizeText(options.schoolName, 'Pathana Shakthi School', 120)
      : undefined;

    const fallbackName = sanitizeText(
      user.displayName || user.email.split('@')[0],
      'Student',
      80
    );

    const userRef = doc(db, 'users', uid);
    let userSnap;
    try {
      userSnap = await getDoc(userRef);
    } catch (readErr) {
      handleFirestoreError(readErr, OperationType.GET, userPath);
    }

    let userData: Record<string, unknown> | null = null;
    if (userSnap.exists()) {
      userData = userSnap.data();
    } else {
      const newUserDoc = {
        uid,
        role: 'student',
        name: fallbackName,
        grade: chosenGrade || 'Class 1',
        rollNumber: chosenRoll || '1',
        schoolName: chosenSchool || 'Pathana Shakthi School',
        email: sanitizeText(user.email, '', 160),
        avatar: '🧒',
        active: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      try {
        await setDoc(userRef, newUserDoc);
      } catch (writeErr) {
        handleFirestoreError(writeErr, OperationType.CREATE, userPath);
      }
      userData = newUserDoc;
    }

    const studentRef = doc(db, 'students', studentId);
    let studentSnap;
    try {
      studentSnap = await getDoc(studentRef);
    } catch (readErr) {
      handleFirestoreError(readErr, OperationType.GET, studentPath);
    }

    let studentData: Record<string, unknown> | null = null;
    if (studentSnap.exists()) {
      studentData = studentSnap.data();
      const updates: Record<string, unknown> = {};
      if (chosenGrade && studentData.grade !== chosenGrade) updates.grade = chosenGrade;
      if (chosenRoll && studentData.rollNumber !== chosenRoll) updates.rollNumber = chosenRoll;
      if (chosenSchool && studentData.schoolName !== chosenSchool) updates.schoolName = chosenSchool;
      if (Object.keys(updates).length > 0) {
        updates.updatedAt = serverTimestamp();
        try {
          await updateDoc(studentRef, updates);
          studentData = { ...studentData, ...updates };
        } catch (updErr) {
          handleFirestoreError(updErr, OperationType.UPDATE, studentPath);
        }
      }
    } else {
      const newStudentDoc = {
        ownerUid: uid,
        name: sanitizeText(
          (userData?.name as string) || fallbackName,
          fallbackName,
          80
        ),
        grade: chosenGrade || sanitizeGrade(userData?.grade as string),
        rollNumber: chosenRoll || sanitizeRollNumber(userData?.rollNumber as string),
        schoolName:
          chosenSchool ||
          sanitizeText(userData?.schoolName as string, 'Pathana Shakthi School', 120),
        avatar: sanitizeText(userData?.avatar as string, '🧒', 16),
        stars: 0,
        streakDays: 0,
        appLanguage: 'English',
        easyMode: 'auto',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      try {
        await setDoc(studentRef, newStudentDoc);
      } catch (writeErr) {
        handleFirestoreError(writeErr, OperationType.CREATE, studentPath);
      }
      studentData = newStudentDoc;
    }

    return {
      id: studentId,
      authUid: uid,
      authProvider: 'google',
      name: sanitizeText(
        (studentData?.name as string) || fallbackName,
        fallbackName,
        80
      ),
      role: 'student',
      email: user.email,
      rollNumber: sanitizeRollNumber(studentData?.rollNumber as string),
      avatar: sanitizeText(studentData?.avatar as string, '🧒', 16),
      schoolId: 'firebase_cloud',
      schoolName: sanitizeText(
        studentData?.schoolName as string,
        'Pathana Shakthi School',
        120
      ),
      grade: sanitizeGrade(studentData?.grade as string),
      createdAt: new Date().toISOString(),
    };
  },

  async fetchGoogleStudentProfile(): Promise<{
    name: string;
    grade: GradeLevel;
    rollNumber: string;
    schoolName: string;
    avatar: string;
    stars: number;
    streakDays: number;
    appLanguage: 'English' | 'Telugu' | 'Hindi';
    easyMode: 'auto' | 'on' | 'off';
  } | null> {
    const user = firebaseAuth?.currentUser;
    if (!user || !firebaseDb) return null;
    const studentId = `student_${user.uid}`;
    const studentPath = `students/${studentId}`;
    try {
      const snap = await getDoc(doc(firebaseDb, 'students', studentId));
      if (!snap.exists()) return null;
      const d = snap.data();
      return {
        name: sanitizeText(d.name as string, 'Student', 80),
        grade: sanitizeGrade(d.grade as string),
        rollNumber: sanitizeRollNumber(d.rollNumber as string),
        schoolName: sanitizeText(d.schoolName as string, 'Pathana Shakthi School', 120),
        avatar: sanitizeText(d.avatar as string, '🧒', 16),
        stars: typeof d.stars === 'number' ? d.stars : 0,
        streakDays: typeof d.streakDays === 'number' ? d.streakDays : 0,
        appLanguage: (d.appLanguage as 'English' | 'Telugu' | 'Hindi') || 'English',
        easyMode: (d.easyMode as 'auto' | 'on' | 'off') || 'auto',
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, studentPath);
    }
  },

  async syncGoogleStudentProfile(
    patch: Partial<{
      name: string;
      grade: GradeLevel;
      rollNumber: string;
      schoolName: string;
      avatar: string;
      stars: number;
      streakDays: number;
      appLanguage: 'English' | 'Telugu' | 'Hindi';
      easyMode: 'auto' | 'on' | 'off';
    }>
  ): Promise<void> {
    const user = firebaseAuth?.currentUser;
    if (!user || !firebaseDb) return;
    const studentId = `student_${user.uid}`;
    const studentPath = `students/${studentId}`;
    const updates: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (patch.name !== undefined) updates.name = sanitizeText(patch.name, 'Student', 80);
    if (patch.grade !== undefined) updates.grade = sanitizeGrade(patch.grade);
    if (patch.rollNumber !== undefined) updates.rollNumber = sanitizeRollNumber(patch.rollNumber);
    if (patch.schoolName !== undefined) updates.schoolName = sanitizeText(patch.schoolName, 'Pathana Shakthi School', 120);
    if (patch.avatar !== undefined) updates.avatar = sanitizeText(patch.avatar, '🧒', 16);
    if (typeof patch.stars === 'number') updates.stars = Math.min(100000, Math.max(0, Math.round(patch.stars)));
    if (typeof patch.streakDays === 'number') updates.streakDays = Math.min(10000, Math.max(0, Math.round(patch.streakDays)));
    if (patch.appLanguage) updates.appLanguage = patch.appLanguage;
    if (patch.easyMode) updates.easyMode = patch.easyMode;

    try {
      await updateDoc(doc(firebaseDb, 'students', studentId), updates);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, studentPath);
    }
  },

  // Students sign in with their class and roll number. The server looks the
  // child up in the class roster and answers with a signed Firebase custom
  // token for that child's own account (uid student_<id>), so the browser
  // never gets to say which student it is.
  async loginStudentByRoll(schoolCode: string, grade: string, rollNumber: string): Promise<UserSession> {
    const auth = requireAuth();
    let response: Response;
    try {
      response = await fetch('/api/auth/student-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ schoolCode, grade, rollNumber }),
      });
    } catch {
      throw new Error('No internet connection. Please check and try again.');
    }
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.token || !data.session) {
      const error = new Error(data.error || 'Could not sign in right now. Please try again.') as Error & { code?: string };
      if (data.code) error.code = data.code;
      throw error;
    }
    if (auth.currentUser) await signOut(auth);
    await signInWithCustomToken(auth, data.token);
    return {
      ...(data.session as UserSession),
      authProvider: 'custom',
    };
  },

  async createFacultyAccount(
    email: string,
    password: string
  ): Promise<string> {
    const auth = requireAuth();

    const credential = await createUserWithEmailAndPassword(
      auth,
      email.trim(),
      password
    );

    return credential.user.uid;
  },

  async logout(): Promise<void> {
    if (firebaseAuth) {
      await signOut(firebaseAuth);
    }
  },
};