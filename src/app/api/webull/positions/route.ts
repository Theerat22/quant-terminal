import { NextResponse } from "next/server";
import { getPositions } from "@/lib/webull/client";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const accountId = new URL(req.url).searchParams.get("accountId") ?? undefined;
  try {
    return NextResponse.json(await getPositions(accountId));
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 502 });
  }
}
