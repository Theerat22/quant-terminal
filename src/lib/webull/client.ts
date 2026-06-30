import "server-only";
import { randomUUID } from "crypto";
import { buildSignedHeaders } from "./signature";
import type {
  WebullPositionRaw,
  WebullBarRaw,
  Position,
  Bar,
  Snapshot,
  CompanyProfile,
  OrderRequest,
  OrderPreview,
  Timespan,
  Category,
} from "./types";
import { mockBars, mockPositions, mockSnapshot, mockCompany } from "@/mock/data";

const TRADE_HOST = process.env.WEBULL_TRADE_HOST ?? "us-openapi-alb.uat.webullbroker.com";
const MARKET_HOST = process.env.WEBULL_MARKET_HOST ?? "us-broker-api.uat.webullbroker.com";
const APP_KEY = process.env.WEBULL_APP_KEY ?? "";
const APP_SECRET = process.env.WEBULL_APP_SECRET ?? "";
const ACCESS_TOKEN = process.env.WEBULL_ACCESS_TOKEN ?? "";

export function isLive(): boolean {
  return (
    process.env.USE_MOCK_DATA !== "true" &&
    Boolean(APP_KEY && APP_SECRET && ACCESS_TOKEN)
  );
}

type Scope = "trade" | "market";

interface CallArgs {
  scope: Scope;
  path: string;
  method?: "GET" | "POST";
  query?: Record<string, string | number | boolean | undefined>;
  body?: unknown;
}

/** Signed request against Webull. Throws on non-2xx with the API error message. */
async function call<T>({ scope, path, method = "GET", query, body }: CallArgs): Promise<T> {
  const host = scope === "trade" ? TRADE_HOST : MARKET_HOST;
  const bodyString = body ? JSON.stringify(body) : undefined;

  const signed = buildSignedHeaders({
    path,
    host,
    appKey: APP_KEY,
    appSecret: APP_SECRET,
    query,
    bodyString,
  });

  const headers: Record<string, string> = {
    ...signed,
    "x-access-token": ACCESS_TOKEN,
    Accept: "application/json",
  };
  if (bodyString) headers["Content-Type"] = "application/json";

  const qs = query
    ? "?" +
      Object.entries(query)
        .filter(([, v]) => v !== undefined && v !== null && v !== "")
        .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
        .join("&")
    : "";

  const res = await fetch(`https://${host}${path}${qs}`, {
    method,
    headers,
    body: bodyString,
    cache: "no-store",
  });

  if (!res.ok) {
    let msg = `Webull ${res.status}`;
    try {
      const j = (await res.json()) as { error_code?: string; message?: string };
      msg = `${j.error_code ?? res.status}: ${j.message ?? "request failed"}`;
    } catch {
      /* ignore */
    }
    throw new Error(msg);
  }
  return (await res.json()) as T;
}

const num = (s: string | undefined): number => {
  const n = Number(s);
  return Number.isFinite(n) ? n : 0;
};

// ---------------------------------------------------------------------------
// Public API — each method falls back to mock data when not configured.
// ---------------------------------------------------------------------------

export async function getPositions(accountId?: string): Promise<Position[]> {
  if (!isLive()) return mockPositions();
  const acc = accountId ?? process.env.WEBULL_ACCOUNT_ID ?? "";
  const raw = await call<WebullPositionRaw[]>({
    scope: "trade",
    path: "/openapi/assets/positions",
    query: { account_id: acc },
  });
  return raw.map((p) => {
    const qty = num(p.quantity);
    const last = num(p.last_price);
    const cost = num(p.cost_price);
    const marketValue = qty * last;
    const pnl = num(p.unrealized_profit_loss);
    const basis = qty * cost;
    return {
      positionId: p.position_id,
      symbol: p.symbol,
      quantity: qty,
      lastPrice: last,
      costPrice: cost,
      marketValue,
      unrealizedPnl: pnl,
      unrealizedPnlPct: basis ? (pnl / basis) * 100 : 0,
      instrumentType: p.instrument_type,
      currency: p.currency,
    };
  });
}

