"use client";
import { Info } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * A small (i) affordance that reveals a plain-language explanation on hover or
 * focus. Used in beginner mode to demystify every metric without cluttering the
 * dense pro layout.
 */
export function InfoTip({
  text,
  className,
  side = "top",
}: {
  text: string;
  className?: string;
  side?: "top" | "bottom";
}) {
  return (
    <span className={cn("group relative inline-flex", className)}>
      <button
        type="button"
        aria-label="What is this?"
        title={text}
        className="text-muted/70 transition-colors hover:text-signal focus:text-signal focus:outline-none"
      >
        <Info size={12} />
      </button>
      <span
        role="tooltip"
        className={cn(
          "pointer-events-none absolute left-1/2 z-50 w-52 -translate-x-1/2 rounded-lg border border-line bg-ink-900 px-3 py-2 text-[11px] leading-snug text-white/85 opacity-0 shadow-panel transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100",
          side === "top" ? "bottom-full mb-1.5" : "top-full mt-1.5"
        )}
      >
        {text}
      </span>
    </span>
  );
}
