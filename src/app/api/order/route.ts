import { NextRequest, NextResponse } from "next/server";
import { validateOrder } from "@/lib/order-form";
import { deliverOrder } from "@/lib/orders";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const result = validateOrder(body);
  if (!result.ok) {
    // Honeypot hits get a fake success so bots learn nothing.
    if (result.errors.website) return NextResponse.json({ ok: true });
    return NextResponse.json({ ok: false, errors: result.errors }, { status: 400 });
  }
  const ok = await deliverOrder(result.value);
  return NextResponse.json({ ok }, { status: ok ? 200 : 502 });
}
