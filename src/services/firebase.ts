import { initializeApp, getApps } from 'firebase/app';
import { connectAuthEmulator, getAuth } from 'firebase/auth';
import {
  connectFirestoreEmulator,
  doc,
  getDocFromServer,
  getFirestore,
} from 'firebase/firestore';
import appletFirebaseConfig from '../../firebase-applet-config.json';

interface AppletFirebaseConfig {
  projectId?: string;
  appId?: string;
  apiKey?: string;
  authDomain?: string;
  firestoreDatabaseId?: string;
  storageBucket?: string;
  messagingSenderId?: string;
}

const rawAppletConfig = (appletFirebaseConfig || {}) as AppletFirebaseConfig;
const hasAppletConfig = Boolean(
  rawAppletConfig.apiKey &&
    rawAppletConfig.projectId &&
    rawAppletConfig.appId &&
    rawAppletConfig.projectId !== 'remixed-project-id'
);

const firebaseConfig = hasAppletConfig
  ? {
      apiKey: rawAppletConfig.apiKey!,
      authDomain: rawAppletConfig.authDomain || `${rawAppletConfig.projectId}.firebaseapp.com`,
      projectId: rawAppletConfig.projectId!,
      storageBucket: rawAppletConfig.storageBucket || `${rawAppletConfig.projectId}.firebasestorage.app`,
      messagingSenderId: rawAppletConfig.messagingSenderId || '',
      appId: rawAppletConfig.appId!,
    }
  : {
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId: import.meta.env.VITE_FIREBASE_APP_ID,
    };

const hasClientConfig = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId
);

export const firebaseApp = hasClientConfig
  ? getApps()[0] ?? initializeApp(firebaseConfig)
  : null;

export const firebaseAuth = firebaseApp ? getAuth(firebaseApp) : null;

const firestoreDatabaseId =
  (hasAppletConfig ? rawAppletConfig.firestoreDatabaseId : undefined) ||
  import.meta.env.VITE_FIREBASE_DATABASE_ID;

export const firebaseDb = firebaseApp
  ? firestoreDatabaseId
    ? getFirestore(firebaseApp, firestoreDatabaseId)
    : getFirestore(firebaseApp)
  : null;

// Local testing only (Firebase emulators): set VITE_FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099 at build time.
const authEmulator = import.meta.env.VITE_FIREBASE_AUTH_EMULATOR_HOST;
if (firebaseAuth && authEmulator) {
  connectAuthEmulator(firebaseAuth, `http://${authEmulator}`, { disableWarnings: true });
}

const firestoreEmulator = import.meta.env.VITE_FIREBASE_FIRESTORE_EMULATOR_HOST;
if (firebaseDb && firestoreEmulator) {
  const [host, portStr] = firestoreEmulator.split(':');
  const port = Number(portStr) || 8080;
  connectFirestoreEmulator(firebaseDb, host, port);
}

export const isFirebaseConfigured = hasClientConfig;

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const currentUser = firebaseAuth?.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid,
      email: currentUser?.email,
      emailVerified: currentUser?.emailVerified,
      isAnonymous: currentUser?.isAnonymous,
      tenantId: currentUser?.tenantId,
      providerInfo:
        currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let connectionTested = false;

export async function testConnection(): Promise<void> {
  if (!firebaseDb || connectionTested) return;
  connectionTested = true;
  try {
    await getDocFromServer(doc(firebaseDb, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

if (typeof window !== 'undefined' && firebaseDb) {
  void testConnection();
}
