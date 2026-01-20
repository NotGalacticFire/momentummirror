"use client";

import type { FrictionLog } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import { Badge } from "@/components/ui/badge";

export function FrictionLogList({ logs }: { logs: FrictionLog[] }) {
  if (logs.length === 0) {
    return (
      <div className="glass-card p-6 text-center">
        <p className="font-display text-lg text-slate-800">No friction logs yet</p>
        <p className="mt-2 text-sm text-slate-500">Capture your first blocker to seed the mirror.</p>
      </div>
    );
  }

  return (
    <div className="glass-card p-6">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-xl text-slate-900">Recent friction logs</h3>
        <span className="text-xs text-slate-400">{logs.length} entries</span>
      </div>
      <div className="mt-4 space-y-3">
        {logs.map((log) => (
          <FrictionLogRow key={log.id} log={log} />
        ))}
      </div>
    </div>
  );
}

function FrictionLogRow({ log }: { log: FrictionLog }) {
  return (
    <div className="rounded-2xl border border-white/60 bg-white/80 p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-slate-900">{log.intent}</p>
          <p className="mt-1 text-sm text-slate-500 line-clamp-2">{log.blocker}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge>Energy {log.energy}</Badge>
          <Badge>{log.timeAvailableMin} min</Badge>
          <span className="text-xs text-slate-400">{formatDateTime(log.createdAt)}</span>
        </div>
      </div>
    </div>
  );
}
