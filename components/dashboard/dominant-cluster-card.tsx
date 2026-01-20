"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { runClustering } from "@/lib/api";
import { toast } from "sonner";
import type { Cluster } from "@/lib/api";
import { Sparkles } from "lucide-react";

export function DominantClusterCard({
  dominantCluster
}: {
  dominantCluster: Cluster | null;
}) {
  async function handleRunClustering() {
    const result = await runClustering({});
    if ("error" in result) {
      toast.error(result.error.message ?? "Unable to run clustering");
      return;
    }
    toast.success("Clusters updated");
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("momentum:refresh"));
    }
  }

  return (
    <Card className="relative">
      <p className="text-sm text-slate-500">Dominant friction cluster</p>
      {dominantCluster ? (
        <>
          <p className="mt-3 font-display text-2xl text-slate-900">{dominantCluster.name}</p>
          <p className="mt-2 text-sm text-slate-500">{dominantCluster.description}</p>
        </>
      ) : (
        <div className="mt-4 space-y-3">
          <p className="text-sm text-slate-500">No clusters yet. Run the mirror engine to reveal patterns.</p>
          <Button variant="accent" onClick={handleRunClustering}>
            <Sparkles className="h-4 w-4" />
            Run clustering
          </Button>
        </div>
      )}
      <div className="absolute inset-x-6 bottom-6 h-px bg-gradient-to-r from-transparent via-teal-400/60 to-transparent" />
    </Card>
  );
}
