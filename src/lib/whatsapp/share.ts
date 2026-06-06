import type { WeeklySummary } from "@/lib/db/tasks";

function formatDate(iso: string | null | undefined): string {
  if (!iso) return "sin fecha";
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("es-AR", { day: "numeric", month: "short" });
}

export function summaryToWhatsAppText(
  s: WeeklySummary,
  orgName = "Equipo",
): string {
  const lines: string[] = [];
  lines.push(`📋 *Resumen semanal — ${orgName}*`);
  lines.push("");

  if (s.completed_this_week.length > 0) {
    lines.push(`✅ *Cerradas esta semana (${s.completed_this_week.length})*`);
    s.completed_this_week.slice(0, 8).forEach((t) => {
      lines.push(`• ${t.title}${t.assignee_name ? ` — ${t.assignee_name}` : ""}`);
    });
    lines.push("");
  }

  if (s.overdue.length > 0) {
    lines.push(`🔴 *Vencidas (${s.overdue.length})*`);
    s.overdue.slice(0, 8).forEach((t) => {
      lines.push(
        `• ${t.title}${t.assignee_name ? ` — ${t.assignee_name}` : ""} (${formatDate(t.due_date)})`,
      );
    });
    lines.push("");
  }

  if (s.pending.length > 0) {
    lines.push(`⏳ *Pendientes próximas (${s.pending.length})*`);
    s.pending.slice(0, 8).forEach((t) => {
      lines.push(
        `• ${t.title}${t.assignee_name ? ` — ${t.assignee_name}` : ""} (${formatDate(t.due_date)})`,
      );
    });
    lines.push("");
  }

  if (s.workload.length > 0) {
    lines.push(`👥 *Carga del equipo*`);
    s.workload.forEach((w) => {
      const total = w.pending + w.in_progress;
      const flags = [
        w.overdue > 0 ? `${w.overdue} vencidas` : null,
        w.urgent > 0 ? `${w.urgent} urgentes` : null,
      ]
        .filter(Boolean)
        .join(", ");
      lines.push(`• ${w.name}: ${total} abiertas${flags ? ` (${flags})` : ""}`);
    });
  }

  return lines.join("\n").trim();
}

export function waMeUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
