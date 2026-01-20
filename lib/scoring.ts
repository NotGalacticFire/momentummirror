export type DayDone = { date: string; doneCount: number };

export function calculateMomentumScore(doneCount: number, skippedCount: number): number {
  const base = doneCount * 10 - skippedCount * 3;
  const bonus = doneCount >= 1 && skippedCount === 0 ? 5 : 0;
  return clamp(base + bonus, 0, 100);
}

export function calculateStreakSeries(days: DayDone[]): number[] {
  let streak = 0;
  let zeroStreak = 0;
  const series: number[] = [];

  for (const day of days) {
    if (day.doneCount > 0) {
      streak += 1;
      zeroStreak = 0;
    } else {
      zeroStreak += 1;
      if (zeroStreak >= 2) {
        streak = 0;
      }
    }
    series.push(streak);
  }

  return series;
}

export function calculateStreak(days: DayDone[]): number {
  const series = calculateStreakSeries(days);
  return series[series.length - 1] ?? 0;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
