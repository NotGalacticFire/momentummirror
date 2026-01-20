"use client";

import { useState, type FormEvent } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { toast } from "sonner";
import { createFrictionLog, generateIntervention } from "@/lib/api";
import { cn } from "@/lib/utils";

const ENERGY_LEVELS = [1, 2, 3, 4, 5];

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function FrictionCaptureModal({ open, onOpenChange }: Props) {
  const [intent, setIntent] = useState("");
  const [blocker, setBlocker] = useState("");
  const [energy, setEnergy] = useState(3);
  const [timeAvailable, setTimeAvailable] = useState(10);
  const [autoGenerate, setAutoGenerate] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setIsSubmitting(true);
    const payload = {
      intent,
      blocker,
      energy,
      timeAvailableMin: timeAvailable
    };

    const result = await createFrictionLog(payload);
    if ("error" in result) {
      toast.error(result.error.message ?? "Failed to log friction");
      setIsSubmitting(false);
      return;
    }

    if (autoGenerate) {
      const generated = await generateIntervention({ energy, timeAvailableMin: timeAvailable });
      if ("error" in generated) {
        toast.message("Log saved", { description: "Intervention is available when ready." });
      } else {
        toast.success("Log saved + intervention ready");
      }
    } else {
      toast.success("Friction logged");
    }

    setIntent("");
    setBlocker("");
    setEnergy(3);
    setTimeAvailable(10);
    setAutoGenerate(true);
    onOpenChange(false);
    setIsSubmitting(false);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("momentum:refresh"));
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Log a friction moment</DialogTitle>
          <DialogDescription>
            Capture the smallest point of resistance. We will mirror patterns back.
          </DialogDescription>
        </DialogHeader>
        <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700" htmlFor="intent">
              Intent
            </label>
            <Input
              id="intent"
              value={intent}
              maxLength={120}
              onChange={(event) => setIntent(event.target.value)}
              placeholder="e.g. Start weekly plan"
              required
            />
            <p className="text-xs text-slate-400">{intent.length}/120</p>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700" htmlFor="blocker">
              Blocker
            </label>
            <Textarea
              id="blocker"
              value={blocker}
              maxLength={180}
              onChange={(event) => setBlocker(event.target.value)}
              placeholder="What made it hard to start?"
              required
            />
            <p className="text-xs text-slate-400">{blocker.length}/180</p>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Energy</label>
            <div className="grid grid-cols-5 gap-2">
              {ENERGY_LEVELS.map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setEnergy(level)}
                  className={cn(
                    "rounded-2xl border px-3 py-2 text-sm font-medium transition",
                    energy === level
                      ? "border-teal-400 bg-teal-500 text-white shadow-glow"
                      : "border-slate-200 bg-white/70 text-slate-700 hover:border-slate-300"
                  )}
                  aria-pressed={energy === level}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">
              Time available: {timeAvailable} min
            </label>
            <Slider
              min={1}
              max={30}
              step={1}
              value={[timeAvailable]}
              onValueChange={(value) => setTimeAvailable(value[0] ?? 10)}
              aria-label="Time available"
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-slate-300 text-teal-500"
              checked={autoGenerate}
              onChange={(event) => setAutoGenerate(event.target.checked)}
            />
            Generate next best action after saving
          </label>
          <div className="flex items-center justify-between pt-2">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="accent" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : "Save friction"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
