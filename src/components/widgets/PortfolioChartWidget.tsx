"use client";
import { useMemo, useState } from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { useFetch } from "@/hooks/useFetch";
import type { Position, Bar } from "@/lib/webull/types";
import { useT } from "@/lib/i18n/dictionary";
import { fmtUsd, fmtPct, cn } from "@/lib/utils";

type Scale = "1D" | "5D" | "1M" | "5M" | "YTD" | "ALL";
const SCALE_TO_BARS: Record<Scale, { timespan: string; count: number }> = {
  "1D": { timespan: "M5", count: 78 },
  "5D": { timespan: "M30", count: 65 },
  "1M": { timespan: "D", count: 22 },
  "5M": { timespan: "D", count: 110 },
  YTD: { timespan: "D", count: 180 },
  ALL: { timespan: "W", count: 260 },
};
const SCALES: Scale[] = ["1D", "5D", "1M", "5M", "YTD", "ALL"];

/** Approximates total portfolio value over time by scaling SPY-shaped bars
 *  to the current portfolio market value (replace with a real equity-curve
 *  endpoint when available). */
export default function PortfolioChartWidget() {
  const { t } = useT();
  const [scale, setScale] = useState<Scale>("1M");
  const { timespan, count } = SCALE_TO_BARS[scale];
  const { data: positions } = useFetch<Position[]>("/api/webull/positions", 30000);
  const { data: bars } = useFetch<Bar[]>(`/api/webull/bars?symbol=SPY&timespan=${timespan}&count=${count}`);

  const totalValue = useMemo(
    () => (positions ?? []).reduce((s, p) => s + p.marketValue, 0),
    [positions]
  );

  const series = useMemo(() => {
    if (!bars?.length) return [];
    const last = bars.at(-1)!.c;
    return bars.map((b) => ({ t: b.t, v: (b.c / last) * (totalValue || 100000) }));
  }, [bars, totalValue]);

  const first = series[0]?.v ?? 0;
  const lastV = series.at(-1)?.v ?? 0;
  const pnl = lastV - first;
  const pnlPct = first ? (pnl / first) * 100 : 0;
  const up = pnl >= 0;

  return (
    <div className="flex h-full flex-col p-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs uppercase tracking-widest text-muted">{t.portfolio.title}</p>
          <p className="mt-1 font-mono text-2xl tnum text-white">{fmtUsd(totalValue)}</p>
          <p className={cn("font-mono text-sm tnum", up ? "text-up" : "text-down")}>
            {up ? "+" : ""}
            {fmtUsd(pnl)} · {fmtPct(pnlPct)}
          </p>
        </div>
        <div className="flex gap-1">
          {SCALES.map((s) => (
            <button
              key={s}
              onClick={() => setScale(s)}
              className={cn(
                "rounded-md px-2 py-1 text-[11px] font-medium transition-colors",
                s === scale ? "bg-signal/15 text-signal" : "text-muted hover:text-white"
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-2 min-h-0 flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={series} margin={{ top: 8, right: 4, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id="pv" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={up ? "#34d399" : "#fb5b6b"} stopOpacity={0.35} />
                <stop offset="100%" stopColor={up ? "#34d399" : "#fb5b6b"} stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="t" hide />
            <YAxis hide domain={["dataMin", "dataMax"]} />
            <Tooltip
              contentStyle={{
                background: "#0a0c12",
                border: "1px solid #222838",
                borderRadius: 10,
                fontSize: 12,
              }}
              labelFormatter={(t) => new Date(t as number).toLocaleString()}
              formatter={(v: number) => [fmtUsd(v), t.portfolio.value]}
            />
            <Area
              type="monotone"
              dataKey="v"
              stroke={up ? "#34d399" : "#fb5b6b"}
              strokeWidth={1.8}
              fill="url(#pv)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
