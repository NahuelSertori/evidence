import type { UIMessage } from "ai";
import { cn } from "@/lib/utils";
import { TaskCard } from "./TaskCard";
import { TaskList } from "./TaskList";
import { WorkloadChart } from "./WorkloadChart";
import { WeeklySummaryCard } from "./WeeklySummaryCard";

interface Props {
  message: UIMessage;
}

export function MessageBubble({ message }: Props) {
  const isUser = message.role === "user";

  return (
    <div className={cn("flex", isUser ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[88%] sm:max-w-[80%] flex flex-col gap-2",
          isUser
            ? "items-end"
            : "items-start",
        )}
      >
        {message.parts.map((part, i) => (
          <Part key={i} part={part} isUser={isUser} />
        ))}
      </div>
    </div>
  );
}

function Part({
  part,
  isUser,
}: {
  part: UIMessage["parts"][number];
  isUser: boolean;
}) {
  if (part.type === "text") {
    if (!part.text) return null;
    return (
      <div
        className={cn(
          "rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed whitespace-pre-wrap",
          isUser
            ? "bg-emerald-600 text-white rounded-br-md"
            : "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 rounded-bl-md",
        )}
      >
        {part.text}
      </div>
    );
  }

  if (!part.type.startsWith("tool-")) return null;

  const toolPart = part as Extract<typeof part, { type: `tool-${string}` }>;
  if (toolPart.state === "input-streaming" || toolPart.state === "input-available") {
    return <ToolPending label={toolPart.type.replace("tool-", "")} />;
  }
  if (toolPart.state === "output-error") {
    return (
      <div className="text-xs text-rose-600 italic">
        Error en la herramienta.
      </div>
    );
  }
  if (toolPart.state !== "output-available") return null;

  const output = toolPart.output as unknown;
  return <ToolResult name={toolPart.type.replace("tool-", "")} output={output} />;
}

function ToolPending({ label }: { label: string }) {
  return (
    <div className="text-xs text-zinc-500 italic inline-flex items-center gap-1.5">
      <span className="size-1.5 rounded-full bg-zinc-400 animate-pulse" />
      {labelEs(label)}…
    </div>
  );
}

function labelEs(name: string): string {
  switch (name) {
    case "createTask": return "Creando tarea";
    case "listTasks": return "Buscando tareas";
    case "completeTask": return "Cerrando tarea";
    case "getWorkload": return "Mirando la carga del equipo";
    case "listMembers": return "Buscando miembros";
    case "createMember": return "Sumando miembro";
    case "createReminder": return "Anotando recordatorio";
    case "generateWeeklySummary": return "Armando resumen semanal";
    default: return name;
  }
}

interface ToolOk {
  ok: true;
  [k: string]: unknown;
}
interface ToolErr {
  ok: false;
  error: string;
}
type ToolOutput = ToolOk | ToolErr;

function ToolResult({ name, output }: { name: string; output: unknown }) {
  const o = output as ToolOutput;
  if (o && typeof o === "object" && "ok" in o && o.ok === false) {
    return (
      <div className="text-xs text-rose-600 italic max-w-md">{o.error}</div>
    );
  }
  if (!o || typeof o !== "object" || !("ok" in o)) return null;

  switch (name) {
    case "createTask": {
      const task = (o as ToolOk).task as Parameters<typeof TaskCard>[0]["task"];
      if (!task) return null;
      return <TaskCard task={task} />;
    }
    case "completeTask": {
      const task = (o as ToolOk).task as Parameters<typeof TaskCard>[0]["task"];
      if (!task) return null;
      return <TaskCard task={task} completed />;
    }
    case "listTasks": {
      const tasks = (o as ToolOk).tasks as Parameters<typeof TaskList>[0]["tasks"];
      if (!tasks) return null;
      return <TaskList tasks={tasks} />;
    }
    case "getWorkload": {
      const workload = (o as ToolOk).workload as Parameters<typeof WorkloadChart>[0]["workload"];
      if (!workload) return null;
      return <WorkloadChart workload={workload} />;
    }
    case "generateWeeklySummary": {
      const text = (o as ToolOk).whatsapp_text as string | undefined;
      if (!text) return null;
      return <WeeklySummaryCard text={text} />;
    }
    case "createReminder": {
      const reminder = (o as ToolOk).reminder as { title: string; due_date: string; recurrence: string } | undefined;
      if (!reminder) return null;
      return (
        <div className="rounded-xl border border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/40 px-3 py-2 text-sm">
          ⏰ <strong>{reminder.title}</strong> · {reminder.due_date}
          {reminder.recurrence !== "once" && (
            <span className="text-xs ml-1 text-amber-700 dark:text-amber-300">
              ({reminder.recurrence})
            </span>
          )}
        </div>
      );
    }
    case "createMember": {
      const member = (o as ToolOk).member as { name: string } | undefined;
      if (!member) return null;
      return (
        <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-3 py-1.5 text-sm">
          👤 <strong>{member.name}</strong> sumado al equipo
        </div>
      );
    }
    case "listMembers": {
      const members = (o as ToolOk).members as Array<{ id: string; name: string }> | undefined;
      if (!members) return null;
      return (
        <div className="flex flex-wrap gap-1.5">
          {members.map((m) => (
            <span
              key={m.id}
              className="text-xs px-2 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800"
            >
              {m.name}
            </span>
          ))}
        </div>
      );
    }
    default:
      return null;
  }
}
