/**
 * Quantitative indicators — pure functions over numeric series.
 * Used by the Quant widget and chart overlays. No dependencies.
 */
import type { Bar } from "@/lib/webull/types";

export const closes = (bars: Bar[]): number[] => bars.map((b) => b.c);

/** Simple Moving Average. Returns array aligned to input (leading nulls). */
export function sma(values: number[], period: number): (number | null)[] {
  const out: (number | null)[] = [];
  let sum = 0;
  for (let i = 0; i < values.length; i++) {
    sum += values[i];
    if (i >= period) sum -= values[i - period];
    out.push(i >= period - 1 ? sum / period : null);
  }
  return out;
}

/** Exponential Moving Average. */
export function ema(values: number[], period: number): (number | null)[] {
  const out: (number | null)[] = [];
  const k = 2 / (period + 1);
  let prev: number | null = null;
  for (let i = 0; i < values.length; i++) {
    if (i < period - 1) {
      out.push(null);
      continue;
    }
    if (prev === null) {
      const seed = values.slice(0, period).reduce((a, b) => a + b, 0) / period;
      prev = seed;
      out.push(seed);
      continue;
    }
    prev = values[i] * k + prev * (1 - k);
    out.push(prev);
  }
  return out;
}

/**
 * Multiple Moving Average (MMA / Guppy) — a fan of EMAs.
 * Short group reflects traders, long group reflects investors;
 * separation/compression signals trend strength.
 */
export function mma(
  values: number[],
  shortPeriods: number[] = [3, 5, 8, 10, 12, 15],
  longPeriods: number[] = [30, 35, 40, 45, 50, 60]
): { short: (number | null)[][]; long: (number | null)[][] } {
  return {
    short: shortPeriods.map((p) => ema(values, p)),
    long: longPeriods.map((p) => ema(values, p)),
  };
}

/** Period-over-period simple returns. */
export function simpleReturns(values: number[]): number[] {
  const r: number[] = [];
  for (let i = 1; i < values.length; i++) r.push((values[i] - values[i - 1]) / values[i - 1]);
  return r;
}

export function mean(xs: number[]): number {
  return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0;
}

export function stdev(xs: number[]): number {
  if (xs.length < 2) return 0;
  const m = mean(xs);
  const v = xs.reduce((a, b) => a + (b - m) ** 2, 0) / (xs.length - 1);
  return Math.sqrt(v);
}

/** Annualised volatility from a return series. periodsPerYear: 252 daily. */
export function annualisedVolatility(returns: number[], periodsPerYear = 252): number {
  return stdev(returns) * Math.sqrt(periodsPerYear);
}

/** Annualised Sharpe ratio (rf = annual risk-free rate). */
export function sharpe(returns: number[], rf = 0.04, periodsPerYear = 252): number {
  if (!returns.length) return 0;
  const rfPer = rf / periodsPerYear;
  const excess = returns.map((r) => r - rfPer);
  const sd = stdev(excess);
  if (sd === 0) return 0;
  return (mean(excess) / sd) * Math.sqrt(periodsPerYear);
}

/** Maximum drawdown as a positive fraction (0.2 == −20%). */
export function maxDrawdown(values: number[]): number {
  let peak = -Infinity;
  let maxDd = 0;
  for (const v of values) {
    if (v > peak) peak = v;
    if (peak > 0) maxDd = Math.max(maxDd, (peak - v) / peak);
  }
  return maxDd;
}

/** Wilder's RSI. */
export function rsi(values: number[], period = 14): (number | null)[] {
  const out: (number | null)[] = new Array(values.length).fill(null);
  if (values.length <= period) return out;
  let gain = 0;
  let loss = 0;
  for (let i = 1; i <= period; i++) {
    const d = values[i] - values[i - 1];
    if (d >= 0) gain += d;
    else loss -= d;
  }
  let avgG = gain / period;
  let avgL = loss / period;
  out[period] = 100 - 100 / (1 + (avgL === 0 ? Infinity : avgG / avgL));
  for (let i = period + 1; i < values.length; i++) {
    const d = values[i] - values[i - 1];
    avgG = (avgG * (period - 1) + Math.max(d, 0)) / period;
    avgL = (avgL * (period - 1) + Math.max(-d, 0)) / period;
    out[i] = 100 - 100 / (1 + (avgL === 0 ? Infinity : avgG / avgL));
  }
  return out;
}

