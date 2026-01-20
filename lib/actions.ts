"use server";

import { z } from "zod";
import type { ClusterRun, FrictionLog, Intervention } from "@prisma/client";
import { requireUser } from "./auth";
import { toErrorPayload } from "./errors";
import { cleanStringSchema, normalizeTags } from "./validation";
import { createFrictionLogForUser } from "./services/friction";
import { runClusteringForUser } from "./services/clustering";
import { generateInterventionForUser, updateInterventionStatus } from "./services/interventions";
import { recomputeDailyStats } from "./services/stats";
import { loadDemoDataForUser } from "./services/demo";

export type ActionResult<T> = { data: T } | { error: { code: string; message: string } };

const frictionLogSchema = z
  .object({
    intent: cleanStringSchema(1, 120),
    blocker: cleanStringSchema(1, 180),
    energy: z.coerce.number().int().min(1).max(5),
    timeAvailableMin: z.coerce.number().int().min(1).max(30),
    contextTags: z
      .union([z.string().max(200), z.array(z.string().max(30)).max(12)])
      .optional()
  })
  .transform((data) => ({
    ...data,
    contextTags: normalizeTags(data.contextTags)
  }));

const clusteringSchema = z.object({
  windowDays: z.coerce.number().int().min(1).max(30).optional(),
  maxLogs: z.coerce.number().int().min(10).max(200).optional()
});

const interventionRequestSchema = z.object({
  energy: z.coerce.number().int().min(1).max(5),
  timeAvailableMin: z.coerce.number().int().min(1).max(30)
});

const idSchema = z.object({
  id: z.string().min(1)
});

export async function createFrictionLog(data: unknown): Promise<ActionResult<FrictionLog>> {
  return runAction(async () => {
    const user = await requireUser();
    const parsed = frictionLogSchema.parse(data);
    return createFrictionLogForUser(user.id, parsed);
  });
}

export async function runClustering(data: unknown): Promise<
  ActionResult<{
    clusterRun: ClusterRun;
    clusters: unknown[];
    dominantClusterKey: string;
  }>
> {
  return runAction(async () => {
    const user = await requireUser();
    const parsed = clusteringSchema.parse(data ?? {});
    const windowDays = parsed.windowDays ?? 7;
    const maxLogs = parsed.maxLogs ?? 60;
    const result = await runClusteringForUser(user.id, { windowDays, maxLogs });
    return {
      clusterRun: result.clusterRun,
      clusters: result.result.clusters,
      dominantClusterKey: result.result.dominantClusterKey
    };
  });
}

export async function generateIntervention(data: unknown): Promise<ActionResult<Intervention>> {
  return runAction(async () => {
    const user = await requireUser();
    const parsed = interventionRequestSchema.parse(data ?? {});
    return generateInterventionForUser(user.id, parsed);
  });
}

export async function markInterventionDone(data: unknown): Promise<ActionResult<Intervention>> {
  return runAction(async () => {
    const user = await requireUser();
    const { id } = idSchema.parse(data ?? {});
    const updated = await updateInterventionStatus(user.id, id, "DONE");
    await recomputeDailyStats(user.id);
    return updated;
  });
}

export async function markInterventionSkipped(data: unknown): Promise<ActionResult<Intervention>> {
  return runAction(async () => {
    const user = await requireUser();
    const { id } = idSchema.parse(data ?? {});
    const updated = await updateInterventionStatus(user.id, id, "SKIPPED");
    await recomputeDailyStats(user.id);
    return updated;
  });
}

export async function loadDemoData(): Promise<ActionResult<{ inserted: number }>> {
  return runAction(async () => {
    const user = await requireUser();
    return loadDemoDataForUser(user.id);
  });
}

async function runAction<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    const data = await fn();
    return { data };
  } catch (error) {
    return toErrorPayload(error);
  }
}
