"use client";
import { useMemo } from "react";
import { useFetch } from "@/hooks/useFetch";
import type { Bar } from "@/lib/webull/types";
import { summarise } from "@/lib/quant/indicators";
import {
  type Status,
  type Tone,
  returnStatus,
  volStatus,
  sharpeStatus,
  drawdownStatus,
  rsiStatus,
  trendStatus,
  macdStatus,
  percentBStatus,
  stochStatus,
} from "@/lib/quant/glossary";
import { useMode, useSymbol } from "@/components/providers/AppProviders";
import { useT, type Dict } from "@/lib/i18n/dictionary";
import { InfoTip } from "@/components/ui/InfoTip";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { cn } from "@/lib/utils";

const toneText: Record<Tone, string> = {
  up: "text-up",
  down: "text-down",
  warn: "text-yellow-400",
  neutral: "text-white",
};

function Metric({
  glossaryKey,
  value,
  status,
  beginner,
}: {
  glossaryKey: keyof Dict["glossary"];
  value: string;
  status?: Status;
  beginner: boolean;
}) {
  const { t } = useT();
  const info = t.glossary[glossaryKey];
  return (
    <div className="rounded-lg border border-line bg-ink-800/60 p-2.5">
      <div className="flex items-center gap-1">
        <p className="text-[10px] uppercase tracking-wider text-muted">{info.label}</p>
        {beginner && <InfoTip text={info.detail} />}
      </div>
      <p className={cn("mt-1 font-mono text-lg tnum", status ? toneText[status.tone] : "text-white")}>{value}</p>
      {beginner && status && <StatusBadge status={status} className="mt-1.5" />}
    </div>
  );
}

export default function QuantWidget() {
  const { symbol } = useSymbol();
  const { beginner } = useMode();
  const { t } = useT();
  const { data: bars } = useFetch<Bar[]>(`/api/webull/bars?symbol=${symbol}&timespan=D&count=180`);
  const q = useMemo(() => (bars?.length ? summarise(bars) : null), [bars]);

  return (
    <div className="flex h-full flex-col p-4">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-xs uppercase tracking-widest text-muted">{t.quant.title}</p>
        <span className="rounded-md border border-line bg-ink-800 px-2 py-1 font-mono text-sm font-semibold text-white">
          {symbol}
        </span>
      </div>

      {!q ? (
        <p className="text-sm text-muted">{t.quant.computing}</p>
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto pr-1">
          {beginner && (
            <p className="mb-3 rounded-lg border border-signal/15 bg-signal/5 px-3 py-2 text-xs leading-relaxed text-white/80">
              {t.quant.plainRead(q)}
            </p>
          )}

          <div className="grid grid-cols-2 gap-2">
            <Metric glossaryKey="lastPrice" value={q.lastPrice.toFixed(2)} beginner={beginner} />
            <Metric
              glossaryKey="totalReturn"
              value={`${q.totalReturnPct >= 0 ? "+" : ""}${q.totalReturnPct.toFixed(2)}%`}
              status={returnStatus(q.totalReturnPct)}
              beginner={beginner}
            />
            <Metric glossaryKey="annVol" value={`${q.annVolPct.toFixed(1)}%`} status={volStatus(q.annVolPct)} beginner={beginner} />
            <Metric glossaryKey="sharpe" value={q.sharpe.toFixed(2)} status={sharpeStatus(q.sharpe)} beginner={beginner} />
            <Metric
              glossaryKey="maxDrawdown"
              value={`-${q.maxDrawdownPct.toFixed(1)}%`}
              status={drawdownStatus(q.maxDrawdownPct)}
              beginner={beginner}
            />
            <Metric
              glossaryKey="rsi"
              value={q.rsi14 === null ? "—" : q.rsi14.toFixed(0)}
              status={rsiStatus(q.rsi14)}
              beginner={beginner}
            />
            <Metric
              glossaryKey="smaCross"
              value={`${q.sma20?.toFixed(1) ?? "—"} / ${q.sma50?.toFixed(1) ?? "—"}`}
              status={trendStatus(q.trend)}
              beginner={beginner}
            />
            <Metric
              glossaryKey="macd"
              value={q.macdHist === null ? "—" : q.macdHist.toFixed(2)}
              status={macdStatus(q.macdCross, q.macdHist)}
              beginner={beginner}
            />
            <Metric
              glossaryKey="bbPercentB"
              value={q.bbPercentB === null ? "—" : q.bbPercentB.toFixed(2)}
              status={percentBStatus(q.bbPercentB)}
              beginner={beginner}
            />
            <Metric
              glossaryKey="stochastic"
              value={q.stochK === null ? "—" : q.stochK.toFixed(0)}
              status={stochStatus(q.stochK)}
              beginner={beginner}
            />
            <Metric
              glossaryKey="atr"
              value={q.atr14 === null ? "—" : `${q.atr14.toFixed(2)}${q.atrPct !== null ? ` · ${q.atrPct.toFixed(1)}%` : ""}`}
              beginner={beginner}
            />
          </div>
        </div>
      )}
    </div>
  );
}
