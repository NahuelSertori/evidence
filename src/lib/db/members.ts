import { DEMO_ORG_ID, getSupabase, type Member } from "./supabase";

export async function listMembers(): Promise<Member[]> {
  const { data, error } = await getSupabase()
    .from("members")
    .select("*")
    .eq("org_id", DEMO_ORG_ID)
    .order("name");
  if (error) throw error;
  return data as Member[];
}

export async function findMemberByName(name: string): Promise<Member | null> {
  const normalized = name.trim().toLowerCase();
  const members = await listMembers();
  const exact = members.find((m) => m.name.toLowerCase() === normalized);
  if (exact) return exact;
  const partial = members.find((m) => m.name.toLowerCase().includes(normalized));
  return partial ?? null;
}

export async function createMember(
  name: string,
  email?: string,
): Promise<Member> {
  const { data, error } = await getSupabase()
    .from("members")
    .insert({
      org_id: DEMO_ORG_ID,
      name: name.trim(),
      email: email?.trim() || null,
      role: "member",
    })
    .select()
    .single();
  if (error) throw error;
  return data as Member;
}
