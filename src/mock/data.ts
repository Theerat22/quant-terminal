import type { Bar, Position, Snapshot, CompanyProfile, Timespan } from "@/lib/webull/types";

/** Deterministic pseudo-random walk so charts look stable across reloads. */
function seeded(seedStr: string) {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const BASE: Record<string, number> = {
  AAPL: 228, NVDA: 132, MSFT: 430, TSLA: 250, AMZN: 185, GOOGL: 175, META: 565, SPY: 575,
};

export function mockBars(symbol: string, timespan: Timespan, count = 200): Bar[] {
  const rng = seeded(symbol + timespan);
  const start = BASE[symbol] ?? 100 + rng() * 200;
  const stepMs =
    timespan === "M1" ? 60_000 :
    timespan === "M5" ? 300_000 :
    timespan === "M60" ? 3_600_000 :
    timespan === "W" ? 7 * 86_400_000 :
    timespan === "M" ? 30 * 86_400_000 :
    86_400_000;
  const bars: Bar[] = [];
  let price = start * 0.8;
  const now = Date.now();
  const drift = 0.0006;
  for (let i = count - 1; i >= 0; i--) {
    const t = now - i * stepMs;
    const shock = (rng() - 0.5) * 0.03;
    const o = price;
    const c = Math.max(1, o * (1 + drift + shock));
    const h = Math.max(o, c) * (1 + rng() * 0.012);
    const l = Math.min(o, c) * (1 - rng() * 0.012);
    bars.push({ t, o, h, l, c, v: Math.round(2_000_000 + rng() * 8_000_000) });
    price = c;
  }
  return bars;
}

export function mockSnapshot(symbol: string): Snapshot {
  const bars = mockBars(symbol, "D", 2);
  const price = bars.at(-1)!.c;
  const prev = bars[0].c;
  return {
    symbol,
    price,
    prevClose: prev,
    change: price - prev,
    changePct: ((price - prev) / prev) * 100,
    open: bars.at(-1)!.o,
    high: bars.at(-1)!.h,
    low: bars.at(-1)!.l,
    volume: bars.at(-1)!.v,
  };
}

export function mockPositions(): Position[] {
  const holdings: [string, number, number][] = [
    ["AAPL", 120, 188.4],
    ["NVDA", 300, 98.2],
    ["MSFT", 45, 401.0],
    ["TSLA", 80, 274.5],
    ["AMZN", 60, 165.3],
  ];
  return holdings.map(([symbol, qty, cost], i) => {
    const last = mockSnapshot(symbol).price;
    const marketValue = qty * last;
    const pnl = (last - cost) * qty;
    return {
      positionId: `mock-${i}`,
      symbol,
      quantity: qty,
      lastPrice: last,
      costPrice: cost,
      marketValue,
      unrealizedPnl: pnl,
      unrealizedPnlPct: ((last - cost) / cost) * 100,
      instrumentType: "EQUITY" as const,
      currency: "USD",
    };
  });
}

const PROFILES: Record<string, CompanyProfile> = {
  AAPL: { symbol: "AAPL", name: "Apple Inc.", exchange: "NASDAQ", sector: "Technology", industry: "Consumer Electronics", ceo: "Tim Cook", employees: 161000, description: "Designs and sells smartphones, computers, wearables and services." },
  NVDA: { symbol: "NVDA", name: "NVIDIA Corporation", exchange: "NASDAQ", sector: "Technology", industry: "Semiconductors", ceo: "Jensen Huang", employees: 29600, description: "Accelerated computing and graphics, data-center GPUs and AI platforms." },
  MSFT: { symbol: "MSFT", name: "Microsoft Corporation", exchange: "NASDAQ", sector: "Technology", industry: "Software", ceo: "Satya Nadella", employees: 221000, description: "Cloud (Azure), productivity software, Windows and gaming." },
  TSLA: { symbol: "TSLA", name: "Tesla, Inc.", exchange: "NASDAQ", sector: "Consumer Cyclical", industry: "Auto Manufacturers", ceo: "Elon Musk", employees: 140000, description: "Electric vehicles, energy generation and storage." },
  AMZN: { symbol: "AMZN", name: "Amazon.com, Inc.", exchange: "NASDAQ", sector: "Consumer Cyclical", industry: "Internet Retail", ceo: "Andy Jassy", employees: 1525000, description: "E-commerce, cloud computing (AWS), advertising and devices." },
};

export function mockCompany(symbol: string): CompanyProfile {
  return PROFILES[symbol] ?? { symbol, name: `${symbol} Corp.`, sector: "—", industry: "—", description: "No mock profile for this symbol." };
}
