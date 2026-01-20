"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useDashboardData } from "@/lib/hooks/use-dashboard";
import { buildHeatmap, filterLogsByHeatmap } from "@/lib/heatmap";
import { filterLogsByCluster } from "@/lib/cluster-utils";
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeletons";
import { MomentumScoreCard } from "@/components/dashboard/momentum-score-card";
import { StreakCard } from "@/components/dashboard/streak-card";
import { DominantClusterCard } from "@/components/dashboard/dominant-cluster-card";
import { ClusterGrid } from "@/components/dashboard/cluster-grid";
import { Heatmap } from "@/components/dashboard/heatmap";
import { InterventionCard } from "@/components/dashboard/intervention-card";
import { FrictionLogList } from "@/components/dashboard/friction-log-list";
import { Button } from "@/components/ui/button";
import type { Cluster, Intervention } from "@/lib/api";

export function DashboardClient() {
  const { data, isLoading, error } = useDashboardData();
  const [selectedClusterKey, setSelectedClusterKey] = useState<string | null>(null);
  const [selectedCell, setSelectedCell] = useState<{ dateKey: string; bucket: number } | null>(null);
  const [localIntervention, setLocalIntervention] = useState<Intervention | null>(null);

  const clusters = data?.clusters ?? null;
  const dominantCluster = useMemo(() => {
    if (!clusters) {
      return null;
    }
    const key = data?.dominantClusterKey ?? null;
    return clusters.find((cluster) => cluster.key === key) ?? clusters[0] ?? null;
  }, [clusters, data?.dominantClusterKey]);

  const trend = useMemo(() => {
    if (!data?.stats) {
      return "flat";
    }
    if (data.stats.interventionsDone > data.stats.interventionsSkipped) {
      return "up" as const;
    }
    if (data.stats.interventionsSkipped > data.stats.interventionsDone) {
      return "down" as const;
    }
    return "flat" as const;
  }, [data?.stats]);

  const filteredByCluster = useMemo(() => {
    if (!clusters || !data?.logs) {
      return data?.logs ?? [];
    }
    return filterLogsByCluster(data.logs, clusters, selectedClusterKey);
  }, [data?.logs, clusters, selectedClusterKey]);

  const selectedCluster = useMemo(() => {
    if (!clusters || !selectedClusterKey) {
      return null;
    }
    return clusters.find((cluster) => cluster.key === selectedClusterKey) ?? null;
  }, [clusters, selectedClusterKey]);

  const heatmapMatrix = useMemo(() => buildHeatmap(filteredByCluster), [filteredByCluster]);

  const filteredLogs = useMemo(() => {
    return filterLogsByHeatmap(filteredByCluster, selectedCell?.dateKey ?? null, selectedCell?.bucket ?? null);
  }, [filteredByCluster, selectedCell]);

  const latestLog = data?.logs?.[0];
  const fallbackEnergy = latestLog?.energy ?? 3;
  const fallbackTime = latestLog?.timeAvailableMin ?? 10;

  const intervention = useMemo(() => {
    const source = localIntervention ?? data?.intervention ?? null;
    if (!source) {
      return null;
    }
    return {
      ...source,
      whyJson: Array.isArray(source.whyJson) ? source.whyJson : []
    };
  }, [data?.intervention, localIntervention]);

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return (
      <div className="glass-card p-8 text-center">
        <h2 className="font-display text-2xl text-slate-900">Unable to load dashboard</h2>
        <p className="mt-2 text-sm text-slate-500">{error}</p>
        <Button asChild className="mt-6">
          <Link href="/api/auth/signin">Sign in to continue</Link>
        </Button>
      </div>
    );
  }

  if (!data) {
    return null;
  }

  return (
    <div className="space-y-10">
      <section className="grid gap-4 lg:grid-cols-3">
        <MomentumScoreCard score={data.stats.momentumScore} trend={trend} />
        <StreakCard streak={data.stats.streakCount} />
        <DominantClusterCard dominantCluster={dominantCluster} />
      </section>

      <section className="glass-card space-y-6 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl">Friction map</h2>
            <p className="text-sm text-slate-500">
              Explore your most common blockers across time and context.
            </p>
          </div>
          {(selectedClusterKey || selectedCell) && (
            <Button variant="ghost" onClick={() => {
              setSelectedClusterKey(null);
              setSelectedCell(null);
            }}>
              Clear filters
            </Button>
          )}
        </div>
        {clusters ? (
          <ClusterGrid
            clusters={clusters}
            logs={data.logs}
            selectedKey={selectedClusterKey}
            onSelect={(key) => {
              setSelectedClusterKey(key);
              setSelectedCell(null);
            }}
          />
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white/70 p-6 text-center text-sm text-slate-500">
            Run clustering to see your friction patterns.
          </div>
        )}
        <Heatmap matrix={heatmapMatrix} selected={selectedCell} onSelect={setSelectedCell} />
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <InterventionCard
          intervention={intervention}
          defaultEnergy={fallbackEnergy}
          defaultTime={fallbackTime}
          onUpdate={setLocalIntervention}
        />
        <div className="glass-card p-6">
          <h3 className="font-display text-xl text-slate-900">Focus lens</h3>
          <p className="mt-2 text-sm text-slate-500">
            {selectedCluster
              ? `Filtering logs for ${selectedCluster.name}.`
              : "Select a cluster or heatmap cell to narrow the story."}
          </p>
          <div className="mt-6 grid gap-3">
            {filteredLogs.slice(0, 4).map((log) => (
              <div key={log.id} className="rounded-2xl border border-white/60 bg-white/80 p-4">
                <p className="text-sm font-semibold text-slate-900">{log.intent}</p>
                <p className="mt-1 text-sm text-slate-500 line-clamp-2">{log.blocker}</p>
              </div>
            ))}
            {filteredLogs.length === 0 && (
              <p className="text-sm text-slate-500">No logs match this filter yet.</p>
            )}
          </div>
        </div>
      </section>

      <section>
        <FrictionLogList logs={filteredLogs} />
      </section>
    </div>
  );
}
