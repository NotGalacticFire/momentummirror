export function toDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function fromDateKey(dateKey: string): Date {
  return new Date(`${dateKey}T00:00:00.000Z`);
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

export function startOfDayUTC(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

export function getDayRange(dateKey: string): { start: Date; endExclusive: Date } {
  const start = fromDateKey(dateKey);
  const endExclusive = addDays(start, 1);
  return { start, endExclusive };
}

export function dateRangeKeys(start: Date, end: Date): string[] {
  const keys: string[] = [];
  let cursor = startOfDayUTC(start);
  const endDay = startOfDayUTC(end);

  while (cursor <= endDay) {
    keys.push(toDateKey(cursor));
    cursor = addDays(cursor, 1);
  }

  return keys;
}
