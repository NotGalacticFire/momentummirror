"use client";

import { createFrictionLog as createFrictionLogAction } from "@/lib/actions";
import { generateIntervention as generateInterventionAction } from "@/lib/actions";
import { markInterventionDone as markInterventionDoneAction } from "@/lib/actions";
import { markInterventionSkipped as markInterventionSkippedAction } from "@/lib/actions";
import { runClustering as runClusteringAction } from "@/lib/actions";

export type UserInfo = {
  id: string;
  email: string | null;
  name: string | null;
};

export type Cluster = {
  key: string;
  name: string;
  description: string;
  signals: string[];
  exampleLogId: string;
};

export type FrictionLog = {
  id: string;
  intent: string;
  blocker: string;
  energy: number;
  timeAvailableMin: number;
  contextTags: string | null;
  createdAt: string;
};

export type DailyStats = {
  date: string;
  momentumScore: number;
  streakCount: number;
  interventionsDone: number;
  interventionsSkipped: number;
  dominantClusterKey: string | null;
};

export type Intervention = {
  id: string;
  title: string;
  instruction: string;
  whyJson: string[];
  clusterKey: string;
  status: "PENDING" | "DONE" | "SKIPPED";
};

export type DashboardData = {
  logs: FrictionLog[];
  clusters: Cluster[] | null;
  dominantClusterKey: string | null;
  stats: DailyStats;
  intervention?: Intervention | null;
};

export type ActionResult<T> = { data: T } | { error: { code: string; message: string } };

export async function getMe(): Promise<UserInfo | null> {
  const response = await fetch("/api/me", { cache: "no-store" });
  if (!response.ok) {
    return null;
  }
  const data = (await response.json()) as { user: UserInfo };
  return data.user;
}

export async function getDashboard(): Promise<DashboardData> {
  const response = await fetch("/api/dashboard", { cache: "no-store" });
  if (!response.ok) {
    const error = (await response.json()) as { error?: { message?: string } };
    throw new Error(error.error?.message ?? "Failed to load dashboard");
  }
  return (await response.json()) as DashboardData;
}

export async function loadDemo(): Promise<{ inserted: number }> {
  const response = await fetch("/api/demo/load", { method: "POST" });
  if (!response.ok) {
    const error = (await response.json()) as { error?: { message?: string } };
    throw new Error(error.error?.message ?? "Failed to load demo data");
  }
  return (await response.json()) as { inserted: number };
}

export async function createFrictionLog(payload: {
  intent: string;
  blocker: string;
  energy: number;
  timeAvailableMin: number;
  contextTags?: string | string[];
}): Promise<ActionResult<FrictionLog>> {
  return createFrictionLogAction(payload);
}

export async function generateIntervention(payload: {
  energy: number;
  timeAvailableMin: number;
}): Promise<ActionResult<Intervention>> {
  return generateInterventionAction(payload);
}

export async function markDone(payload: { id: string }): Promise<ActionResult<Intervention>> {
  return markInterventionDoneAction(payload);
}

export async function markSkipped(payload: { id: string }): Promise<ActionResult<Intervention>> {
  return markInterventionSkippedAction(payload);
}

export async function runClustering(payload: {
  windowDays?: number;
  maxLogs?: number;
}): Promise<ActionResult<{ clusterRun: unknown; clusters: unknown[]; dominantClusterKey: string }>> {
  return runClusteringAction(payload ?? {});
}
