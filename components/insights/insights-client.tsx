"use client";

import { useMemo } from "react";
import { useDashboardData } from "@/lib/hooks/use-dashboard";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeletons";
import { formatShortDate } from "@/lib/format";

export function InsightsClient() {
  const { data, isLoading, error } = useDashboardData();

  const energyDistribution = useMemo(() => {
    const counts = [0, 0, 0, 0, 0];
    data?.logs.forEach((log) => {
      counts[log.energy - 1] += 1;
    });
    return counts.map((count, index) => ({ energy: index + 1, count }));
  }, [data?.logs]);

  const timeDistribution = useMemo(() => {
    const buckets = Array.from({ length: 6 }, (_, index) => ({
      label: `${index * 4}:00-${index * 4 + 4}:00`,
      count: 0
    }));
    data?.logs.forEach((log) => {
      const hour = new Date(log.createdAt).getHours();
      const bucket = Math.min(5, Math.floor(hour / 4));
      buckets[bucket].count += 1;
    });
    return buckets;
  }, [data?.logs]);

  const topBlockers = useMemo(() => {
    const counts = new Map<string, number>();
    data?.logs.forEach((log) => {
      const key = log.blocker.trim();
      counts.set(key, (counts.get(key) ?? 0) + 1);
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);
  }, [data?.logs]);

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (error || !data) {
    return (
      <Card>
        <p className="text-sm text-slate-500">Insights are unavailable. Load dashboard data first.</p>
      </Card>
    );
  }

  return (
    <div className="space-y-8">
      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="signals">Signals</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="space-y-8">
          <section className="grid gap-4 lg:grid-cols-2">
            <Card>
              <h2 className="font-display text-xl">Energy vs friction frequency</h2>
              <p className="mt-2 text-sm text-slate-500">
                Energy levels logged over the last {data.logs.length} friction moments.
              </p>
              <div className="mt-6 space-y-3">
                {energyDistribution.map((entry) => (
                  <div key={entry.energy} className="flex items-center gap-3">
                    <span className="w-6 text-sm text-slate-500">{entry.energy}</span>
                    <div className="h-2 flex-1 rounded-full bg-slate-200">
                      <div
                        className="h-2 rounded-full bg-gradient-to-r from-teal-400 to-sky-400"
                        style={{ width: `${Math.min(100, entry.count * 8)}%` }}
                      />
                    </div>
                    <span className="text-xs text-slate-400">{entry.count}</span>
                  </div>
                ))}
              </div>
            </Card>
            <Card>
              <h2 className="font-display text-xl">Peak friction windows</h2>
              <p className="mt-2 text-sm text-slate-500">
                Most common time-of-day friction across the past week.
              </p>
              <div className="mt-6 grid gap-3">
                {timeDistribution.map((entry) => (
                  <div key={entry.label} className="flex items-center justify-between rounded-2xl bg-white/70 px-4 py-3">
                    <span className="text-sm text-slate-600">{entry.label}</span>
                    <span className="text-sm font-medium text-slate-900">{entry.count}</span>
                  </div>
                ))}
              </div>
            </Card>
          </section>

          <section className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <h2 className="font-display text-xl">Top blockers</h2>
              <p className="mt-2 text-sm text-slate-500">Most frequent blockers this week.</p>
              <div className="mt-6 space-y-3">
                {topBlockers.map(([blocker, count]) => (
                  <div key={blocker} className="rounded-2xl border border-white/60 bg-white/80 p-4">
                    <p className="text-sm font-semibold text-slate-900">{blocker}</p>
                    <p className="mt-1 text-xs text-slate-400">{count} times</p>
                  </div>
                ))}
                {topBlockers.length === 0 && (
                  <p className="text-sm text-slate-500">Log friction to surface your top blockers.</p>
                )}
              </div>
            </Card>
            <Card>
              <h2 className="font-display text-xl">This week</h2>
              <p className="mt-2 text-sm text-slate-500">Last update {formatShortDate(new Date())}</p>
              <div className="mt-6 space-y-4">
                <div className="rounded-2xl bg-slate-900/90 p-4 text-white">
                  <p className="text-xs uppercase tracking-wide text-slate-300">Momentum score</p>
                  <p className="mt-2 text-3xl font-display">{data.stats.momentumScore}</p>
                </div>
                <div className="rounded-2xl bg-white/80 p-4">
                  <p className="text-xs uppercase tracking-wide text-slate-400">Current streak</p>
                  <p className="mt-2 text-2xl font-display text-slate-900">{data.stats.streakCount} days</p>
                </div>
              </div>
            </Card>
          </section>
        </TabsContent>
        <TabsContent value="signals">
          <Card>
            <h2 className="font-display text-xl">Cluster signal palette</h2>
            <p className="mt-2 text-sm text-slate-500">
              Signals extracted from your recent friction logs.
            </p>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {data.clusters?.map((cluster) => (
                <div key={cluster.key} className="rounded-2xl border border-white/60 bg-white/80 p-4">
                  <p className="text-sm font-semibold text-slate-900">{cluster.name}</p>
                  <p className="mt-1 text-xs text-slate-500">{cluster.description}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {cluster.signals.map((signal) => (
                      <span
                        key={signal}
                        className="rounded-full border border-slate-200 bg-white/80 px-3 py-1 text-xs text-slate-600"
                      >
                        {signal}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
              {!data.clusters && (
                <p className="text-sm text-slate-500">
                  Run clustering from the dashboard to see signals here.
                </p>
              )}
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
