"use client";

import { motion } from "framer-motion";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { HeatmapMatrix } from "@/lib/heatmap";
import { formatDayLabel } from "@/lib/format";
import { cn } from "@/lib/utils";

export type HeatmapSelection = { dateKey: string; bucket: number } | null;

export function Heatmap({
  matrix,
  selected,
  onSelect
}: {
  matrix: HeatmapMatrix;
  selected: HeatmapSelection;
  onSelect: (selection: HeatmapSelection) => void;
}) {
  const maxCount = Math.max(1, ...matrix.cells.map((cell) => cell.count));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>Last 7 days</span>
        <span>Friction density by time of day</span>
      </div>
      <div className="grid grid-cols-[auto_1fr] gap-3">
        <div className="grid gap-2 text-xs text-slate-400">
          {matrix.days.map((day) => (
            <span key={day} className="h-6 flex items-center">
              {formatDayLabel(day)}
            </span>
          ))}
        </div>
        <div className="grid gap-2">
          {matrix.days.map((day) => (
            <div key={day} className="grid grid-cols-12 gap-2">
              {matrix.buckets.map((bucket) => {
                const cell = matrix.cells.find(
                  (item) => item.dateKey === day && item.bucket === bucket
                );
                const count = cell?.count ?? 0;
                const intensity = count / maxCount;
                const isSelected = selected?.dateKey === day && selected?.bucket === bucket;

                const dayLabel = formatDayLabel(day);
                const timeLabel = new Date(`${day}T${String(bucket * 2).padStart(2, "0")}:00:00`).toLocaleTimeString(
                  "en-US",
                  { hour: "numeric", minute: "2-digit" }
                );

                return (
                  <Tooltip key={`${day}-${bucket}`}>
                    <TooltipTrigger asChild>
                      <motion.button
                        type="button"
                        className={cn(
                          "h-6 rounded-lg border border-transparent",
                          isSelected && "border-teal-400"
                        )}
                        style={{
                          background: `linear-gradient(135deg, rgba(45,212,191,${0.15 + intensity * 0.6}), rgba(125,211,252,${0.1 + intensity * 0.4}))`
                        }}
                        whileHover={{ y: -2, scale: 1.02 }}
                        onClick={() =>
                          onSelect(isSelected ? null : { dateKey: day, bucket })
                        }
                        aria-label={`${day} bucket ${bucket}`}
                      />
                    </TooltipTrigger>
                    <TooltipContent>
                      {dayLabel} {timeLabel}: {count} friction logs
                    </TooltipContent>
                  </Tooltip>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
