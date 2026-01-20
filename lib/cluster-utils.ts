import type { Cluster, FrictionLog } from "./api";
import { sanitizeText } from "./format";

export function assignCluster(log: FrictionLog, clusters: Cluster[]): string | null {
  const haystack = sanitizeText(`${log.intent} ${log.blocker}`);
  let bestKey: string | null = null;
  let bestScore = 0;

  for (const cluster of clusters) {
    const keywords = extractKeywords(cluster);
    let score = 0;
    for (const keyword of keywords) {
      if (keyword.length < 3) {
        continue;
      }
      if (haystack.includes(keyword)) {
        score += 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestKey = cluster.key;
    }
  }

  return bestScore > 0 ? bestKey : null;
}

export function buildClusterDistribution(logs: FrictionLog[], clusters: Cluster[]) {
  const counts = new Map<string, number>();
  for (const cluster of clusters) {
    counts.set(cluster.key, 0);
  }

  for (const log of logs) {
    const key = assignCluster(log, clusters);
    if (!key) {
      continue;
    }
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  const total = logs.length;
  return clusters.map((cluster) => {
    const count = counts.get(cluster.key) ?? 0;
    const share = total === 0 ? 0 : Math.round((count / total) * 100);
    return { cluster, count, share };
  });
}

export function filterLogsByCluster(logs: FrictionLog[], clusters: Cluster[], key: string | null) {
  if (!key) {
    return logs;
  }
  return logs.filter((log) => assignCluster(log, clusters) === key);
}

function extractKeywords(cluster: Cluster) {
  const keyTokens = cluster.key.split("_");
  const signalTokens = cluster.signals
    .flatMap((signal) => signal.split(/\s+/))
    .map((token) => token.replace(/[^a-zA-Z]/g, ""));
  return Array.from(new Set([...keyTokens, ...signalTokens].map((token) => sanitizeText(token))));
}
