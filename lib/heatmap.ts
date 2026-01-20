import type { FrictionLog } from "./api";
import { getDateKey } from "./format";

export type HeatmapCell = {
  dateKey: string;
  bucket: number;
  count: number;
};

export type HeatmapMatrix = {
  days: string[];
  buckets: number[];
  cells: HeatmapCell[];
};

export function buildHeatmap(logs: FrictionLog[], days = 7, bucketCount = 12): HeatmapMatrix {
  const end = new Date();
  const dates: string[] = [];
  const buckets = Array.from({ length: bucketCount }, (_, index) => index);

  for (let i = days - 1; i >= 0; i -= 1) {
    const date = new Date(end);
    date.setDate(end.getDate() - i);
    dates.push(getDateKey(date));
  }

  const counts = new Map<string, number>();

  for (const log of logs) {
    const date = new Date(log.createdAt);
    const dateKey = getDateKey(date);
    const bucket = Math.min(bucketCount - 1, Math.floor(date.getHours() / (24 / bucketCount)));
    const key = `${dateKey}-${bucket}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  const cells: HeatmapCell[] = [];
  for (const dateKey of dates) {
    for (const bucket of buckets) {
      const key = `${dateKey}-${bucket}`;
      cells.push({ dateKey, bucket, count: counts.get(key) ?? 0 });
    }
  }

  return { days: dates, buckets, cells };
}

export function filterLogsByHeatmap(logs: FrictionLog[], dateKey: string | null, bucket: number | null, bucketCount = 12) {
  if (!dateKey || bucket === null) {
    return logs;
  }
  const bucketSize = 24 / bucketCount;
  return logs.filter((log) => {
    const date = new Date(log.createdAt);
    const logKey = getDateKey(date);
    const logBucket = Math.min(bucketCount - 1, Math.floor(date.getHours() / bucketSize));
    return logKey === dateKey && logBucket === bucket;
  });
}
