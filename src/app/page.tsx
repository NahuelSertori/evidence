import Link from "next/link";
import { ArrowRight, CheckCircle2, MessageSquare, Share2 } from "lucide-react";

export default function Home() {
  return (
    <main className="flex-1 flex flex-col">
      <section className="flex-1 max-w-2xl w-full mx-auto px-6 py-12 sm:py-20 flex flex-col gap-10">
        <header className="flex flex-col gap-4">
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 leading-[1.05]">
            El project manager de tu ONG{" "}
            <span className="text-emerald-600">vive en un chat</span>.
          </h1>
          <p className="text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Si sabés usar WhatsApp, sabés usarlo. Decile qué hay que hacer y
            quién lo hace. Te recuerda los vencimientos, te muestra la carga
            del equipo y arma resúmenes listos para pegar en el grupo.
          </p>
        </header>

        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href="/chat"
            className="inline-flex items-center justify-center gap-2 h-14 px-6 rounded-full bg-emerald-600 text-white text-base font-semibold active:bg-emerald-700 shadow-sm"
          >
            Probar el chat web
            <ArrowRight className="size-5" />
          </Link>
          <Link
            href="/admin"
            className="inline-flex items-center justify-center gap-2 h-14 px-6 rounded-full border border-zinc-300 dark:border-zinc-700 text-base font-semibold text-zinc-800 dark:text-zinc-200"
          >
            Configurar WhatsApp
          </Link>
        </div>

        <div className="grid sm:grid-cols-3 gap-3 pt-6">
          <Feature
            icon={<MessageSquare className="size-4" />}
            title="Conversación, no formularios"
            body="Asigná tareas hablando como en WhatsApp."
          />
          <Feature
            icon={<CheckCircle2 className="size-4" />}
            title="Memoria de vencimientos"
            body="No se te vuelve a vencer un certificado."
          />
          <Feature
            icon={<Share2 className="size-4" />}
            title="Compartible al grupo"
            body="Resúmenes listos para copiar a WhatsApp."
          />
        </div>

        <p className="text-xs text-zinc-500 pt-6 border-t border-zinc-200 dark:border-zinc-800">
          Pensado para equipos de ONGs argentinas. Funciona con free tier de
          Gemini y Supabase. Sin licencias, sin admin técnico.
        </p>
      </section>
    </main>
  );
}

function Feature({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-4 flex flex-col gap-1.5">
      <div className="size-7 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
        {icon}
      </div>
      <p className="font-semibold text-sm text-zinc-900 dark:text-zinc-50">
        {title}
      </p>
      <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-snug">
        {body}
      </p>
    </div>
  );
}
