import { Sidebar } from "@/components/admin/Sidebar";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh flex">
      <Sidebar />
      <main className="flex-1 min-w-0 bg-zinc-50 dark:bg-zinc-950">
        {children}
      </main>
    </div>
  );
}
