import { InterventionSource } from "@prisma/client";
import { getAIProvider } from "../ai";
import { ClusterResultSchema } from "../ai/schemas";
import { AppError } from "../errors";
import { prisma } from "../db";
import { runClusteringForUser } from "./clustering";

export type GenerateInterventionInput = {
  energy: number;
  timeAvailableMin: number;
};

export async function generateInterventionForUser(userId: string, input: GenerateInterventionInput) {
  let clusterRun = await prisma.clusterRun.findFirst({
    where: { userId },
    orderBy: { createdAt: "desc" }
  });

  let provider = getAIProvider();
  let clusterResult;

  if (clusterRun) {
    try {
      clusterResult = ClusterResultSchema.parse(clusterRun.clustersJson);
    } catch {
      clusterRun = null;
    }
  }

  if (!clusterRun || !clusterResult) {
    const clustering = await runClusteringForUser(userId, { windowDays: 7, maxLogs: 60 });
    clusterRun = clustering.clusterRun;
    clusterResult = clustering.result;
    provider = clustering.provider;
  }

  const cluster =
    clusterResult.clusters.find((item) => item.key === clusterRun?.dominantClusterKey) ??
    clusterResult.clusters[0];

  if (!cluster) {
    throw new AppError("AI_ERROR", "No cluster available for intervention", 500);
  }

  const intervention = await provider.intervention({
    clusterKey: cluster.key,
    clusterName: cluster.name,
    clusterDescription: cluster.description,
    signals: cluster.signals,
    energy: input.energy,
    timeAvailableMin: input.timeAvailableMin
  });

  const created = await prisma.intervention.create({
    data: {
      userId,
      clusterKey: intervention.clusterKey,
      title: intervention.title,
      instruction: intervention.instruction,
      whyJson: intervention.why,
      status: "PENDING",
      source: provider.source as InterventionSource
    }
  });

  return created;
}

export async function updateInterventionStatus(
  userId: string,
  id: string,
  status: "DONE" | "SKIPPED"
) {
  const existing = await prisma.intervention.findUnique({ where: { id } });
  if (!existing || existing.userId !== userId) {
    throw new AppError("NOT_FOUND", "Intervention not found", 404);
  }

  return prisma.intervention.update({
    where: { id },
    data: {
      status,
      completedAt: new Date()
    }
  });
}
