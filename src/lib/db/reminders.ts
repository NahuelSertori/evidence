import { DEMO_ORG_ID, getSupabase, type Recurrence, type Reminder } from "./supabase";

export async function createReminder(input: {
  title: string;
  due_date: string;
  recurrence?: Recurrence;
}): Promise<Reminder> {
  const { data, error } = await getSupabase()
    .from("reminders")
    .insert({
      org_id: DEMO_ORG_ID,
      title: input.title,
      due_date: input.due_date,
      recurrence: input.recurrence ?? "once",
    })
    .select()
    .single();
  if (error) throw error;
  return data as Reminder;
}

export async function listUpcomingReminders(daysAhead = 60): Promise<Reminder[]> {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() + daysAhead);
  const cutoffStr = cutoff.toISOString().slice(0, 10);

  const { data, error } = await getSupabase()
    .from("reminders")
    .select("*")
    .eq("org_id", DEMO_ORG_ID)
    .eq("completed", false)
    .lte("due_date", cutoffStr)
    .order("due_date", { ascending: true });
  if (error) throw error;
  return (data ?? []) as Reminder[];
}
