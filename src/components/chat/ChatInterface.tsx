"use client";

import { useChat } from "@ai-sdk/react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUp, Loader2 } from "lucide-react";
import { MessageBubble } from "./MessageBubble";

const QUICK_PROMPTS = [
  "¿Cómo está el equipo?",
  "Ana tiene que mandar el reporte de impacto para el viernes",
  "Pasame el resumen de la semana para el grupo de WhatsApp",
  "¿Qué tareas vencen esta semana?",
];

export function ChatInterface() {
  const { messages, sendMessage, status, error } = useChat();
  const [input, setInput] = useState("");
  const scrollerRef = useRef<HTMLDivElement>(null);
  const isLoading = status === "submitted" || status === "streaming";

  useEffect(() => {
    scrollerRef.current?.scrollTo({
      top: scrollerRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  function submit(text: string) {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;
    sendMessage({ text: trimmed });
    setInput("");
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    submit(input);
  }

  const showEmptyState = messages.length === 0;

  return (
    <div className="flex flex-col h-dvh bg-zinc-50 dark:bg-black">
      <header className="px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
        <div className="max-w-2xl mx-auto flex items-center gap-2">
          <div className="size-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold">
            PM
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold leading-tight">Evidence PM</p>
            <p className="text-xs text-zinc-500 leading-tight">
              Tu coordinador por chat
            </p>
          </div>
        </div>
      </header>

      <div ref={scrollerRef} className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto px-4 py-4 flex flex-col gap-3">
          {showEmptyState && (
            <EmptyState onPick={(p) => submit(p)} />
          )}
          {messages.map((m) => (
            <MessageBubble key={m.id} message={m} />
          ))}
          {isLoading && (
            <div className="flex items-center gap-2 text-xs text-zinc-500 pl-1">
              <Loader2 className="size-3.5 animate-spin" />
              Pensando…
            </div>
          )}
          {error && (
            <div className="text-sm text-rose-600 border border-rose-200 bg-rose-50 dark:bg-rose-950/40 dark:border-rose-900 rounded-lg px-3 py-2">
              {error.message}
            </div>
          )}
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-3 py-3 sticky bottom-0"
      >
        <div className="max-w-2xl mx-auto flex items-end gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit(input);
              }
            }}
            rows={1}
            placeholder="Escribí lo que querés coordinar…"
            disabled={isLoading}
            className="flex-1 resize-none rounded-2xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-4 py-2.5 text-[15px] leading-snug focus:outline-none focus:ring-2 focus:ring-emerald-500 max-h-32"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            aria-label="Enviar"
            className="size-11 shrink-0 rounded-full bg-emerald-600 text-white flex items-center justify-center disabled:opacity-40 active:bg-emerald-700"
          >
            <ArrowUp className="size-5" />
          </button>
        </div>
      </form>
    </div>
  );
}

function EmptyState({ onPick }: { onPick: (text: string) => void }) {
  return (
    <div className="flex flex-col gap-4 py-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          Hola 👋
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400 text-[15px]">
          Soy tu PM digital. Decime qué hay que hacer, quién lo hace y para
          cuándo, y me encargo del resto.
        </p>
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-xs uppercase tracking-wide font-semibold text-zinc-500">
          Probá con
        </p>
        {QUICK_PROMPTS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPick(p)}
            className="text-left text-sm px-3 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 active:bg-zinc-100 dark:active:bg-zinc-900"
          >
            {p}
          </button>
        ))}
      </div>
    </div>
  );
}
