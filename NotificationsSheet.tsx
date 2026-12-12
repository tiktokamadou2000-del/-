import React, { useState } from 'react';
import { Bell, CheckCheck, ShieldAlert, ShieldCheck, X } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { buildLocalizedNotification } from '../lib/i18n';
import type { StudentNotificationDoc } from '../types/firestore';

interface NotificationsSheetProps {
  open: boolean;
  onClose: () => void;
  notifications: StudentNotificationDoc[];
  unreadCount: number;
  onMarkAllRead: () => Promise<void>;
}

export const NotificationsSheet: React.FC<NotificationsSheetProps> = ({
  open,
  onClose,
  notifications,
  unreadCount,
  onMarkAllRead,
}) => {
  const { language, t } = useApp();
  const [marking, setMarking] = useState(false);

  if (!open) return null;

  const handleMarkAll = async () => {
    setMarking(true);
    try {
      await onMarkAllRead();
    } finally {
      setMarking(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.notificationsTitle}
        className="w-full sm:max-w-lg max-h-[85dvh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#111D1A] border-t sm:border border-[#E2EAE6] dark:border-slate-800 shadow-2xl overflow-hidden pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full mx-auto mt-3 sm:hidden" />

        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[#E2EAE6] dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <Bell className="w-5 h-5 text-[#0F766E] dark:text-[#5EEAD4]" />
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
              {t.notificationsTitle}
            </h2>
            {unreadCount > 0 && (
              <span className="tabular-nums text-xs font-semibold text-[#B91C1C] dark:text-red-400">
                ({unreadCount})
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAll}
                disabled={marking}
                className="min-h-[44px] px-3 rounded-xl text-xs font-semibold text-[#0F766E] dark:text-[#5EEAD4] hover:bg-[#0F766E]/10 dark:hover:bg-[#5EEAD4]/10 flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <CheckCheck className="w-4 h-4 shrink-0" />
                <span>{marking ? t.markingRead : t.markAllRead}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={t.close}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Notification List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {notifications.length === 0 ? (
            <div className="py-12 text-center">
              <div className="w-14 h-14 rounded-2xl bg-[#F8FAF9] dark:bg-[#0B1412] border border-[#E2EAE6] dark:border-slate-800 flex items-center justify-center mx-auto mb-3 text-slate-400">
                <Bell className="w-6 h-6" />
              </div>
              <p className="font-display text-base font-bold text-slate-800 dark:text-slate-200">
                {t.noNotificationsTitle}
              </p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
                {t.noNotificationsBody}
              </p>
            </div>
          ) : (
            notifications.map((notif) => {
              const built = buildLocalizedNotification(notif, language);
              const isRead = Boolean(notif.readByStudent);

              return (
                <div
                  key={notif.id}
                  className={`rounded-2xl border p-4 transition-colors ${
                    isRead
                      ? 'bg-[#F8FAF9] dark:bg-[#0B1412] border-[#E2EAE6] dark:border-slate-800'
                      : 'bg-[#0F766E]/5 dark:bg-[#5EEAD4]/5 border-[#0F766E]/25 dark:border-[#5EEAD4]/30'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        built.isCompliant
                          ? 'bg-[#047857]/10 dark:bg-[#5EEAD4]/15 text-[#047857] dark:text-[#5EEAD4]'
                          : 'bg-[#D97706]/10 dark:bg-[#FBBF24]/15 text-[#D97706] dark:text-[#FBBF24]'
                      }`}
                    >
                      {built.isCompliant ? (
                        <ShieldCheck className="w-5 h-5" />
                      ) : (
                        <ShieldAlert className="w-5 h-5" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                          {built.title}
                        </h3>
                        <span
                          className={`text-xs font-semibold shrink-0 ${
                            isRead
                              ? 'text-slate-400 dark:text-slate-500'
                              : 'text-[#0F766E] dark:text-[#5EEAD4]'
                          }`}
                        >
                          {isRead ? t.notifReadBadge : t.notifUnreadBadge}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {built.body}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
