"use client";
import { useFetch } from "@/hooks/useFetch";
import type { CompanyProfile } from "@/lib/webull/types";
import type { CompanyAnalysis } from "@/lib/gemini/client";
import { useSymbol } from "@/components/providers/AppProviders";
import { useT } from "@/lib/i18n/dictionary";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";
import { Sparkles, RefreshCw } from "lucide-react";

const PALETTE = ["#5eead4", "#a78bfa", "#facc15", "#fb7185", "#60a5fa", "#34d399", "#f472b6"];

export default function CompanyAnalysisWidget() {
  const { symbol: sym } = useSymbol();
  const { t, lang } = useT();
  const { data: profile } = useFetch<CompanyProfile>(`/api/webull/company?symbol=${sym}`);
  const { data: analysis, loading, reload } = useFetch<CompanyAnalysis>(
    `/api/gemini/analyze?symbol=${sym}&lang=${lang}`
  );

  return (
    <div className="flex h-full flex-col p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted">
          <Sparkles size={13} className="text-signal" /> {t.company.header}
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={reload}
            title={t.common.regenerate}
            className={cn("rounded-md p-1.5 text-muted transition-colors hover:text-signal", loading && "animate-spin")}
          >
            <RefreshCw size={13} />
          </button>
          <span className="rounded-md border border-line bg-ink-800 px-2 py-1 font-mono text-sm font-semibold text-white">
            {sym}
          </span>
        </div>
      </div>

      <div className="mt-3 min-h-0 flex-1 overflow-y-auto pr-1">
        {profile && (
          <div className="mb-3">
            <p className="font-semibold text-white">{profile.name}</p>
            <p className="text-xs text-muted">
              {profile.exchange ? `${profile.exchange} · ` : ""}
              {profile.sector ?? "—"} · {profile.industry ?? "—"}
            </p>
          </div>
        )}

        {loading && !analysis && (
          <div className="space-y-4">
            <div className="space-y-2">
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-11/12" />
              <Skeleton className="h-3 w-3/4" />
            </div>
            <div>
              <Skeleton className="mb-2 h-2.5 w-28" />
              <Skeleton className="mb-2 h-3 w-full rounded-full" />
              <div className="space-y-1.5">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center justify-between">
                    <Skeleton className="h-3 w-32" />
                    <Skeleton className="h-3 w-10" />
                  </div>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[0, 1].map((col) => (
                <div key={col} className="space-y-1.5">
                  <Skeleton className="h-2.5 w-16" />
                  <Skeleton className="h-3 w-5/6" />
                  <Skeleton className="h-3 w-2/3" />
                </div>
              ))}
            </div>
          </div>
        )}

        {analysis && (
          <>
            <p className="text-sm leading-relaxed text-white/80">{analysis.summary}</p>
            {!analysis.generated && <p className="mt-1 text-[11px] text-yellow-400/80">{t.company.fallback}</p>}

            <div className="mt-4">
              <p className="mb-2 text-[11px] uppercase tracking-wider text-muted">{t.company.segments}</p>
              {/* Stacked share bar */}
              <div className="mb-2 flex h-3 w-full overflow-hidden rounded-full">
                {analysis.revenueSegments.map((s, i) => (
                  <div
                    key={s.name}
                    style={{ width: `${s.share}%`, background: PALETTE[i % PALETTE.length] }}
                    title={`${s.name} · ${s.share}%`}
                  />
                ))}
              </div>
              <ul className="space-y-1.5">
                {analysis.revenueSegments.map((s, i) => (
                  <li key={s.name} className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-sm" style={{ background: PALETTE[i % PALETTE.length] }} />
                      <span className="text-white/85">{s.name}</span>
                    </span>
                    <span className="font-mono tnum text-muted">{s.share}%</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <p className="mb-1 text-[11px] uppercase tracking-wider text-up">{t.company.strengths}</p>
                <ul className="list-disc space-y-1 pl-4 text-xs text-white/75">
                  {analysis.strengths.map((s, i) => <li key={i}>{s}</li>)}
                </ul>
              </div>
              <div>
                <p className="mb-1 text-[11px] uppercase tracking-wider text-down">{t.company.risks}</p>
                <ul className="list-disc space-y-1 pl-4 text-xs text-white/75">
                  {analysis.risks.map((s, i) => <li key={i}>{s}</li>)}
                </ul>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
