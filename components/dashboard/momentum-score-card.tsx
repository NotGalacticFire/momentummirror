"use client";

import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";
import { ArrowUpRight, ArrowDownRight, Minus } from "lucide-react";

export function MomentumScoreCard({ score, trend }: { score: number; trend: "up" | "down" | "flat" }) {
  const TrendIcon = trend === "up" ? ArrowUpRight : trend === "down" ? ArrowDownRight : Minus;
  const trendLabel = trend === "up" ? "Trending up" : trend === "down" ? "Trending down" : "Stable";

  return (
    <Card className="relative overflow-hidden">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">Momentum score</p>
          <div className="mt-2 flex items-end gap-2">
            <motion.span
              key={score}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-display text-4xl"
            >
              {score}
            </motion.span>
            <span className="text-sm text-slate-400">/ 100</span>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-teal-500/10 px-3 py-1 text-xs font-medium text-teal-700">
          <TrendIcon className="h-3.5 w-3.5" />
          {trendLabel}
        </span>
      </div>
      <div className="mt-6">
        <div className="h-2 w-full rounded-full bg-slate-200">
          <motion.div
            className="h-2 rounded-full bg-gradient-to-r from-teal-400 via-sky-400 to-amber-300"
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(100, Math.max(0, score))}%` }}
            transition={{ duration: 0.8 }}
          />
        </div>
      </div>
    </Card>
  );
}
