/** Types mapped to Webull OpenAPI response shapes (values arrive as strings). */

export type InstrumentType = "EQUITY" | "OPTION" | "FUTURES" | "CRYPTO" | "EVENT";
export type Category = "US_STOCK" | "US_ETF";
export type Timespan =
  | "M1" | "M5" | "M15" | "M30" | "M60" | "M120" | "M240"
  | "D" | "W" | "M" | "Y";
export type OrderSide = "BUY" | "SELL";
export type OrderType = "MARKET" | "LIMIT" | "STOP_LOSS" | "STOP_LOSS_LIMIT";
export type TimeInForce = "DAY" | "GTC" | "IOC";

/** /openapi/assets/positions */
export interface WebullPositionRaw {
  position_id: string;
  currency: string;
  quantity: string;
  symbol: string;
  option_strategy: string;
  instrument_type: InstrumentType;
  last_price: string;
  cost_price: string;
  unrealized_profit_loss: string;
  event_outcome?: string;
}

/** /openapi/market-data/stock/bars */
export interface WebullBarRaw {
  tickerId: string;
  symbol: string;
  time: string; // "2021-12-28T09:00:09.945+0000"
  open: string;
  close: string;
  high: string;
  low: string;
  volume?: string;
  trading_session?: string;
}

/** Normalised, numeric domain models the UI consumes. */
export interface Position {
  positionId: string;
  symbol: string;
  quantity: number;
  lastPrice: number;
  costPrice: number;
  marketValue: number;
  unrealizedPnl: number;
  unrealizedPnlPct: number;
  instrumentType: InstrumentType;
  currency: string;
}

export interface Bar {
  t: number; // epoch ms
  o: number;
  h: number;
  l: number;
  c: number;
  v: number;
}

export interface Snapshot {
  symbol: string;
  price: number;
  change: number;
  changePct: number;
  open: number;
  high: number;
  low: number;
  prevClose: number;
  volume: number;
}

export interface CompanyProfile {
  symbol: string;
  name: string;
  exchange?: string;
  sector?: string;
  industry?: string;
  description?: string;
  ceo?: string;
  employees?: number;
  website?: string;
}

export interface OrderRequest {
  accountId: string;
  symbol: string;
  side: OrderSide;
  orderType: OrderType;
  quantity: number;
  limitPrice?: number;
  stopPrice?: number;
  timeInForce: TimeInForce;
  category: Category;
}

export interface OrderPreview {
  estimatedCost: number;
  estimatedFees: number;
  buyingPowerAfter?: number;
  warnings: string[];
}
