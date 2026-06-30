/**
 * A tiny, teaching-oriented backtester. Long/flat only, close-to-close, no
 * costs beyond an optional per-trade fee. It exists to let a beginner *feel*
 * how a rule would have behaved versus simply buying and holding — not to make
 * production allocation decisions.
 */
import type { Bar } from "@/lib/webull/types";
import { closes, sma, rsi, maxDrawdown, sharpe } from "./indicators";

export type Strategy = "ma-cross" | "rsi-meanrev";

export interface StrategyParams {
  shortMA: number; // ma-cross
  longMA: number; // ma-cross
  rsiBuy: number; // rsi-meanrev: enter when RSI <= this
  rsiSell: number; // rsi-meanrev: exit when RSI >= this
}

export const DEFAULT_PARAMS: StrategyParams = { shortMA: 20, longMA: 50, rsiBuy: 30, rsiSell: 55 };

export interface BacktestResult {
  equityCurve: { t: number; strat: number; hold: number }[];
  strategyReturnPct: number;
  buyHoldReturnPct: number;
  trades: number;
  winRatePct: number;
  maxDrawdownPct: number;
  sharpe: number;
  exposurePct: number;
}

/** Position (0 flat / 1 long) the strategy holds *during* each bar. */
function positions(bars: Bar[], strategy: Strategy, p: StrategyParams): number[] {
  const c = closes(bars);
  const n = c.length;
  const pos = new Array(n).fill(0);
  if (strategy === "ma-cross") {
    const s = sma(c, p.shortMA);
    const l = sma(c, p.longMA);
    for (let i = 0; i < n; i++) {
      pos[i] = s[i] !== null && l[i] !== null && (s[i] as number) > (l[i] as number) ? 1 : 0;
    }
  } else {
    const r = rsi(c, 14);
    let inMkt = false;
    for (let i = 0; i < n; i++) {
      const v = r[i];
      if (v !== null) {
        if (!inMkt && v <= p.rsiBuy) inMkt = true;
        else if (inMkt && v >= p.rsiSell) inMkt = false;
      }
      pos[i] = inMkt ? 1 : 0;
    }
  }
  return pos;
}

export function backtest(bars: Bar[], strategy: Strategy, p: StrategyParams = DEFAULT_PARAMS): BacktestResult | null {
  if (bars.length < 30) return null;
  const c = closes(bars);
  const n = c.length;
  const pos = positions(bars, strategy, p);

  let stratEquity = 1;
  let holdEquity = 1;
  const equityCurve: BacktestResult["equityCurve"] = [{ t: bars[0].t, strat: 1, hold: 1 }];
  const stratRets: number[] = [];

  let trades = 0;
  let wins = 0;
  let entryPrice = 0;

  for (let i = 1; i < n; i++) {
    const r = c[i] / c[i - 1] - 1;
    const held = pos[i - 1]; // entered on the prior bar's signal
    const sr = held * r;
    stratRets.push(sr);
    stratEquity *= 1 + sr;
    holdEquity = c[i] / c[0];
    equityCurve.push({ t: bars[i].t, strat: stratEquity, hold: holdEquity });

    // Trade accounting on position transitions.
    if (pos[i - 1] === 0 && pos[i] === 1) {
      entryPrice = c[i];
    } else if (pos[i - 1] === 1 && pos[i] === 0) {
      trades++;
      if (c[i] > entryPrice) wins++;
    }
  }
  // Close an open trade at the end for win-rate accounting.
  if (pos[n - 1] === 1) {
    trades++;
    if (c[n - 1] > entryPrice) wins++;
  }

  const exposure = pos.reduce((a, b) => a + b, 0) / n;

  return {
    equityCurve,
    strategyReturnPct: (stratEquity - 1) * 100,
    buyHoldReturnPct: (holdEquity - 1) * 100,
    trades,
    winRatePct: trades ? (wins / trades) * 100 : 0,
    maxDrawdownPct: maxDrawdown(equityCurve.map((p) => p.strat)) * 100,
    sharpe: sharpe(stratRets),
    exposurePct: exposure * 100,
  };
}
