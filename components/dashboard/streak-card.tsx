"use client";

import { useEffect } from "react";
import { Card } from "@/components/ui/card";
import { animate, motion, useMotionValue, useTransform } from "framer-motion";

export function StreakCard({ streak }: { streak: number }) {
  const motionValue = useMotionValue(streak);
  const rounded = useTransform(motionValue, (latest) => Math.round(latest));

  useEffect(() => {
    const controls = animate(motionValue, streak, { duration: 0.5 });
    return () => controls.stop();
  }, [motionValue, streak]);

  return (
    <Card className="relative overflow-hidden">
      <p className="text-sm text-slate-500">Momentum streak</p>
      <div className="mt-3 flex items-baseline gap-2">
        <motion.span className="font-display text-4xl">{rounded}</motion.span>
        <span className="text-sm text-slate-400">days</span>
      </div>
      <p className="mt-4 text-sm text-slate-500">
        Keep one small win daily to extend the streak.
      </p>
      <motion.div
        className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-teal-400/10"
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ duration: 5, repeat: Infinity }}
      />
    </Card>
  );
}
