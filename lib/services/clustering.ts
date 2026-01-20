import { prisma } from "../db";
import { AppError } from "../errors";
import { getAIProvider } from "../ai";

export type ClusteringOptions = {
  windowDays: number;
  maxLogs: number;
};

export async function runClusteringForUser(userId: string, options: ClusteringOptions) {
  const windowEnd = new Date();
  const windowStart = new Date(windowEnd.getTime() - options.windowDays * 24 * 60 * 60 * 1000);

  const logs = await prisma.frictionLog.findMany({
    where: {
      userId,
      createdAt: {
        gte: windowStart,
        lte: windowEnd
      }
    },
    orderBy: { createdAt: "desc" },
    take: options.maxLogs
  });

  if (logs.length === 0) {
    throw new AppError("BAD_REQUEST", "No friction logs available for clustering", 400);
  }

  const provider = getAIProvider();
  const result = await provider.cluster(logs);

  const clusterRun = await prisma.clusterRun.create({
    data: {
      userId,
      windowStart,
      windowEnd,
      model: provider.name,
      clustersJson: result,
      dominantClusterKey: result.dominantClusterKey
    }
  });

  return { clusterRun, result, provider };
}
