"use client";
import { useMemo } from "react";
import { useFetch } from "@/hooks/useFetch";
import type { Bar } from "@/lib/webull/types";
import { summarise } from "@/lib/quant/indicators";
import { rsiStatus, trendStatus, sharpeStatus } from "@/lib/quant/glossary";
import { useSymbol, useWatchlist, useMode } from "@/components/providers/AppProviders";
import { useT } from "@/lib/i18n/dictionary";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { InfoTip } from "@/components/ui/InfoTip";
import { cn } from "@/lib/utils";

function ScreenerRow({ symbol }: { symbol: string }) {
  const { symbol: active, setSymbol } = useSymbol();
  const { data: bars } = useFetch<Bar[]>(`/api/webull/bars?symbol=${symbol}&timespan=D&count=120`);
  const q = useMemo(() => (bars?.length ? summarise(bars) : null), [bars]);

  return (
    <button
      onClick={() => setSymbol(symbol)}
      className={cn(
        "grid w-full grid-cols-12 items-center gap-1 border-b border-line/60 px-3 py-2 text-left transition-colors hover:bg-ink-600/40",
        active === symbol && "bg-signal/5"
      )}
    >
      <span className="col-span-2 font-mono text-sm font-semibold text-white">{symbol}</span>
      <span className="col-span-2 text-right font-mono text-xs tnum text-white">{q ? q.lastPrice.toFixed(2) : "—"}</span>
      <span className={cn("col-span-2 text-right font-mono text-xs tnum", !q ? "text-muted" : q.totalReturnPct >= 0 ? "text-up" : "text-down")}>
        {q ? `${q.totalReturnPct >= 0 ? "+" : ""}${q.totalReturnPct.toFixed(1)}%` : "—"}
      </span>
      <span className="col-span-2 flex justify-end">{q ? <StatusBadge status={rsiStatus(q.rsi14)} /> : null}</span>
      <span className="col-span-2 flex justify-end">{q ? <StatusBadge status={trendStatus(q.trend)} /> : null}</span>
      <span className="col-span-2 flex justify-end">{q ? <StatusBadge status={sharpeStatus(q.sharpe)} /> : null}</span>
    </button>
  );
}

export default function ScreenerWidget() {
  const { watchlist } = useWatchlist();
  const { beginner } = useMode();
  const { t } = useT();

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-3 py-2 text-xs uppercase tracking-widest text-muted">
        <span className="flex items-center gap-1">
          {t.screener.title}
          {beginner && <InfoTip text={t.screener.info} />}
        </span>
      </div>
      <div className="grid grid-cols-12 gap-1 border-y border-line px-3 py-1.5 text-[10px] uppercase tracking-wider text-muted">
        <span className="col-span-2">{t.screener.symbol}</span>
        <span className="col-span-2 text-right">{t.screener.last}</span>
        <span className="col-span-2 text-right">{t.screener.ret}</span>
        <span className="col-span-2 text-right">{t.screener.rsi}</span>
        <span className="col-span-2 text-right">{t.screener.trend}</span>
        <span className="col-span-2 text-right">{t.screener.sharpe}</span>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {watchlist.length === 0 ? (
          <p className="p-6 text-center text-xs text-muted">{t.screener.empty}</p>
        ) : (
          watchlist.map((s) => <ScreenerRow key={s} symbol={s} />)
        )}
      </div>
    </div>
  );
}
