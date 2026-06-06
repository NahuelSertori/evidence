import "server-only";

import { getIntegration } from "@/lib/db/integrations";
import {
  TrelloApiError,
  TrelloClient,
  type TrelloBoard,
  type TrelloCard,
  type TrelloCredentials,
  type TrelloLabel,
  type TrelloList,
  type TrelloMember,
} from "./client";

export interface TrelloTask {
  id: string;
  name: string;
  description: string;
  due: string | null;
  due_complete: boolean;
  list: string;
  labels: string[];
  assignees: string[];
  url: string;
}

interface BoardContext {
  board: TrelloBoard;
  lists: TrelloList[];
  labels: TrelloLabel[];
  members: TrelloMember[];
  cards: TrelloCard[];
}

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

function findUnique<T>(
  items: T[],
  reference: string,
  fields: (item: T) => string[],
  kind: string,
): T {
  const wanted = normalize(reference);
  const exact = items.filter((item) =>
    fields(item).some((field) => normalize(field) === wanted),
  );
  if (exact.length === 1) return exact[0];

  const partial = items.filter((item) =>
    fields(item).some((field) => normalize(field).includes(wanted)),
  );
  if (partial.length === 1) return partial[0];
  if (exact.length > 1 || partial.length > 1) {
    throw new TrelloApiError(
      `Hay más de un ${kind} que coincide con "${reference}". Usá un nombre más específico.`,
    );
  }
  throw new TrelloApiError(`No encontré ${kind} "${reference}" en Trello.`);
}

function credentialsFromRecord(
  credentials: Record<string, string>,
): TrelloCredentials {
  return {
    apiKey: credentials.api_key?.trim(),
    token: credentials.token?.trim(),
    defaultBoard: credentials.board_id?.trim() || undefined,
  };
}

function credentialsFromEnvironment(): TrelloCredentials | null {
  const apiKey = process.env.TRELLO_API_KEY?.trim();
  const token = process.env.TRELLO_TOKEN?.trim();
  if (!apiKey && !token) return null;
  if (!apiKey || !token) {
    throw new TrelloApiError(
      "Trello requiere TRELLO_API_KEY y TRELLO_TOKEN en el entorno.",
    );
  }
  return {
    apiKey,
    token,
    defaultBoard: process.env.TRELLO_BOARD_ID?.trim() || undefined,
  };
}

async function getConfiguredCredentials(): Promise<TrelloCredentials> {
  const environmentCredentials = credentialsFromEnvironment();
  if (environmentCredentials) return environmentCredentials;

  const integration = await getIntegration("trello");
  if (!integration) {
    throw new TrelloApiError(
      "Trello no está configurado. Definí TRELLO_API_KEY y TRELLO_TOKEN o conectalo en Administración > Conexiones.",
    );
  }
  return credentialsFromRecord(integration.credentials);
}

async function getConfiguredClient(): Promise<TrelloClient> {
  return new TrelloClient(await getConfiguredCredentials());
}

async function resolveBoard(
  client: TrelloClient,
  reference?: string,
  defaultBoard?: string,
): Promise<TrelloBoard> {
  const boards = await client.listBoards();
  if (boards.length === 0) {
    throw new TrelloApiError("La cuenta conectada no tiene tableros abiertos.");
  }

  const selected = reference?.trim() || defaultBoard?.trim();
  if (selected) {
    return findUnique(
      boards,
      selected,
      (board) => [board.id, board.name, board.shortLink, board.url],
      "tablero",
    );
  }
  if (boards.length === 1) return boards[0];

  throw new TrelloApiError(
    `Hay varios tableros disponibles (${boards.map((board) => board.name).join(", ")}). Indicá cuál querés usar.`,
  );
}

async function getBoardContext(boardReference?: string): Promise<BoardContext> {
  const credentials = await getConfiguredCredentials();
  const client = new TrelloClient(credentials);
  const board = await resolveBoard(
    client,
    boardReference,
    credentials.defaultBoard,
  );
  const [lists, labels, members, cards] = await Promise.all([
    client.listBoardLists(board.id),
    client.listBoardLabels(board.id),
    client.listBoardMembers(board.id),
    client.listBoardCards(board.id),
  ]);
  return { board, lists, labels, members, cards };
}

function findMember(members: TrelloMember[], reference: string): TrelloMember {
  return findUnique(
    members,
    reference,
    (member) => [member.id, member.fullName, member.username],
    "miembro",
  );
}

function findList(lists: TrelloList[], reference: string): TrelloList {
  return findUnique(
    lists,
    reference,
    (list) => [list.id, list.name],
    "lista",
  );
}

function findLabel(labels: TrelloLabel[], reference: string): TrelloLabel {
  return findUnique(
    labels,
    reference,
    (label) => [label.id, label.name],
    "etiqueta",
  );
}

