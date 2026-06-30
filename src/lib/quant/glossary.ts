/**
 * Plain-language explanations + status classification for every metric the
 * terminal surfaces. Beginner mode reads `blurb`/`detail`; status helpers map a
 * raw value to a tone + label so a beginner can tell "good" from "stretched".
 *
 * Tone semantics: `up`/`down` are P&L-direction colours (mint / red); `warn`
 * is amber (caution, not necessarily bad); `neutral` is muted.
 */
export type Tone = "up" | "down" | "warn" | "neutral";

export interface MetricInfo {
  label: string;
  /** One line a first-timer can understand. */
  blurb: string;
  /** How to actually read the number. */
  detail: string;
}

export interface Status {
  tone: Tone;
  label: string;
}

export const GLOSSARY: Record<string, MetricInfo> = {
  lastPrice: {
    label: "Last price",
    blurb: "The most recent traded price of the stock.",
    detail: "Where the stock changed hands last. Everything else is measured relative to this.",
  },
  totalReturn: {
    label: "Return (period)",
    blurb: "Percent change in price over the window shown.",
    detail: "Buy-and-hold result for this period. +10% means the price is 10% higher than at the start.",
  },
  annVol: {
    label: "Annualised volatility",
    blurb: "How much the price swings, scaled to a year.",
    detail: "Higher = bigger daily swings = more risk. Under ~20% is calm, over ~40% is wild.",
  },
  sharpe: {
    label: "Sharpe ratio",
    blurb: "Return earned per unit of risk taken.",
    detail: "Reward-for-risk. Above 1 is good, above 2 is excellent, below 0 means you weren't paid for the risk.",
  },
  maxDrawdown: {
    label: "Max drawdown",
    blurb: "Worst peak-to-trough drop in the period.",
    detail: "The deepest loss a holder would have sat through. −25% means it fell a quarter from a high before recovering.",
  },
  rsi: {
    label: "RSI (14)",
    blurb: "Momentum gauge from 0–100.",
    detail: "Above 70 = overbought (may be stretched high), below 30 = oversold (may be stretched low). 30–70 is normal.",
  },
  smaCross: {
    label: "Trend (MA cross)",
    blurb: "Is the short average above or below the long average?",
    detail: "SMA20 over SMA50 = uptrend (bullish); under = downtrend (bearish). A classic trend filter.",
  },
  macd: {
    label: "MACD",
    blurb: "Trend & momentum from two moving averages.",
    detail: "Histogram above zero = upward momentum. A fresh cross above zero is a bullish signal; below, bearish.",
  },
  bbPercentB: {
    label: "Bollinger %B",
    blurb: "Where price sits inside its volatility band.",
    detail: "1.0 = at the upper band (stretched high), 0.0 = at the lower band (stretched low), 0.5 = middle.",
  },
  stochastic: {
    label: "Stochastic %K",
    blurb: "Where price closed within its recent range.",
    detail: "Above 80 = overbought, below 20 = oversold. Like RSI but range-based.",
  },
  atr: {
    label: "ATR (14)",
    blurb: "Typical price movement per bar, in dollars.",
    detail: "Average daily range. Useful for sizing stops — a stop tighter than ~1 ATR gets hit by normal noise.",
  },
  beta: {
    label: "Beta",
    blurb: "How much the stock moves vs the market.",
    detail: "1.0 = moves with the market, >1 = more volatile, <1 = steadier than the market.",
  },
};

// ---------------------------------------------------------------------------
// Status classifiers — map a raw reading to a tone + short state label.
// ---------------------------------------------------------------------------

const NEUTRAL: Status = { tone: "neutral", label: "Normal" };

export function rsiStatus(v: number | null): Status {
  if (v === null) return { tone: "neutral", label: "—" };
  if (v >= 70) return { tone: "down", label: "Overbought" };
  if (v <= 30) return { tone: "up", label: "Oversold" };
  return NEUTRAL;
}

export function sharpeStatus(v: number): Status {
  if (v >= 2) return { tone: "up", label: "Excellent" };
  if (v >= 1) return { tone: "up", label: "Good" };
  if (v >= 0) return { tone: "warn", label: "Weak" };
  return { tone: "down", label: "Negative" };
}

export function drawdownStatus(pct: number): Status {
  const dd = Math.abs(pct);
  if (dd <= 10) return { tone: "up", label: "Shallow" };
  if (dd <= 25) return { tone: "warn", label: "Moderate" };
  return { tone: "down", label: "Deep" };
}

export function volStatus(pct: number): Status {
  if (pct < 20) return { tone: "up", label: "Calm" };
  if (pct < 40) return { tone: "warn", label: "Active" };
  return { tone: "down", label: "Wild" };
}

export function trendStatus(trend: "up" | "down" | "flat"): Status {
  if (trend === "up") return { tone: "up", label: "Bullish" };
  if (trend === "down") return { tone: "down", label: "Bearish" };
  return { tone: "neutral", label: "Sideways" };
}

export function macdStatus(cross: "bull" | "bear" | "none", hist: number | null): Status {
  if (cross === "bull") return { tone: "up", label: "Bullish cross" };
  if (cross === "bear") return { tone: "down", label: "Bearish cross" };
  if (hist === null) return { tone: "neutral", label: "—" };
  return hist >= 0 ? { tone: "up", label: "Momentum up" } : { tone: "down", label: "Momentum down" };
}

export function percentBStatus(v: number | null): Status {
  if (v === null) return { tone: "neutral", label: "—" };
  if (v >= 1) return { tone: "down", label: "Above band" };
  if (v <= 0) return { tone: "up", label: "Below band" };
  if (v >= 0.8) return { tone: "warn", label: "Near upper" };
  if (v <= 0.2) return { tone: "warn", label: "Near lower" };
  return NEUTRAL;
}

export function stochStatus(v: number | null): Status {
  if (v === null) return { tone: "neutral", label: "—" };
  if (v >= 80) return { tone: "down", label: "Overbought" };
  if (v <= 20) return { tone: "up", label: "Oversold" };
  return NEUTRAL;
}

export function returnStatus(pct: number): Status {
  if (pct > 0.5) return { tone: "up", label: "Up" };
  if (pct < -0.5) return { tone: "down", label: "Down" };
  return { tone: "neutral", label: "Flat" };
}
