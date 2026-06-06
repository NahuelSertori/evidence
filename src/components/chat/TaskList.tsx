import type { TaskWithAssignee } from "@/lib/db/tasks";
import { TaskCard } from "./TaskCard";

export function TaskList({ tasks }: { tasks: TaskWithAssignee[] }) {
  if (tasks.length === 0) {
    return (
      <p className="text-sm text-zinc-500 italic">No hay tareas que coincidan.</p>
    );
  }
  return (
    <div className="flex flex-col gap-2">
      {tasks.map((t) => (
        <TaskCard key={t.id} task={t} />
      ))}
    </div>
  );
}
