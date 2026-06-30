"use client";
/**
 * App-wide client state shared across every widget:
 *  - mode        : beginner (explanations on) vs pro (dense, the original DNA)
 *  - symbol      : the single "focus" ticker the whole dashboard tracks
 *  - watchlist   : the user's saved tickers
 *  - tradingMode : paper (simulated) vs live (real Webull orders)
 *
 * All four persist to localStorage. State is seeded with defaults so the server
 * render and first client render match; persisted values load in an effect.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

// ---- language ------------------------------------------------------------
export type Lang = "th" | "en";
interface LangCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
}
const LangContext = createContext<LangCtx | null>(null);

// ---- mode ----------------------------------------------------------------
export type Mode = "beginner" | "pro";
interface ModeCtx {
  mode: Mode;
  setMode: (m: Mode) => void;
  beginner: boolean;
}
const ModeContext = createContext<ModeCtx | null>(null);

// ---- symbol --------------------------------------------------------------
interface SymbolCtx {
  symbol: string;
  setSymbol: (s: string) => void;
}
const SymbolContext = createContext<SymbolCtx | null>(null);

// ---- watchlist -----------------------------------------------------------
interface WatchlistCtx {
  watchlist: string[];
  add: (s: string) => void;
  remove: (s: string) => void;
  has: (s: string) => boolean;
  toggle: (s: string) => void;
}
const WatchlistContext = createContext<WatchlistCtx | null>(null);

// ---- trading mode --------------------------------------------------------
export type TradingMode = "paper" | "live";
interface TradingModeCtx {
  tradingMode: TradingMode;
  setTradingMode: (m: TradingMode) => void;
  paper: boolean;
}
const TradingModeContext = createContext<TradingModeCtx | null>(null);

const KEYS = {
  lang: "quant-terminal:lang",
  mode: "quant-terminal:mode",
  symbol: "quant-terminal:symbol",
  watchlist: "quant-terminal:watchlist",
  tradingMode: "quant-terminal:trading-mode",
} as const;

const DEFAULT_WATCHLIST = ["AAPL", "NVDA", "MSFT", "TSLA", "AMZN", "SPY"];

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore */
  }
}

export function AppProviders({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("th");
  const [mode, setModeState] = useState<Mode>("beginner");
  const [symbol, setSymbolState] = useState("AAPL");
  const [watchlist, setWatchlist] = useState<string[]>(DEFAULT_WATCHLIST);
  const [tradingMode, setTradingModeState] = useState<TradingMode>("paper");

  // Hydrate from localStorage once on the client.
  useEffect(() => {
    const storedLang = read<Lang>(KEYS.lang, "th");
    setLangState(storedLang);
    document.documentElement.lang = storedLang;
    setModeState(read<Mode>(KEYS.mode, "beginner"));
    setSymbolState(read<string>(KEYS.symbol, "AAPL"));
    setWatchlist(read<string[]>(KEYS.watchlist, DEFAULT_WATCHLIST));
    setTradingModeState(read<TradingMode>(KEYS.tradingMode, "paper"));
  }, []);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    write(KEYS.lang, l);
    if (typeof document !== "undefined") document.documentElement.lang = l;
  }, []);

  const setMode = useCallback((m: Mode) => {
    setModeState(m);
    write(KEYS.mode, m);
  }, []);

  const setSymbol = useCallback((s: string) => {
    const sym = s.trim().toUpperCase();
    if (!sym) return;
    setSymbolState(sym);
    write(KEYS.symbol, sym);
  }, []);

  const setTradingMode = useCallback((m: TradingMode) => {
    setTradingModeState(m);
    write(KEYS.tradingMode, m);
  }, []);

  const persistWatchlist = useCallback((next: string[]) => {
    setWatchlist(next);
    write(KEYS.watchlist, next);
  }, []);

  const add = useCallback(
    (s: string) => {
      const sym = s.trim().toUpperCase();
      if (!sym) return;
      setWatchlist((prev) => {
        if (prev.includes(sym)) return prev;
        const next = [...prev, sym];
        write(KEYS.watchlist, next);
        return next;
      });
    },
    []
  );
  const remove = useCallback((s: string) => {
    setWatchlist((prev) => {
      const next = prev.filter((x) => x !== s);
      write(KEYS.watchlist, next);
      return next;
    });
  }, []);
  const toggle = useCallback((s: string) => {
    const sym = s.trim().toUpperCase();
    setWatchlist((prev) => {
      const next = prev.includes(sym) ? prev.filter((x) => x !== sym) : [...prev, sym];
      write(KEYS.watchlist, next);
      return next;
    });
  }, []);

  const langVal = useMemo<LangCtx>(() => ({ lang, setLang }), [lang, setLang]);
  const modeVal = useMemo<ModeCtx>(() => ({ mode, setMode, beginner: mode === "beginner" }), [mode, setMode]);
  const symbolVal = useMemo<SymbolCtx>(() => ({ symbol, setSymbol }), [symbol, setSymbol]);
  const watchVal = useMemo<WatchlistCtx>(
    () => ({ watchlist, add, remove, toggle, has: (s) => watchlist.includes(s.toUpperCase()) }),
    [watchlist, add, remove, toggle]
  );
  const tradeVal = useMemo<TradingModeCtx>(
    () => ({ tradingMode, setTradingMode, paper: tradingMode === "paper" }),
    [tradingMode, setTradingMode]
  );

  return (
    <LangContext.Provider value={langVal}>
      <ModeContext.Provider value={modeVal}>
        <SymbolContext.Provider value={symbolVal}>
          <WatchlistContext.Provider value={watchVal}>
            <TradingModeContext.Provider value={tradeVal}>{children}</TradingModeContext.Provider>
          </WatchlistContext.Provider>
        </SymbolContext.Provider>
      </ModeContext.Provider>
    </LangContext.Provider>
  );
}

function useCtx<T>(ctx: React.Context<T | null>, name: string): T {
  const v = useContext(ctx);
  if (v === null) throw new Error(`${name} must be used within <AppProviders>`);
  return v;
}

export const useLang = () => useCtx(LangContext, "useLang");
export const useMode = () => useCtx(ModeContext, "useMode");
export const useSymbol = () => useCtx(SymbolContext, "useSymbol");
export const useWatchlist = () => useCtx(WatchlistContext, "useWatchlist");
export const useTradingMode = () => useCtx(TradingModeContext, "useTradingMode");
