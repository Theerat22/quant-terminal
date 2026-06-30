"use client";
import { useMemo, useState } from "react";
import { ShieldCheck, AlertTriangle, FlaskConical, Radio } from "lucide-react";
import type { OrderRequest, OrderSide, OrderType, OrderPreview, Snapshot, Position } from "@/lib/webull/types";
import { cn, fmtUsd, fmtPct } from "@/lib/utils";
import { useFetch } from "@/hooks/useFetch";
import { useSymbol, useTradingMode, useMode } from "@/components/providers/AppProviders";
import { useT } from "@/lib/i18n/dictionary";
import { InfoTip } from "@/components/ui/InfoTip";

const ORDER_TYPES: OrderType[] = ["LIMIT", "MARKET", "STOP_LOSS_LIMIT"];

// Position-sizing thresholds (share of total portfolio value).
const SIZE_CAUTION = 20;
const SIZE_DANGER = 40;
const PAPER_KEY = "quant-terminal:paper-orders";

interface PaperOrder extends Pick<OrderRequest, "symbol" | "side" | "orderType" | "quantity"> {
  id: string;
  price: number;
  ts: number;
}

function recordPaperOrder(o: PaperOrder) {
  try {
    const raw = localStorage.getItem(PAPER_KEY);
    const arr = (raw ? JSON.parse(raw) : []) as PaperOrder[];
    arr.unshift(o);
    localStorage.setItem(PAPER_KEY, JSON.stringify(arr.slice(0, 100)));
  } catch {
    /* ignore */
  }
}

