import { initializeApp } from 'firebase/app';
import {
  browserLocalPersistence,
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  setPersistence,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  type DocumentReference,
  type DocumentSnapshot,
  getDoc,
  getDocFromServer,
  getFirestore,
} from 'firebase/firestore';
import type { StudentDoc } from '../types/firestore';

export const firebaseConfig = {
  apiKey: 'AIzaSyCMb5yKtxCMjMUinsI158d4S_DspIGHh00',
  authDomain: 'gen-lang-client-0679184565.firebaseapp.com',
  projectId: 'gen-lang-client-0679184565',
  storageBucket: 'gen-lang-client-0679184565.firebasestorage.app',
  messagingSenderId: '1047362074682',
  appId: '1:1047362074682:web:f5eae631451b843e4f5d03',
};

export const FIRESTORE_DATABASE_ID =
  'ai-studio-android-133911ba-02c3-40b3-8a3f-c55a48ad651e';

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, FIRESTORE_DATABASE_ID);

interface FirestoreInternalLike {
  _databaseId?: {
    projectId?: string;
    database?: string;
  };
  type?: string;
}

export function verifyFirestoreInitialization(): {
  initialized: boolean;
  projectId: string | undefined;
  databaseId: string;
  matchesExpected: boolean;
} {
  const internal = db as unknown as FirestoreInternalLike;
  const resolvedProjectId =
    internal._databaseId?.projectId ?? app.options.projectId;
  const resolvedDatabaseId =
    internal._databaseId?.database ?? FIRESTORE_DATABASE_ID;
  const matchesExpected =
    resolvedProjectId === firebaseConfig.projectId &&
    resolvedDatabaseId === FIRESTORE_DATABASE_ID;

  console.groupCollapsed('[Firestore] Initialization Verification');
  console.info('App Name:', app.name);
  console.info('Project ID:', resolvedProjectId);
  console.info('Expected Database ID:', FIRESTORE_DATABASE_ID);
  console.info('Resolved Database ID:', resolvedDatabaseId);
  console.info('Client Type:', internal.type ?? 'firestore');
  if (typeof window !== 'undefined') {
    console.info('Origin:', window.location.origin);
  }
  if (matchesExpected) {
    console.info(
      '[Firestore] Verified: Connected to target Android Firestore instance.'
    );
  } else {
    console.error(
      '[Firestore] MISMATCH: Firestore instance does not match expected Android database!',
      {
        expectedProject: firebaseConfig.projectId,
        resolvedProjectId,
        expectedDatabase: FIRESTORE_DATABASE_ID,
        resolvedDatabaseId,
      }
    );
  }
  console.groupEnd();

  return {
    initialized: Boolean(db),
    projectId: resolvedProjectId,
    databaseId: resolvedDatabaseId,
    matchesExpected,
  };
}

export function logFirestoreError(
  operation: string,
  targetPath: string,
  error: unknown,
  severity: 'warn' | 'error' = 'warn'
): void {
  const errObj = error as {
    code?: string;
    message?: string;
    name?: string;
    customData?: unknown;
  };
  const code = errObj?.code ?? 'unknown';
  const message = errObj?.message ?? String(error);

  let httpEquivalent = 'UNKNOWN';
  if (code === 'permission-denied' || /\b403\b/.test(message)) {
    httpEquivalent = '403 Forbidden (permission-denied)';
  } else if (code === 'not-found' || /\b404\b/.test(message)) {
    httpEquivalent = '404 Not Found (not-found)';
  } else if (code === 'unauthenticated' || /\b401\b/.test(message)) {
    httpEquivalent = '401 Unauthorized (unauthenticated)';
  } else if (code === 'failed-precondition') {
    httpEquivalent = '400/412 Failed Precondition (missing index or rule precondition)';
  } else if (code === 'unavailable') {
    httpEquivalent = '503 Unavailable (network/offline)';
  }

  const logger = severity === 'error' ? console.error : console.warn;
  logger(`[Firestore Diagnostic] ${httpEquivalent}`, {
    operation,
    targetPath,
    databaseId: FIRESTORE_DATABASE_ID,
    projectId: firebaseConfig.projectId,
    authUid: auth.currentUser?.uid ?? null,
    code,
    message,
    customData: errObj?.customData ?? null,
    error,
  });
}

// Run initialization check on module load
verifyFirestoreInitialization();

export interface RegistrationMonitorContext {
  uid: string;
  rawFullName: string;
  databaseId: string;
  projectId: string;
}

export function startRegistrationMonitor(
  uid: string,
  rawFullName: string
): RegistrationMonitorContext {
  const internal = db as unknown as FirestoreInternalLike;
  const resolvedDb = internal._databaseId?.database ?? FIRESTORE_DATABASE_ID;
  const resolvedProject =
    internal._databaseId?.projectId ?? firebaseConfig.projectId;

  console.group('[Registration Monitor] Starting New Student Flow');
  console.info('Auth UID:', uid);
  console.info('Current Firebase Auth UID:', auth.currentUser?.uid ?? null);
  console.info('Target Project:', resolvedProject);
  console.info('Target Firestore Instance:', resolvedDb);
  console.info('Raw Input Name:', rawFullName);
  if (uid !== auth.currentUser?.uid) {
    console.warn('[Registration Monitor] UID mismatch with auth.currentUser!');
  }
  console.groupEnd();

  return {
    uid,
    rawFullName,
    databaseId: resolvedDb,
    projectId: resolvedProject,
  };
}

