import { CalendarDays, CheckCircle2, Flag, User } from "lucide-react";
import type { TaskWithAssignee } from "@/lib/db/tasks";
import { cn, formatDate } from "@/lib/utils";

interface Props {
  task: TaskWithAssignee;
  completed?: boolean;
}

export function TaskCard({ task, completed = false }: Props) {
  const isUrgent = task.priority === "urgent";
  const isDone = completed || task.status === "done";

  return (
    <div
      className={cn(
        "rounded-xl border bg-white dark:bg-zinc-950 px-3 py-2.5 text-sm flex flex-col gap-1.5 shadow-sm",
        isUrgent
          ? "border-rose-200 dark:border-rose-900"
          : "border-zinc-200 dark:border-zinc-800",
      )}
    >
      <div className="flex items-start gap-2">
        {isDone ? (
          <CheckCircle2 className="size-4 mt-0.5 text-emerald-600 shrink-0" />
        ) : isUrgent ? (
          <Flag className="size-4 mt-0.5 text-rose-600 shrink-0" />
        ) : (
          <div className="size-4 mt-0.5 rounded-full border-2 border-zinc-400 shrink-0" />
        )}
        <p
          className={cn(
            "font-medium leading-tight",
            isDone && "line-through text-zinc-500",
          )}
        >
          {task.title}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-600 dark:text-zinc-400 pl-6">
        {task.assignee_name && (
          <span className="inline-flex items-center gap-1">
            <User className="size-3" />
            {task.assignee_name}
          </span>
        )}
        {task.due_date && (
          <span className="inline-flex items-center gap-1">
            <CalendarDays className="size-3" />
            {formatDate(task.due_date)}
          </span>
        )}
        {task.project && (
          <span className="inline-flex items-center gap-1">
            <span className="size-1.5 rounded-full bg-zinc-400" />
            {task.project}
          </span>
        )}
        {isUrgent && !isDone && (
          <span className="text-rose-600 font-medium">URGENTE</span>
        )}
      </div>
    </div>
  );
}
