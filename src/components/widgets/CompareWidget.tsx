"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from "recharts";
import { useFetch } from "@/hooks/useFetch";
import type { Bar } from "@/lib/webull/types";
import { useSymbol, useWatchlist, useMode } from "@/components/providers/AppProviders";
import { useT } from "@/lib/i18n/dictionary";
import { InfoTip } from "@/components/ui/InfoTip";
import { cn } from "@/lib/utils";

const PALETTE = ["#5eead4", "#a78bfa", "#facc15", "#fb7185", "#60a5fa"];

interface Series { t: number[]; v: number[] }

/** Hidden fetcher — normalises each symbol to % change from the window start. */
function CompareSeries({ symbol, onData }: { symbol: string; onData: (s: string, d: Series) => void }) {
  const { data: bars } = useFetch<Bar[]>(`/api/webull/bars?symbol=${symbol}&timespan=D&count=120`);
  useEffect(() => {
    if (!bars?.length) return;
    const c0 = bars[0].c;
    onData(symbol, { t: bars.map((b) => b.t), v: bars.map((b) => (b.c / c0 - 1) * 100) });
  }, [bars, symbol, onData]);
  return null;
}

export default function CompareWidget() {
  const { symbol } = useSymbol();
  const { watchlist } = useWatchlist();
  const { beginner } = useMode();
  const { t } = useT();
  const [series, setSeries] = useState<Record<string, Series>>({});

  // The focus symbol plus the watchlist, de-duped, capped for legibility.
  const symbols = useMemo(() => Array.from(new Set([symbol, ...watchlist])).slice(0, 5), [symbol, watchlist]);

  const onData = useCallback((s: string, d: Series) => setSeries((prev) => ({ ...prev, [s]: d })), []);

  const { data, active } = useMemo(() => {
    const act = symbols.filter((s) => series[s]?.v.length);
    if (!act.length) return { data: [] as Record<string, number>[], active: act };
    const minLen = Math.min(...act.map((s) => series[s].v.length));
    const ref = series[act[0]];
    const rows: Record<string, number>[] = [];
    for (let k = 0; k < minLen; k++) {
      const row: Record<string, number> = { t: ref.t[ref.t.length - minLen + k] };
      for (const s of act) row[s] = series[s].v[series[s].v.length - minLen + k];
      rows.push(row);
    }
    return { data: rows, active: act };
  }, [symbols, series]);

  return (
    <div className="flex h-full flex-col p-4">
      {symbols.map((s) => (
        <CompareSeries key={s} symbol={s} onData={onData} />
      ))}

      <div className="mb-2 flex items-center justify-between">
        <span className="flex items-center gap-1 text-xs uppercase tracking-widest text-muted">
          {t.compare.title}
          {beginner && <InfoTip text={t.compare.info} />}
        </span>
      </div>

      <div className="mb-2 flex flex-wrap gap-x-3 gap-y-1">
        {active.map((s, i) => {
          const lastVal = data.at(-1)?.[s];
          return (
            <span key={s} className="flex items-center gap-1.5 text-xs">
              <span className="h-2 w-2 rounded-full" style={{ background: PALETTE[i % PALETTE.length] }} />
              <span className="font-mono font-semibold text-white">{s}</span>
              {lastVal !== undefined && (
                <span className={cn("font-mono tnum", lastVal >= 0 ? "text-up" : "text-down")}>
                  {lastVal >= 0 ? "+" : ""}{lastVal.toFixed(1)}%
                </span>
              )}
            </span>
          );
        })}
      </div>

      <div className="min-h-0 flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 6, right: 6, bottom: 0, left: 0 }}>
            <CartesianGrid stroke="#161a26" vertical={false} />
            <XAxis dataKey="t" hide />
            <YAxis
              orientation="right"
              width={44}
              tick={{ fill: "#7c869c", fontSize: 10, fontFamily: "monospace" }}
              tickFormatter={(v) => `${(v as number).toFixed(0)}%`}
            />
            <ReferenceLine y={0} stroke="#222838" />
            <Tooltip
              contentStyle={{ background: "#0a0c12", border: "1px solid #222838", borderRadius: 10, fontSize: 12 }}
              labelFormatter={(t) => new Date(t as number).toLocaleDateString()}
              formatter={(v: number, n) => [`${(v as number).toFixed(2)}%`, n as string]}
            />
            {active.map((s, i) => (
              <Line key={s} type="monotone" dataKey={(row) => (row as Record<string, number>)[s]} name={s} dot={false} stroke={PALETTE[i % PALETTE.length]} strokeWidth={1.5} isAnimationActive={false} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