export function logRegistrationStep(
  step: string,
  details: Record<string, unknown>
): void {
  console.info(`[Registration Monitor] ${step}`, details);
}

export async function getDocFromServerWithOfflineFallback(
  ref: DocumentReference
): Promise<DocumentSnapshot> {
  try {
    return await getDocFromServer(ref);
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code ?? '';
    if (code === 'unavailable') {
      return await getDoc(ref);
    }
    throw err;
  }
}

export async function verifyStudentWriteOnServer(
  uid: string,
  nameKey: string
): Promise<{
  studentExistsOnServer: boolean;
  registryExistsOnServer: boolean;
  studentErrorCode?: string;
  registryErrorCode?: string;
}> {
  const internal = db as unknown as FirestoreInternalLike;
  const resolvedDb = internal._databaseId?.database ?? FIRESTORE_DATABASE_ID;

  console.group('[Registration Monitor] Post-Commit Server Verification');
  console.info('Verifying against Firestore instance:', resolvedDb);

  let studentExistsOnServer = false;
  let registryExistsOnServer = false;
  let studentErrorCode: string | undefined;
  let registryErrorCode: string | undefined;

  try {
    const studentServerSnap = await getDocFromServer(doc(db, 'students', uid));
    studentExistsOnServer = studentServerSnap.exists();
    console.info('students/{uid} exists on server:', studentExistsOnServer, {
      path: `students/${uid}`,
      fromCache: studentServerSnap.metadata.fromCache,
      hasPendingWrites: studentServerSnap.metadata.hasPendingWrites,
      data: studentServerSnap.exists() ? studentServerSnap.data() : null,
      fields: studentServerSnap.exists()
        ? Object.keys(studentServerSnap.data())
        : [],
    });
  } catch (err) {
    studentErrorCode = (err as { code?: string })?.code ?? 'unknown';
    logFirestoreError('getDocFromServer', `students/${uid}`, err);
  }

  try {
    const registryServerSnap = await getDocFromServer(
      doc(db, 'name_registry', nameKey)
    );
    registryExistsOnServer = registryServerSnap.exists();
    console.info(
      'name_registry/{nameKey} exists on server:',
      registryExistsOnServer,
      {
        path: `name_registry/${nameKey}`,
        fromCache: registryServerSnap.metadata.fromCache,
        hasPendingWrites: registryServerSnap.metadata.hasPendingWrites,
        data: registryServerSnap.exists() ? registryServerSnap.data() : null,
      }
    );
  } catch (err) {
    registryErrorCode = (err as { code?: string })?.code ?? 'unknown';
    logFirestoreError('getDocFromServer', `name_registry/${nameKey}`, err);
  }

  console.groupEnd();
  return {
    studentExistsOnServer,
    registryExistsOnServer,
    studentErrorCode,
    registryErrorCode,
  };
}

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

// Ensure persistent login across iOS Safari & Standalone Home Screen launches
void setPersistence(auth, browserLocalPersistence).catch((err) => {
  console.warn('[Auth] Failed to configure browserLocalPersistence:', err);
});

export function isIOSStandalonePWA(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent.toLowerCase();
  const isIOS = /iphone|ipad|ipod/.test(ua);
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true;
  return isIOS && isStandalone;
}

export async function signInWithGoogleIOS(): Promise<User | null> {
  // In iOS standalone mode, popups can be restricted by WebKit; prefer popup first
  // unless known blocked, with automatic fallback to signInWithRedirect.
  try {
    if (isIOSStandalonePWA()) {
      await signInWithRedirect(auth, googleProvider);
      return null;
    }
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code ?? '';
    if (
      code === 'auth/popup-blocked' ||
      code === 'auth/operation-not-supported-in-this-environment'
    ) {
      await signInWithRedirect(auth, googleProvider);
      return null;
    }
    throw err;
  }
}

export async function resolveGoogleRedirect(): Promise<User | null> {
  const result = await getRedirectResult(auth);
  return result?.user ?? null;
}

export async function signOutStudent(): Promise<void> {
  await signOut(auth);
}

export type AccountLookupResult =
  | { state: 'student'; student: StudentDoc }
  | { state: 'admin' }
  | { state: 'unregistered' };

export async function lookupUserAccountState(
  uid: string
): Promise<AccountLookupResult> {
  try {
    const studentSnap = await getDocFromServerWithOfflineFallback(
      doc(db, 'students', uid)
    );
    if (studentSnap.exists()) {
      const data = studentSnap.data() as StudentDoc;
      console.info('[Firestore Student Audit] Loaded existing student document', {
        databaseId: FIRESTORE_DATABASE_ID,
        path: `students/${uid}`,
        fromCache: studentSnap.metadata.fromCache,
        hasPendingWrites: studentSnap.metadata.hasPendingWrites,
        fields: Object.keys(data),
        data,
      });
      return {
        state: 'student',
        student: {
          ...data,
          uid,
        },
      };
    }
  } catch (err) {
    logFirestoreError('getDocFromServer', `students/${uid}`, err);
    throw err;
  }

  try {
    const adminSnap = await getDocFromServerWithOfflineFallback(
      doc(db, 'admins', uid)
    );
    if (adminSnap.exists()) {
      return { state: 'admin' };
    }
  } catch (err) {
    // Expected if Firestore rules restrict reading admins/{uid} for non-admins; still log 403/404 diagnostics
    logFirestoreError('getDocFromServer', `admins/${uid}`, err);
  }

  return { state: 'unregistered' };
}
