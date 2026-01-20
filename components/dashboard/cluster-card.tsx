"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type Props = {
  name: string;
  description: string;
  share: number;
  count: number;
  selected: boolean;
  onClick: () => void;
};

export function ClusterCard({ name, description, share, count, selected, onClick }: Props) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      className={cn(
        "glass-panel rounded-2xl text-left transition",
        selected ? "ring-2 ring-teal-400" : "hover:shadow-soft"
      )}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <div
        className={cn(
          "relative overflow-hidden rounded-2xl p-5",
          selected && "mirror-border animate-pulseGlow"
        )}
      >
        <div className="relative z-10">
          <div className="flex items-center justify-between">
            <p className="font-display text-lg text-slate-900">{name}</p>
            <span className="text-xs font-semibold text-teal-600">{share}%</span>
          </div>
          <p className="mt-2 text-sm text-slate-500 line-clamp-2">{description}</p>
          <p className="mt-4 text-xs text-slate-400">{count} logs</p>
        </div>
      </div>
    </motion.button>
  );
}
