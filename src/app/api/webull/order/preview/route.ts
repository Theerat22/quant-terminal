import { NextResponse } from "next/server";
import { previewOrder } from "@/lib/webull/client";
import type { OrderRequest } from "@/lib/webull/types";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as OrderRequest;
    return NextResponse.json(await previewOrder(body));
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 502 });
  }
}
