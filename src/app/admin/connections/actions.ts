"use server";

import { revalidatePath } from "next/cache";
import {
  disconnectIntegration,
  upsertIntegration,
  type Provider,
} from "@/lib/db/integrations";
import { validateTrelloConnection } from "@/lib/trello/service";

const providers: Provider[] = ["trello", "asana", "slack", "whatsapp"];

function sanitizeCredentials(
  credentials: Record<string, string>,
): Record<string, string> {
  return Object.fromEntries(
    Object.entries(credentials)
      .map(([key, value]) => [key, value.trim()])
      .filter(([, value]) => value.length > 0),
  );
}

export async function saveConnection(
  provider: Provider,
  credentials: Record<string, string>,
  metadata: Record<string, string> = {},
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    if (!providers.includes(provider)) {
      return { ok: false, error: "Proveedor inválido." };
    }
    const cleanCredentials = sanitizeCredentials(credentials);
    if (provider === "trello") {
      if (!cleanCredentials.api_key || !cleanCredentials.token) {
        return {
          ok: false,
          error: "Trello requiere API Key y token.",
        };
      }
      await validateTrelloConnection(cleanCredentials);
    }
    await upsertIntegration(provider, cleanCredentials, metadata);
    revalidatePath("/admin/connections");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Error guardando la conexión.",
    };
  }
}

export async function removeConnection(
  provider: Provider,
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    await disconnectIntegration(provider);
    revalidatePath("/admin/connections");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Error desconectando.",
    };
  }
}
