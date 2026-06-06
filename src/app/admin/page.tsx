import { AlertTriangle, CheckCircle2, ListChecks, Users } from "lucide-react";
import { getWeeklySummary, listTasks } from "@/lib/db/tasks";
import { listMembers } from "@/lib/db/members";
import { Kpi } from "@/components/admin/Kpi";
import { TeamWorkload } from "@/components/admin/TeamWorkload";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const [summary, members, recent] = await Promise.all([
    getWeeklySummary(),
    listMembers(),
    listTasks({}),
  ]);

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col gap-8">
      <header>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          Dashboard
        </h1>
        <p className="text-sm text-zinc-500">
          Cómo va tu equipo en esta organización.
        </p>
      </header>

      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Kpi
          label="Activas"
          value={summary.pending.length + summary.overdue.length}
          icon={ListChecks}
        />
        <Kpi
          label="Cerradas (7d)"
          value={summary.completed_this_week.length}
          icon={CheckCircle2}
          tone="ok"
        />
        <Kpi
          label="Vencidas"
          value={summary.overdue.length}
          icon={AlertTriangle}
          tone={summary.overdue.length > 0 ? "danger" : "default"}
        />
        <Kpi label="Miembros" value={members.length} icon={Users} />
      </section>

      <section className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <TeamWorkload workload={summary.workload} />
        </div>
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
          <div className="px-4 py-3 border-b border-zinc-200 dark:border-zinc-800">
            <h2 className="text-sm font-semibold">Últimas tareas</h2>
          </div>
          <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {recent.slice(0, 8).map((t) => (
              <li key={t.id} className="px-4 py-2.5 text-sm flex flex-col gap-0.5">
                <p className="font-medium leading-tight truncate">{t.title}</p>
                <p className="text-xs text-zinc-500">
                  {t.assignee_name ?? "Sin asignar"} · {formatDate(t.due_date)}
                  {t.priority === "urgent" && (
                    <span className="text-rose-600 font-medium ml-1">· URGENTE</span>
                  )}
                </p>
              </li>
            ))}
            {recent.length === 0 && (
              <li className="px-4 py-6 text-sm text-zinc-500 italic">
                Todavía no hay tareas. Pedile al bot que cree la primera.
              </li>
            )}
          </ul>
        </div>
      </section>
    </div>
  );
}
