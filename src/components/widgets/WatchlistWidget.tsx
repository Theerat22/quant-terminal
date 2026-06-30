"use client";
import { Star, X } from "lucide-react";
import { useFetch } from "@/hooks/useFetch";
import type { Snapshot } from "@/lib/webull/types";
import { useSymbol, useWatchlist } from "@/components/providers/AppProviders";
import { useT } from "@/lib/i18n/dictionary";
import { TickerSearch } from "@/components/ui/TickerSearch";
import { cn, fmtUsd, fmtPct } from "@/lib/utils";

function WatchRow({ symbol }: { symbol: string }) {
  const { symbol: active, setSymbol } = useSymbol();
  const { remove } = useWatchlist();
  const { t } = useT();
  const { data: snap } = useFetch<Snapshot>(`/api/webull/snapshot?symbol=${symbol}`, 20_000);
  const up = (snap?.changePct ?? 0) >= 0;

  return (
    <div
      className={cn(
        "group flex items-center gap-2 border-b border-line/60 px-3 py-2 transition-colors hover:bg-ink-600/40",
        active === symbol && "bg-signal/5"
      )}
    >
      <button onClick={() => setSymbol(symbol)} className="flex flex-1 items-center justify-between text-left">
        <span className="flex items-center gap-2">
          {active === symbol && <span className="h-1.5 w-1.5 rounded-full bg-signal" />}
          <span className="font-mono text-sm font-semibold text-white">{symbol}</span>
        </span>
        <span className="text-right">
          <span className="font-mono text-sm tnum text-white">{snap ? fmtUsd(snap.price) : "—"}</span>
          {snap && (
            <span className={cn("ml-2 font-mono text-xs tnum", up ? "text-up" : "text-down")}>{fmtPct(snap.changePct)}</span>
          )}
        </span>
      </button>
      <button
        onClick={() => remove(symbol)}
        title={t.watchlist.remove}
        className="text-muted opacity-0 transition-opacity hover:text-down group-hover:opacity-100"
      >
        <X size={13} />
      </button>
    </div>
  );
}

export default function WatchlistWidget() {
  const { watchlist } = useWatchlist();
  const { t } = useT();

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-line p-3">
        <TickerSearch className="w-full" />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {watchlist.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center text-muted">
            <Star size={18} />
            <p className="text-xs">{t.watchlist.empty}</p>
          </div>
        ) : (
          watchlist.map((s) => <WatchRow key={s} symbol={s} />)
        )}
      </div>
    </div>
  );
}
