import { NextResponse } from "next/server";
import { placeOrder } from "@/lib/webull/client";
import type { OrderRequest } from "@/lib/webull/types";

export const dynamic = "force-dynamic";

// Live trading endpoint. The client MUST collect an explicit per-order
// confirmation before calling this; we also require an explicit flag.
export async function POST(req: Request) {
  try {
    const body = (await req.json()) as OrderRequest & { confirmed?: boolean };
    if (!body.confirmed) {
      return NextResponse.json(
        { error: "Order not confirmed. Set confirmed:true after explicit user review." },
        { status: 400 }
      );
    }
    const result = await placeOrder(body);
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 502 });
  }
}
