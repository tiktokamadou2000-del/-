import type { Timestamp } from 'firebase/firestore';

export type Language = 'ar' | 'fr';
export type ThemeMode = 'light' | 'dark';

export interface StudentDoc {
  uid?: string;
  fullName: string;
  normalizedName: string;
  nameKey: string;
  status: string; // 'active' | 'disabled' (also defensively handle 'نشط' | 'معطل')
  totalContributed?: number;
  totalContributions?: number;
  contributedWeeksCount: number;
  missedWeeksCount: number;
  isManual?: boolean;
  manual?: boolean;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface ClassSummaryDoc {
  className?: string;
  totalAmount?: number;
  defaultWeeklyAmount?: number;
  totalContributionsCount?: number;
  totalWeeksCount?: number;
  updatedAt?: Timestamp | null;
}

export interface WeekDoc {
  id: string;
  title?: string;
  weekTitle?: string;
  name?: string;
  date?: string;
  weekDate?: string;
  dayName?: string;
  day?: string;
  expectedAmount?: number;
  amount?: number;
  defaultAmount?: number;
  order?: number;
  weekNumber?: number;
  createdAt?: Timestamp | number | null;
}

export interface ContributionDoc {
  id: string;
  studentId: string;
  weekId?: string;
  weekTitle?: string;
  title?: string;
  weekDate?: string;
  date?: string;
  dayName?: string;
  day?: string;
  amount?: number;
  paidAmount?: number;
  expectedAmount?: number;
  status?: string;
  contributed?: boolean;
  paid?: boolean;
  createdAt?: Timestamp | number | null;
  updatedAt?: Timestamp | number | null;
}

export interface MergedWeekRecord {
  id: string;
  weekId: string;
  weekTitle: string;
  weekDate: string;
  dayName: string;
  amount: number;
  contributed: boolean;
  sortOrder: number;
}

export type CommitmentTier = 'new' | 'high' | 'medium' | 'low';

export interface StudentStats {
  totalContributions: number;
  contributedWeeksCount: number;
  missedWeeksCount: number;
  totalRecordedWeeks: number;
  commitmentRate: number;
  commitmentTier: CommitmentTier;
}

export interface StudentNotificationDoc {
  id: string;
  studentId: string;
  compliant?: boolean;
  complianceLevel?: string;
  currentWeekTitle?: string;
  expectedAmount?: number;
  missedWeekTitles?: string[];
  totalContributed?: number;
  totalContributions?: number;
  paidWeeksCount?: number;
  missedWeeksCount?: number;
  deviceNotified?: boolean;
  readByStudent?: boolean;
  createdAt?: Timestamp | number | null;
  updatedAt?: Timestamp | number | null;
}
