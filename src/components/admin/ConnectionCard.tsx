"use client";

import { useState, useTransition } from "react";
import { Check, Plug, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  removeConnection,
  saveConnection,
} from "@/app/admin/connections/actions";
import type { Provider } from "@/lib/db/integrations";

export interface CredentialField {
  key: string;
  label: string;
  placeholder?: string;
  type?: "text" | "password";
  helper?: string;
  required?: boolean;
}

interface Props {
  provider: Provider;
  name: string;
  description: string;
  emoji: string;
  fields: CredentialField[];
  connected: boolean;
  connectedAt?: string | null;
  managedByEnvironment?: boolean;
}

export function ConnectionCard({
  provider,
  name,
  description,
  emoji,
  fields,
  connected,
  connectedAt,
  managedByEnvironment = false,
}: Props) {
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function submit() {
    setError(null);
    const missing = fields.find(
      (f) => f.required !== false && !values[f.key]?.trim(),
    );
    if (missing) {
      setError(`Falta completar ${missing.label}.`);
      return;
    }
    startTransition(async () => {
      const result = await saveConnection(provider, values);
      if (result.ok) {
        setOpen(false);
        setValues({});
      } else {
        setError(result.error);
      }
    });
  }

  function disconnect() {
    startTransition(async () => {
      await removeConnection(provider);
    });
  }

  return (
    <div
      className={cn(
        "rounded-xl border bg-white dark:bg-zinc-900 p-4 flex flex-col gap-3",
        connected
          ? "border-emerald-200 dark:border-emerald-900"
          : "border-zinc-200 dark:border-zinc-800",
      )}
    >
      <header className="flex items-start gap-3">
        <div className="size-10 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-2xl shrink-0">
          {emoji}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-zinc-900 dark:text-zinc-50">
              {name}
            </h3>
            {connected && (
              <span className="inline-flex items-center gap-1 text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                <Check className="size-3" />
                {managedByEnvironment ? "Configurado por .env" : "Conectado"}
              </span>
            )}
          </div>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-snug mt-0.5">
            {description}
          </p>
          {connected && connectedAt && !managedByEnvironment && (
            <p className="text-[11px] text-zinc-500 mt-1">
              desde {new Date(connectedAt).toLocaleDateString("es-AR")}
            </p>
          )}
        </div>
      </header>

      {!open && (
        <div className="flex gap-2">
          {connected && !managedByEnvironment ? (
            <button
              type="button"
              onClick={disconnect}
              disabled={isPending}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-zinc-300 dark:border-zinc-700 text-sm font-medium text-zinc-700 dark:text-zinc-300 active:bg-zinc-100 dark:active:bg-zinc-800 disabled:opacity-50"
            >
              <Trash2 className="size-4" />
              Desconectar
            </button>
          ) : !connected ? (
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-zinc-900 text-white text-sm font-medium dark:bg-zinc-50 dark:text-zinc-900 active:opacity-80"
            >
              <Plug className="size-4" />
              Conectar
            </button>
          ) : null}
        </div>
      )}

      {open && (
        <div className="flex flex-col gap-3 border-t border-zinc-100 dark:border-zinc-800 pt-3">
          {fields.map((f) => (
            <label key={f.key} className="flex flex-col gap-1">
              <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                {f.label}
              </span>
              <input
                type={f.type ?? "text"}
                placeholder={f.placeholder}
                value={values[f.key] ?? ""}
                required={f.required !== false}
                onChange={(e) =>
                  setValues((prev) => ({ ...prev, [f.key]: e.target.value }))
                }
                className="h-10 px-3 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              {f.helper && (
                <span className="text-[11px] text-zinc-500">{f.helper}</span>
              )}
            </label>
          ))}

          {error && (
            <p className="text-xs text-rose-600" role="alert">
              {error}
            </p>
          )}

          <div className="flex gap-2">
            <button
              type="button"
              onClick={submit}
              disabled={isPending}
              className="h-9 px-3 rounded-lg bg-emerald-600 text-white text-sm font-semibold active:bg-emerald-700 disabled:opacity-50"
            >
              {isPending ? "Guardando…" : "Guardar"}
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setError(null);
              }}
              className="h-9 px-3 rounded-lg border border-zinc-300 dark:border-zinc-700 text-sm font-medium"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
