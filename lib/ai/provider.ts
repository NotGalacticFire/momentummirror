import type { ClusterResult, InterventionResult } from "./schemas";

export type FrictionLogInput = {
  id: string;
  intent: string;
  blocker: string;
  energy: number;
  timeAvailableMin: number;
  contextTags: string | null;
  createdAt: Date;
};

export type InterventionInput = {
  clusterKey: string;
  clusterName: string;
  clusterDescription: string;
  signals: string[];
  energy: number;
  timeAvailableMin: number;
};

export interface AIProvider {
  name: string;
  source: "AI" | "MOCK";
  cluster(logs: FrictionLogInput[]): Promise<ClusterResult>;
  intervention(input: InterventionInput): Promise<InterventionResult>;
}
