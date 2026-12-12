import React from 'react';
import { LogOut, Smartphone } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { signOutStudent } from '../lib/firebase';

export const AdminNoticeScreen: React.FC<{ email?: string | null }> = ({
  email,
}) => {
  const { t } = useApp();

  return (
    <div className="min-h-dvh bg-[#F8FAF9] dark:bg-[#0B1412] px-4 py-8 pt-safe pb-safe flex items-center justify-center">
      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#111D1A] border border-[#E2EAE6] dark:border-slate-800 p-6 sm:p-8 text-center">
        <div className="w-16 h-16 rounded-2xl bg-[#D97706]/10 dark:bg-[#FBBF24]/15 text-[#D97706] dark:text-[#FBBF24] flex items-center justify-center mx-auto mb-5">
          <Smartphone className="w-8 h-8" />
        </div>

        <h1 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
          {t.adminNoticeTitle}
        </h1>

        {email && (
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400" dir="ltr">
            {email}
          </p>
        )}

        <p className="mt-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {t.adminNoticeBody}
        </p>

        <button
          type="button"
          onClick={() => void signOutStudent()}
          className="mt-6 w-full min-h-[48px] rounded-xl bg-[#0F766E] hover:bg-[#047857] dark:bg-[#5EEAD4] dark:text-[#0B1412] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>{t.signOut}</span>
        </button>
      </div>
    </div>
  );
};
