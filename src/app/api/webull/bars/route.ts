import { NextResponse } from "next/server";
import { getBars } from "@/lib/webull/client";
import type { Timespan, Category } from "@/lib/webull/types";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const symbol = sp.get("symbol") ?? "AAPL";
  const timespan = (sp.get("timespan") ?? "D") as Timespan;
  const count = Number(sp.get("count") ?? 200);
  const category = (sp.get("category") ?? "US_STOCK") as Category;
  try {
    return NextResponse.json(await getBars(symbol, timespan, count, category));
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 502 });
  }
}
