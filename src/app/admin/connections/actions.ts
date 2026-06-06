"use server";

import { revalidatePath } from "next/cache";
import {
  disconnectIntegration,
  upsertIntegration,
  type Provider,
} from "@/lib/db/integrations";

export async function saveConnection(
  provider: Provider,
  credentials: Record<string, string>,
  metadata: Record<string, string> = {},
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    await upsertIntegration(provider, credentials, metadata);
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
