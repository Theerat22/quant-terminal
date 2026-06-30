"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ComposedChart,
  Line,
  Area,
  Bar,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceLine,
} from "recharts";
import { Ruler, CandlestickChart, ZoomIn } from "lucide-react";
import { useFetch } from "@/hooks/useFetch";
import type { Bar as BarData, Timespan } from "@/lib/webull/types";
import { ema, bollingerBands, macd } from "@/lib/quant/indicators";
import { useSymbol, useMode } from "@/components/providers/AppProviders";
import { useT } from "@/lib/i18n/dictionary";
import { InfoTip } from "@/components/ui/InfoTip";
import { cn, fmtUsd, fmtPct } from "@/lib/utils";

function CandleShape(props: {
  x?: number; y?: number; width?: number; height?: number;
  payload?: { o: number; h: number; l: number; c: number };
}) {
  const { x = 0, y = 0, width = 0, height = 0, payload } = props;
  if (!payload || height <= 0 || width <= 0) return null;
  const { o, h, l, c } = payload;
  const span = h - l;
  if (span === 0) return null;
  const bullish = c >= o;
  const color = bullish ? "#34d399" : "#fb5b6b";
  const py = (p: number) => y + height * (h - p) / span;
  const bodyTop = py(Math.max(o, c));
  const bodyBot = py(Math.min(o, c));
  const bodyH = Math.max(1, bodyBot - bodyTop);
  const bw = Math.max(1, width - 2);
  const cx = x + width / 2;
  return (
    <g>
      <line x1={cx} y1={y} x2={cx} y2={bodyTop} stroke={color} strokeWidth={1} />
      <rect x={x + 1} y={bodyTop} width={bw} height={bodyH} fill={bullish ? "none" : color} stroke={color} strokeWidth={1} />
      <line x1={cx} y1={bodyBot} x2={cx} y2={y + height} stroke={color} strokeWidth={1} />
    </g>
  );
}

function CandleTooltip({ active, payload, label }: { active?: boolean; payload?: any[]; label?: number }) {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload as { o: number; h: number; l: number; c: number; t: number } | undefined;
  if (!d) return null;
  const bullish = d.c >= d.o;
  return (
    <div style={{ background: "#0a0c12", border: "1px solid #222838", borderRadius: 10, padding: "8px 12px", fontSize: 12, fontFamily: "monospace", lineHeight: 1.8 }}>
      <div style={{ color: "#7c869c", marginBottom: 4 }}>{new Date(label ?? d.t).toLocaleString()}</div>
      <div>O <span style={{ color: "#e7ebf3" }}>{d.o.toFixed(2)}</span></div>
      <div>H <span style={{ color: "#34d399" }}>{d.h.toFixed(2)}</span></div>
      <div>L <span style={{ color: "#fb5b6b" }}>{d.l.toFixed(2)}</span></div>
      <div>C <span style={{ color: bullish ? "#34d399" : "#fb5b6b" }}>{d.c.toFixed(2)}</span></div>
    </div>
  );
}

const TFS: Timespan[] = ["M5", "M30", "M60", "D", "W", "M"];
const MIN_BARS = 5;

function ToggleBtn({
  on, onClick, title, children,
}: { on: boolean; onClick: () => void; title: string; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={cn("rounded-md px-2 py-1 text-[11px] transition-colors", on ? "bg-signal/15 text-signal" : "text-muted hover:text-white")}
    >
      {children}
    </button>
  );
}

