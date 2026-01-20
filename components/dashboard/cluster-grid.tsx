"use client";

import type { Cluster, FrictionLog } from "@/lib/api";
import { buildClusterDistribution } from "@/lib/cluster-utils";
import { ClusterCard } from "./cluster-card";

export function ClusterGrid({
  clusters,
  logs,
  selectedKey,
  onSelect
}: {
  clusters: Cluster[];
  logs: FrictionLog[];
  selectedKey: string | null;
  onSelect: (key: string | null) => void;
}) {
  const distribution = buildClusterDistribution(logs, clusters);

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {distribution.map(({ cluster, count, share }) => (
        <ClusterCard
          key={cluster.key}
          name={cluster.name}
          description={cluster.description}
          share={share}
          count={count}
          selected={selectedKey === cluster.key}
          onClick={() => onSelect(selectedKey === cluster.key ? null : cluster.key)}
        />
      ))}
    </div>
  );
}
