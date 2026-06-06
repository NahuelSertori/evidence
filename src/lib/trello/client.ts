import "server-only";

const TRELLO_API_URL = "https://api.trello.com/1";

export interface TrelloCredentials {
  apiKey: string;
  token: string;
  defaultBoard?: string;
}

export interface TrelloBoard {
  id: string;
  name: string;
  url: string;
  shortLink: string;
  closed: boolean;
}

export interface TrelloList {
  id: string;
  name: string;
  closed: boolean;
  pos: number;
}

export interface TrelloLabel {
  id: string;
  name: string;
  color: string | null;
}

export interface TrelloMember {
  id: string;
  fullName: string;
  username: string;
}

export interface TrelloCard {
  id: string;
  name: string;
  desc: string;
  due: string | null;
  dueComplete: boolean;
  idBoard: string;
  idList: string;
  idMembers: string[];
  idLabels: string[];
  url: string;
  closed: boolean;
}

type QueryValue = string | number | boolean | undefined;

export class TrelloApiError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = "TrelloApiError";
  }
}

function authorizationHeader(credentials: TrelloCredentials): string {
  const apiKey = credentials.apiKey.replaceAll('"', '\\"');
  const token = credentials.token.replaceAll('"', '\\"');
  return `OAuth oauth_consumer_key="${apiKey}", oauth_token="${token}"`;
}

export class TrelloClient {
  constructor(private readonly credentials: TrelloCredentials) {
    if (!credentials.apiKey || !credentials.token) {
      throw new TrelloApiError(
        "La conexión de Trello no tiene API Key y token configurados.",
      );
    }
  }

  private async request<T>(
    path: string,
    options: {
      method?: "GET" | "POST";
      query?: Record<string, QueryValue>;
      body?: Record<string, unknown>;
    } = {},
  ): Promise<T> {
    const url = new URL(`${TRELLO_API_URL}${path}`);
    for (const [key, value] of Object.entries(options.query ?? {})) {
      if (value !== undefined) url.searchParams.set(key, String(value));
    }

    const response = await fetch(url, {
      method: options.method ?? "GET",
      headers: {
        Accept: "application/json",
        Authorization: authorizationHeader(this.credentials),
        ...(options.body ? { "Content-Type": "application/json" } : {}),
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
      cache: "no-store",
    });

    const text = await response.text();
    let payload: unknown = null;
    if (text) {
      try {
        payload = JSON.parse(text);
      } catch {
        payload = text;
      }
    }

    if (!response.ok) {
      const detail =
        typeof payload === "string"
          ? payload
          : payload &&
              typeof payload === "object" &&
              "message" in payload &&
              typeof payload.message === "string"
            ? payload.message
            : response.statusText;
      throw new TrelloApiError(
        `Trello rechazó la solicitud (${response.status}): ${detail}`,
        response.status,
      );
    }

    return payload as T;
  }

  getCurrentMember(): Promise<TrelloMember> {
    return this.request<TrelloMember>("/members/me", {
      query: { fields: "id,fullName,username" },
    });
  }

  listBoards(): Promise<TrelloBoard[]> {
    return this.request<TrelloBoard[]>("/members/me/boards", {
      query: {
        filter: "open",
        fields: "id,name,url,shortLink,closed",
      },
    });
  }

  listBoardLists(boardId: string): Promise<TrelloList[]> {
    return this.request<TrelloList[]>(
      `/boards/${encodeURIComponent(boardId)}/lists`,
      {
        query: { filter: "open", fields: "id,name,closed,pos" },
      },
    );
  }

  listBoardLabels(boardId: string): Promise<TrelloLabel[]> {
    return this.request<TrelloLabel[]>(
      `/boards/${encodeURIComponent(boardId)}/labels`,
      {
        query: { fields: "id,name,color", limit: 1000 },
      },
    );
  }

  listBoardMembers(boardId: string): Promise<TrelloMember[]> {
    return this.request<TrelloMember[]>(
      `/boards/${encodeURIComponent(boardId)}/members`,
      {
        query: { fields: "id,fullName,username" },
      },
    );
  }

  listBoardCards(boardId: string): Promise<TrelloCard[]> {
    return this.request<TrelloCard[]>(
      `/boards/${encodeURIComponent(boardId)}/cards/open`,
      {
        query: {
          fields:
            "id,name,desc,due,dueComplete,idBoard,idList,idMembers,idLabels,url,closed",
        },
      },
    );
  }

  createCard(input: {
    name: string;
    idList: string;
    desc?: string;
    due?: string;
    idMembers?: string[];
    idLabels?: string[];
  }): Promise<TrelloCard> {
    return this.request<TrelloCard>("/cards", {
      method: "POST",
      body: {
        name: input.name,
        idList: input.idList,
        desc: input.desc ?? "",
        ...(input.due ? { due: input.due } : {}),
        ...(input.idMembers?.length ? { idMembers: input.idMembers } : {}),
        ...(input.idLabels?.length ? { idLabels: input.idLabels } : {}),
      },
    });
  }
}