export default function MarketDataWidget() {
  const { symbol: sym } = useSymbol();
  const { beginner } = useMode();
  const { t } = useT();
  const [tf, setTf] = useState<Timespan>("D");
  const [showMMA, setShowMMA] = useState(true);
  const [showBB, setShowBB] = useState(false);
  const [showMacd, setShowMacd] = useState(false);
  const [candle, setCandle] = useState(false);
  const [ruler, setRuler] = useState(false);
  const [marks, setMarks] = useState<number[]>([]);
  const wrapRef = useRef<HTMLDivElement>(null);

  const [viewRange, setViewRange] = useState<[number, number] | null>(null);
  const viewRangeRef = useRef<[number, number] | null>(null);
  const rowsLenRef = useRef(0);
  const dragRef = useRef<{ startX: number; startRange: [number, number] } | null>(null);
  const isDraggingRef = useRef(false);

  const updateRange = (r: [number, number] | null) => {
    viewRangeRef.current = r;
    setViewRange(r);
  };

  const { data: bars } = useFetch<BarData[]>(
    `/api/webull/bars?symbol=${sym}&timespan=${tf}&count=160`,
    tf.startsWith("M") && tf.length <= 3 ? 15000 : 0
  );

  const rows = useMemo(() => {
    if (!bars?.length) return [];
    const c = bars.map((b) => b.c);
    const e8 = showMMA ? ema(c, 8) : [];
    const e21 = showMMA ? ema(c, 21) : [];
    const e50 = showMMA ? ema(c, 50) : [];
    const bb = showBB ? bollingerBands(c) : null;
    const m = showMacd ? macd(c) : null;
    return bars.map((b, i) => ({
      t: b.t, o: b.o, h: b.h, l: b.l, c: b.c,
      e8: e8[i], e21: e21[i], e50: e50[i],
      bbU: bb?.upper[i], bbL: bb?.lower[i], bbM: bb?.middle[i],
      mh: m?.histogram[i], ml: m?.macd[i], ms: m?.signal[i],
    }));
  }, [bars, showMMA, showBB, showMacd]);

  // Reset zoom + measurement when the underlying data changes.
  useEffect(() => {
    rowsLenRef.current = rows.length;
    updateRange(null);
    setMarks([]);
  }, [sym, tf, rows.length === 0 ? 0 : rows[0].t]);

  useEffect(() => {
    rowsLenRef.current = rows.length;
  }, [rows.length]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const handler = (e: WheelEvent) => {
      e.preventDefault();
      const total = rowsLenRef.current;
      if (total < 2) return;
      const [s, end] = viewRangeRef.current ?? [0, total];
      const visible = end - s;
      const rect = el.getBoundingClientRect();
      const cursorRatio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const factor = e.deltaY > 0 ? 1.18 : 1 / 1.18;
      const newVisible = Math.round(Math.min(total, Math.max(MIN_BARS, visible * factor)));
      let newStart = Math.round(s - (newVisible - visible) * cursorRatio);
      newStart = Math.max(0, Math.min(total - MIN_BARS, newStart));
      const newEnd = Math.min(total, newStart + newVisible);
      const range: [number, number] = [newStart, newEnd];
      viewRangeRef.current = range;
      setViewRange(range);
    };
    el.addEventListener("wheel", handler, { passive: false });
    return () => el.removeEventListener("wheel", handler);
  }, []);

  const onMouseDown = (e: React.MouseEvent) => {
    if (ruler) return;
    const total = rows.length;
    if (total < 2) return;
    const [s, end] = viewRange ?? [0, total];
    dragRef.current = { startX: e.clientX, startRange: [s, end] };
    isDraggingRef.current = false;
  };
  const onMouseMove = (e: React.MouseEvent) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    if (Math.abs(dx) > 3) isDraggingRef.current = true;
    if (!isDraggingRef.current) return;
    const { startRange: [s, end] } = dragRef.current;
    const visible = end - s;
    const width = wrapRef.current?.getBoundingClientRect().width ?? 1;
    const shift = Math.round((dx / width) * visible);
    const total = rows.length;
    const newStart = Math.max(0, Math.min(total - visible, s - shift));
    const newEnd = newStart + visible;
    const range: [number, number] = [newStart, newEnd];
    viewRangeRef.current = range;
    setViewRange(range);
  };
  const onMouseUp = () => { dragRef.current = null; };
  const onMouseLeave = () => { dragRef.current = null; };

  const total = rows.length;
  const [vs, ve] = viewRange ?? [0, total];
  const visibleRows = rows.slice(vs, ve);
  const isZoomed = viewRange !== null && !(viewRange[0] === 0 && viewRange[1] === total);

  const last = visibleRows.at(-1)?.c ?? rows.at(-1)?.c ?? 0;
  const first = visibleRows[0]?.c ?? last;
  const chg = last - first;
  const chgPct = first ? (chg / first) * 100 : 0;
  const up = chg >= 0;

  const onClickChart = (e: React.MouseEvent) => {
    if (!ruler || !wrapRef.current || !visibleRows.length) return;
    if (isDraggingRef.current) return;
    const rect = wrapRef.current.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    const idx = Math.min(visibleRows.length - 1, Math.max(0, Math.round(ratio * (visibleRows.length - 1))));
    setMarks((m) => (m.length >= 2 ? [idx] : [...m, idx]));
  };
  const measure =
    marks.length === 2
      ? (() => {
          const [a, b] = marks.map((i) => visibleRows[i]?.c ?? 0);
          return b && a ? ((b - a) / a) * 100 : 0;
        })()
      : null;

  return (
    <div className="flex h-full flex-col p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="rounded-md border border-line bg-ink-800 px-2 py-1 font-mono text-sm font-semibold text-white">{sym}</span>
          <div className="leading-tight">
            <span className="font-mono text-lg tnum text-white">{fmtUsd(last)}</span>{" "}
            <span className={cn("font-mono text-sm tnum", up ? "text-up" : "text-down")}>{fmtPct(chgPct)}</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1">
          {TFS.map((t) => (
            <button
              key={t}
              onClick={() => setTf(t)}
              className={cn("rounded-md px-2 py-1 text-[11px] transition-colors", t === tf ? "bg-signal/15 text-signal" : "text-muted hover:text-white")}
            >
              {t}
            </button>
          ))}
          <button
            onClick={() => setCandle((s) => !s)}
            className={cn("rounded-md p-1.5 transition-colors", candle ? "bg-signal/15 text-signal" : "text-muted hover:text-white")}
            title={t.market.candleTip}
          >
            <CandlestickChart size={14} />
          </button>
          <ToggleBtn on={showMMA} onClick={() => setShowMMA((s) => !s)} title={t.market.mmaTip}>MMA</ToggleBtn>
          <ToggleBtn on={showBB} onClick={() => setShowBB((s) => !s)} title={t.market.bbTip}>BB</ToggleBtn>
          <ToggleBtn on={showMacd} onClick={() => setShowMacd((s) => !s)} title={t.market.macdTip}>MACD</ToggleBtn>
          <button
            onClick={() => { setRuler((r) => !r); setMarks([]); }}
            className={cn("rounded-md p-1.5 transition-colors", ruler ? "bg-signal/15 text-signal" : "text-muted hover:text-white")}
            title={t.market.rulerTip}
          >
            <Ruler size={14} />
          </button>
          {isZoomed && (
            <button
              onClick={() => { updateRange(null); setMarks([]); }}
              className="rounded-md p-1.5 text-signal/80 transition-colors hover:text-signal"
              title={t.market.resetZoom}
            >
              <ZoomIn size={14} />
            </button>
          )}
        </div>
      </div>

      <div className="mt-1 flex items-center gap-4 font-mono text-[10px] text-muted">
        {measure !== null && (
          <span className="text-signal">Δ {marks.length === 2 ? fmtPct(measure) : "…"} {t.market.betweenMarks}</span>
        )}
        {isZoomed && <span>{t.market.barsHint(ve - vs, total)}</span>}
        {!isZoomed && total > 0 && <span>{t.market.panHint}</span>}
        {beginner && (showBB || showMacd) && (
          <span className="flex items-center gap-1 normal-case tracking-normal">
            {showBB && <InfoTip text={t.market.bbInfo} side="bottom" />}
            {showMacd && <InfoTip text={t.market.macdInfo} side="bottom" />}
          </span>
        )}
      </div>

      <div
        ref={wrapRef}
        onClick={onClickChart}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseLeave}
        className={cn("mt-2 min-h-0 flex-1 select-none", ruler ? "cursor-crosshair" : dragRef.current ? "cursor-grabbing" : "cursor-grab")}
      >
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={visibleRows} margin={{ top: 6, right: 6, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id="px" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={up ? "#34d399" : "#fb5b6b"} stopOpacity={0.22} />
                <stop offset="100%" stopColor={up ? "#34d399" : "#fb5b6b"} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#161a26" vertical={false} />
            <XAxis dataKey="t" hide />
            <YAxis
              orientation="right"
              width={48}
              domain={["auto", "auto"]}
              tick={{ fill: "#7c869c", fontSize: 10, fontFamily: "monospace" }}
              tickFormatter={(v) => (v as number).toFixed(0)}
            />
            {candle ? <Tooltip content={<CandleTooltip />} /> : (
              <Tooltip
                contentStyle={{ background: "#0a0c12", border: "1px solid #222838", borderRadius: 10, fontSize: 12 }}
                labelFormatter={(t) => new Date(t as number).toLocaleString()}
                formatter={(v: number, n) => [typeof v === "number" ? v.toFixed(2) : v, n as string]}
              />
            )}
            {showBB && <Line type="monotone" dataKey="bbU" name="BB upper" dot={false} stroke="#60a5fa" strokeWidth={1} strokeDasharray="3 3" isAnimationActive={false} />}
            {showBB && <Line type="monotone" dataKey="bbM" name="BB mid" dot={false} stroke="#3b4663" strokeWidth={1} isAnimationActive={false} />}
            {showBB && <Line type="monotone" dataKey="bbL" name="BB lower" dot={false} stroke="#60a5fa" strokeWidth={1} strokeDasharray="3 3" isAnimationActive={false} />}
            {candle ? (
              <Bar dataKey={(d) => [d.l, d.h]} name="OHLC" shape={<CandleShape />} isAnimationActive={false} />
            ) : (
              <Area type="monotone" dataKey="c" name="Close" stroke={up ? "#34d399" : "#fb5b6b"} strokeWidth={1.6} fill="url(#px)" isAnimationActive={false} />
            )}
            {showMMA && <Line type="monotone" dataKey="e8" name="EMA8" dot={false} stroke="#5eead4" strokeWidth={1} isAnimationActive={false} />}
            {showMMA && <Line type="monotone" dataKey="e21" name="EMA21" dot={false} stroke="#facc15" strokeWidth={1} isAnimationActive={false} />}
            {showMMA && <Line type="monotone" dataKey="e50" name="EMA50" dot={false} stroke="#a78bfa" strokeWidth={1} isAnimationActive={false} />}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* MACD oscillator strip */}
      {showMacd && (
        <div className="mt-1 h-16 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={visibleRows} margin={{ top: 2, right: 6, bottom: 0, left: 0 }}>
              <XAxis dataKey="t" hide />
              <YAxis orientation="right" width={48} domain={["auto", "auto"]} tick={{ fill: "#7c869c", fontSize: 9, fontFamily: "monospace" }} />
              <ReferenceLine y={0} stroke="#222838" />
              <Tooltip
                contentStyle={{ background: "#0a0c12", border: "1px solid #222838", borderRadius: 10, fontSize: 11 }}
                labelFormatter={(t) => new Date(t as number).toLocaleString()}
                formatter={(v: number, n) => [typeof v === "number" ? v.toFixed(3) : v, n as string]}
              />
              <Bar dataKey="mh" name="Histogram" isAnimationActive={false}>
                {visibleRows.map((r, i) => (
                  <Cell key={i} fill={(r.mh ?? 0) >= 0 ? "#34d399" : "#fb5b6b"} fillOpacity={0.5} />
                ))}
              </Bar>
              <Line type="monotone" dataKey="ml" name="MACD" dot={false} stroke="#5eead4" strokeWidth={1} isAnimationActive={false} />
              <Line type="monotone" dataKey="ms" name="Signal" dot={false} stroke="#facc15" strokeWidth={1} isAnimationActive={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
