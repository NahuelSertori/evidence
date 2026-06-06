import { tool } from "ai";
import { z } from "zod";
import {
  completeTaskById,
  createTask as dbCreateTask,
  findTaskByTitle,
  getWeeklySummary,
  getWorkload,
  listTasks,
} from "@/lib/db/tasks";
import {
  createMember,
  findMemberByName,
  listMembers,
} from "@/lib/db/members";
import { createReminder } from "@/lib/db/reminders";
import { summaryToWhatsAppText } from "@/lib/whatsapp/share";
import { trelloTools } from "./trello-tools";

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Usar formato YYYY-MM-DD");

export const pmTools = {
  createTask: tool({
    description:
      "Crear una nueva tarea y asignarla a alguien del equipo. Si no encontrás a la persona, devuelve un error indicando que hay que crearla.",
    inputSchema: z.object({
      title: z.string().min(2).describe("Título corto y accionable de la tarea"),
      assignee: z
        .string()
        .describe("Nombre (o parte) de la persona responsable"),
      due_date: isoDate.optional().describe("Fecha límite YYYY-MM-DD"),
      priority: z.enum(["normal", "urgent"]).default("normal"),
      project: z.string().optional().describe("Proyecto, área o equipo"),
      description: z.string().optional(),
    }),
    execute: async ({ title, assignee, due_date, priority, project, description }) => {
      const member = await findMemberByName(assignee);
      if (!member) {
        return {
          ok: false as const,
          error: `No encontré a "${assignee}" en el equipo. ¿Quién es? Decime el nombre exacto o pedime crearlo.`,
        };
      }
      const task = await dbCreateTask({
        title,
        assignee_id: member.id,
        due_date: due_date ?? null,
        priority,
        project: project ?? null,
        description: description ?? null,
      });
      return { ok: true as const, task };
    },
  }),

  listTasks: tool({
    description:
      "Listar tareas filtradas por persona, proyecto, estado o fecha límite. Si no se pasa filtro, devuelve las abiertas próximas a vencer.",
    inputSchema: z.object({
      assignee: z.string().optional().describe("Nombre de la persona"),
      project: z.string().optional(),
      status: z.enum(["pending", "in_progress", "done"]).optional(),
      due_before: isoDate.optional().describe("Tareas con vencimiento <= a esta fecha"),
    }),
    execute: async ({ assignee, project, status, due_before }) => {
      let assignee_id: string | null | undefined = undefined;
      if (assignee) {
        const m = await findMemberByName(assignee);
        if (!m) {
          return {
            ok: false as const,
            error: `No encontré a "${assignee}".`,
          };
        }
        assignee_id = m.id;
      }
      const tasks = await listTasks({
        assignee_id,
        project: project ?? null,
        status: status ?? null,
        due_before: due_before ?? null,
      });
      return { ok: true as const, tasks };
    },
  }),

  completeTask: tool({
    description:
      "Marcar una tarea como completada. Buscar por título parcial si no se pasa task_id.",
    inputSchema: z.object({
      task_id: z.string().uuid().optional(),
      task_title: z.string().optional().describe("Texto parcial para buscar la tarea"),
    }),
    execute: async ({ task_id, task_title }) => {
      let id = task_id;
      if (!id && task_title) {
        const found = await findTaskByTitle(task_title);
        if (!found) {
          return {
            ok: false as const,
            error: `No encontré una tarea abierta que matchee "${task_title}".`,
          };
        }
        id = found.id;
      }
      if (!id) {
        return { ok: false as const, error: "Falta task_id o task_title." };
      }
      const task = await completeTaskById(id);
      return { ok: true as const, task };
    },
  }),

  getWorkload: tool({
    description:
      "Ver la carga del equipo: cantidad de tareas abiertas, vencidas y urgentes por persona.",
    inputSchema: z.object({
      project: z.string().optional(),
    }),
    execute: async ({ project }) => {
      const workload = await getWorkload(project ?? null);
      return { ok: true as const, workload };
    },
  }),

  listMembers: tool({
    description: "Listar los miembros del equipo.",
    inputSchema: z.object({}),
    execute: async () => {
      const members = await listMembers();
      return { ok: true as const, members };
    },
  }),

  createMember: tool({
    description: "Sumar a una persona nueva al equipo.",
    inputSchema: z.object({
      name: z.string().min(1),
      email: z.string().email().optional(),
    }),
    execute: async ({ name, email }) => {
      const member = await createMember(name, email);
      return { ok: true as const, member };
    },
  }),

  createReminder: tool({
    description:
      "Crear un recordatorio de vencimiento recurrente (certificado, pago, renovación, entrega de reporte).",
    inputSchema: z.object({
      title: z.string().min(2),
      due_date: isoDate,
      recurrence: z
        .enum(["once", "weekly", "monthly", "quarterly", "yearly"])
        .default("once"),
    }),
    execute: async ({ title, due_date, recurrence }) => {
      const reminder = await createReminder({ title, due_date, recurrence });
      return { ok: true as const, reminder };
    },
  }),

  generateWeeklySummary: tool({
    description:
      "Generar el resumen semanal del equipo formateado para compartir por WhatsApp. Incluye tareas completadas, vencidas, pendientes y carga del equipo.",
    inputSchema: z.object({
      project: z.string().optional(),
    }),
    execute: async ({ project }) => {
      const summary = await getWeeklySummary(project ?? null);
      const whatsapp_text = summaryToWhatsAppText(summary);
      return { ok: true as const, summary, whatsapp_text };
    },
  }),

  ...trelloTools,
};

export type PmTools = typeof pmTools;
