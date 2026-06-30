"use client";
/**
 * Site-wide TH/EN copy. `useT()` returns the dictionary for the active language
 * (from the global Lang context) plus the raw `lang` for the handful of places
 * that need it (number/template logic, API query params).
 *
 * EN is the source of truth; TH is typed against it so the two can never drift
 * out of shape. Interpolated strings are functions; everything else is a string.
 */
import { useLang, type Lang } from "@/components/providers/AppProviders";
import type { WidgetType } from "@/components/dashboard/WidgetRegistry";

const EN = {
  common: {
    regenerate: "Regenerate",
    dragMove: "Drag to move",
    removeWidget: "Remove widget",
  },
  header: {
    workspace: "Webull OpenAPI workspace",
    addWidget: "Add widget",
    editing: "Editing",
    locked: "Locked",
    editHint:
      "Drag the handle to move, pull the corner to resize, × to remove. Layout saves automatically.",
    modeBeginner: "Beginner",
    modePro: "Pro",
    modeBeginnerTip: "Explanations & status badges on",
    modeProTip: "Dense expert layout",
    paper: "Paper",
    live: "Live",
    paperTip: "Orders are simulated",
    liveTip: "Orders hit your real account",
    langTip: "Language",
  },
  widgets: {
    portfolio: "Portfolio Value",
    holdings: "Holdings",
    quant: "Quant Factors",
    company: "Company Analysis",
    market: "Market Data",
    trade: "Trade Ticket",
    watchlist: "Watchlist",
    screener: "Screener",
    compare: "Compare",
    backtest: "Backtest",
    coach: "AI Coach",
  } as Record<WidgetType, string>,
  picker: {
    title: "Add a widget",
    close: "Close",
  },
  ticker: {
    placeholder: (sym: string) => `Search · ${sym}`,
    addWatch: "Add to watchlist",
    removeWatch: "Remove from watchlist",
  },
  watchlist: {
    empty: "Search above and tap the star to build your watchlist.",
    remove: "Remove",
  },
  holdings: {
    symbol: "Symbol",
    last: "Last",
    qty: "Qty",
    openPnl: "Open P&L",
    loading: "Loading positions…",
  },
  portfolio: {
    title: "Portfolio value",
    value: "Value",
  },
  quant: {
    title: "Quant factors · 180D",
    computing: "Computing…",
    plainRead: (q: { trend: "up" | "down" | "flat"; rsi14: number | null; sharpe: number }) => {
      const tr = q.trend === "up" ? "an uptrend" : q.trend === "down" ? "a downtrend" : "no clear trend";
      const mom =
        q.rsi14 == null
          ? ""
          : q.rsi14 >= 70
          ? " Momentum looks overbought (stretched high)."
          : q.rsi14 <= 30
          ? " Momentum looks oversold (stretched low)."
          : " Momentum is neutral.";
      const risk =
        q.sharpe >= 1
          ? " Risk-adjusted returns have been strong."
          : q.sharpe < 0
          ? " Risk-adjusted returns have been poor."
          : "";
      return `Over the last 180 days this name is in ${tr}.${mom}${risk}`;
    },
  },
  market: {
    candleTip: "Candlestick chart",
    mmaTip: "EMA fan: 8 / 21 / 50",
    bbTip: "Bollinger Bands (20, 2σ)",
    macdTip: "MACD oscillator (12/26/9)",
    rulerTip: "Measure tool — click two points",
    resetZoom: "Reset zoom",
    betweenMarks: "between marks",
    barsHint: (visible: number, total: number) => `${visible} / ${total} bars · scroll to zoom · drag to pan`,
    panHint: "scroll to zoom · drag to pan",
    bbInfo:
      "Bollinger Bands: price tends to stay inside the band. Touching the upper band = stretched high, lower = stretched low.",
    macdInfo:
      "MACD: green bars above zero mean upward momentum, red below mean downward. The cross of the two lines is the classic signal.",
  },
  trade: {
    paper: "Paper",
    live: "Live",
    beginnerPaper:
      "Paper mode: orders are simulated and recorded locally. Practice freely — no real money is at risk.",
    beginnerLive:
      "Live mode: orders are sent to your real Webull account. Double-check everything before you confirm.",
    quantity: "Quantity",
    estValue: "Est. order value",
    orderType: "Order type",
    limitPrice: "Limit price",
    stopPrice: "Stop price",
    positionSize: "Position size",
    positionSizeTip:
      "Share of your total portfolio this single order represents. Keeping any one position small limits the damage if it goes wrong.",
    estCost: "Est. cost",
    estFees: "Est. fees",
    edit: "Edit",
    submitting: "Submitting…",
    placePaper: (side: string) => `Place paper ${side}`,
    confirmLive: (side: string) => `Confirm LIVE ${side}`,
    loading: "Loading…",
    review: "Review order",
    warnVeryLarge: (pct: string) => `This order is ${pct}% of your portfolio — very large for one position.`,
    warnConsider: (pct: string) => `This order is ${pct}% of your portfolio — consider sizing down.`,
    warnMarket: "Market order — the fill price is not guaranteed.",
    warnSetStop: "Set a stop price to arm the stop-loss.",
    warnExceeds: "Order value exceeds your current holdings value — check your buying power.",
    paperFilled: (id: string) => `Paper order filled · ${id} (no real money)`,
    simulated: (id: string) => `Simulated order ${id} (server mock mode)`,
    liveSubmitted: (id: string) => `LIVE order submitted · ${id}`,
  },
  screener: {
    title: "Screener · watchlist",
    info:
      "A quick read across every name you follow: recent return, momentum (RSI), trend, and reward-for-risk (Sharpe). Tap a row to focus it.",
    empty: "Add tickers to your watchlist to screen them.",
    symbol: "Symbol",
    last: "Last",
    ret: "120D",
    rsi: "RSI",
    trend: "Trend",
    sharpe: "Sharpe",
  },
  compare: {
    title: "Compare · 120D, % change",
    info:
      "Every line starts at 0% so you can compare performance fairly, regardless of share price. The steepest line gained the most over the window.",
  },
  backtest: {
    title: (sym: string) => `Backtest · ${sym} · 250D`,
    info:
      "Replays a simple rule over the past year and compares it to buy-and-hold. A teaching tool — past results never guarantee the future.",
    maCrossLabel: "MA cross",
    maCrossBlurb: "Hold while the short moving average is above the long one (a trend follower).",
    rsiDipLabel: "RSI dip",
    rsiDipBlurb: "Buy when RSI is oversold, sell when it recovers (a mean-reversion bet).",
    shortMA: "Short MA",
    longMA: "Long MA",
    buyRsi: "Buy ≤ RSI",
    sellRsi: "Sell ≥ RSI",
    running: "Running…",
    statStrategy: "Strategy",
    statBuyHold: "Buy & hold",
    statVsHold: "vs hold",
    statTrades: "Trades",
    statWinRate: "Win rate",
    statMaxDD: "Max DD",
  },
  coach: {
    header: (sym: string) => `AI Coach · ${sym}`,
    analysing: "Analysing…",
    fallback: "Fallback mode — set GEMINI_API_KEY for live AI explanations.",
    whatToWatch: "What to watch",
  },
  company: {
    header: "Company · AI revenue mix",
    analysing: "Analysing…",
    fallback: "Heuristic fallback — set GEMINI_API_KEY for live analysis.",
    segments: "Revenue segments",
    strengths: "Strengths",
    risks: "Risks",
  },
  glossary: {
    lastPrice: {
      label: "Last price",
      detail: "Where the stock changed hands last. Everything else is measured relative to this.",
    },
    totalReturn: {
      label: "Return (period)",
      detail: "Buy-and-hold result for this period. +10% means the price is 10% higher than at the start.",
    },
    annVol: {
      label: "Annualised volatility",
      detail: "Higher = bigger daily swings = more risk. Under ~20% is calm, over ~40% is wild.",
    },
    sharpe: {
      label: "Sharpe ratio",
      detail: "Reward-for-risk. Above 1 is good, above 2 is excellent, below 0 means you weren't paid for the risk.",
    },
    maxDrawdown: {
      label: "Max drawdown",
      detail: "The deepest loss a holder would have sat through. −25% means it fell a quarter from a high before recovering.",
    },
    rsi: {
      label: "RSI (14)",
      detail: "Above 70 = overbought (may be stretched high), below 30 = oversold (may be stretched low). 30–70 is normal.",
    },
    smaCross: {
      label: "Trend (MA cross)",
      detail: "SMA20 over SMA50 = uptrend (bullish); under = downtrend (bearish). A classic trend filter.",
    },
    macd: {
      label: "MACD",
      detail: "Histogram above zero = upward momentum. A fresh cross above zero is a bullish signal; below, bearish.",
    },
    bbPercentB: {
      label: "Bollinger %B",
      detail: "1.0 = at the upper band (stretched high), 0.0 = at the lower band (stretched low), 0.5 = middle.",
    },
    stochastic: {
      label: "Stochastic %K",
      detail: "Above 80 = overbought, below 20 = oversold. Like RSI but range-based.",
    },
    atr: {
      label: "ATR (14)",
      detail: "Average daily range. Useful for sizing stops — a stop tighter than ~1 ATR gets hit by normal noise.",
    },
  },
  // Status labels are keyed by their canonical English label (the value returned
  // by the status classifiers in lib/quant/glossary), so any label maps cleanly.
  status: {
    "—": "—",
    Normal: "Normal",
    Overbought: "Overbought",
    Oversold: "Oversold",
    Excellent: "Excellent",
    Good: "Good",
    Weak: "Weak",
    Negative: "Negative",
    Shallow: "Shallow",
    Moderate: "Moderate",
    Deep: "Deep",
    Calm: "Calm",
    Active: "Active",
    Wild: "Wild",
    Bullish: "Bullish",
    Bearish: "Bearish",
    Sideways: "Sideways",
    "Bullish cross": "Bullish cross",
    "Bearish cross": "Bearish cross",
    "Momentum up": "Momentum up",
    "Momentum down": "Momentum down",
    "Above band": "Above band",
    "Below band": "Below band",
    "Near upper": "Near upper",
    "Near lower": "Near lower",
    Up: "Up",
    Down: "Down",
    Flat: "Flat",
  } as Record<string, string>,
};