/** Beta of an asset return series vs a benchmark return series. */
export function beta(asset: number[], benchmark: number[]): number {
  const n = Math.min(asset.length, benchmark.length);
  if (n < 2) return 0;
  const a = asset.slice(-n);
  const b = benchmark.slice(-n);
  const ma = mean(a);
  const mb = mean(b);
  let cov = 0;
  let varB = 0;
  for (let i = 0; i < n; i++) {
    cov += (a[i] - ma) * (b[i] - mb);
    varB += (b[i] - mb) ** 2;
  }
  return varB === 0 ? 0 : cov / varB;
}

/**
 * MACD — Moving Average Convergence Divergence.
 * macd line = EMA(fast) − EMA(slow); signal = EMA(macd); histogram = macd − signal.
 * Returns arrays aligned to input (leading nulls).
 */
export interface MACDResult {
  macd: (number | null)[];
  signal: (number | null)[];
  histogram: (number | null)[];
}
export function macd(values: number[], fast = 12, slow = 26, signalPeriod = 9): MACDResult {
  const emaFast = ema(values, fast);
  const emaSlow = ema(values, slow);
  const macdLine: (number | null)[] = values.map((_, i) =>
    emaFast[i] !== null && emaSlow[i] !== null ? (emaFast[i] as number) - (emaSlow[i] as number) : null
  );
  const signal: (number | null)[] = new Array(values.length).fill(null);
  const histogram: (number | null)[] = new Array(values.length).fill(null);
  const firstIdx = macdLine.findIndex((v) => v !== null);
  if (firstIdx !== -1) {
    // macdLine is contiguous (non-null) from firstIdx onward.
    const compact = macdLine.slice(firstIdx) as number[];
    const sig = ema(compact, signalPeriod);
    for (let i = 0; i < compact.length; i++) {
      const idx = firstIdx + i;
      signal[idx] = sig[i];
      if (sig[i] !== null) histogram[idx] = compact[i] - (sig[i] as number);
    }
  }
  return { macd: macdLine, signal, histogram };
}

/** Bollinger Bands. Uses population standard deviation (the textbook definition). */
export interface BollingerResult {
  middle: (number | null)[];
  upper: (number | null)[];
  lower: (number | null)[];
}
export function bollingerBands(values: number[], period = 20, mult = 2): BollingerResult {
  const middle = sma(values, period);
  const upper: (number | null)[] = new Array(values.length).fill(null);
  const lower: (number | null)[] = new Array(values.length).fill(null);
  for (let i = period - 1; i < values.length; i++) {
    const window = values.slice(i - period + 1, i + 1);
    const m = window.reduce((a, b) => a + b, 0) / period;
    const sd = Math.sqrt(window.reduce((a, b) => a + (b - m) ** 2, 0) / period);
    upper[i] = m + mult * sd;
    lower[i] = m - mult * sd;
  }
  return { middle, upper, lower };
}

/** %B — where price sits inside the Bollinger band (0 = lower, 1 = upper). */
export function bollingerPercentB(price: number, upper: number | null, lower: number | null): number | null {
  if (upper === null || lower === null || upper === lower) return null;
  return (price - lower) / (upper - lower);
}

/** Stochastic oscillator (%K fast, %D = SMA of %K). Both 0–100. */
export interface StochResult {
  k: (number | null)[];
  d: (number | null)[];
}
export function stochastic(bars: Bar[], kPeriod = 14, dPeriod = 3): StochResult {
  const n = bars.length;
  const k: (number | null)[] = new Array(n).fill(null);
  for (let i = kPeriod - 1; i < n; i++) {
    let hh = -Infinity;
    let ll = Infinity;
    for (let j = i - kPeriod + 1; j <= i; j++) {
      if (bars[j].h > hh) hh = bars[j].h;
      if (bars[j].l < ll) ll = bars[j].l;
    }
    const denom = hh - ll;
    k[i] = denom === 0 ? 50 : ((bars[i].c - ll) / denom) * 100;
  }
  const d: (number | null)[] = new Array(n).fill(null);
  for (let i = kPeriod - 1 + dPeriod - 1; i < n; i++) {
    let sum = 0;
    for (let j = i - dPeriod + 1; j <= i; j++) sum += k[j] as number;
    d[i] = sum / dPeriod;
  }
  return { k, d };
}

