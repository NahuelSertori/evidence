"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Plug, Users, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: BarChart3 },
  { href: "/admin/connections", label: "Conexiones", icon: Plug },
  { href: "/admin/team", label: "Equipo", icon: Users },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-60 shrink-0 border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 flex flex-col">
      <div className="px-4 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center gap-2">
        <div className="flex flex-col leading-tight">
          <span className="text-sm font-semibold">Evidence PM</span>
          <span className="text-[11px] text-zinc-500">Admin</span>
        </div>
      </div>

      <nav className="flex flex-col gap-0.5 p-2 flex-1">
        {NAV.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname?.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium",
                active
                  ? "bg-zinc-100 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50"
                  : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-900",
              )}
            >
              <Icon className="size-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <Link
        href="/chat"
        className="m-2 inline-flex items-center justify-center gap-2 h-10 rounded-lg border border-zinc-300 dark:border-zinc-700 text-sm font-medium"
      >
        <MessageSquare className="size-4" />
        Abrir chat web
      </Link>
    </aside>
  );
}
