"use client";
import { useRef, useState } from "react";
import { Search, Star, Plus } from "lucide-react";
import { searchSymbols } from "@/lib/markets/symbols";
import { useSymbol, useWatchlist } from "@/components/providers/AppProviders";
import { useT } from "@/lib/i18n/dictionary";
import { cn } from "@/lib/utils";

/**
 * Ticker search with autocomplete. Selecting a result sets the global focus
 * symbol that every widget tracks. The star adds the name to the watchlist.
 */
export function TickerSearch({ className }: { className?: string }) {
  const { symbol, setSymbol } = useSymbol();
  const { has, toggle } = useWatchlist();
  const { t } = useT();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const blurTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const results = searchSymbols(q, 8);

  const pick = (sym: string) => {
    setSymbol(sym);
    setQ("");
    setOpen(false);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(results.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const chosen = results[active]?.symbol ?? q;
      if (chosen) pick(chosen);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div className={cn("relative", className)}>
      <div className="flex items-center gap-2 rounded-lg border border-line bg-ink-800 px-2.5 py-1.5 focus-within:border-signal/50">
        <Search size={14} className="text-muted" />
        <input
          value={q}
          placeholder={t.ticker.placeholder(symbol)}
          onChange={(e) => {
            setQ(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => {
            blurTimer.current = setTimeout(() => setOpen(false), 120);
          }}
          onKeyDown={onKeyDown}
          className="w-28 bg-transparent font-mono text-sm text-white outline-none placeholder:text-muted/60 sm:w-40"
        />
      </div>

      {open && results.length > 0 && (
        <ul
          className="absolute left-0 top-full z-50 mt-1.5 max-h-72 w-64 overflow-y-auto rounded-xl border border-line bg-ink-800 p-1 shadow-panel"
          onMouseDown={() => {
            if (blurTimer.current) clearTimeout(blurTimer.current);
          }}
        >
          {results.map((r, i) => {
            const starred = has(r.symbol);
            return (
              <li key={r.symbol}>
                <div
                  className={cn(
                    "flex items-center gap-2 rounded-lg px-2 py-1.5",
                    i === active ? "bg-ink-600/70" : "hover:bg-ink-600/50"
                  )}
                >
                  <button
                    onClick={() => pick(r.symbol)}
                    className="flex flex-1 items-center gap-2 text-left"
                  >
                    <span className="w-14 font-mono text-sm font-semibold text-white">{r.symbol}</span>
                    <span className="flex-1 truncate text-xs text-muted">{r.name}</span>
                    {r.kind === "etf" && (
                      <span className="rounded bg-ink-600 px-1 text-[9px] uppercase text-muted">ETF</span>
                    )}
                  </button>
                  <button
                    onClick={() => toggle(r.symbol)}
                    title={starred ? t.ticker.removeWatch : t.ticker.addWatch}
                    className={cn("p-1 transition-colors", starred ? "text-signal" : "text-muted hover:text-signal")}
                  >
                    {starred ? <Star size={13} fill="currentColor" /> : <Plus size={13} />}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
