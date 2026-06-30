"use client";
import { useMemo, useState } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from "recharts";
import { useFetch } from "@/hooks/useFetch";
import type { Bar } from "@/lib/webull/types";
import { backtest, DEFAULT_PARAMS, type Strategy, type StrategyParams } from "@/lib/quant/backtest";
import { useSymbol, useMode } from "@/components/providers/AppProviders";
import { useT } from "@/lib/i18n/dictionary";
import { InfoTip } from "@/components/ui/InfoTip";
import { cn } from "@/lib/utils";

const STRATEGY_IDS: Strategy[] = ["ma-cross", "rsi-meanrev"];

function Stat({ label, value, tone }: { label: string; value: string; tone?: "up" | "down" | "neutral" }) {
  return (
    <div className="rounded-lg border border-line bg-ink-800/60 p-2">
      <p className="text-[10px] uppercase tracking-wider text-muted">{label}</p>
      <p className={cn("mt-0.5 font-mono text-sm tnum", tone === "up" ? "text-up" : tone === "down" ? "text-down" : "text-white")}>{value}</p>
    </div>
  );
}

export default function BacktestWidget() {
  const { symbol } = useSymbol();
  const { beginner } = useMode();
  const { t } = useT();
  const [strategy, setStrategy] = useState<Strategy>("ma-cross");
  const [params, setParams] = useState<StrategyParams>(DEFAULT_PARAMS);

  const stratMeta: Record<Strategy, { label: string; blurb: string }> = {
    "ma-cross": { label: t.backtest.maCrossLabel, blurb: t.backtest.maCrossBlurb },
    "rsi-meanrev": { label: t.backtest.rsiDipLabel, blurb: t.backtest.rsiDipBlurb },
  };

  const { data: bars } = useFetch<Bar[]>(`/api/webull/bars?symbol=${symbol}&timespan=D&count=250`);
  const result = useMemo(() => (bars?.length ? backtest(bars, strategy, params) : null), [bars, strategy, params]);

  const chart = useMemo(
    () => (result ? result.equityCurve.map((p) => ({ t: p.t, strat: (p.strat - 1) * 100, hold: (p.hold - 1) * 100 })) : []),
    [result]
  );

  const beat = result ? result.strategyReturnPct - result.buyHoldReturnPct : 0;

  return (
    <div className="flex h-full flex-col p-4">
      <div className="mb-2 flex items-center justify-between">
        <span className="flex items-center gap-1 text-xs uppercase tracking-widest text-muted">
          {t.backtest.title(symbol)}
          {beginner && <InfoTip text={t.backtest.info} />}
        </span>
      </div>

      <div className="mb-2 grid grid-cols-2 gap-1 rounded-lg bg-ink-800 p-1">
        {STRATEGY_IDS.map((id) => (
          <button
            key={id}
            onClick={() => setStrategy(id)}
            className={cn(
              "rounded-md py-1.5 text-xs font-semibold transition-colors",
              strategy === id ? "bg-signal/15 text-signal" : "text-muted hover:text-white"
            )}
          >
            {stratMeta[id].label}
          </button>
        ))}
      </div>

      {beginner && (
        <p className="mb-2 text-[11px] leading-snug text-muted">{stratMeta[strategy].blurb}</p>
      )}

      {/* Params */}
      <div className="mb-2 flex flex-wrap gap-2">
        {strategy === "ma-cross" ? (
          <>
            <NumField label={t.backtest.shortMA} value={params.shortMA} onChange={(n) => setParams((p) => ({ ...p, shortMA: n }))} />
            <NumField label={t.backtest.longMA} value={params.longMA} onChange={(n) => setParams((p) => ({ ...p, longMA: n }))} />
          </>
        ) : (
          <>
            <NumField label={t.backtest.buyRsi} value={params.rsiBuy} onChange={(n) => setParams((p) => ({ ...p, rsiBuy: n }))} />
            <NumField label={t.backtest.sellRsi} value={params.rsiSell} onChange={(n) => setParams((p) => ({ ...p, rsiSell: n }))} />
          </>
        )}
      </div>

      {!result ? (
        <p className="text-sm text-muted">{t.backtest.running}</p>
      ) : (
        <>
          <div className="mb-2 grid grid-cols-3 gap-1.5">
            <Stat label={t.backtest.statStrategy} value={`${result.strategyReturnPct >= 0 ? "+" : ""}${result.strategyReturnPct.toFixed(1)}%`} tone={result.strategyReturnPct >= 0 ? "up" : "down"} />
            <Stat label={t.backtest.statBuyHold} value={`${result.buyHoldReturnPct >= 0 ? "+" : ""}${result.buyHoldReturnPct.toFixed(1)}%`} tone={result.buyHoldReturnPct >= 0 ? "up" : "down"} />
            <Stat label={t.backtest.statVsHold} value={`${beat >= 0 ? "+" : ""}${beat.toFixed(1)}%`} tone={beat >= 0 ? "up" : "down"} />
            <Stat label={t.backtest.statTrades} value={String(result.trades)} />
            <Stat label={t.backtest.statWinRate} value={`${result.winRatePct.toFixed(0)}%`} tone={result.winRatePct >= 50 ? "up" : "neutral"} />
            <Stat label={t.backtest.statMaxDD} value={`-${result.maxDrawdownPct.toFixed(1)}%`} tone="down" />
          </div>

          <div className="min-h-0 flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chart} margin={{ top: 6, right: 6, bottom: 0, left: 0 }}>
                <CartesianGrid stroke="#161a26" vertical={false} />
                <XAxis dataKey="t" hide />
                <YAxis orientation="right" width={44} tick={{ fill: "#7c869c", fontSize: 10, fontFamily: "monospace" }} tickFormatter={(v) => `${(v as number).toFixed(0)}%`} />
                <ReferenceLine y={0} stroke="#222838" />
                <Tooltip
                  contentStyle={{ background: "#0a0c12", border: "1px solid #222838", borderRadius: 10, fontSize: 12 }}
                  labelFormatter={(t) => new Date(t as number).toLocaleDateString()}
                  formatter={(v: number, n) => [`${(v as number).toFixed(2)}%`, n === "strat" ? t.backtest.statStrategy : t.backtest.statBuyHold]}
                />
                <Line type="monotone" dataKey="hold" dot={false} stroke="#7c869c" strokeWidth={1.2} isAnimationActive={false} />
                <Line type="monotone" dataKey="strat" dot={false} stroke="#5eead4" strokeWidth={1.6} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  );
}

function NumField({ label, value, onChange }: { label: string; value: number; onChange: (n: number) => void }) {
  return (
    <label className="flex items-center gap-1.5">
      <span className="text-[10px] uppercase tracking-wider text-muted">{label}</span>
      <input
        type="number"
        min={1}
        value={value}
        onChange={(e) => onChange(Math.max(1, Number(e.target.value)))}
        className="w-14 rounded-md border border-line bg-ink-800 px-1.5 py-1 text-right font-mono text-xs text-white outline-none focus:border-signal/60"
      />
    </label>
  );
}
