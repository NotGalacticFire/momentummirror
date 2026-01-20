import { prisma } from "../db";
import { toDateKey } from "../dates";
import { ClusterResultSchema } from "../ai/schemas";
import { getDailyStatsSnapshot } from "./stats";

export async function getDashboardData(userId: string) {
  const logs = await prisma.frictionLog.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 30
  });

  const clusterRun = await prisma.clusterRun.findFirst({
    where: { userId },
    orderBy: { createdAt: "desc" }
  });

  const intervention = await prisma.intervention.findFirst({
    where: { userId, status: "PENDING" },
    orderBy: { createdAt: "desc" }
  });

  const todayKey = toDateKey(new Date());
  const stats = await getDailyStatsSnapshot(userId, todayKey);

  let clusters: unknown[] | null = null;
  let dominantClusterKey = clusterRun?.dominantClusterKey ?? null;

  if (clusterRun) {
    try {
      const parsed = ClusterResultSchema.parse(clusterRun.clustersJson);
      clusters = parsed.clusters;
      dominantClusterKey = parsed.dominantClusterKey;
    } catch {
      clusters = null;
    }
  }

  return {
    logs,
    clusters,
    dominantClusterKey,
    stats,
    intervention
  };
}
