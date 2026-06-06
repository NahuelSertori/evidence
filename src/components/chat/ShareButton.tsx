"use client";

import { Check, Copy, Share2 } from "lucide-react";
import { useState } from "react";
import { waMeUrl } from "@/lib/whatsapp/share";

export function ShareButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="flex gap-2 pt-1">
      <button
        type="button"
        onClick={copy}
        className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-zinc-900 text-white text-sm font-medium active:bg-zinc-700 dark:bg-zinc-50 dark:text-zinc-900"
      >
        {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
        {copied ? "Copiado" : "Copiar"}
      </button>
      <a
        href={waMeUrl(text)}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-emerald-600 text-white text-sm font-medium active:bg-emerald-700"
      >
        <Share2 className="size-4" />
        Abrir WhatsApp
      </a>
    </div>
  );
}
