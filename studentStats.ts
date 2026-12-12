import type {
  CommitmentTier,
  ContributionDoc,
  MergedWeekRecord,
  StudentDoc,
  StudentStats,
  WeekDoc,
} from '../types/firestore';

export function toTimestampMillis(value: unknown): number {
  if (typeof value === 'number') return value;
  if (value && typeof value === 'object') {
    const obj = value as {
      toMillis?: () => number;
      seconds?: number;
      _seconds?: number;
    };
    if (typeof obj.toMillis === 'function') {
      return obj.toMillis();
    }
    if (typeof obj.seconds === 'number') {
      return obj.seconds * 1000;
    }
    if (typeof obj._seconds === 'number') {
      return obj._seconds * 1000;
    }
  }
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    if (!Number.isNaN(parsed)) return parsed;
  }
  return 0;
}

export function isStudentDisabled(student: StudentDoc | null): boolean {
  if (!student) return false;
  const s = String(student.status ?? '').trim().toLowerCase();
  return s === 'disabled' || s === 'معطل' || s === 'suspended';
}

export function isContributionPaid(c: ContributionDoc): boolean {
  if (typeof c.contributed === 'boolean') return c.contributed;
  if (typeof c.paid === 'boolean') return c.paid;
  const s = String(c.status ?? '').trim().toLowerCase();
  return (
    s === 'paid' ||
    s === 'contributed' ||
    s === 'completed' ||
    s === 'true' ||
    s === 'ساهم' ||
    s === 'مدفوع'
  );
}

export function mergeWeeksAndContributions(
  weeks: WeekDoc[],
  contributions: ContributionDoc[],
  defaultWeeklyAmount = 0
): MergedWeekRecord[] {
  const weekMap = new Map<string, WeekDoc>();
  for (const w of weeks) {
    weekMap.set(w.id, w);
  }

  const records: MergedWeekRecord[] = contributions.map((c, index) => {
    const linkedWeek = c.weekId ? weekMap.get(c.weekId) : undefined;
    const contributed = isContributionPaid(c);

    const weekTitle =
      c.weekTitle ||
      c.title ||
      linkedWeek?.title ||
      linkedWeek?.weekTitle ||
      linkedWeek?.name ||
      `#${index + 1}`;

    const weekDate = c.weekDate || c.date || linkedWeek?.date || linkedWeek?.weekDate || '';
    const dayName = c.dayName || c.day || linkedWeek?.dayName || linkedWeek?.day || '';

    const rawAmount = contributed
      ? (c.paidAmount ?? c.amount ?? linkedWeek?.expectedAmount ?? linkedWeek?.amount ?? defaultWeeklyAmount)
      : (c.expectedAmount ?? c.amount ?? linkedWeek?.expectedAmount ?? linkedWeek?.amount ?? defaultWeeklyAmount);

    const amount = Number.isFinite(Number(rawAmount)) ? Number(rawAmount) : 0;

    const sortOrder =
      toTimestampMillis(c.createdAt) ||
      toTimestampMillis(linkedWeek?.createdAt) ||
      toTimestampMillis(weekDate) ||
      linkedWeek?.weekNumber ||
      linkedWeek?.order ||
      index;

    return {
      id: c.id,
      weekId: c.weekId || c.id,
      weekTitle,
      weekDate,
      dayName,
      amount,
      contributed,
      sortOrder,
    };
  });

  // Most recent first
  return records.sort((a, b) => b.sortOrder - a.sortOrder);
}

export function computeStudentStats(
  student: StudentDoc | null,
  records: MergedWeekRecord[]
): StudentStats {
  if (records.length > 0) {
    let totalContributions = 0;
    let contributedWeeksCount = 0;
    let missedWeeksCount = 0;

    for (const r of records) {
      if (r.contributed) {
        contributedWeeksCount += 1;
        totalContributions += r.amount;
      } else {
        missedWeeksCount += 1;
      }
    }

    const totalRecordedWeeks = contributedWeeksCount + missedWeeksCount;
    const commitmentRate =
      totalRecordedWeeks > 0
        ? Math.round((contributedWeeksCount / totalRecordedWeeks) * 100)
        : 0;

    let commitmentTier: CommitmentTier = 'new';
    if (totalRecordedWeeks > 0) {
      if (commitmentRate >= 80) commitmentTier = 'high';
      else if (commitmentRate >= 50) commitmentTier = 'medium';
      else commitmentTier = 'low';
    }

    return {
      totalContributions,
      contributedWeeksCount,
      missedWeeksCount,
      totalRecordedWeeks,
      commitmentRate,
      commitmentTier,
    };
  }

  // Fallback to student document totals when contribution list is empty
  const contributedWeeksCount = Number(student?.contributedWeeksCount ?? 0);
  const missedWeeksCount = Number(student?.missedWeeksCount ?? 0);
  const totalRecordedWeeks = contributedWeeksCount + missedWeeksCount;
  const totalContributions = Number(
    student?.totalContributed ?? student?.totalContributions ?? 0
  );
  const commitmentRate =
    totalRecordedWeeks > 0
      ? Math.round((contributedWeeksCount / totalRecordedWeeks) * 100)
      : 0;

  let commitmentTier: CommitmentTier = 'new';
  if (totalRecordedWeeks > 0) {
    if (commitmentRate >= 80) commitmentTier = 'high';
    else if (commitmentRate >= 50) commitmentTier = 'medium';
    else commitmentTier = 'low';
  }

  return {
    totalContributions,
    contributedWeeksCount,
    missedWeeksCount,
    totalRecordedWeeks,
    commitmentRate,
    commitmentTier,
  };
}
