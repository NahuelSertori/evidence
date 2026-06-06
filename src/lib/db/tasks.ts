import {
  DEMO_ORG_ID,
  getSupabase,
  type Task,
  type TaskPriority,
  type TaskStatus,
} from "./supabase";

export interface TaskWithAssignee extends Task {
  assignee_name: string | null;
}

async function attachAssignees(tasks: Task[]): Promise<TaskWithAssignee[]> {
  const ids = Array.from(
    new Set(tasks.map((t) => t.assignee_id).filter(Boolean) as string[]),
  );
  if (ids.length === 0) {
    return tasks.map((t) => ({ ...t, assignee_name: null }));
  }
  const { data, error } = await getSupabase()
    .from("members")
    .select("id, name")
    .in("id", ids);
  if (error) throw error;
  const map = new Map((data ?? []).map((m) => [m.id as string, m.name as string]));
  return tasks.map((t) => ({
    ...t,
    assignee_name: t.assignee_id ? map.get(t.assignee_id) ?? null : null,
  }));
}

export async function createTask(input: {
  title: string;
  assignee_id?: string | null;
  due_date?: string | null;
  priority?: TaskPriority;
  project?: string | null;
  description?: string | null;
}): Promise<TaskWithAssignee> {
  const { data, error } = await getSupabase()
    .from("tasks")
    .insert({
      org_id: DEMO_ORG_ID,
      title: input.title,
      assignee_id: input.assignee_id ?? null,
      due_date: input.due_date ?? null,
      priority: input.priority ?? "normal",
      project: input.project ?? null,
      description: input.description ?? null,
      status: "pending",
    })
    .select()
    .single();
  if (error) throw error;
  const [withAssignee] = await attachAssignees([data as Task]);
  return withAssignee;
}

export interface ListTasksFilter {
  assignee_id?: string | null;
  project?: string | null;
  status?: TaskStatus | null;
  due_before?: string | null;
}

export async function listTasks(
  filter: ListTasksFilter = {},
): Promise<TaskWithAssignee[]> {
  let q = getSupabase()
    .from("tasks")
    .select("*")
    .eq("org_id", DEMO_ORG_ID)
    .order("due_date", { ascending: true, nullsFirst: false });

  if (filter.assignee_id) q = q.eq("assignee_id", filter.assignee_id);
  if (filter.project) q = q.eq("project", filter.project);
  if (filter.status) q = q.eq("status", filter.status);
  if (filter.due_before) q = q.lte("due_date", filter.due_before);

  const { data, error } = await q;
  if (error) throw error;
  return attachAssignees((data ?? []) as Task[]);
}

export async function findTaskByTitle(
  partial: string,
): Promise<TaskWithAssignee | null> {
  const { data, error } = await getSupabase()
    .from("tasks")
    .select("*")
    .eq("org_id", DEMO_ORG_ID)
    .neq("status", "done")
    .ilike("title", `%${partial}%`)
    .order("created_at", { ascending: false })
    .limit(1);
  if (error) throw error;
  const row = (data ?? [])[0];
  if (!row) return null;
  const [withAssignee] = await attachAssignees([row as Task]);
  return withAssignee;
}

export async function completeTaskById(id: string): Promise<TaskWithAssignee> {
  const { data, error } = await getSupabase()
    .from("tasks")
    .update({ status: "done", completed_at: new Date().toISOString() })
    .eq("id", id)
    .eq("org_id", DEMO_ORG_ID)
    .select()
    .single();
  if (error) throw error;
  const [withAssignee] = await attachAssignees([data as Task]);
  return withAssignee;
}

export interface WorkloadRow {
  member_id: string;
  name: string;
  pending: number;
  in_progress: number;
  overdue: number;
  urgent: number;
}

export async function getWorkload(project?: string | null): Promise<WorkloadRow[]> {
  const { data: members, error: memErr } = await getSupabase()
    .from("members")
    .select("id, name")
    .eq("org_id", DEMO_ORG_ID);
  if (memErr) throw memErr;

  let q = getSupabase()
    .from("tasks")
    .select("assignee_id, status, priority, due_date")
    .eq("org_id", DEMO_ORG_ID)
    .neq("status", "done");
  if (project) q = q.eq("project", project);

  const { data: tasks, error: tasksErr } = await q;
  if (tasksErr) throw tasksErr;

  const today = new Date().toISOString().slice(0, 10);
  const rows = (members ?? []).map((m) => {
    const mine = (tasks ?? []).filter((t) => t.assignee_id === m.id);
    return {
      member_id: m.id as string,
      name: m.name as string,
      pending: mine.filter((t) => t.status === "pending").length,
      in_progress: mine.filter((t) => t.status === "in_progress").length,
      overdue: mine.filter((t) => t.due_date && t.due_date < today).length,
      urgent: mine.filter((t) => t.priority === "urgent").length,
    };
  });
  return rows.sort((a, b) => b.pending + b.in_progress - (a.pending + a.in_progress));
}

export interface WeeklySummary {
  completed_this_week: TaskWithAssignee[];
  pending: TaskWithAssignee[];
  overdue: TaskWithAssignee[];
  workload: WorkloadRow[];
}

export async function getWeeklySummary(
  project?: string | null,
): Promise<WeeklySummary> {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const since = sevenDaysAgo.toISOString();

  let q1 = getSupabase()
    .from("tasks")
    .select("*")
    .eq("org_id", DEMO_ORG_ID)
    .eq("status", "done")
    .gte("completed_at", since);
  if (project) q1 = q1.eq("project", project);
  const { data: completed, error: e1 } = await q1;
  if (e1) throw e1;

  let q2 = getSupabase()
    .from("tasks")
    .select("*")
    .eq("org_id", DEMO_ORG_ID)
    .neq("status", "done");
  if (project) q2 = q2.eq("project", project);
  const { data: openTasks, error: e2 } = await q2;
  if (e2) throw e2;

  const today = new Date().toISOString().slice(0, 10);
  const overdueRows = (openTasks ?? []).filter(
    (t) => t.due_date && t.due_date < today,
  );
  const pendingRows = (openTasks ?? []).filter(
    (t) => !t.due_date || t.due_date >= today,
  );

  const [completedWA, pendingWA, overdueWA] = await Promise.all([
    attachAssignees((completed ?? []) as Task[]),
    attachAssignees(pendingRows as Task[]),
    attachAssignees(overdueRows as Task[]),
  ]);

  const workload = await getWorkload(project ?? null);

  return {
    completed_this_week: completedWA,
    pending: pendingWA,
    overdue: overdueWA,
    workload,
  };
}
