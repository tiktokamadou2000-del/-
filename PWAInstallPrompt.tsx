import React, { useState } from 'react';
import { Download, PlusSquare, Share, Smartphone, WifiOff, X } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  const { t } = useApp();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 inset-x-4 sm:inset-x-auto sm:start-4 z-50 flex items-center gap-2.5 rounded-xl bg-[#D97706] px-4 py-2.5 text-xs font-medium text-white shadow-lg"
    >
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>{t.offlineBanner}</span>
    </div>
  );
};

interface PWAInstallPromptProps {
  compact?: boolean;
}

export const PWAInstallPrompt: React.FC<PWAInstallPromptProps> = ({
  compact = false,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { t } = useApp();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  // Compact header button for Dashboard when installable or on iOS
  if (compact) {
    if (!isInstallable && !isIOS) return null;

    return (
      <>
        <button
          type="button"
          onClick={() => (isInstallable ? void install() : setShowIOSGuide(true))}
          aria-label={isInstallable ? t.installAndroidBtn : t.installAppBtn}
          className="min-h-[44px] min-w-[44px] flex items-center justify-center gap-1.5 rounded-xl border border-[#E2EAE6] dark:border-slate-700 bg-white dark:bg-[#111D1A] px-3 text-xs font-medium text-[#0F766E] dark:text-[#5EEAD4] hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline">
            {isInstallable ? t.installAndroidBtn : t.installAppBtn}
          </span>
        </button>

        {showIOSGuide && <IOSInstallModal onClose={() => setShowIOSGuide(false)} />}
      </>
    );
  }

  // Full inline card for Login screen (visible on iOS Safari or installable browsers)
  return (
    <>
      <div className="rounded-2xl border border-[#E2EAE6] dark:border-slate-800 bg-white dark:bg-[#111D1A] p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-[#0F766E]/10 dark:bg-[#5EEAD4]/10 flex items-center justify-center shrink-0 text-[#0F766E] dark:text-[#5EEAD4]">
              <Smartphone className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                {t.installAppTitle}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                {t.iosStep1.replace('1. ', '')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => (isInstallable ? void install() : setShowIOSGuide(true))}
            className="w-full sm:w-auto min-h-[48px] px-4 py-2 rounded-xl bg-[#0F766E]/10 dark:bg-[#5EEAD4]/15 text-[#0F766E] dark:text-[#5EEAD4] text-xs font-semibold hover:bg-[#0F766E]/20 dark:hover:bg-[#5EEAD4]/25 transition-colors whitespace-nowrap shrink-0"
          >
            {isInstallable ? t.installAndroidBtn : t.installAppBtn}
          </button>
        </div>
      </div>

      {showIOSGuide && <IOSInstallModal onClose={() => setShowIOSGuide(false)} />}
    </>
  );
};

const IOSInstallModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { t } = useApp();

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#111D1A] border-t sm:border border-[#E2EAE6] dark:border-slate-800 p-6 pb-safe shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <img
              src={`${import.meta.env.BASE_URL}apple-touch-icon.png`}
              alt={t.appTitle}
              className="w-11 h-11 rounded-xl border border-[#E2EAE6] dark:border-slate-700 object-cover"
            />
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
              {t.iosGuideTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
          <div className="flex items-start gap-3 p-3 rounded-xl bg-[#F8FAF9] dark:bg-[#0B1412] border border-[#E2EAE6] dark:border-slate-800">
            <Share className="w-5 h-5 text-[#0F766E] dark:text-[#5EEAD4] shrink-0 mt-0.5" />
            <p className="leading-relaxed">{t.iosStep1}</p>
          </div>
          <div className="flex items-start gap-3 p-3 rounded-xl bg-[#F8FAF9] dark:bg-[#0B1412] border border-[#E2EAE6] dark:border-slate-800">
            <PlusSquare className="w-5 h-5 text-[#0F766E] dark:text-[#5EEAD4] shrink-0 mt-0.5" />
            <p className="leading-relaxed">{t.iosStep2}</p>
          </div>
          <div className="flex items-start gap-3 p-3 rounded-xl bg-[#F8FAF9] dark:bg-[#0B1412] border border-[#E2EAE6] dark:border-slate-800">
            <Download className="w-5 h-5 text-[#0F766E] dark:text-[#5EEAD4] shrink-0 mt-0.5" />
            <p className="leading-relaxed">{t.iosStep3}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full min-h-[48px] rounded-xl bg-[#0F766E] hover:bg-[#047857] dark:bg-[#5EEAD4] dark:text-[#0B1412] text-white font-semibold text-sm transition-colors"
        >
          {t.close}
        </button>
      </div>
    </div>
  );
};
