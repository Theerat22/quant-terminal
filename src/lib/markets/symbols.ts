/**
 * A small static universe of well-known US tickers for the search autocomplete.
 * Not exhaustive — enough for a beginner to find the names they've heard of
 * without a network round-trip. Free-typed symbols still work everywhere.
 */
export interface SymbolEntry {
  symbol: string;
  name: string;
  kind: "stock" | "etf";
}

export const SYMBOLS: SymbolEntry[] = [
  { symbol: "AAPL", name: "Apple", kind: "stock" },
  { symbol: "MSFT", name: "Microsoft", kind: "stock" },
  { symbol: "NVDA", name: "NVIDIA", kind: "stock" },
  { symbol: "GOOGL", name: "Alphabet (Google)", kind: "stock" },
  { symbol: "AMZN", name: "Amazon", kind: "stock" },
  { symbol: "META", name: "Meta Platforms", kind: "stock" },
  { symbol: "TSLA", name: "Tesla", kind: "stock" },
  { symbol: "AMD", name: "Advanced Micro Devices", kind: "stock" },
  { symbol: "AVGO", name: "Broadcom", kind: "stock" },
  { symbol: "NFLX", name: "Netflix", kind: "stock" },
  { symbol: "INTC", name: "Intel", kind: "stock" },
  { symbol: "CRM", name: "Salesforce", kind: "stock" },
  { symbol: "ORCL", name: "Oracle", kind: "stock" },
  { symbol: "ADBE", name: "Adobe", kind: "stock" },
  { symbol: "PLTR", name: "Palantir", kind: "stock" },
  { symbol: "UBER", name: "Uber", kind: "stock" },
  { symbol: "COIN", name: "Coinbase", kind: "stock" },
  { symbol: "SHOP", name: "Shopify", kind: "stock" },
  { symbol: "QCOM", name: "Qualcomm", kind: "stock" },
  { symbol: "MU", name: "Micron", kind: "stock" },
  { symbol: "JPM", name: "JPMorgan Chase", kind: "stock" },
  { symbol: "BAC", name: "Bank of America", kind: "stock" },
  { symbol: "V", name: "Visa", kind: "stock" },
  { symbol: "MA", name: "Mastercard", kind: "stock" },
  { symbol: "BRK.B", name: "Berkshire Hathaway", kind: "stock" },
  { symbol: "JNJ", name: "Johnson & Johnson", kind: "stock" },
  { symbol: "UNH", name: "UnitedHealth", kind: "stock" },
  { symbol: "LLY", name: "Eli Lilly", kind: "stock" },
  { symbol: "PFE", name: "Pfizer", kind: "stock" },
  { symbol: "XOM", name: "ExxonMobil", kind: "stock" },
  { symbol: "CVX", name: "Chevron", kind: "stock" },
  { symbol: "WMT", name: "Walmart", kind: "stock" },
  { symbol: "COST", name: "Costco", kind: "stock" },
  { symbol: "HD", name: "Home Depot", kind: "stock" },
  { symbol: "KO", name: "Coca-Cola", kind: "stock" },
  { symbol: "PEP", name: "PepsiCo", kind: "stock" },
  { symbol: "MCD", name: "McDonald's", kind: "stock" },
  { symbol: "NKE", name: "Nike", kind: "stock" },
  { symbol: "DIS", name: "Disney", kind: "stock" },
  { symbol: "BA", name: "Boeing", kind: "stock" },
  { symbol: "GE", name: "GE Aerospace", kind: "stock" },
  { symbol: "F", name: "Ford", kind: "stock" },
  { symbol: "T", name: "AT&T", kind: "stock" },
  { symbol: "SOFI", name: "SoFi Technologies", kind: "stock" },
  { symbol: "MSTR", name: "MicroStrategy", kind: "stock" },
  { symbol: "SPY", name: "S&P 500 ETF", kind: "etf" },
  { symbol: "QQQ", name: "Nasdaq-100 ETF", kind: "etf" },
  { symbol: "DIA", name: "Dow Jones ETF", kind: "etf" },
  { symbol: "IWM", name: "Russell 2000 ETF", kind: "etf" },
  { symbol: "VTI", name: "Total US Market ETF", kind: "etf" },
  { symbol: "VOO", name: "Vanguard S&P 500 ETF", kind: "etf" },
  { symbol: "ARKK", name: "ARK Innovation ETF", kind: "etf" },
  { symbol: "SMH", name: "Semiconductor ETF", kind: "etf" },
  { symbol: "XLK", name: "Technology Sector ETF", kind: "etf" },
  { symbol: "XLE", name: "Energy Sector ETF", kind: "etf" },
  { symbol: "XLF", name: "Financials Sector ETF", kind: "etf" },
  { symbol: "GLD", name: "Gold ETF", kind: "etf" },
];

/** Fuzzy-ish prefix/substring search over symbol + name. */
export function searchSymbols(query: string, limit = 8): SymbolEntry[] {
  const q = query.trim().toUpperCase();
  if (!q) return SYMBOLS.slice(0, limit);
  const starts: SymbolEntry[] = [];
  const contains: SymbolEntry[] = [];
  for (const e of SYMBOLS) {
    const sym = e.symbol.toUpperCase();
    const name = e.name.toUpperCase();
    if (sym.startsWith(q) || name.startsWith(q)) starts.push(e);
    else if (sym.includes(q) || name.includes(q)) contains.push(e);
  }
  return [...starts, ...contains].slice(0, limit);
}
