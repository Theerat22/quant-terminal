import { NextResponse } from "next/server";
import { getCompanyProfile } from "@/lib/webull/client";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const symbol = new URL(req.url).searchParams.get("symbol") ?? "AAPL";
  try {
    return NextResponse.json(await getCompanyProfile(symbol));
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 502 });
  }
}
