import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  label: string;
  value: number | string;
  icon: LucideIcon;
  tone?: "default" | "danger" | "warn" | "ok";
  hint?: string;
}

const TONE = {
  default: "border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900",
  danger: "border-rose-200 bg-rose-50 dark:bg-rose-950/40 dark:border-rose-900",
  warn: "border-amber-200 bg-amber-50 dark:bg-amber-950/40 dark:border-amber-900",
  ok: "border-emerald-200 bg-emerald-50 dark:bg-emerald-950/40 dark:border-emerald-900",
} as const;

const ICON_TONE = {
  default: "text-zinc-500",
  danger: "text-rose-600",
  warn: "text-amber-600",
  ok: "text-emerald-600",
} as const;

export function Kpi({ label, value, icon: Icon, tone = "default", hint }: Props) {
  return (
    <div className={cn("rounded-xl border p-4 flex flex-col gap-1.5", TONE[tone])}>
      <div className="flex items-center justify-between">
        <p className="text-xs uppercase tracking-wide font-semibold text-zinc-600 dark:text-zinc-400">
          {label}
        </p>
        <Icon className={cn("size-4", ICON_TONE[tone])} />
      </div>
      <p className="text-3xl font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
        {value}
      </p>
      {hint && <p className="text-xs text-zinc-500">{hint}</p>}
    </div>
  );
}
