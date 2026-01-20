import { prisma } from "../db";
import { addDays, dateRangeKeys, fromDateKey, getDayRange, startOfDayUTC, toDateKey } from "../dates";
import { calculateMomentumScore, calculateStreakSeries, type DayDone } from "../scoring";

export async function recomputeDailyStats(userId: string): Promise<void> {
  const first = await prisma.intervention.findFirst({
    where: { userId, completedAt: { not: null } },
    orderBy: { completedAt: "asc" }
  });
  const last = await prisma.intervention.findFirst({
    where: { userId, completedAt: { not: null } },
    orderBy: { completedAt: "desc" }
  });

  if (!first || !last) {
    return;
  }

  const start = startOfDayUTC(first.completedAt ?? new Date());
  const end = startOfDayUTC(last.completedAt ?? new Date());
  const endExclusive = addDays(end, 1);
  const dateKeys = dateRangeKeys(start, end);

  const interventions = await prisma.intervention.findMany({
    where: {
      userId,
      completedAt: {
        gte: start,
        lt: endExclusive
      }
    },
    select: {
      status: true,
      completedAt: true
    }
  });

  const counts = new Map<string, { done: number; skipped: number }>();

  for (const intervention of interventions) {
    if (!intervention.completedAt) {
      continue;
    }
    const dateKey = toDateKey(intervention.completedAt);
    const entry = counts.get(dateKey) ?? { done: 0, skipped: 0 };
    if (intervention.status === "DONE") {
      entry.done += 1;
    } else if (intervention.status === "SKIPPED") {
      entry.skipped += 1;
    }
    counts.set(dateKey, entry);
  }

  const dayDoneCounts: DayDone[] = dateKeys.map((date) => ({
    date,
    doneCount: counts.get(date)?.done ?? 0
  }));

  const streakSeries = calculateStreakSeries(dayDoneCounts);
  const latestCluster = await prisma.clusterRun.findFirst({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: { dominantClusterKey: true }
  });

  const dominantClusterKey = latestCluster?.dominantClusterKey ?? null;

  const updates = dateKeys.map((date, index) => {
    const entry = counts.get(date) ?? { done: 0, skipped: 0 };
    const momentumScore = calculateMomentumScore(entry.done, entry.skipped);

    return prisma.dailyStats.upsert({
      where: { userId_date: { userId, date } },
      update: {
        momentumScore,
        streakCount: streakSeries[index] ?? 0,
        interventionsDone: entry.done,
        interventionsSkipped: entry.skipped,
        dominantClusterKey
      },
      create: {
        userId,
        date,
        momentumScore,
        streakCount: streakSeries[index] ?? 0,
        interventionsDone: entry.done,
        interventionsSkipped: entry.skipped,
        dominantClusterKey
      }
    });
  });

  await prisma.$transaction(updates);
}

export async function getDailyStatsSnapshot(userId: string, dateKey: string) {
  const existing = await prisma.dailyStats.findUnique({
    where: { userId_date: { userId, date: dateKey } }
  });
  if (existing) {
    return existing;
  }

  const { start, endExclusive } = getDayRange(dateKey);
  const interventions = await prisma.intervention.findMany({
    where: {
      userId,
      completedAt: {
        gte: start,
        lt: endExclusive
      }
    },
    select: { status: true }
  });

  const doneCount = interventions.filter((item) => item.status === "DONE").length;
  const skippedCount = interventions.filter((item) => item.status === "SKIPPED").length;
  const momentumScore = calculateMomentumScore(doneCount, skippedCount);
  const streakCount = await computeStreakForDate(userId, dateKey);

  return {
    id: "preview",
    userId,
    date: dateKey,
    momentumScore,
    streakCount,
    interventionsDone: doneCount,
    interventionsSkipped: skippedCount,
    dominantClusterKey: null
  };
}

async function computeStreakForDate(userId: string, dateKey: string) {
  const first = await prisma.intervention.findFirst({
    where: { userId, completedAt: { not: null } },
    orderBy: { completedAt: "asc" }
  });

  if (!first?.completedAt) {
    return 0;
  }

  const start = startOfDayUTC(first.completedAt);
  const end = startOfDayUTC(fromDateKey(dateKey));
  const endExclusive = addDays(end, 1);
  const dateKeys = dateRangeKeys(start, end);

  const interventions = await prisma.intervention.findMany({
    where: {
      userId,
      completedAt: {
        gte: start,
        lt: endExclusive
      }
    },
    select: { status: true, completedAt: true }
  });

  const counts = new Map<string, { done: number }>();

  for (const intervention of interventions) {
    if (!intervention.completedAt) {
      continue;
    }
    const key = toDateKey(intervention.completedAt);
    const entry = counts.get(key) ?? { done: 0 };
    if (intervention.status === "DONE") {
      entry.done += 1;
    }
    counts.set(key, entry);
  }

  const dayDoneCounts: DayDone[] = dateKeys.map((date) => ({
    date,
    doneCount: counts.get(date)?.done ?? 0
  }));

  const series = calculateStreakSeries(dayDoneCounts);
  return series[series.length - 1] ?? 0;
}
