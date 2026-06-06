import { ShareButton } from "./ShareButton";

interface Props {
  text: string;
}

export function WeeklySummaryCard({ text }: Props) {
  return (
    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-3 flex flex-col gap-2 shadow-sm">
      <p className="text-xs uppercase tracking-wide font-semibold text-zinc-500">
        Resumen semanal
      </p>
      <pre className="whitespace-pre-wrap text-sm font-sans text-zinc-800 dark:text-zinc-200 leading-relaxed">
        {text}
      </pre>
      <ShareButton text={text} />
    </div>
  );
}
