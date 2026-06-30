import "server-only";
import type { CompanyProfile } from "@/lib/webull/types";

const KEY = process.env.GEMINI_API_KEY ?? "";
const MODEL = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";

/**
 * Single grounded Gemini call. Returns parsed JSON or null on any failure so
 * callers can fall back gracefully. `temperature` is kept low — we want
 * consistent explanations, not creativity.
 */
async function geminiJSON<T>(prompt: string, temperature = 0.3): Promise<T | null> {
  if (!KEY) return null;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${KEY}`;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature, responseMimeType: "application/json" },
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    return JSON.parse(text.replace(/```json|```/g, "").trim()) as T;
  } catch {
    return null;
  }
}

// ===========================================================================
// Company revenue analysis
// ===========================================================================

export interface RevenueSegment {
  name: string;
  share: number; // 0..100
  note?: string;
}

export interface CompanyAnalysis {
  summary: string;
  revenueSegments: RevenueSegment[];
  strengths: string[];
  risks: string[];
  generated: boolean; // false = heuristic fallback
}

const COMPANY_PROMPT = (p: CompanyProfile, lang: "th" | "en") => {
  const language = lang === "th" ? "Thai (ภาษาไทย)" : "English";
  return `You are an equity research analyst.
Analyse the revenue structure of the company below and respond with STRICT JSON only
(no markdown, no prose outside JSON) matching this TypeScript type:

{
  "summary": string,                       // 2-3 sentence plain-language overview
  "revenueSegments": { "name": string, "share": number, "note"?: string }[], // shares sum ~100
  "strengths": string[],                   // 3-5 bullets
  "risks": string[]                        // 3-5 bullets
}

Company: ${p.name} (${p.symbol})
Sector: ${p.sector ?? "n/a"} | Industry: ${p.industry ?? "n/a"}
Description: ${p.description ?? "n/a"}

Base segment shares on the most recent publicly known revenue mix. If exact figures are
unknown, give a reasoned estimate and say so in the relevant "note". Do not invent precise
financial statements.

Write ALL human-readable text (summary, strengths, risks, segment notes) in ${language}.
Keep ticker symbols, product/segment proper names (e.g. iPhone, AWS), and numbers as they are
conventionally written.`;
};

function companyFallback(p: CompanyProfile, lang: "th" | "en"): CompanyAnalysis {
  const th = lang === "th";
  return {
    summary: th
      ? `${p.name} ดำเนินธุรกิจในกลุ่ม ${p.sector ?? "อุตสาหกรรมของบริษัท"} ขณะนี้ยังไม่มีการวิเคราะห์ด้วย AI (ยังไม่ได้ตั้งค่า GEMINI_API_KEY) นี่จึงเป็นข้อความตัวอย่าง ตั้งค่าคีย์เพื่อเปิดการวิเคราะห์โครงสร้างรายได้`
      : `${p.name} operates in ${p.sector ?? "its sector"}. Live AI analysis is unavailable (no GEMINI_API_KEY set), so this is a placeholder. Add a key to enable revenue-structure breakdowns.`,
    revenueSegments: [
      {
        name: th ? "รายได้รวม" : "Total revenue",
        share: 100,
        note: th ? "ตั้งค่า GEMINI_API_KEY เพื่อดูสัดส่วนรายได้แต่ละกลุ่ม" : "Set GEMINI_API_KEY for a segment breakdown.",
      },
    ],
    strengths: [th ? "ตั้งค่า Gemini เพื่อแสดงข้อมูลส่วนนี้" : "Configure Gemini to populate this section."],
    risks: [th ? "ตั้งค่า Gemini เพื่อแสดงข้อมูลส่วนนี้" : "Configure Gemini to populate this section."],
    generated: false,
  };
}

export async function analyseCompany(profile: CompanyProfile, lang: "th" | "en" = "en"): Promise<CompanyAnalysis> {
  const parsed = await geminiJSON<Omit<CompanyAnalysis, "generated">>(COMPANY_PROMPT(profile, lang), 0.4);
  return parsed ? { ...parsed, generated: true } : companyFallback(profile, lang);
}

// ===========================================================================
// Beginner coach — explains the (already computed) signals in plain language.
// The model NEVER recomputes numbers; we pass the ground truth in.
// ===========================================================================

/** One pre-computed reading we hand to the model. */
export interface CoachFact {
  label: string; // "RSI (14)"
  value: string; // "72"
  status: string; // "Overbought"
}

export interface CoachInput {
  symbol: string;
  name?: string;
  sector?: string;
  period: string; // human label, e.g. "last 180 trading days"
  lang: "th" | "en";
  facts: CoachFact[];
}

export interface CoachSignal {
  label: string; // echoes the metric name
  reading: string; // the value + state, e.g. "72 — overbought"
  meaning: string; // one beginner-friendly sentence
}

export interface CoachAdvice {
  headline: string; // one-line read of the setup
  explanation: string; // 2-4 plain sentences
  signals: CoachSignal[];
  whatToWatch: string[]; // 2-4 things a beginner should monitor
  riskNote: string; // a grounding risk reminder
  generated: boolean;
}

const COACH_PROMPT = (input: CoachInput) => {
  const factLines = input.facts.map((f) => `- ${f.label}: ${f.value} (${f.status})`).join("\n");
  const language = input.lang === "th" ? "Thai (ภาษาไทย)" : "English";
  return `You are a patient trading *mentor* teaching a complete beginner. You are NOT a
financial advisor. Your job is to explain what the already-computed indicators below mean,
in simple words, and to build the beginner's intuition and risk awareness.

HARD RULES — follow exactly:
1. Use ONLY the numbers given below. Never invent or estimate other figures, prices, or targets.
2. Do NOT tell the user to buy, sell, or hold. No price targets. No predictions of direction.
3. Explain like you would to a smart 15-year-old. Avoid jargon; if you must use a term, define it.
4. Be balanced — always pair any positive read with a caution.
5. Write ALL output text in ${language}.
6. Respond with STRICT JSON only (no markdown), matching this TypeScript type:

{
  "headline": string,        // one neutral sentence summarising the current setup
  "explanation": string,     // 2-4 sentences connecting the signals together
  "signals": { "label": string, "reading": string, "meaning": string }[], // one per fact, plain meaning
  "whatToWatch": string[],   // 2-4 concrete things a beginner should keep an eye on
  "riskNote": string         // one sentence reminding them these are signals, not certainties
}

Instrument: ${input.symbol}${input.name ? ` (${input.name})` : ""}${input.sector ? ` · ${input.sector}` : ""}
Window: ${input.period}

Computed signals (the ground truth — do not change these):
${factLines}`;
};

function coachFallback(input: CoachInput): CoachAdvice {
  const th = input.lang === "th";
  return {
    headline: th
      ? `สรุปสัญญาณของ ${input.symbol} (โหมดสำรอง — ยังไม่ได้ตั้งค่า Gemini)`
      : `Signal summary for ${input.symbol} (fallback — Gemini not configured)`,
    explanation: th
      ? "ตั้งค่า GEMINI_API_KEY เพื่อเปิดคำอธิบายแบบ AI สำหรับมือใหม่ ด้านล่างคือค่าที่คำนวณไว้แล้ว"
      : "Set GEMINI_API_KEY to enable AI explanations for beginners. The computed readings are shown below.",
    signals: input.facts.map((f) => ({ label: f.label, reading: `${f.value} — ${f.status}`, meaning: "" })),
    whatToWatch: [],
    riskNote: th
      ? "ค่าเหล่านี้เป็นสัญญาณทางสถิติ ไม่ใช่คำแนะนำให้ซื้อขาย"
      : "These are statistical signals, not buy/sell advice.",
    generated: false,
  };
}

export async function coachSymbol(input: CoachInput): Promise<CoachAdvice> {
  const parsed = await geminiJSON<Omit<CoachAdvice, "generated">>(COACH_PROMPT(input), 0.3);
  if (!parsed || !parsed.headline) return coachFallback(input);
  return {
    headline: parsed.headline,
    explanation: parsed.explanation ?? "",
    signals: parsed.signals ?? [],
    whatToWatch: parsed.whatToWatch ?? [],
    riskNote: parsed.riskNote ?? "",
    generated: true,
  };
}
