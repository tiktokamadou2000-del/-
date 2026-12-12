import React, { useState } from 'react';
import { Check, Globe, Lock, Moon, ShieldCheck, Sun } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { signInWithGoogleIOS } from '../lib/firebase';
import { PWAInstallPrompt } from './PWAInstallPrompt';

interface LoginScreenProps {
  externalError?: string | null;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ externalError }) => {
  const { language, setLanguage, theme, toggleTheme, t } = useApp();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      await signInWithGoogleIOS();
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setError(null);
      } else if (code === 'auth/unauthorized-domain') {
        const host =
          typeof window !== 'undefined' ? window.location.hostname : '';
        setError(host ? `${t.authUnauthorizedDomain} (${host})` : t.authUnauthorizedDomain);
      } else {
        setError(t.authErrorGeneric);
      }
      setLoading(false);
    }
  };

  const activeError = error || externalError;

  return (
    <div className="min-h-dvh bg-gradient-to-b from-[#DDE4E1] via-[#F8FAF9] to-[#F8FAF9] dark:from-[#0E1B18] dark:via-[#0B1412] dark:to-[#0B1412] px-4 py-6 pt-safe pb-safe flex flex-col">
      {/* Top utility bar */}
      <div className="w-full max-w-5xl mx-auto flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? t.lightMode : t.darkMode}
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-white/90 dark:bg-[#111D1A]/90 border border-[#E2EAE6] dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 transition-colors"
        >
          {theme === 'dark' ? <Sun className="w-5 h-5 text-[#FBBF24]" /> : <Moon className="w-5 h-5" />}
        </button>
      </div>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto flex py-4">
        <div className="my-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Identity Hero Column */}
          <div className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-start">
            <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl bg-white p-2.5 shadow-md border border-[#E2EAE6] dark:border-slate-800 flex items-center justify-center mb-6">
              <img
                src={`${import.meta.env.BASE_URL}brand-logo.png`}
                alt={t.appSubtitleBrand}
                className="w-full h-full object-contain rounded-2xl"
              />
            </div>

            <p className="text-xs font-semibold text-[#0F766E] dark:text-[#5EEAD4] tracking-wide mb-2">
              {t.appSubtitleBrand}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-slate-50 leading-tight text-balance">
              {t.appTitle}
            </h1>
            <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-md">
              {t.loginTagline}
            </p>
          </div>

          {/* Auth & Controls Column */}
          <div className="lg:col-span-6 w-full max-w-md mx-auto space-y-4">
            {/* Language Switcher Card */}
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
                      : 'bg-[#F8FAF9] dark:bg-[#0B1412] border-[#E2EAE6] dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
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
                      : 'bg-[#F8FAF9] dark:bg-[#0B1412] border-[#E2EAE6] dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                  }`}
                >
                  {language === 'fr' && <Check className="w-4 h-4 shrink-0" />}
                  <span>Français</span>
                </button>
              </div>
            </div>

            {/* Security Assurances Card */}
            <div className="rounded-2xl bg-white dark:bg-[#111D1A] border border-[#E2EAE6] dark:border-slate-800 p-4 space-y-3.5">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#0F766E]/10 dark:bg-[#5EEAD4]/10 text-[#0F766E] dark:text-[#5EEAD4] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed pt-0.5">
                  {t.feature1}
                </p>
              </div>
              <div className="h-px bg-[#E2EAE6] dark:bg-slate-800" />
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#0F766E]/10 dark:bg-[#5EEAD4]/10 text-[#0F766E] dark:text-[#5EEAD4] flex items-center justify-center shrink-0">
                  <Lock className="w-5 h-5" />
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed pt-0.5">
                  {t.feature2}
                </p>
              </div>
            </div>

            {/* Error Alert */}
            {activeError && (
              <div
                role="alert"
                className="rounded-xl border border-[#B91C1C]/30 bg-[#B91C1C]/10 dark:bg-[#B91C1C]/20 px-4 py-3 text-sm text-[#B91C1C] dark:text-red-300"
              >
                {activeError}
              </div>
            )}

            {/* Primary Google Sign-In CTA */}
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full min-h-[52px] rounded-2xl bg-[#0F766E] hover:bg-[#047857] dark:bg-[#5EEAD4] dark:hover:bg-[#2DD4BF] text-white dark:text-[#0B1412] font-display font-bold text-base px-6 py-3 shadow-sm active:scale-[0.99] transition-all flex items-center justify-center gap-3 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
                />
              </svg>
              <span>{loading ? t.signingIn : t.signInGoogle}</span>
            </button>

            <p className="text-center text-xs text-slate-500 dark:text-slate-400">
              {t.loginFooterNote}
            </p>

            {/* iOS Safari Install Prompt */}
            <PWAInstallPrompt />
          </div>
        </div>
      </main>
    </div>
  );
};
