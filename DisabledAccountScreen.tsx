import React, { useState } from 'react';
import { LogOut, RefreshCw, ShieldAlert } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { signOutStudent } from '../lib/firebase';

interface DisabledAccountScreenProps {
  studentName: string;
  onRecheck: () => Promise<void>;
}

export const DisabledAccountScreen: React.FC<DisabledAccountScreenProps> = ({
  studentName,
  onRecheck,
}) => {
  const { t } = useApp();
  const [checking, setChecking] = useState(false);

  const handleRecheck = async () => {
    setChecking(true);
    try {
      await onRecheck();
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="min-h-dvh bg-[#F8FAF9] dark:bg-[#0B1412] px-4 py-8 pt-safe pb-safe flex items-center justify-center">
      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#111D1A] border border-[#E2EAE6] dark:border-slate-800 p-6 sm:p-8 text-center">
        <div className="w-16 h-16 rounded-2xl bg-[#B91C1C]/10 dark:bg-[#B91C1C]/20 text-[#B91C1C] dark:text-red-400 flex items-center justify-center mx-auto mb-5">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <h1 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
          {t.disabledTitle}
        </h1>

        <p className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
          {studentName}
        </p>

        <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {t.disabledBody}
        </p>

        <div className="mt-6 space-y-3">
          <button
            type="button"
            onClick={handleRecheck}
            disabled={checking}
            className="w-full min-h-[48px] rounded-xl bg-[#0F766E] hover:bg-[#047857] dark:bg-[#5EEAD4] dark:text-[#0B1412] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 ${checking ? 'animate-spin' : ''}`} />
            <span>{checking ? t.checkingStatus : t.recheckStatusBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => void signOutStudent()}
            className="w-full min-h-[48px] rounded-xl border border-[#E2EAE6] dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>{t.signOut}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
