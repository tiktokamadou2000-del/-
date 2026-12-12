import React, { useState } from 'react';
import { Check, Globe, IdCard, LogOut, UserPlus } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { signOutStudent } from '../lib/firebase';
import {
  registerStudentWithUniqueName,
  validateFullName,
} from '../lib/nameUtils';

interface RegisterNameScreenProps {
  uid: string;
  initialDisplayName?: string | null;
  onRegistered: () => void;
}

export const RegisterNameScreen: React.FC<RegisterNameScreenProps> = ({
  uid,
  initialDisplayName,
  onRegistered,
}) => {
  const { language, setLanguage, t } = useApp();
  const [fullName, setFullName] = useState(initialDisplayName ?? '');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);

  const validation = validateFullName(fullName);

  const getValidationErrorMessage = () => {
    if (!validation.errorKey) return null;
    switch (validation.errorKey) {
      case 'tooShort':
        return t.nameErrorShort;
      case 'tooLong':
        return t.nameErrorLong;
      case 'needTwoWords':
        return t.nameErrorWords;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    setSubmitError(null);

    if (!validation.valid) return;

    setSubmitting(true);
    try {
      await registerStudentWithUniqueName(uid, fullName);
      onRegistered();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      const code = (err as { code?: string })?.code ?? '';
      if (msg === 'NAME_EXHAUSTED') {
        setSubmitError(t.nameErrorExhausted);
      } else if (msg.startsWith('SERVER_CONFIRMATION_FAILED:')) {
        setSubmitError(
          code ? `${t.nameErrorServerVerify} (${code})` : t.nameErrorServerVerify
        );
      } else if (msg.startsWith('REGISTRY_READ:')) {
        setSubmitError(`${t.nameErrorSave} (name_registry: ${code})`);
      } else if (msg.startsWith('BATCH_COMMIT:')) {
        setSubmitError(`${t.nameErrorSave} (students/batch-v4: ${code})`);
      } else if (code) {
        setSubmitError(`${t.nameErrorSave} (${code})`);
      } else {
        setSubmitError(t.nameErrorSave);
      }
      setSubmitting(false);
    }
  };

  const inlineError = touched ? getValidationErrorMessage() : null;

  return (
    <div className="min-h-dvh bg-[#F8FAF9] dark:bg-[#0B1412] px-4 py-8 pt-safe pb-safe flex items-center justify-center">
      <div className="w-full max-w-lg space-y-5">
        {/* Header Icon & Title */}
        <div className="text-center">
          <div className="w-16 h-16 rounded-full bg-[#0F766E]/10 dark:bg-[#5EEAD4]/15 text-[#0F766E] dark:text-[#5EEAD4] flex items-center justify-center mx-auto mb-4">
            <UserPlus className="w-7 h-7" />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
            {t.registerTitle}
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-md mx-auto">
            {t.registerSubtitle}
          </p>
        </div>

        {/* Language Selector Card */}
        <div className="rounded-2xl bg-white dark:bg-[#111D1A] border border-[#E2EAE6] dark:border-slate-800 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-200 mb-3">
            <Globe className="w-4 h-4 text-[#0F766E] dark:text-[#5EEAD4]" />
            <span>{t.chooseLanguageLabel}</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setLanguage('ar')}
              className={`min-h-[48px] rounded-xl px-4 py-2.5 text-sm font-semibold flex items-center justify-center gap-2 border transition-colors ${
                language === 'ar'
                  ? 'bg-[#0F766E]/10 dark:bg-[#5EEAD4]/15 border-[#0F766E]/30 dark:border-[#5EEAD4]/40 text-[#0F766E] dark:text-[#5EEAD4]'
                  : 'bg-[#F8FAF9] dark:bg-[#0B1412] border-[#E2EAE6] dark:border-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {language === 'ar' && <Check className="w-4 h-4 shrink-0" />}
              <span>العربية</span>
            </button>
            <button
              type="button"
              onClick={() => setLanguage('fr')}
              className={`min-h-[48px] rounded-xl px-4 py-2.5 text-sm font-semibold flex items-center justify-center gap-2 border transition-colors ${
                language === 'fr'
                  ? 'bg-[#0F766E]/10 dark:bg-[#5EEAD4]/15 border-[#0F766E]/30 dark:border-[#5EEAD4]/40 text-[#0F766E] dark:text-[#5EEAD4]'
                  : 'bg-[#F8FAF9] dark:bg-[#0B1412] border-[#E2EAE6] dark:border-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {language === 'fr' && <Check className="w-4 h-4 shrink-0" />}
              <span>Français</span>
            </button>
          </div>
        </div>

        {/* Name Form Card */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-white dark:bg-[#111D1A] border border-[#E2EAE6] dark:border-slate-800 p-5 space-y-4"
        >
          <div>
            <label
              htmlFor="student-full-name"
              className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2"
            >
              {t.fullNameLabel}
            </label>
            <div className="relative">
              <IdCard className="w-5 h-5 text-slate-400 dark:text-slate-500 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
              <input
                id="student-full-name"
                type="text"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (!touched) setTouched(true);
                }}
                placeholder={t.fullNamePlaceholder}
                maxLength={100}
                autoComplete="name"
                className="w-full min-h-[52px] rounded-xl border border-[#E2EAE6] dark:border-slate-700 bg-[#F8FAF9] dark:bg-[#0B1412] ps-11 pe-4 py-3 text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F766E] dark:focus:ring-[#5EEAD4]"
              />
            </div>

            {/* Clean unboxed helper metadata */}
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{t.nameHelperPrefix}</span>
              <span className="tabular-nums font-medium text-[#0F766E] dark:text-[#5EEAD4]">
                {t.wordsLabel}: {validation.wordCount} · {t.charsLabel}: {validation.length}/100
              </span>
            </div>
          </div>

          {(inlineError || submitError) && (
            <div
              role="alert"
              className="rounded-xl border border-[#B91C1C]/30 bg-[#B91C1C]/10 dark:bg-[#B91C1C]/20 px-4 py-3 text-sm text-[#B91C1C] dark:text-red-300"
            >
              {submitError || inlineError}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || !validation.valid}
            className="w-full min-h-[52px] rounded-xl bg-[#0F766E] hover:bg-[#047857] dark:bg-[#5EEAD4] dark:hover:bg-[#2DD4BF] text-white dark:text-[#0B1412] font-display font-bold text-base px-6 py-3 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? t.creatingAccount : t.createAccountBtn}
          </button>
        </form>

        {/* Sign Out */}
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => void signOutStudent()}
            className="min-h-[44px] px-5 py-2 rounded-xl text-sm font-semibold text-[#0F766E] dark:text-[#5EEAD4] hover:bg-[#0F766E]/10 dark:hover:bg-[#5EEAD4]/10 flex items-center gap-2 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>{t.signOut}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
