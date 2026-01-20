"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ExplainWhyAccordion } from "@/components/explain-why-accordion";
import { toast } from "sonner";
import { generateIntervention, markDone, markSkipped } from "@/lib/api";
import { consumeRegen, getRegenRemaining } from "@/lib/regen";
import type { Intervention } from "@/lib/api";
import { Check, RefreshCcw, X } from "lucide-react";

export function InterventionCard({
  intervention,
  defaultEnergy,
  defaultTime,
  onUpdate
}: {
  intervention: Intervention | null;
  defaultEnergy: number;
  defaultTime: number;
  onUpdate: (next: Intervention | null) => void;
}) {
  const [remaining, setRemaining] = useState(() => getRegenRemaining());
  const [celebrate, setCelebrate] = useState(false);
  const isPending = intervention?.status === "PENDING";
  const reasons =
    intervention?.whyJson && intervention.whyJson.length > 0
      ? intervention.whyJson
      : [
          "Micro-interventions are tuned to 60-second wins.",
          "Completing one resets momentum without draining energy.",
          "Log friction to unlock a personalized why."
        ];

  useEffect(() => {
    setRemaining(getRegenRemaining());
  }, [intervention?.id]);

  async function handleGenerate() {
    if (remaining <= 0) {
      toast.error("Regen limit reached for today");
      return;
    }

    const result = await generateIntervention({
      energy: defaultEnergy,
      timeAvailableMin: defaultTime
    });

    if ("error" in result) {
      toast.error(result.error.message ?? "Unable to generate intervention");
      return;
    }

    setRemaining(consumeRegen());
    const reasons = Array.isArray(result.data.whyJson) ? (result.data.whyJson as string[]) : [];
    onUpdate({
      id: result.data.id,
      title: result.data.title,
      instruction: result.data.instruction,
      whyJson: reasons,
      clusterKey: result.data.clusterKey,
      status: result.data.status
    });
    toast.success("New intervention ready");
  }

  async function handleDone() {
    if (!intervention) {
      return;
    }
    const result = await markDone({ id: intervention.id });
    if ("error" in result) {
      toast.error(result.error.message ?? "Unable to mark done");
      return;
    }
    setCelebrate(true);
    onUpdate({ ...intervention, status: "DONE" });
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("momentum:refresh"));
    }
    setTimeout(() => setCelebrate(false), 1200);
  }

  async function handleSkip() {
    if (!intervention) {
      return;
    }
    const result = await markSkipped({ id: intervention.id });
    if ("error" in result) {
      toast.error(result.error.message ?? "Unable to mark skipped");
      return;
    }
    onUpdate({ ...intervention, status: "SKIPPED" });
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("momentum:refresh"));
    }
  }

  return (
    <Card className="relative overflow-hidden">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">Next best action</p>
          <h3 className="mt-3 font-display text-2xl text-slate-900">
            {intervention?.title ?? "Generate a micro-intervention"}
          </h3>
        </div>
        <span className="text-xs text-slate-400">Regen left: {remaining}</span>
      </div>
      {intervention?.status && intervention.status !== "PENDING" && (
        <p className="mt-2 text-xs font-medium text-slate-500">
          Status: {intervention.status.toLowerCase()}
        </p>
      )}
      <p className="mt-4 text-lg text-slate-700">
        {intervention?.instruction ?? "Use your latest friction log to get a 60-second reset."}
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        <Button variant="accent" onClick={handleDone} disabled={!intervention || !isPending}>
          <Check className="h-4 w-4" />
          Done
        </Button>
        <Button variant="outline" onClick={handleSkip} disabled={!intervention || !isPending}>
          <X className="h-4 w-4" />
          Skip
        </Button>
        <Button variant="secondary" onClick={handleGenerate}>
          <RefreshCcw className="h-4 w-4" />
          Regenerate
        </Button>
      </div>
      <div className="mt-6">
        <ExplainWhyAccordion reasons={reasons} />
      </div>
      <AnimatePresence>
        {celebrate && (
          <motion.div
            className="pointer-events-none absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-teal-200/50 via-sky-200/40 to-amber-200/40"
              animate={{ opacity: [0.4, 0.7, 0] }}
              transition={{ duration: 1.1 }}
            />
            <motion.div
              className="absolute right-6 top-6 rounded-full bg-white/80 p-3 shadow-lg"
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
            >
              <Check className="h-5 w-5 text-teal-600" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}