export type Dict = typeof EN;

const TH: Dict = {
  common: {
    regenerate: "สร้างใหม่",
    dragMove: "ลากเพื่อย้าย",
    removeWidget: "ลบวิดเจ็ต",
  },
  header: {
    workspace: "เวิร์กสเปซ Webull OpenAPI",
    addWidget: "เพิ่มวิดเจ็ต",
    editing: "กำลังแก้ไข",
    locked: "ล็อก",
    editHint: "ลากที่จับเพื่อย้าย ดึงมุมเพื่อปรับขนาด กด × เพื่อลบ เลย์เอาต์จะถูกบันทึกอัตโนมัติ",
    modeBeginner: "มือใหม่",
    modePro: "โปร",
    modeBeginnerTip: "เปิดคำอธิบายและป้ายสถานะ",
    modeProTip: "เลย์เอาต์แบบผู้เชี่ยวชาญ",
    paper: "เปเปอร์",
    live: "บัญชีจริง",
    paperTip: "คำสั่งเป็นการจำลอง",
    liveTip: "คำสั่งส่งเข้าบัญชีจริงของคุณ",
    langTip: "ภาษา",
  },
  widgets: {
    portfolio: "มูลค่าพอร์ต",
    holdings: "สินทรัพย์ที่ถือ",
    quant: "ปัจจัยเชิงปริมาณ",
    company: "วิเคราะห์บริษัท",
    market: "ข้อมูลตลาด",
    trade: "ตั๋วซื้อขาย",
    watchlist: "รายการติดตาม",
    screener: "สแกนหุ้น",
    compare: "เปรียบเทียบ",
    backtest: "ทดสอบย้อนหลัง",
    coach: "โค้ช AI",
  },
  picker: {
    title: "เพิ่มวิดเจ็ต",
    close: "ปิด",
  },
  ticker: {
    placeholder: (sym: string) => `ค้นหา · ${sym}`,
    addWatch: "เพิ่มในรายการติดตาม",
    removeWatch: "ลบจากรายการติดตาม",
  },
  watchlist: {
    empty: "ค้นหาด้านบนแล้วแตะดาวเพื่อสร้างรายการติดตามของคุณ",
    remove: "ลบ",
  },
  holdings: {
    symbol: "สัญลักษณ์",
    last: "ล่าสุด",
    qty: "จำนวน",
    openPnl: "กำไร/ขาดทุน",
    loading: "กำลังโหลดสถานะ…",
  },
  portfolio: {
    title: "มูลค่าพอร์ต",
    value: "มูลค่า",
  },
  quant: {
    title: "ปัจจัยเชิงปริมาณ · 180 วัน",
    computing: "กำลังคำนวณ…",
    plainRead: (q) => {
      const tr = q.trend === "up" ? "แนวโน้มขาขึ้น" : q.trend === "down" ? "แนวโน้มขาลง" : "ยังไม่มีแนวโน้มชัดเจน";
      const mom =
        q.rsi14 == null
          ? ""
          : q.rsi14 >= 70
          ? " โมเมนตัมดูซื้อมากเกินไป (สูงเกิน)"
          : q.rsi14 <= 30
          ? " โมเมนตัมดูขายมากเกินไป (ต่ำเกิน)"
          : " โมเมนตัมเป็นกลาง";
      const risk =
        q.sharpe >= 1
          ? " ผลตอบแทนเทียบความเสี่ยงแข็งแกร่ง"
          : q.sharpe < 0
          ? " ผลตอบแทนเทียบความเสี่ยงอ่อนแอ"
          : "";
      return `ในช่วง 180 วันที่ผ่านมา หุ้นตัวนี้อยู่ใน${tr}${mom}${risk}`;
    },
  },
  market: {
    candleTip: "กราฟแท่งเทียน",
    mmaTip: "เส้น EMA: 8 / 21 / 50",
    bbTip: "แถบโบลลิงเจอร์ (20, 2σ)",
    macdTip: "ออสซิลเลเตอร์ MACD (12/26/9)",
    rulerTip: "เครื่องมือวัด — คลิกสองจุด",
    resetZoom: "รีเซ็ตซูม",
    betweenMarks: "ระหว่างจุด",
    barsHint: (visible, total) => `${visible} / ${total} แท่ง · เลื่อนเพื่อซูม · ลากเพื่อเลื่อน`,
    panHint: "เลื่อนเพื่อซูม · ลากเพื่อเลื่อน",
    bbInfo: "แถบโบลลิงเจอร์: ราคามักอยู่ในแถบ แตะแถบบน = สูงเกิน แตะแถบล่าง = ต่ำเกิน",
    macdInfo:
      "MACD: แท่งเขียวเหนือศูนย์ = โมเมนตัมขึ้น แท่งแดงใต้ศูนย์ = โมเมนตัมลง การตัดของสองเส้นคือสัญญาณคลาสสิก",
  },
  trade: {
    paper: "เปเปอร์",
    live: "บัญชีจริง",
    beginnerPaper: "โหมดเปเปอร์: คำสั่งเป็นการจำลองและบันทึกในเครื่อง ฝึกได้เต็มที่ — ไม่มีเงินจริงที่เสี่ยง",
    beginnerLive: "โหมดจริง: คำสั่งถูกส่งไปยังบัญชี Webull จริงของคุณ ตรวจสอบทุกอย่างให้ดีก่อนยืนยัน",
    quantity: "จำนวน",
    estValue: "มูลค่าคำสั่งโดยประมาณ",
    orderType: "ประเภทคำสั่ง",
    limitPrice: "ราคาลิมิต",
    stopPrice: "ราคาหยุด",
    positionSize: "ขนาดสถานะ",
    positionSizeTip:
      "สัดส่วนของพอร์ตทั้งหมดที่คำสั่งเดียวนี้คิดเป็น การให้แต่ละสถานะมีขนาดเล็กช่วยจำกัดความเสียหายหากผิดทาง",
    estCost: "ต้นทุนโดยประมาณ",
    estFees: "ค่าธรรมเนียมโดยประมาณ",
    edit: "แก้ไข",
    submitting: "กำลังส่ง…",
    placePaper: (side) => `ส่งคำสั่งเปเปอร์ ${side}`,
    confirmLive: (side) => `ยืนยันคำสั่งจริง ${side}`,
    loading: "กำลังโหลด…",
    review: "ตรวจสอบคำสั่ง",
    warnVeryLarge: (pct) => `คำสั่งนี้คิดเป็น ${pct}% ของพอร์ต — ใหญ่มากสำหรับสถานะเดียว`,
    warnConsider: (pct) => `คำสั่งนี้คิดเป็น ${pct}% ของพอร์ต — ควรลดขนาดลง`,
    warnMarket: "คำสั่งตลาด — ไม่รับประกันราคาที่จับคู่",
    warnSetStop: "ตั้งราคาหยุดเพื่อเปิดใช้งานการตัดขาดทุน",
    warnExceeds: "มูลค่าคำสั่งเกินมูลค่าที่ถืออยู่ — ตรวจสอบกำลังซื้อของคุณ",
    paperFilled: (id) => `ส่งคำสั่งเปเปอร์สำเร็จ · ${id} (ไม่ใช้เงินจริง)`,
    simulated: (id) => `คำสั่งจำลอง ${id} (โหมดจำลองฝั่งเซิร์ฟเวอร์)`,
    liveSubmitted: (id) => `ส่งคำสั่งจริงแล้ว · ${id}`,
  },
  screener: {
    title: "สแกนหุ้น · รายการติดตาม",
    info:
      "ภาพรวมหุ้นทุกตัวที่คุณติดตาม: ผลตอบแทนล่าสุด โมเมนตัม (RSI) แนวโน้ม และผลตอบแทนต่อความเสี่ยง (ชาร์ป) แตะที่แถวเพื่อโฟกัส",
    empty: "เพิ่มหุ้นในรายการติดตามเพื่อสแกน",
    symbol: "สัญลักษณ์",
    last: "ล่าสุด",
    ret: "120 วัน",
    rsi: "RSI",
    trend: "แนวโน้ม",
    sharpe: "ชาร์ป",
  },
  compare: {
    title: "เปรียบเทียบ · 120 วัน, % เปลี่ยนแปลง",
    info:
      "ทุกเส้นเริ่มต้นที่ 0% เพื่อเปรียบเทียบผลงานอย่างเป็นธรรมไม่ว่าราคาหุ้นจะเท่าไร เส้นที่ชันที่สุดได้กำไรมากที่สุดในช่วงนั้น",
  },
  backtest: {
    title: (sym) => `ทดสอบย้อนหลัง · ${sym} · 250 วัน`,
    info:
      "เล่นกฎง่าย ๆ ย้อนหลังหนึ่งปีที่ผ่านมาแล้วเทียบกับการซื้อแล้วถือ เป็นเครื่องมือเรียนรู้ — ผลในอดีตไม่รับประกันอนาคต",
    maCrossLabel: "เส้นค่าเฉลี่ยตัดกัน",
    maCrossBlurb: "ถือเมื่อเส้นค่าเฉลี่ยระยะสั้นอยู่เหนือระยะยาว (กลยุทธ์ตามแนวโน้ม)",
    rsiDipLabel: "RSI ย่อตัว",
    rsiDipBlurb: "ซื้อเมื่อ RSI ขายมากเกินไป ขายเมื่อฟื้นตัว (กลยุทธ์คืนสู่ค่าเฉลี่ย)",
    shortMA: "MA สั้น",
    longMA: "MA ยาว",
    buyRsi: "ซื้อ ≤ RSI",
    sellRsi: "ขาย ≥ RSI",
    running: "กำลังรัน…",
    statStrategy: "กลยุทธ์",
    statBuyHold: "ซื้อแล้วถือ",
    statVsHold: "เทียบถือ",
    statTrades: "จำนวนเทรด",
    statWinRate: "อัตราชนะ",
    statMaxDD: "ลดลงสูงสุด",
  },
  coach: {
    header: (sym) => `โค้ช AI · ${sym}`,
    analysing: "กำลังวิเคราะห์…",
    fallback: "โหมดสำรอง — ตั้งค่า GEMINI_API_KEY เพื่อเปิดคำอธิบายแบบ AI",
    whatToWatch: "สิ่งที่ควรจับตา",
  },
  company: {
    header: "บริษัท · สัดส่วนรายได้ (AI)",
    analysing: "กำลังวิเคราะห์…",
    fallback: "โหมดสำรอง — ตั้งค่า GEMINI_API_KEY เพื่อเปิดการวิเคราะห์แบบ AI",
    segments: "สัดส่วนรายได้",
    strengths: "จุดแข็ง",
    risks: "ความเสี่ยง",
  },
  glossary: {
    lastPrice: {
      label: "ราคาล่าสุด",
      detail: "ราคาที่หุ้นซื้อขายล่าสุด ทุกอย่างถูกวัดเทียบกับราคานี้",
    },
    totalReturn: {
      label: "ผลตอบแทน (ช่วง)",
      detail: "ผลตอบแทนแบบซื้อแล้วถือในช่วงนี้ +10% หมายถึงราคาสูงขึ้น 10% จากต้นช่วง",
    },
    annVol: {
      label: "ความผันผวนต่อปี",
      detail: "ยิ่งสูง = แกว่งต่อวันมาก = เสี่ยงมาก ต่ำกว่า ~20% ถือว่านิ่ง สูงกว่า ~40% ถือว่าผันผวนรุนแรง",
    },
    sharpe: {
      label: "อัตราส่วนชาร์ป",
      detail: "ผลตอบแทนต่อความเสี่ยง มากกว่า 1 ดี มากกว่า 2 ดีเยี่ยม ต่ำกว่า 0 แปลว่าไม่คุ้มความเสี่ยง",
    },
    maxDrawdown: {
      label: "การลดลงสูงสุด",
      detail: "การขาดทุนจากจุดสูงสุดถึงต่ำสุดที่ลึกที่สุด −25% คือเคยร่วงหนึ่งในสี่จากจุดสูงก่อนฟื้นตัว",
    },
    rsi: {
      label: "RSI (14)",
      detail: "เกิน 70 = ซื้อมากเกินไป (อาจสูงเกิน) ต่ำกว่า 30 = ขายมากเกินไป (อาจต่ำเกิน) 30–70 ปกติ",
    },
    smaCross: {
      label: "แนวโน้ม (เส้นค่าเฉลี่ยตัด)",
      detail: "SMA20 อยู่เหนือ SMA50 = ขาขึ้น อยู่ใต้ = ขาลง เป็นตัวกรองแนวโน้มคลาสสิก",
    },
    macd: {
      label: "MACD",
      detail: "ฮิสโทแกรมเหนือศูนย์ = โมเมนตัมขาขึ้น การตัดขึ้นเหนือศูนย์เป็นสัญญาณขาขึ้น ตัดลงเป็นขาลง",
    },
    bbPercentB: {
      label: "Bollinger %B",
      detail: "1.0 = แตะแถบบน (สูงเกิน) 0.0 = แตะแถบล่าง (ต่ำเกิน) 0.5 = กลาง",
    },
    stochastic: {
      label: "Stochastic %K",
      detail: "เกิน 80 = ซื้อมากเกินไป ต่ำกว่า 20 = ขายมากเกินไป คล้าย RSI แต่อิงกรอบราคา",
    },
    atr: {
      label: "ATR (14)",
      detail: "ช่วงราคาเฉลี่ยต่อวัน มีประโยชน์ในการตั้งจุดตัดขาดทุน — แคบกว่า ~1 ATR มักโดนรบกวนปกติ",
    },
  },
  status: {
    "—": "—",
    Normal: "ปกติ",
    Overbought: "ซื้อมากเกินไป",
    Oversold: "ขายมากเกินไป",
    Excellent: "ดีเยี่ยม",
    Good: "ดี",
    Weak: "อ่อน",
    Negative: "ติดลบ",
    Shallow: "ตื้น",
    Moderate: "ปานกลาง",
    Deep: "ลึก",
    Calm: "นิ่ง",
    Active: "เคลื่อนไหว",
    Wild: "ผันผวนรุนแรง",
    Bullish: "ขาขึ้น",
    Bearish: "ขาลง",
    Sideways: "ออกข้าง",
    "Bullish cross": "ตัดขึ้น",
    "Bearish cross": "ตัดลง",
    "Momentum up": "โมเมนตัมขึ้น",
    "Momentum down": "โมเมนตัมลง",
    "Above band": "เหนือแถบ",
    "Below band": "ใต้แถบ",
    "Near upper": "ใกล้แถบบน",
    "Near lower": "ใกล้แถบล่าง",
    Up: "ขึ้น",
    Down: "ลง",
    Flat: "ทรงตัว",
  },
};

export const DICT: Record<Lang, Dict> = { en: EN, th: TH };

/** Active-language dictionary + the raw lang code for logic/query params. */
export function useT(): { t: Dict; lang: Lang } {
  const { lang } = useLang();
  return { t: DICT[lang], lang };
}
