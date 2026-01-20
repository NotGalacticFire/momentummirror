import { z } from "zod";
import { snakeCaseRegex } from "../validation";

export const ClusterSchema = z.object({
  key: z.string().regex(snakeCaseRegex),
  name: z.string().min(1).max(80),
  description: z.string().min(1).max(140),
  signals: z.array(z.string().min(1).max(110)).min(1).max(6),
  exampleLogId: z.string().min(1)
});

export const ClusterResultSchema = z
  .object({
    clusters: z.array(ClusterSchema).min(3).max(6),
    dominantClusterKey: z.string().regex(snakeCaseRegex)
  })
  .refine(
    (value) => value.clusters.some((cluster) => cluster.key === value.dominantClusterKey),
    {
      message: "dominantClusterKey must match one of the cluster keys",
      path: ["dominantClusterKey"]
    }
  );

export const InterventionResultSchema = z.object({
  title: z.string().min(1).max(80),
  instruction: z.string().min(1).max(220),
  why: z.array(z.string().min(1).max(110)).length(3),
  clusterKey: z.string().regex(snakeCaseRegex)
});

export type ClusterResult = z.infer<typeof ClusterResultSchema>;
export type InterventionResult = z.infer<typeof InterventionResultSchema>;
