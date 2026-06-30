"use client";
import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import {
  LineChart,
  Wallet,
  SquareSigma,
  Building2,
  CandlestickChart,
  ArrowLeftRight,
  Star,
  ListFilter,
  GitCompare,
  History,
  GraduationCap,
  type LucideIcon,
} from "lucide-react";

export type WidgetType =
  | "portfolio"
  | "holdings"
  | "quant"
  | "company"
  | "market"
  | "trade"
  | "watchlist"
  | "screener"
  | "compare"
  | "backtest"
  | "coach";

export interface WidgetDef {
  type: WidgetType;
  title: string;
  icon: LucideIcon;
  /** default grid size in columns/rows (12-col grid, row height 60px) */
  w: number;
  h: number;
  minW: number;
  minH: number;
  Component: ComponentType<{ symbol?: string; onSelect?: (s: string) => void }>;
}

// Dynamic imports keep recharts/heavy widgets out of the initial bundle.
const Portfolio = dynamic(() => import("@/components/widgets/PortfolioChartWidget"), { ssr: false });
const Holdings = dynamic(() => import("@/components/widgets/HoldingsWidget"), { ssr: false });
const Quant = dynamic(() => import("@/components/widgets/QuantWidget"), { ssr: false });
const Company = dynamic(() => import("@/components/widgets/CompanyAnalysisWidget"), { ssr: false });
const Market = dynamic(() => import("@/components/widgets/MarketDataWidget"), { ssr: false });
const Trade = dynamic(() => import("@/components/widgets/TradeWidget"), { ssr: false });
const Watchlist = dynamic(() => import("@/components/widgets/WatchlistWidget"), { ssr: false });
const Screener = dynamic(() => import("@/components/widgets/ScreenerWidget"), { ssr: false });
const Compare = dynamic(() => import("@/components/widgets/CompareWidget"), { ssr: false });
const Backtest = dynamic(() => import("@/components/widgets/BacktestWidget"), { ssr: false });
const Coach = dynamic(() => import("@/components/widgets/CoachWidget"), { ssr: false });

export const WIDGETS: Record<WidgetType, WidgetDef> = {
  portfolio: { type: "portfolio", title: "Portfolio Value", icon: LineChart, w: 8, h: 5, minW: 4, minH: 4, Component: Portfolio },
  holdings: { type: "holdings", title: "Holdings", icon: Wallet, w: 4, h: 5, minW: 3, minH: 4, Component: Holdings },
  quant: { type: "quant", title: "Quant Factors", icon: SquareSigma, w: 4, h: 5, minW: 3, minH: 4, Component: Quant },
  company: { type: "company", title: "Company Analysis", icon: Building2, w: 4, h: 6, minW: 3, minH: 5, Component: Company },
  market: { type: "market", title: "Market Data", icon: CandlestickChart, w: 8, h: 6, minW: 4, minH: 4, Component: Market },
  trade: { type: "trade", title: "Trade Ticket", icon: ArrowLeftRight, w: 4, h: 6, minW: 3, minH: 5, Component: Trade },
  watchlist: { type: "watchlist", title: "Watchlist", icon: Star, w: 4, h: 5, minW: 3, minH: 4, Component: Watchlist },
  screener: { type: "screener", title: "Screener", icon: ListFilter, w: 6, h: 5, minW: 4, minH: 4, Component: Screener },
  compare: { type: "compare", title: "Compare", icon: GitCompare, w: 6, h: 5, minW: 4, minH: 4, Component: Compare },
  backtest: { type: "backtest", title: "Backtest", icon: History, w: 5, h: 7, minW: 4, minH: 6, Component: Backtest },
  coach: { type: "coach", title: "AI Coach", icon: GraduationCap, w: 4, h: 7, minW: 3, minH: 5, Component: Coach },
};

export const WIDGET_LIST = Object.values(WIDGETS);
