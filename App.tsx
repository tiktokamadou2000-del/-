import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { AdminNoticeScreen } from './components/AdminNoticeScreen';
import { DisabledAccountScreen } from './components/DisabledAccountScreen';
import { LoginScreen } from './components/LoginScreen';
import { OfflineIndicator } from './components/PWAInstallPrompt';
import { RegisterNameScreen } from './components/RegisterNameScreen';
import { StudentDashboard } from './components/StudentDashboard';
import { AppProvider, useApp } from './contexts/AppContext';
import {
  auth,
  db,
  logFirestoreError,
  lookupUserAccountState,
  resolveGoogleRedirect,
} from './lib/firebase';
import { isStudentDisabled } from './lib/studentStats';
import type { StudentDoc } from './types/firestore';

type AuthGateState =
  | { status: 'loading' }
  | { status: 'logged_out' }
  | { status: 'admin'; user: User }
  | { status: 'unregistered'; user: User }
  | { status: 'student'; user: User; student: StudentDoc };

const AppRouter: React.FC = () => {
  const { t } = useApp();
  const [gate, setGate] = useState<AuthGateState>({ status: 'loading' });
  const [authError, setAuthError] = useState<string | null>(null);

  const refreshAccountState = useCallback(async (user: User) => {
    try {
      const lookup = await lookupUserAccountState(user.uid);
      if (lookup.state === 'student') {
        setGate({ status: 'student', user, student: lookup.student });
      } else if (lookup.state === 'admin') {
        setGate({ status: 'admin', user });
      } else {
        setGate({ status: 'unregistered', user });
      }
    } catch {
      setGate({ status: 'unregistered', user });
    }
  }, []);

  useEffect(() => {
    // Handle Google redirect result (used on iOS standalone PWA)
    void resolveGoogleRedirect().catch((err: unknown) => {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/unauthorized-domain') {
        const host =
          typeof window !== 'undefined' ? window.location.hostname : '';
        setAuthError(
          host
            ? `${t.authUnauthorizedDomain} (${host})`
            : t.authUnauthorizedDomain
        );
      } else if (code) {
        setAuthError(t.authErrorGeneric);
      }
    });

    let unsubStudentDoc: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      if (unsubStudentDoc) {
        unsubStudentDoc();
        unsubStudentDoc = null;
      }

      if (!user) {
        setGate({ status: 'logged_out' });
        return;
      }

      setGate({ status: 'loading' });
      await refreshAccountState(user);

      // Keep student status (active/disabled) and name synced in real time,
      // ignoring optimistic local pending writes until confirmed by Firestore server
      unsubStudentDoc = onSnapshot(
        doc(db, 'students', user.uid),
        (snap) => {
          if (snap.exists() && !snap.metadata.hasPendingWrites) {
            setGate({
              status: 'student',
              user,
              student: {
                ...(snap.data() as StudentDoc),
                uid: user.uid,
              },
            });
          }
        },
        (err) => {
          logFirestoreError('onSnapshot', `students/${user.uid}`, err);
        }
      );
    });

    return () => {
      unsubAuth();
      if (unsubStudentDoc) unsubStudentDoc();
    };
  }, [refreshAccountState, t.authErrorGeneric, t.authUnauthorizedDomain]);

  if (gate.status === 'loading') {
    return (
      <div className="min-h-dvh bg-[#F8FAF9] dark:bg-[#0B1412] flex flex-col items-center justify-center p-6">
        <div className="w-16 h-16 rounded-2xl bg-white p-2 border border-[#E2EAE6] dark:border-slate-800 shadow-sm mb-4">
          <img
            src={`${import.meta.env.BASE_URL}brand-logo.png`}
            alt={t.appTitle}
            className="w-full h-full object-contain rounded-xl"
          />
        </div>
        <div className="w-6 h-6 rounded-full border-2 border-[#0F766E] dark:border-[#5EEAD4] border-t-transparent animate-spin mb-3" />
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
          {t.loadingAccount}
        </p>
      </div>
    );
  }

  if (gate.status === 'logged_out') {
    return <LoginScreen externalError={authError} />;
  }

  if (gate.status === 'admin') {
    return <AdminNoticeScreen email={gate.user.email} />;
  }

  if (gate.status === 'unregistered') {
    return (
      <RegisterNameScreen
        uid={gate.user.uid}
        initialDisplayName={gate.user.displayName}
        onRegistered={() => void refreshAccountState(gate.user)}
      />
    );
  }

  if (isStudentDisabled(gate.student)) {
    return (
      <DisabledAccountScreen
        studentName={gate.student.fullName}
        onRecheck={() => refreshAccountState(gate.user)}
      />
    );
  }

  return <StudentDashboard student={gate.student} uid={gate.user.uid} />;
};

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
      <OfflineIndicator />
    </AppProvider>
  );
}
