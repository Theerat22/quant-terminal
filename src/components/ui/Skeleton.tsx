import { cn } from "@/lib/utils";

/** Theme-matched shimmer block used for loading states. */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded bg-ink-500/60", className)} />;
}
