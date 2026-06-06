import { DEMO_ORG_ID, getSupabase } from "./supabase";

export type Provider = "trello" | "asana" | "slack" | "whatsapp";

export interface Integration {
  id: string;
  org_id: string;
  provider: Provider;
  credentials: Record<string, string>;
  metadata: Record<string, string>;
  connected_at: string;
}

export async function listIntegrations(): Promise<Integration[]> {
  const { data, error } = await getSupabase()
    .from("integrations")
    .select("*")
    .eq("org_id", DEMO_ORG_ID);
  if (error) throw error;
  return (data ?? []) as Integration[];
}

export async function getIntegration(
  provider: Provider,
): Promise<Integration | null> {
  const { data, error } = await getSupabase()
    .from("integrations")
    .select("*")
    .eq("org_id", DEMO_ORG_ID)
    .eq("provider", provider)
    .maybeSingle();
  if (error) throw error;
  return data as Integration | null;
}

export async function upsertIntegration(
  provider: Provider,
  credentials: Record<string, string>,
  metadata: Record<string, string> = {},
): Promise<Integration> {
  const { data, error } = await getSupabase()
    .from("integrations")
    .upsert(
      {
        org_id: DEMO_ORG_ID,
        provider,
        credentials,
        metadata,
        connected_at: new Date().toISOString(),
      },
      { onConflict: "org_id,provider" },
    )
    .select()
    .single();
  if (error) throw error;
  return data as Integration;
}

export async function disconnectIntegration(provider: Provider): Promise<void> {
  const { error } = await getSupabase()
    .from("integrations")
    .delete()
    .eq("org_id", DEMO_ORG_ID)
    .eq("provider", provider);
  if (error) throw error;
}
