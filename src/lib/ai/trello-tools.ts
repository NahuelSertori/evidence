import { tool } from "ai";
import { z } from "zod";
import {
  countTrelloTasksByUser,
  createTrelloTask,
  listTrelloBoards,
  listTrelloCategories,
  listTrelloMembers,
  listTrelloTasks,
} from "@/lib/trello/service";

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Usar formato YYYY-MM-DD");

function toolError(error: unknown) {
  return {
    ok: false as const,
    error:
      error instanceof Error
        ? error.message
        : "No se pudo completar la operación en Trello.",
  };
}

export const trelloTools = {
  trelloListBoards: tool({
    description:
      "Listar los tableros abiertos de la cuenta de Trello conectada. Usar cuando el usuario no especificó tablero y hay que descubrir las opciones.",
    inputSchema: z.object({}),
    execute: async () => {
      try {
        return { ok: true as const, boards: await listTrelloBoards() };
      } catch (error) {
        return toolError(error);
      }
    },
  }),

  trelloListCategories: tool({
    description:
      "Listar las categorías disponibles en un tablero de Trello. Devuelve tanto listas/columnas como etiquetas, porque el usuario puede llamar categoría a cualquiera de las dos.",
    inputSchema: z.object({
      board: z
        .string()
        .optional()
        .describe("Nombre, ID, shortLink o URL del tablero"),
    }),
    execute: async ({ board }) => {
      try {
        return {
          ok: true as const,
          ...(await listTrelloCategories(board)),
        };
      } catch (error) {
        return toolError(error);
      }
    },
  }),

  trelloListMembers: tool({
    description:
      "Listar las personas que son miembros de un tablero de Trello. Usar para descubrir nombres válidos antes de asignar una tarea.",
    inputSchema: z.object({
      board: z.string().optional().describe("Nombre o ID del tablero"),
    }),
    execute: async ({ board }) => {
      try {
        return { ok: true as const, ...(await listTrelloMembers(board)) };
      } catch (error) {
        return toolError(error);
      }
    },
  }),

  trelloListTasks: tool({
    description:
      "Listar tarjetas abiertas de Trello. Permite filtrar por categoría (nombre de lista o etiqueta) y por persona asignada.",
    inputSchema: z.object({
      board: z.string().optional().describe("Nombre o ID del tablero"),
      category: z
        .string()
        .optional()
        .describe("Nombre de una lista/columna o etiqueta"),
      assignee: z
        .string()
        .optional()
        .describe("Nombre completo o username del miembro"),
    }),
    execute: async (input) => {
      try {
        return { ok: true as const, ...(await listTrelloTasks(input)) };
      } catch (error) {
        return toolError(error);
      }
    },
  }),

  trelloCountTasksByUser: tool({
    description:
      "Contar cuántas tarjetas abiertas de Trello tiene asignadas una persona. También devuelve las tarjetas para poder resumirlas.",
    inputSchema: z.object({
      assignee: z.string().describe("Nombre completo o username del miembro"),
      board: z.string().optional().describe("Nombre o ID del tablero"),
    }),
    execute: async (input) => {
      try {
        return {
          ok: true as const,
          ...(await countTrelloTasksByUser(input)),
        };
      } catch (error) {
        return toolError(error);
      }
    },
  }),

  trelloCreateTask: tool({
    description:
      "Crear una tarjeta en Trello y asignarla a una persona del tablero. La lista es la columna de destino; las etiquetas son opcionales. Si no se indica lista, usa Pendiente/To Do/Backlog o la primera lista abierta.",
    inputSchema: z.object({
      title: z.string().min(2).describe("Título accionable de la tarjeta"),
      assignee: z.string().describe("Nombre completo o username del responsable"),
      board: z.string().optional().describe("Nombre o ID del tablero"),
      list: z
        .string()
        .optional()
        .describe("Lista/columna de destino, por ejemplo Pendiente"),
      labels: z
        .array(z.string())
        .optional()
        .describe("Nombres de etiquetas existentes"),
      description: z.string().optional(),
      due_date: isoDate.optional().describe("Fecha límite YYYY-MM-DD"),
    }),
    execute: async ({
      title,
      assignee,
      board,
      list,
      labels,
      description,
      due_date,
    }) => {
      try {
        return {
          ok: true as const,
          ...(await createTrelloTask({
            title,
            assignee,
            board,
            list,
            labels,
            description,
            dueDate: due_date,
          })),
        };
      } catch (error) {
        return toolError(error);
      }
    },
  }),
};
