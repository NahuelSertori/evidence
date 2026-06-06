import type { WorkloadRow } from "@/lib/db/tasks";
import { cn } from "@/lib/utils";

function tone(w: WorkloadRow): "ok" | "warn" | "danger" {
  if (w.overdue > 0) return "danger";
  if (w.urgent > 0 || w.pending + w.in_progress > 5) return "warn";
  return "ok";
}

const DOT = {
  ok: "bg-emerald-500",
  warn: "bg-amber-500",
  danger: "bg-rose-500",
} as const;

const BG = {
  ok: "bg-emerald-500",
  warn: "bg-amber-500",
  danger: "bg-rose-500",
} as const;

export function TeamWorkload({ workload }: { workload: WorkloadRow[] }) {
  if (workload.length === 0) {
    return (
      <p className="text-sm text-zinc-500 italic">No hay miembros cargados todavía.</p>
    );
  }
  const max = Math.max(1, ...workload.map((w) => w.pending + w.in_progress));

  return (
    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
      <div className="px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
        <h2 className="text-sm font-semibold">Carga del equipo</h2>
        <p className="text-xs text-zinc-500">{workload.length} miembros</p>
      </div>
      <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
        {workload.map((w) => {
          const total = w.pending + w.in_progress;
          const pct = (total / max) * 100;
          const t = tone(w);
          return (
            <li key={w.member_id} className="px-4 py-3 flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between text-sm">
                <span className="inline-flex items-center gap-2 font-medium">
                  <span className={cn("size-2 rounded-full", DOT[t])} />
                  {w.name}
                </span>
                <span className="tabular-nums text-zinc-600 dark:text-zinc-400">
                  {total} abiertas
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                <div
                  className={cn("h-full rounded-full", BG[t])}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <div className="flex gap-3 text-xs text-zinc-600 dark:text-zinc-400 pt-0.5">
                <span>Pendientes {w.pending}</span>
                <span>En curso {w.in_progress}</span>
                {w.overdue > 0 && (
                  <span className="text-rose-600 font-medium">
                    Vencidas {w.overdue}
                  </span>
                )}
                {w.urgent > 0 && (
                  <span className="text-amber-600 font-medium">
                    Urgentes {w.urgent}
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
