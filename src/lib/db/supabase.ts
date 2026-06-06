import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let _client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (_client) return _client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    throw new Error(
      "Faltan NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_ANON_KEY. Copiá .env.example a .env.local.",
    );
  }
  _client = createClient(url, anonKey, { auth: { persistSession: false } });
  return _client;
}

export const DEMO_ORG_ID =
  process.env.NEXT_PUBLIC_DEMO_ORG_ID ?? "11111111-1111-1111-1111-111111111111";

export type TaskStatus = "pending" | "in_progress" | "done";
export type TaskPriority = "normal" | "urgent";
export type Recurrence = "once" | "weekly" | "monthly" | "quarterly" | "yearly";

export interface Member {
  id: string;
  org_id: string;
  name: string;
  email: string | null;
  role: "admin" | "member";
}

export interface Task {
  id: string;
  org_id: string;
  title: string;
  description: string | null;
  assignee_id: string | null;
  created_by: string | null;
  due_date: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  project: string | null;
  created_at: string;
  completed_at: string | null;
}

export interface Reminder {
  id: string;
  org_id: string;
  title: string;
  due_date: string;
  recurrence: Recurrence;
  completed: boolean;
  created_at: string;
}