export async function getBars(
  symbol: string,
  timespan: Timespan,
  count = 200,
  category: Category = "US_STOCK"
): Promise<Bar[]> {
  if (!isLive()) return mockBars(symbol, timespan, count);
  const raw = await call<WebullBarRaw[]>({
    scope: "market",
    path: "/openapi/market-data/stock/bars",
    query: { symbol, category, timespan, count, real_time_required: "true" },
  });
  return raw
    .map((b) => ({
      t: new Date(b.time).getTime(),
      o: num(b.open),
      h: num(b.high),
      l: num(b.low),
      c: num(b.close),
      v: num(b.volume),
    }))
    .sort((a, b) => a.t - b.t);
}

export async function getSnapshot(symbol: string): Promise<Snapshot> {
  if (!isLive()) return mockSnapshot(symbol);
  type Raw = {
    symbol: string;
    price?: string;
    open?: string;
    high?: string;
    low?: string;
    preClose?: string;
    volume?: string;
  };
  const raw = await call<Raw>({
    scope: "market",
    path: "/openapi/market-data/stock/snapshot",
    query: { symbol, category: "US_STOCK" },
  });
  const price = num(raw.price);
  const prev = num(raw.preClose);
  return {
    symbol: raw.symbol,
    price,
    prevClose: prev,
    change: price - prev,
    changePct: prev ? ((price - prev) / prev) * 100 : 0,
    open: num(raw.open),
    high: num(raw.high),
    low: num(raw.low),
    volume: num(raw.volume),
  };
}

export async function getCompanyProfile(symbol: string): Promise<CompanyProfile> {
  if (!isLive()) return mockCompany(symbol);
  type Raw = {
    symbol: string;
    name?: string;
    exchange?: string;
    sector?: string;
    industry?: string;
    description?: string;
    ceo?: string;
    employees?: string | number;
    website?: string;
  };
  const raw = await call<Raw>({
    scope: "market",
    path: "/openapi/market-data/company/profile",
    query: { symbol },
  });
  return {
    symbol: raw.symbol,
    name: raw.name ?? symbol,
    exchange: raw.exchange,
    sector: raw.sector,
    industry: raw.industry,
    description: raw.description,
    ceo: raw.ceo,
    employees: raw.employees ? Number(raw.employees) : undefined,
    website: raw.website,
  };
}

/** Build the Webull order body from our normalised request. */
function orderBody(req: OrderRequest) {
  return {
    account_id: req.accountId,
    stock_order: {
      client_order_id: randomUUID(),
      symbol: req.symbol,
      instrument_type: "EQUITY",
      category: req.category,
      side: req.side,
      order_type: req.orderType,
      time_in_force: req.timeInForce,
      qty: String(req.quantity),
      ...(req.limitPrice ? { limit_price: String(req.limitPrice) } : {}),
      ...(req.stopPrice ? { stop_price: String(req.stopPrice) } : {}),
    },
  };
}

export async function previewOrder(req: OrderRequest): Promise<OrderPreview> {
  if (!isLive()) {
    const notional = req.quantity * (req.limitPrice ?? 0);
    return {
      estimatedCost: notional,
      estimatedFees: Math.max(0, notional * 0.0001),
      warnings: req.limitPrice ? [] : ["Market order — fill price not guaranteed."],
    };
  }
  type Raw = { estimated_cost?: string; estimated_fee?: string; warnings?: string[] };
  const raw = await call<Raw>({
    scope: "trade",
    path: "/openapi/trade/order/preview",
    method: "POST",
    body: orderBody(req),
  });
  return {
    estimatedCost: num(raw.estimated_cost),
    estimatedFees: num(raw.estimated_fee),
    warnings: raw.warnings ?? [],
  };
}

/**
 * Submits a live order. The route that calls this must require an explicit,
 * per-order user confirmation. In mock mode it returns a fake order id and
 * places nothing.
 */
export async function placeOrder(req: OrderRequest): Promise<{ orderId: string; mock: boolean }> {
  if (!isLive()) {
    return { orderId: `MOCK-${Date.now()}`, mock: true };
  }
  type Raw = { order_id?: string; client_order_id?: string };
  const raw = await call<Raw>({
    scope: "trade",
    path: "/openapi/trade/order/place",
    method: "POST",
    body: orderBody(req),
  });
  return { orderId: raw.order_id ?? raw.client_order_id ?? "unknown", mock: false };
}
