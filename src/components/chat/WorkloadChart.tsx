import type { WorkloadRow } from "@/lib/db/tasks";
import { cn } from "@/lib/utils";

export function WorkloadChart({ workload }: { workload: WorkloadRow[] }) {
  if (workload.length === 0) {
    return <p className="text-sm text-zinc-500 italic">Nadie tiene tareas abiertas.</p>;
  }
  const max = Math.max(
    1,
    ...workload.map((w) => w.pending + w.in_progress),
  );

  return (
    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-3 flex flex-col gap-3 shadow-sm">
      <p className="text-xs uppercase tracking-wide font-semibold text-zinc-500">
        Carga del equipo
      </p>
      <ul className="flex flex-col gap-2.5">
        {workload.map((w) => {
          const total = w.pending + w.in_progress;
          const pct = (total / max) * 100;
          const tone =
            w.overdue > 0
              ? "bg-rose-500"
              : w.urgent > 0
                ? "bg-amber-500"
                : "bg-emerald-500";
          return (
            <li key={w.member_id} className="flex flex-col gap-1">
              <div className="flex items-baseline justify-between text-sm">
                <span className="font-medium">{w.name}</span>
                <span className="tabular-nums text-zinc-600 dark:text-zinc-400">
                  {total} {total === 1 ? "tarea" : "tareas"}
                </span>
              </div>
              <div className="h-2 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                <div
                  className={cn("h-full rounded-full", tone)}
                  style={{ width: `${pct}%` }}
                />
              </div>
              {(w.overdue > 0 || w.urgent > 0) && (
                <div className="flex gap-2 text-xs">
                  {w.overdue > 0 && (
                    <span className="text-rose-600">🔴 {w.overdue} vencidas</span>
                  )}
                  {w.urgent > 0 && (
                    <span className="text-amber-600">⚠️ {w.urgent} urgentes</span>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
