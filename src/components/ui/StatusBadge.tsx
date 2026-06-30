"use client";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n/dictionary";
import type { Status, Tone } from "@/lib/quant/glossary";

const TONE: Record<Tone, string> = {
  up: "text-up bg-up/10 border-up/25",
  down: "text-down bg-down/10 border-down/25",
  warn: "text-yellow-400 bg-yellow-400/10 border-yellow-400/25",
  neutral: "text-muted bg-ink-800 border-line",
};

export function StatusBadge({ status, className }: { status: Status; className?: string }) {
  const { t } = useT();
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-1.5 py-0.5 text-[10px] font-medium leading-none tracking-wide",
        TONE[status.tone],
        className
      )}
    >
      {t.status[status.label] ?? status.label}
    </span>
  );
}
