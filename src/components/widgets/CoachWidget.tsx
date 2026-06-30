"use client";
import { GraduationCap, RefreshCw, Eye, ShieldAlert } from "lucide-react";
import { useFetch } from "@/hooks/useFetch";
import type { CoachAdvice } from "@/lib/gemini/client";
import { useSymbol } from "@/components/providers/AppProviders";
import { useT } from "@/lib/i18n/dictionary";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";

export default function CoachWidget() {
  const { symbol } = useSymbol();
  const { t, lang } = useT();
  const { data, loading, reload } = useFetch<CoachAdvice>(`/api/gemini/coach?symbol=${symbol}&lang=${lang}`);

  return (
    <div className="flex h-full flex-col p-4">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted">
          <GraduationCap size={14} className="text-signal" /> {t.coach.header(symbol)}
        </div>
        <button
          onClick={reload}
          title={t.common.regenerate}
          className={cn("rounded-md p-1.5 text-muted transition-colors hover:text-signal", loading && "animate-spin")}
        >
          <RefreshCw size={13} />
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto pr-1">
        {loading && !data ? (
          <div className="space-y-3">
            <div className="space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-5/6" />
            </div>
            <div className="space-y-1.5">
              {[0, 1, 2].map((i) => (
                <div key={i} className="rounded-lg border border-line bg-ink-800/60 p-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <Skeleton className="h-3 w-24" />
                    <Skeleton className="h-3 w-12" />
                  </div>
                  <Skeleton className="mt-2 h-2.5 w-2/3" />
                </div>
              ))}
            </div>
            <div className="space-y-1.5">
              <Skeleton className="h-2.5 w-28" />
              <Skeleton className="h-3 w-5/6" />
              <Skeleton className="h-3 w-3/4" />
            </div>
          </div>
        ) : data ? (
          <div className="space-y-3">
            <div>
              <p className="font-semibold leading-snug text-white">{data.headline}</p>
              {data.explanation && <p className="mt-1.5 text-sm leading-relaxed text-white/80">{data.explanation}</p>}
              {!data.generated && (
                <p className="mt-1.5 text-[11px] text-yellow-400/80">{t.coach.fallback}</p>
              )}
            </div>

            {data.signals.length > 0 && (
              <ul className="space-y-1.5">
                {data.signals.map((s, i) => (
                  <li key={i} className="rounded-lg border border-line bg-ink-800/60 p-2.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs font-medium text-white/90">{s.label}</span>
                      <span className="font-mono text-[11px] tnum text-signal">{s.reading}</span>
                    </div>
                    {s.meaning && <p className="mt-1 text-xs leading-snug text-muted">{s.meaning}</p>}
                  </li>
                ))}
              </ul>
            )}

            {data.whatToWatch.length > 0 && (
              <div>
                <p className="mb-1.5 flex items-center gap-1 text-[11px] uppercase tracking-wider text-muted">
                  <Eye size={12} /> {t.coach.whatToWatch}
                </p>
                <ul className="list-disc space-y-1 pl-4 text-xs text-white/75">
                  {data.whatToWatch.map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              </div>
            )}

            {data.riskNote && (
              <p className="flex items-start gap-1.5 rounded-lg border border-line bg-ink-800/40 px-2.5 py-2 text-[11px] leading-snug text-muted">
                <ShieldAlert size={13} className="mt-0.5 shrink-0 text-yellow-400/80" />
                {data.riskNote}
              </p>
            )}
          </div>
        ) : (
          <p className="text-sm text-muted">—</p>
        )}
      </div>
    </div>
  );
}