export default function TradeWidget() {
  const { symbol: sym } = useSymbol();
  const { tradingMode, setTradingMode, paper } = useTradingMode();
  const { beginner } = useMode();
  const { t } = useT();

  const [side, setSide] = useState<OrderSide>("BUY");
  const [orderType, setOrderType] = useState<OrderType>("LIMIT");
  const [qty, setQty] = useState(10);
  const [limit, setLimit] = useState<number | "">("");
  const [stop, setStop] = useState<number | "">("");
  const [preview, setPreview] = useState<OrderPreview | null>(null);
  const [stage, setStage] = useState<"idle" | "previewed" | "done">("idle");
  const [msg, setMsg] = useState<string | null>(null);
  const [msgIsLive, setMsgIsLive] = useState(false);
  const [busy, setBusy] = useState(false);

  const { data: snap } = useFetch<Snapshot>(`/api/webull/snapshot?symbol=${sym}`, 15_000);
  const { data: positions } = useFetch<Position[]>("/api/webull/positions", 30_000);

  const portfolioValue = useMemo(
    () => (positions ?? []).reduce((s, p) => s + p.marketValue, 0),
    [positions]
  );

  const marketPrice = snap?.price ?? 0;
  const effectivePrice =
    orderType === "MARKET" ? marketPrice : limit !== "" ? Number(limit) : marketPrice;
  const estimatedTotal = qty > 0 && effectivePrice > 0 ? qty * effectivePrice : null;
  const pctOfPortfolio =
    estimatedTotal !== null && portfolioValue > 0 ? (estimatedTotal / portfolioValue) * 100 : null;

  // ---- guardrails ----
  const warnings = useMemo(() => {
    const w: string[] = [];
    if (pctOfPortfolio !== null) {
      if (pctOfPortfolio >= SIZE_DANGER) w.push(t.trade.warnVeryLarge(pctOfPortfolio.toFixed(0)));
      else if (pctOfPortfolio >= SIZE_CAUTION) w.push(t.trade.warnConsider(pctOfPortfolio.toFixed(0)));
    }
    if (orderType === "MARKET") w.push(t.trade.warnMarket);
    if (orderType === "STOP_LOSS_LIMIT" && stop === "") w.push(t.trade.warnSetStop);
    if (side === "BUY" && estimatedTotal !== null && portfolioValue > 0 && estimatedTotal > portfolioValue)
      w.push(t.trade.warnExceeds);
    return w;
  }, [pctOfPortfolio, orderType, stop, side, estimatedTotal, portfolioValue, t]);

  const dangerSize = pctOfPortfolio !== null && pctOfPortfolio >= SIZE_DANGER;

  const req = (): OrderRequest => ({
    accountId: "default",
    symbol: sym,
    side,
    orderType,
    quantity: qty,
    limitPrice: orderType === "MARKET" ? undefined : limit === "" ? undefined : Number(limit),
    stopPrice: stop === "" ? undefined : Number(stop),
    timeInForce: "DAY",
    category: "US_STOCK",
  });

  async function doPreview() {
    setBusy(true);
    setMsg(null);
    try {
      if (paper) {
        // Simulated preview — compute locally, no broker round-trip.
        const cost = estimatedTotal ?? 0;
        setPreview({ estimatedCost: cost, estimatedFees: Math.max(0, cost * 0.0001), warnings: [] });
      } else {
        const res = await fetch("/api/webull/order/preview", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(req()),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error);
        setPreview(json);
      }
      setStage("previewed");
    } catch (e) {
      setMsg((e as Error).message);
      setMsgIsLive(false);
    } finally {
      setBusy(false);
    }
  }

  async function confirmPlace() {
    setBusy(true);
    setMsg(null);
    try {
      if (paper) {
        const id = `PAPER-${Date.now()}`;
        recordPaperOrder({ id, symbol: sym, side, orderType, quantity: qty, price: effectivePrice, ts: Date.now() });
        setMsg(t.trade.paperFilled(id));
        setMsgIsLive(false);
        setStage("done");
        return;
      }
      const res = await fetch("/api/webull/order/place", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...req(), confirmed: true }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setMsg(json.mock ? t.trade.simulated(json.orderId) : t.trade.liveSubmitted(json.orderId));
      setMsgIsLive(!json.mock);
      setStage("done");
    } catch (e) {
      setMsg((e as Error).message);
      setMsgIsLive(false);
    } finally {
      setBusy(false);
    }
  }

  const reset = () => {
    setStage("idle");
    setPreview(null);
    setMsg(null);
    setMsgIsLive(false);
  };

  return (
    <div className="flex h-full flex-col p-4">
      {/* Paper / Live mode switch */}
      <div className="mb-3 grid grid-cols-2 gap-1 rounded-lg bg-ink-800 p-1">
        {(["paper", "live"] as const).map((m) => (
          <button
            key={m}
            onClick={() => { setTradingMode(m); reset(); }}
            className={cn(
              "flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-semibold uppercase tracking-wide transition-colors",
              tradingMode === m
                ? m === "paper"
                  ? "bg-signal/15 text-signal"
                  : "bg-down/20 text-down"
                : "text-muted hover:text-white"
            )}
          >
            {m === "paper" ? <FlaskConical size={13} /> : <Radio size={13} />}
            {m === "paper" ? t.trade.paper : t.trade.live}
          </button>
        ))}
      </div>

      {beginner && (
        <p className="mb-3 flex items-start gap-1.5 rounded-lg border border-line bg-ink-800/50 px-2.5 py-2 text-[11px] leading-snug text-muted">
          {paper ? <ShieldCheck size={13} className="mt-0.5 shrink-0 text-signal" /> : <AlertTriangle size={13} className="mt-0.5 shrink-0 text-down" />}
          {paper ? t.trade.beginnerPaper : t.trade.beginnerLive}
        </p>
      )}

      {/* BUY / SELL toggle */}
      <div className="mb-3 grid grid-cols-2 gap-1 rounded-lg bg-ink-800 p-1">
        {(["BUY", "SELL"] as OrderSide[]).map((s) => (
          <button
            key={s}
            onClick={() => { setSide(s); reset(); }}
            className={cn(
              "rounded-md py-1.5 text-sm font-semibold transition-colors",
              side === s ? (s === "BUY" ? "bg-up/20 text-up" : "bg-down/20 text-down") : "text-muted hover:text-white"
            )}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Live market price ticker */}
      {snap && (
        <div className="mb-2 flex items-baseline justify-between rounded-lg border border-line bg-ink-800/50 px-3 py-2">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-sm font-semibold text-white">{sym}</span>
            <span className="font-mono text-base tnum text-white">{fmtUsd(snap.price)}</span>
          </div>
          <div className="text-right">
            <span className={cn("font-mono text-xs tnum", snap.changePct >= 0 ? "text-up" : "text-down")}>
              {fmtPct(snap.changePct)}
            </span>
            <div className="mt-0.5 font-mono text-[10px] text-muted tnum">
              H {fmtUsd(snap.high)} · L {fmtUsd(snap.low)}
            </div>
          </div>
        </div>
      )}

      <div className="grid min-h-0 flex-1 grid-cols-2 content-start gap-2 overflow-y-auto pr-1">
        <Field label={t.trade.quantity}>
          <input type="number" min={1} value={qty} onChange={(e) => { setQty(Number(e.target.value)); reset(); }} className={inputCls} />
        </Field>
        <Field label={t.trade.estValue}>
          <div className="flex h-[34px] items-center justify-end rounded-md border border-line bg-ink-800/50 px-2 font-mono text-sm tnum text-white">
            {estimatedTotal !== null ? fmtUsd(estimatedTotal) : "—"}
          </div>
        </Field>
        <Field label={t.trade.orderType} full>
          <div className="flex gap-1">
            {ORDER_TYPES.map((t) => (
              <button
                key={t}
                onClick={() => { setOrderType(t); reset(); }}
                className={cn(
                  "flex-1 rounded-md px-1 py-1.5 text-[11px] transition-colors",
                  orderType === t ? "bg-signal/15 text-signal" : "bg-ink-800 text-muted hover:text-white"
                )}
              >
                {t.replace("STOP_LOSS_LIMIT", "STOP")}
              </button>
            ))}
          </div>
        </Field>
        {orderType !== "MARKET" && (
          <Field label={t.trade.limitPrice}>
            <input
              type="number"
              step="0.01"
              value={limit}
              onChange={(e) => { setLimit(e.target.value === "" ? "" : Number(e.target.value)); reset(); }}
              className={inputCls}
              placeholder={marketPrice ? marketPrice.toFixed(2) : "0.00"}
            />
          </Field>
        )}
        {orderType === "STOP_LOSS_LIMIT" && (
          <Field label={t.trade.stopPrice}>
            <input
              type="number"
              step="0.01"
              value={stop}
              onChange={(e) => { setStop(e.target.value === "" ? "" : Number(e.target.value)); reset(); }}
              className={inputCls}
              placeholder="0.00"
            />
          </Field>
        )}
      </div>

      {/* Position-size meter */}
      {pctOfPortfolio !== null && (
        <div className="mt-2">
          <div className="mb-1 flex items-center justify-between text-[10px] text-muted">
            <span className="flex items-center gap-1">
              {t.trade.positionSize}
              {beginner && <InfoTip text={t.trade.positionSizeTip} />}
            </span>
            <span className={cn("font-mono tnum", dangerSize ? "text-down" : pctOfPortfolio >= SIZE_CAUTION ? "text-yellow-400" : "text-muted")}>
              {pctOfPortfolio.toFixed(0)}%
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink-800">
            <div
              className={cn("h-full rounded-full", dangerSize ? "bg-down" : pctOfPortfolio >= SIZE_CAUTION ? "bg-yellow-400" : "bg-signal")}
              style={{ width: `${Math.min(100, pctOfPortfolio)}%` }}
            />
          </div>
        </div>
      )}

      {/* Warnings */}
      {warnings.length > 0 && stage !== "done" && (
        <div className="mt-2 space-y-1">
          {warnings.map((w, i) => (
            <p key={i} className="flex items-start gap-1.5 text-[11px] text-yellow-400/90">
              <AlertTriangle size={12} className="mt-0.5 shrink-0" /> {w}
            </p>
          ))}
        </div>
      )}

      {/* Preview result */}
      {preview && stage !== "idle" && (
        <div className="mt-2 rounded-lg border border-line bg-ink-800/70 p-2 text-xs">
          <Row k={t.trade.estCost} v={fmtUsd(preview.estimatedCost)} />
          <Row k={t.trade.estFees} v={fmtUsd(preview.estimatedFees)} />
        </div>
      )}

      {msg && <p className={cn("mt-2 text-xs", msgIsLive ? "text-down" : "text-signal")}>{msg}</p>}

      <div className="mt-2">
        {stage === "previewed" ? (
          <div className="flex gap-2">
            <button onClick={reset} className="flex-1 rounded-lg border border-line py-2 text-sm text-muted hover:text-white">
              {t.trade.edit}
            </button>
            <button
              onClick={confirmPlace}
              disabled={busy}
              className={cn(
                "flex-1 rounded-lg py-2 text-sm font-semibold disabled:opacity-50",
                paper
                  ? "bg-signal/90 text-ink-900"
                  : side === "BUY"
                  ? "bg-up/90 text-ink-900"
                  : "bg-down/90 text-ink-900"
              )}
            >
              {busy ? t.trade.submitting : paper ? t.trade.placePaper(side) : t.trade.confirmLive(side)}
            </button>
          </div>
        ) : (
          <button
            onClick={doPreview}
            disabled={busy || !qty}
            className="w-full rounded-lg bg-signal/90 py-2 text-sm font-semibold text-ink-900 disabled:opacity-50"
          >
            {busy ? t.trade.loading : t.trade.review}
          </button>
        )}
      </div>
    </div>
  );
}

const inputCls =
  "w-full rounded-md border border-line bg-ink-800 px-2 py-1.5 font-mono text-sm text-white outline-none focus:border-signal/60";

function Field({ label, children, full }: { label: string; children: React.ReactNode; full?: boolean }) {
  return (
    <label className={cn("flex flex-col gap-1", full && "col-span-2")}>
      <span className="text-[10px] uppercase tracking-wider text-muted">{label}</span>
      {children}
    </label>
  );
}
function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted">{k}</span>
      <span className="font-mono tnum text-white">{v}</span>
    </div>
  );
}
