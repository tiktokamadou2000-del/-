import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Award,
  Bell,
  Calendar,
  CheckCircle2,
  Globe,
  LogOut,
  Moon,
  Sun,
  User,
  Wallet,
  XCircle,
} from 'lucide-react';
import {
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { useApp } from '../contexts/AppContext';
import { db, logFirestoreError, signOutStudent } from '../lib/firebase';
import { formatAmountFCFA, getTierLabel } from '../lib/i18n';
import {
  computeStudentStats,
  mergeWeeksAndContributions,
  toTimestampMillis,
} from '../lib/studentStats';
import type {
  ClassSummaryDoc,
  ContributionDoc,
  StudentDoc,
  StudentNotificationDoc,
  WeekDoc,
} from '../types/firestore';
import { NotificationsSheet } from './NotificationsSheet';
import { PWAInstallPrompt } from './PWAInstallPrompt';

interface StudentDashboardProps {
  student: StudentDoc;
  uid: string;
}

type WeekFilter = 'all' | 'contributed' | 'missed';

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  student,
  uid: authUid,
}) => {
  const { language, toggleLanguage, theme, toggleTheme, t } = useApp();

  const [classSummary, setClassSummary] = useState<ClassSummaryDoc | null>(null);
  const [weeks, setWeeks] = useState<WeekDoc[]>([]);
  const [contributions, setContributions] = useState<ContributionDoc[]>([]);
  const [notifications, setNotifications] = useState<StudentNotificationDoc[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [filter, setFilter] = useState<WeekFilter>('all');
  const [notifOpen, setNotifOpen] = useState(false);

  const effectiveUid = authUid || student.uid;

  useEffect(() => {
    if (!effectiveUid) {
      setLoadingData(false);
      return;
    }

    const unsubSummary = onSnapshot(
      doc(db, 'classroom_summary', 'main'),
      (snap) => {
        if (snap.exists()) {
          setClassSummary(snap.data() as ClassSummaryDoc);
        } else {
          setClassSummary(null);
        }
      },
      (err) => {
        logFirestoreError('onSnapshot', 'classroom_summary/main', err);
        setClassSummary(null);
      }
    );

    const unsubWeeks = onSnapshot(
      collection(db, 'weeks'),
      (snap) => {
        const list: WeekDoc[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<WeekDoc, 'id'>),
        }));
        setWeeks(list);
      },
      (err) => {
        logFirestoreError('onSnapshot', 'weeks', err);
        setWeeks([]);
      }
    );

    const unsubContributions = onSnapshot(
      query(
        collection(db, 'contributions'),
        where('studentId', '==', effectiveUid)
      ),
      (snap) => {
        const list: ContributionDoc[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ContributionDoc, 'id'>),
        }));
        setContributions(list);
        setLoadingData(false);
      },
      (err) => {
        logFirestoreError(
          'onSnapshot',
          `contributions(studentId==${effectiveUid})`,
          err
        );
        setLoadingData(false);
      }
    );

    const unsubNotifications = onSnapshot(
      query(
        collection(db, 'student_notifications'),
        where('studentId', '==', effectiveUid)
      ),
      (snap) => {
        const list: StudentNotificationDoc[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<StudentNotificationDoc, 'id'>),
        }));
        list.sort((a, b) => {
          return (
            (toTimestampMillis(b.updatedAt) || toTimestampMillis(b.createdAt)) -
            (toTimestampMillis(a.updatedAt) || toTimestampMillis(a.createdAt))
          );
        });
        setNotifications(list);
      },
      (err) => {
        logFirestoreError(
          'onSnapshot',
          `student_notifications(studentId==${effectiveUid})`,
          err
        );
        setNotifications([]);
      }
    );

    return () => {
      unsubSummary();
      unsubWeeks();
      unsubContributions();
      unsubNotifications();
    };
  }, [effectiveUid]);

  const defaultWeeklyAmount = Number(classSummary?.defaultWeeklyAmount ?? 0);

  const mergedRecords = useMemo(
    () => mergeWeeksAndContributions(weeks, contributions, defaultWeeklyAmount),
    [weeks, contributions, defaultWeeklyAmount]
  );

  const stats = useMemo(
    () => computeStudentStats(student, mergedRecords),
    [student, mergedRecords]
  );

  const filteredRecords = useMemo(() => {
    if (filter === 'contributed') {
      return mergedRecords.filter((r) => r.contributed);
    }
    if (filter === 'missed') {
      return mergedRecords.filter((r) => !r.contributed);
    }
    return mergedRecords;
  }, [mergedRecords, filter]);

  const unreadNotifications = useMemo(
    () => notifications.filter((n) => !n.readByStudent),
    [notifications]
  );

  const markStudentNotificationsAsRead = useCallback(async () => {
    if (!effectiveUid) return;
    const unread = notifications.filter(
      (n) =>
        n.studentId === effectiveUid && (!n.readByStudent || !n.deviceNotified)
    );
    if (unread.length === 0) return;

    const batch = writeBatch(db);
    for (const item of unread) {
      batch.update(doc(db, 'student_notifications', item.id), {
        deviceNotified: true,
        readByStudent: true,
        updatedAt: serverTimestamp(),
      });
    }
    try {
      await batch.commit();
    } catch (err) {
      logFirestoreError(
        'writeBatch.commit',
        `student_notifications(studentId==${effectiveUid})`,
        err
      );
      throw err;
    }
  }, [notifications, effectiveUid]);

  const handleOpenNotifications = () => {
    setNotifOpen(true);
    void markStudentNotificationsAsRead();
  };

  const tierColors = useMemo(() => {
    switch (stats.commitmentTier) {
      case 'high':
        return 'text-[#047857] dark:text-[#5EEAD4]';
      case 'medium':
        return 'text-[#D97706] dark:text-[#FBBF24]';
      case 'low':
        return 'text-[#B91C1C] dark:text-red-400';
      default:
        return 'text-[#0F766E] dark:text-[#5EEAD4]';
    }
  }, [stats.commitmentTier]);

  const classDisplayName =
    classSummary?.className?.trim() || t.classSummaryDefaultName;
  const classTotalAmount = Number(classSummary?.totalAmount ?? 0);

  return (
    <div className="min-h-dvh bg-[#F8FAF9] dark:bg-[#0B1412] text-slate-900 dark:text-slate-100 pb-10 pb-safe">
      {/* Compact Sticky Header (<= 15% mobile height) */}
      <header className="sticky top-0 z-30 pt-safe bg-[#F8FAF9]/90 dark:bg-[#0B1412]/90 backdrop-blur-md border-b border-[#E2EAE6] dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={`${import.meta.env.BASE_URL}brand-logo.png`}
              alt={t.appTitle}
              className="w-9 h-9 rounded-xl border border-[#E2EAE6] dark:border-slate-700 bg-white object-contain shrink-0"
            />
            <h1 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-slate-50 truncate">
              {t.appTitle}
            </h1>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <PWAInstallPrompt compact />

            {/* Notifications Button */}
            <button
              type="button"
              onClick={handleOpenNotifications}
              aria-label={t.notificationsTitle}
              className="relative min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#E2EAE6] dark:border-slate-800 bg-white dark:bg-[#111D1A] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <Bell className="w-5 h-5" />
              {unreadNotifications.length > 0 && (
                <span className="absolute -top-1 -end-1 min-w-[20px] h-5 px-1 rounded-full bg-[#B91C1C] text-white text-[11px] font-bold tabular-nums flex items-center justify-center">
                  {unreadNotifications.length > 99
                    ? '99+'
                    : unreadNotifications.length}
                </span>
              )}
            </button>

            {/* Language Switcher */}
            <button
              type="button"
              onClick={toggleLanguage}
              className="min-h-[44px] px-3 rounded-xl border border-[#E2EAE6] dark:border-slate-800 bg-white dark:bg-[#111D1A] text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <Globe className="w-4 h-4 text-[#0F766E] dark:text-[#5EEAD4] shrink-0" />
              <span>{language === 'ar' ? 'Français' : 'العربية'}</span>
            </button>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? t.lightMode : t.darkMode}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#E2EAE6] dark:border-slate-800 bg-white dark:bg-[#111D1A] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              {theme === 'dark' ? (
                <Sun className="w-5 h-5 text-[#FBBF24]" />
              ) : (
                <Moon className="w-5 h-5" />
              )}
            </button>

            {/* Sign Out */}
            <button
              type="button"
              onClick={() => void signOutStudent()}
              aria-label={t.signOut}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#E2EAE6] dark:border-slate-800 bg-white dark:bg-[#111D1A] text-slate-700 dark:text-slate-200 hover:text-[#B91C1C] dark:hover:text-red-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Grid */}
      <main className="max-w-6xl mx-auto px-4 pt-5 space-y-5 lg:grid lg:grid-cols-12 lg:gap-6 lg:space-y-0 items-start">
        {/* Left / Summary Column */}
        <section className="lg:col-span-5 space-y-4">
          {/* Student Greeting & Commitment Card */}
          <div className="rounded-2xl bg-white dark:bg-[#111D1A] border border-[#E2EAE6] dark:border-slate-800 p-4 sm:p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-full bg-[#0F766E]/10 dark:bg-[#5EEAD4]/15 text-[#0F766E] dark:text-[#5EEAD4] flex items-center justify-center shrink-0">
                <User className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t.welcomePrefix}
                </p>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50 truncate">
                  {student.fullName}
                </h2>
                <div className="mt-1 flex items-center gap-2 text-xs font-semibold">
                  <Award className={`w-4 h-4 shrink-0 ${tierColors}`} />
                  <span className={tierColors}>
                    {getTierLabel(stats.commitmentTier, language)}
                  </span>
                  {stats.totalRecordedWeeks > 0 && (
                    <>
                      <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                        ·
                      </span>
                      <span className="tabular-nums text-slate-600 dark:text-slate-300">
                        {stats.commitmentRate}%
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Class Summary Emerald Gradient Card */}
          <div className="rounded-3xl bg-gradient-to-br from-[#0F766E] to-[#047857] text-white p-5 sm:p-6 shadow-md">
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm font-medium text-white/85">
                  {t.classTotalLabel}
                </p>
                <div className="mt-1.5 flex items-baseline gap-2 flex-wrap">
                  <span className="font-display text-3xl sm:text-4xl font-extrabold tabular-nums tracking-tight">
                    {formatAmountFCFA(classTotalAmount, language)}
                  </span>
                  <span className="font-display text-lg font-bold text-white/95">
                    {t.currencyUnit}
                  </span>
                </div>
              </div>

              <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
                <Wallet className="w-6 h-6 text-white" />
              </div>
            </div>

            <div className="mt-4 pt-3.5 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 text-xs text-white/90">
              <span className="font-medium">{classDisplayName}</span>
              {defaultWeeklyAmount > 0 && (
                <span className="tabular-nums">
                  {t.weeklyAmountLabel}: {formatAmountFCFA(defaultWeeklyAmount, language)}{' '}
                  {t.currencyShort}
                </span>
              )}
            </div>
          </div>

          {/* 3 Stat Cards */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            <div className="rounded-2xl bg-[#047857]/10 dark:bg-[#5EEAD4]/10 border border-[#047857]/15 dark:border-[#5EEAD4]/20 p-3.5 text-center">
              <p className="font-display text-base sm:text-lg font-extrabold tabular-nums text-[#047857] dark:text-[#5EEAD4] truncate">
                {formatAmountFCFA(stats.totalContributions, language)}{' '}
                <span className="text-xs font-bold">{t.currencyShort}</span>
              </p>
              <p className="mt-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.statTotalContributed}
              </p>
            </div>

            <div className="rounded-2xl bg-[#0F766E]/10 dark:bg-[#0F766E]/25 border border-[#0F766E]/15 dark:border-[#5EEAD4]/15 p-3.5 text-center">
              <p className="font-display text-lg sm:text-xl font-extrabold tabular-nums text-[#0F766E] dark:text-[#5EEAD4]">
                {stats.contributedWeeksCount}
              </p>
              <p className="mt-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.statContributedWeeks}
              </p>
            </div>

            <div className="rounded-2xl bg-[#D97706]/10 dark:bg-[#FBBF24]/15 border border-[#D97706]/20 dark:border-[#FBBF24]/20 p-3.5 text-center">
              <p className="font-display text-lg sm:text-xl font-extrabold tabular-nums text-[#D97706] dark:text-[#FBBF24]">
                {stats.missedWeeksCount}
              </p>
              <p className="mt-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.statMissedWeeks}
              </p>
            </div>
          </div>
        </section>

        {/* Right / Weekly Contribution History Column */}
        <section className="lg:col-span-7 space-y-4">
          {/* Interactive Segmented Filter Controls */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 ${
                filter === 'all'
                  ? 'bg-[#0F766E] dark:bg-[#5EEAD4] text-white dark:text-[#0B1412] border-transparent'
                  : 'bg-white dark:bg-[#111D1A] text-slate-700 dark:text-slate-300 border-[#E2EAE6] dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <span>{t.filterAll}</span>
              <span className="tabular-nums opacity-85">({mergedRecords.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setFilter('contributed')}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 ${
                filter === 'contributed'
                  ? 'bg-[#047857] dark:bg-[#5EEAD4] text-white dark:text-[#0B1412] border-transparent'
                  : 'bg-white dark:bg-[#111D1A] text-slate-700 dark:text-slate-300 border-[#E2EAE6] dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{t.filterContributed}</span>
              <span className="tabular-nums opacity-85">
                ({stats.contributedWeeksCount})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setFilter('missed')}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 ${
                filter === 'missed'
                  ? 'bg-[#B91C1C] dark:bg-[#FBBF24] text-white dark:text-[#0B1412] border-transparent'
                  : 'bg-white dark:bg-[#111D1A] text-slate-700 dark:text-slate-300 border-[#E2EAE6] dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <XCircle className="w-4 h-4 shrink-0" />
              <span>{t.filterMissed}</span>
              <span className="tabular-nums opacity-85">
                ({stats.missedWeeksCount})
              </span>
            </button>
          </div>

          {/* Contributions List Container */}
          {loadingData ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-20 rounded-2xl bg-white dark:bg-[#111D1A] border border-[#E2EAE6] dark:border-slate-800 animate-pulse"
                />
              ))}
            </div>
          ) : mergedRecords.length === 0 ? (
            <div className="rounded-3xl bg-white dark:bg-[#111D1A] border border-[#E2EAE6] dark:border-slate-800 p-8 sm:p-10 text-center">
              <div className="w-14 h-14 rounded-2xl bg-[#0F766E]/10 dark:bg-[#5EEAD4]/15 text-[#0F766E] dark:text-[#5EEAD4] flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-7 h-7" />
              </div>
              <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                {t.noWeeksTitle}
              </h3>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-sm mx-auto">
                {t.noWeeksBody}
              </p>
            </div>
          ) : filteredRecords.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-[#111D1A] border border-[#E2EAE6] dark:border-slate-800 p-8 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {t.noFilteredWeeks}
              </p>
            </div>
          ) : (
            <div className="rounded-2xl bg-white dark:bg-[#111D1A] border border-[#E2EAE6] dark:border-slate-800 divide-y divide-[#E2EAE6] dark:divide-slate-800 overflow-hidden">
              {filteredRecords.map((item) => (
                <div
                  key={item.id}
                  className="p-4 flex items-center justify-between gap-3 hover:bg-[#F8FAF9] dark:hover:bg-[#0B1412]/50 transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        item.contributed
                          ? 'bg-[#047857]/10 dark:bg-[#5EEAD4]/15 text-[#047857] dark:text-[#5EEAD4]'
                          : 'bg-[#B91C1C]/10 dark:bg-[#B91C1C]/20 text-[#B91C1C] dark:text-red-400'
                      }`}
                    >
                      {item.contributed ? (
                        <CheckCircle2 className="w-5 h-5" />
                      ) : (
                        <XCircle className="w-5 h-5" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 truncate">
                        {item.weekTitle}
                      </p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        {item.dayName && <span>{item.dayName}</span>}
                        {item.dayName && item.weekDate && (
                          <span aria-hidden="true">·</span>
                        )}
                        {item.weekDate && (
                          <span className="tabular-nums">{item.weekDate}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="text-end shrink-0">
                    <p className="font-display text-sm sm:text-base font-bold tabular-nums text-slate-900 dark:text-slate-100">
                      {formatAmountFCFA(item.amount, language)} {t.currencyShort}
                    </p>
                    <p
                      className={`mt-0.5 text-xs font-semibold ${
                        item.contributed
                          ? 'text-[#047857] dark:text-[#5EEAD4]'
                          : 'text-[#B91C1C] dark:text-red-400'
                      }`}
                    >
                      {item.contributed ? t.statusContributed : t.statusMissed}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <NotificationsSheet
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        notifications={notifications}
        unreadCount={unreadNotifications.length}
        onMarkAllRead={markStudentNotificationsAsRead}
      />
    </div>
  );
};
