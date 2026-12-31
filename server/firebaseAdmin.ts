import { getApp, getApps, initializeApp, applicationDefault, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import appletFirebaseConfig from '../firebase-applet-config.json';

interface AppletFirebaseConfig {
  projectId?: string;
  firestoreDatabaseId?: string;
}

const PLACEHOLDER_VALUES = new Set([
  'my_firebase_project_id',
  'remixed-project-id',
  'remixed-firestore-database-id',
  'your-project-id',
  'your_project_id',
  'placeholder',
]);

export function isPlaceholderFirebaseValue(value?: string | null): boolean {
  const trimmed = String(value ?? '').trim();
  if (!trimmed) return true;
  const lower = trimmed.toLowerCase();
  return (
    PLACEHOLDER_VALUES.has(lower) ||
    lower.startsWith('my_firebase_') ||
    lower.startsWith('your-') ||
    lower.startsWith('remixed-')
  );
}

function nonPlaceholder(value?: string | null): string | undefined {
  const trimmed = String(value ?? '').trim();
  return trimmed && !isPlaceholderFirebaseValue(trimmed) ? trimmed : undefined;
}

export interface ResolvedFirebaseAdminConfig {
  configured: boolean;
  projectId?: string;
  databaseId?: string;
  serviceAccount?: Record<string, any>;
}

export function resolveFirebaseAdminConfig(
  env: Record<string, string | undefined> = process.env,
  appletConfig: AppletFirebaseConfig = (appletFirebaseConfig || {}) as AppletFirebaseConfig,
): ResolvedFirebaseAdminConfig {
  const rawServiceAccount = String(env.FIREBASE_SERVICE_ACCOUNT_JSON ?? '').trim();
  let serviceAccount: Record<string, any> | undefined;
  if (rawServiceAccount) {
    try {
      const parsed = JSON.parse(rawServiceAccount);
      if (parsed && typeof parsed === 'object') {
        serviceAccount = parsed;
      }
    } catch {
      serviceAccount = undefined;
    }
  }

  const projectId =
    nonPlaceholder(serviceAccount?.project_id) ||
    nonPlaceholder(env.FIREBASE_PROJECT_ID) ||
    nonPlaceholder(appletConfig?.projectId);

  const rawDatabaseId =
    nonPlaceholder(env.FIREBASE_DATABASE_ID) ||
    nonPlaceholder(appletConfig?.firestoreDatabaseId);
  const databaseId =
    rawDatabaseId && rawDatabaseId !== '(default)' ? rawDatabaseId : undefined;

  const configured = Boolean(
    projectId || nonPlaceholder(env.GOOGLE_APPLICATION_CREDENTIALS) || serviceAccount,
  );

  return {
    configured,
    projectId,
    databaseId,
    serviceAccount,
  };
}

let settingsApplied = false;

export function isFirebaseAdminConfigured(): boolean {
  return resolveFirebaseAdminConfig().configured;
}

export function getFirebaseAdmin() {
  const { configured, projectId, databaseId, serviceAccount } = resolveFirebaseAdminConfig();
  if (!configured) {
    throw new Error(
      'Firebase Admin is not configured. Set FIREBASE_PROJECT_ID and GOOGLE_APPLICATION_CREDENTIALS (or FIREBASE_SERVICE_ACCOUNT_JSON).',
    );
  }

  const app = getApps().length
    ? getApp()
    : initializeApp({
        credential: serviceAccount ? cert(serviceAccount) : applicationDefault(),
        ...(projectId ? { projectId } : {}),
      });

  const db = databaseId ? getFirestore(app, databaseId) : getFirestore(app);

  if (!settingsApplied) {
    try {
      // AI-generated shapes carry optional fields; an absent one must not
      // make a whole Firestore write fail ("Cannot use undefined").
      db.settings({ ignoreUndefinedProperties: true });
    } catch {
      // Settings may already have been applied if Firestore was initialized earlier.
    }
    settingsApplied = true;
  }

  return {
    auth: getAuth(app),
    db,
  };
}