function defaultDestinationList(lists: TrelloList[]): TrelloList {
  const preferred =
    lists.find((list) =>
      /^(pendiente|pendientes|por hacer|to do|todo|backlog)$/i.test(
        list.name.trim(),
      ),
    ) ?? lists[0];
  if (!preferred) {
    throw new TrelloApiError(
      "El tablero no tiene listas abiertas donde crear la tarjeta.",
    );
  }
  return preferred;
}

function hydrateCard(card: TrelloCard, context: BoardContext): TrelloTask {
  const listById = new Map(context.lists.map((list) => [list.id, list.name]));
  const labelById = new Map(
    context.labels.map((label) => [label.id, label.name || label.color || label.id]),
  );
  const memberById = new Map(
    context.members.map((member) => [member.id, member.fullName]),
  );
  return {
    id: card.id,
    name: card.name,
    description: card.desc,
    due: card.due,
    due_complete: card.dueComplete,
    list: listById.get(card.idList) ?? card.idList,
    labels: card.idLabels.map((id) => labelById.get(id) ?? id),
    assignees: card.idMembers.map((id) => memberById.get(id) ?? id),
    url: card.url,
  };
}

export async function validateTrelloConnection(
  rawCredentials: Record<string, string>,
): Promise<void> {
  const credentials = credentialsFromRecord(rawCredentials);
  const client = new TrelloClient(credentials);
  await client.getCurrentMember();
  if (credentials.defaultBoard) {
    await resolveBoard(client, credentials.defaultBoard);
  }
}

export async function listTrelloBoards(): Promise<TrelloBoard[]> {
  const client = await getConfiguredClient();
  return client.listBoards();
}

export async function listTrelloCategories(board?: string) {
  const context = await getBoardContext(board);
  return {
    board: context.board.name,
    lists: context.lists.map((list) => ({ id: list.id, name: list.name })),
    labels: context.labels.map((label) => ({
      id: label.id,
      name: label.name || "(sin nombre)",
      color: label.color,
    })),
  };
}

export async function listTrelloMembers(board?: string) {
  const context = await getBoardContext(board);
  return {
    board: context.board.name,
    members: context.members.map((member) => ({
      id: member.id,
      name: member.fullName,
      username: member.username,
    })),
  };
}

export async function listTrelloTasks(input: {
  board?: string;
  category?: string;
  assignee?: string;
}): Promise<{ board: string; tasks: TrelloTask[] }> {
  const context = await getBoardContext(input.board);
  let cards = context.cards;

  if (input.category) {
    const wanted = normalize(input.category);
    const matchingLists = context.lists.filter((list) =>
      normalize(list.name).includes(wanted),
    );
    const matchingLabels = context.labels.filter(
      (label) => label.name && normalize(label.name).includes(wanted),
    );
    if (matchingLists.length + matchingLabels.length === 0) {
      throw new TrelloApiError(
        `No encontré la categoría "${input.category}" como lista ni como etiqueta.`,
      );
    }
    const listIds = new Set(matchingLists.map((list) => list.id));
    const labelIds = new Set(matchingLabels.map((label) => label.id));
    cards = cards.filter(
      (card) =>
        listIds.has(card.idList) ||
        card.idLabels.some((labelId) => labelIds.has(labelId)),
    );
  }

  if (input.assignee) {
    const member = findMember(context.members, input.assignee);
    cards = cards.filter((card) => card.idMembers.includes(member.id));
  }

  return {
    board: context.board.name,
    tasks: cards.map((card) => hydrateCard(card, context)),
  };
}

export async function countTrelloTasksByUser(input: {
  assignee: string;
  board?: string;
}) {
  const context = await getBoardContext(input.board);
  const member = findMember(context.members, input.assignee);
  const tasks = context.cards.filter((card) =>
    card.idMembers.includes(member.id),
  );
  return {
    board: context.board.name,
    member: member.fullName,
    count: tasks.length,
    tasks: tasks.map((card) => hydrateCard(card, context)),
  };
}

export async function createTrelloTask(input: {
  title: string;
  assignee: string;
  board?: string;
  list?: string;
  labels?: string[];
  description?: string;
  dueDate?: string;
}): Promise<{ board: string; task: TrelloTask }> {
  const credentials = await getConfiguredCredentials();
  const client = new TrelloClient(credentials);
  const context = await getBoardContext(input.board);
  const member = findMember(context.members, input.assignee);
  const destination = input.list
    ? findList(context.lists, input.list)
    : defaultDestinationList(context.lists);
  const labels = (input.labels ?? []).map((label) =>
    findLabel(context.labels, label),
  );

  const card = await client.createCard({
    name: input.title,
    idList: destination.id,
    desc: input.description,
    due: input.dueDate
      ? `${input.dueDate}T12:00:00.000Z`
      : undefined,
    idMembers: [member.id],
    idLabels: labels.map((label) => label.id),
  });

  return {
    board: context.board.name,
    task: hydrateCard(card, context),
  };
}
