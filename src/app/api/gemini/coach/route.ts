import { NextResponse } from "next/server";
import { getBars, getCompanyProfile } from "@/lib/webull/client";
import { summarise } from "@/lib/quant/indicators";
import {
  returnStatus,
  rsiStatus,
  macdStatus,
  sharpeStatus,
  volStatus,
  drawdownStatus,
  percentBStatus,
  stochStatus,
  trendStatus,
} from "@/lib/quant/glossary";
import { coachSymbol, type CoachFact } from "@/lib/gemini/client";

export const dynamic = "force-dynamic";

const f = (n: number | null, dp = 1, suffix = "") => (n === null ? "—" : `${n.toFixed(dp)}${suffix}`);

export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const symbol = (sp.get("symbol") ?? "AAPL").toUpperCase();
  const lang = sp.get("lang") === "en" ? "en" : "th";

  try {
    // 1) Compute the ground truth ourselves — the model only explains it.
    const bars = await getBars(symbol, "D", 180);
    const q = summarise(bars);
    const profile = await getCompanyProfile(symbol).catch(() => null);

    const facts: CoachFact[] = [
      { label: "Trend (MA cross)", value: `SMA20 ${f(q.sma20)} / SMA50 ${f(q.sma50)}`, status: trendStatus(q.trend).label },
      { label: "Return (180D)", value: f(q.totalReturnPct, 1, "%"), status: returnStatus(q.totalReturnPct).label },
      { label: "RSI (14)", value: f(q.rsi14, 0), status: rsiStatus(q.rsi14).label },
      { label: "MACD histogram", value: f(q.macdHist, 2), status: macdStatus(q.macdCross, q.macdHist).label },
      { label: "Sharpe ratio", value: f(q.sharpe, 2), status: sharpeStatus(q.sharpe).label },
      { label: "Annualised volatility", value: f(q.annVolPct, 0, "%"), status: volStatus(q.annVolPct).label },
      { label: "Max drawdown", value: f(-q.maxDrawdownPct, 0, "%"), status: drawdownStatus(q.maxDrawdownPct).label },
      { label: "Bollinger %B", value: f(q.bbPercentB, 2), status: percentBStatus(q.bbPercentB).label },
      { label: "Stochastic %K", value: f(q.stochK, 0), status: stochStatus(q.stochK).label },
    ];

    // 2) Hand the grounded facts to Gemini for a beginner-friendly read.
    const advice = await coachSymbol({
      symbol,
      name: profile?.name,
      sector: profile?.sector,
      period: lang === "th" ? "180 วันทำการล่าสุด" : "the last 180 trading days",
      lang,
      facts,
    });

    return NextResponse.json(advice);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 502 });
  }
}
