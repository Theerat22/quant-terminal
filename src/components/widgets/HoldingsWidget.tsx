"use client";
import { useFetch } from "@/hooks/useFetch";
import type { Position } from "@/lib/webull/types";
import { useSymbol } from "@/components/providers/AppProviders";
import { useT } from "@/lib/i18n/dictionary";
import { fmtUsd, fmtPct, cn } from "@/lib/utils";

export default function HoldingsWidget() {
  const { setSymbol } = useSymbol();
  const { t } = useT();
  const { data, loading } = useFetch<Position[]>("/api/webull/positions", 20000);
  const rows = data ?? [];

  return (
    <div className="flex h-full flex-col">
      <div className="grid grid-cols-12 gap-2 border-b border-line px-4 py-2 text-[11px] uppercase tracking-wider text-muted">
        <span className="col-span-4">{t.holdings.symbol}</span>
        <span className="col-span-3 text-right">{t.holdings.last}</span>
        <span className="col-span-2 text-right">{t.holdings.qty}</span>
        <span className="col-span-3 text-right">{t.holdings.openPnl}</span>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {loading && !rows.length && (
          <p className="px-4 py-6 text-sm text-muted">{t.holdings.loading}</p>
        )}
        {rows.map((p) => {
          const up = p.unrealizedPnl >= 0;
          return (
            <button
              key={p.positionId}
              onClick={() => setSymbol(p.symbol)}
              className="grid w-full grid-cols-12 items-center gap-2 px-4 py-2.5 text-left transition-colors hover:bg-ink-600/60"
            >
              <span className="col-span-4 flex flex-col">
                <span className="font-mono text-sm font-semibold text-white">{p.symbol}</span>
                <span className="text-[11px] text-muted">{p.instrumentType}</span>
              </span>
              <span className="col-span-3 text-right font-mono text-sm tnum text-white">
                {fmtUsd(p.lastPrice)}
              </span>
              <span className="col-span-2 text-right font-mono text-sm tnum text-muted">
                {p.quantity}
              </span>
              <span className="col-span-3 flex flex-col text-right font-mono tnum">
                <span className={cn("text-sm", up ? "text-up" : "text-down")}>
                  {up ? "+" : ""}
                  {fmtUsd(p.unrealizedPnl)}
                </span>
                <span className={cn("text-[11px]", up ? "text-up" : "text-down")}>
                  {fmtPct(p.unrealizedPnlPct)}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
