import { listMembers } from "@/lib/db/members";
import { getWorkload } from "@/lib/db/tasks";
import { TeamWorkload } from "@/components/admin/TeamWorkload";

export const dynamic = "force-dynamic";

export default async function TeamPage() {
  const [members, workload] = await Promise.all([listMembers(), getWorkload()]);

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-bold">Equipo</h1>
        <p className="text-sm text-zinc-500">
          Miembros y carga actual. Se actualiza solo cuando el bot crea tareas.
        </p>
      </header>

      <TeamWorkload workload={workload} />

      <section>
        <h2 className="text-sm font-semibold mb-2">Miembros ({members.length})</h2>
        <ul className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 divide-y divide-zinc-100 dark:divide-zinc-800">
          {members.map((m) => (
            <li
              key={m.id}
              className="px-4 py-3 flex items-center justify-between text-sm"
            >
              <div>
                <p className="font-medium">{m.name}</p>
                <p className="text-xs text-zinc-500">
                  {m.email ?? "—"}{" "}
                  {m.role === "admin" && (
                    <span className="ml-1 inline-flex items-center text-[10px] uppercase tracking-wide font-semibold text-emerald-700 dark:text-emerald-400">
                      Admin
                    </span>
                  )}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