/** Wilder's Average True Range — a volatility measure in price units. */
export function atr(bars: Bar[], period = 14): (number | null)[] {
  const n = bars.length;
  const out: (number | null)[] = new Array(n).fill(null);
  if (n < period + 1) return out;
  const tr: number[] = [bars[0].h - bars[0].l];
  for (let i = 1; i < n; i++) {
    const { h, l } = bars[i];
    const pc = bars[i - 1].c;
    tr.push(Math.max(h - l, Math.abs(h - pc), Math.abs(l - pc)));
  }
  let prev = 0;
  for (let i = 1; i <= period; i++) prev += tr[i];
  prev /= period;
  out[period] = prev;
  for (let i = period + 1; i < n; i++) {
    prev = (prev * (period - 1) + tr[i]) / period;
    out[i] = prev;
  }
  return out;
}

/** On-Balance Volume — cumulative volume flow confirming price moves. */
export function obv(bars: Bar[]): number[] {
  const out: number[] = new Array(bars.length).fill(0);
  for (let i = 1; i < bars.length; i++) {
    const prev = out[i - 1];
    out[i] = bars[i].c > bars[i - 1].c ? prev + bars[i].v : bars[i].c < bars[i - 1].c ? prev - bars[i].v : prev;
  }
  return out;
}

export interface QuantSummary {
  lastPrice: number;
  totalReturnPct: number;
  annVolPct: number;
  sharpe: number;
  maxDrawdownPct: number;
  rsi14: number | null;
  sma20: number | null;
  sma50: number | null;
  trend: "up" | "down" | "flat";
  macdHist: number | null;
  macdCross: "bull" | "bear" | "none";
  bbPercentB: number | null;
  stochK: number | null;
  stochD: number | null;
  atr14: number | null;
  atrPct: number | null;
}

export function summarise(bars: Bar[]): QuantSummary {
  const c = closes(bars);
  const rets = simpleReturns(c);
  const sma20 = sma(c, 20).at(-1) ?? null;
  const sma50 = sma(c, 50).at(-1) ?? null;
  const last = c.at(-1) ?? 0;
  const first = c[0] ?? last;
  let trend: "up" | "down" | "flat" = "flat";
  if (sma20 !== null && sma50 !== null) {
    trend = sma20 > sma50 * 1.001 ? "up" : sma20 < sma50 * 0.999 ? "down" : "flat";
  }

  const m = macd(c);
  const histLast = m.histogram.at(-1) ?? null;
  const histPrev = m.histogram.length >= 2 ? m.histogram[m.histogram.length - 2] : null;
  let macdCross: "bull" | "bear" | "none" = "none";
  if (histPrev !== null && histLast !== null) {
    if (histPrev <= 0 && histLast > 0) macdCross = "bull";
    else if (histPrev >= 0 && histLast < 0) macdCross = "bear";
  }

  const bb = bollingerBands(c);
  const bbPercentB = bollingerPercentB(last, bb.upper.at(-1) ?? null, bb.lower.at(-1) ?? null);

  const st = stochastic(bars);
  const a = atr(bars).at(-1) ?? null;

  return {
    lastPrice: last,
    totalReturnPct: first ? ((last - first) / first) * 100 : 0,
    annVolPct: annualisedVolatility(rets) * 100,
    sharpe: sharpe(rets),
    maxDrawdownPct: maxDrawdown(c) * 100,
    rsi14: rsi(c).at(-1) ?? null,
    sma20,
    sma50,
    trend,
    macdHist: histLast,
    macdCross,
    bbPercentB,
    stochK: st.k.at(-1) ?? null,
    stochD: st.d.at(-1) ?? null,
    atr14: a,
    atrPct: a !== null && last ? (a / last) * 100 : null,
  };
}
