import { NextResponse } from "next/server";
import { getCompanyProfile } from "@/lib/webull/client";
import { analyseCompany } from "@/lib/gemini/client";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const symbol = params.get("symbol") ?? "AAPL";
  const lang = params.get("lang") === "th" ? "th" : "en";
  try {
    const profile = await getCompanyProfile(symbol);
    return NextResponse.json(await analyseCompany(profile, lang));
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 502 });
  }
}
