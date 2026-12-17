import { NextRequest, NextResponse } from "next/server";
import type Stripe from "stripe";
import { recordSale } from "@/lib/sales";
import { stripe } from "@/lib/stripe";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const sig = req.headers.get("stripe-signature");
  if (!secret || !sig) return NextResponse.json({ error: "missing signature" }, { status: 400 });

  let event: Stripe.Event;
  try {
    event = await stripe().webhooks.constructEventAsync(await req.text(), sig, secret);
  } catch {
    return NextResponse.json({ error: "invalid signature" }, { status: 400 });
  }

  if (
    event.type === "checkout.session.completed" ||
    event.type === "checkout.session.async_payment_succeeded"
  ) {
    const session = event.data.object;
    if (session.metadata?.channel !== "inovela") return NextResponse.json({ ok: true });
    // Konbini/bank transfers complete unpaid first; wait for async_payment_succeeded.
    if (event.type === "checkout.session.completed" && session.payment_status !== "paid") {
      return NextResponse.json({ ok: true });
    }
    try {
      const full = await stripe().checkout.sessions.retrieve(session.id, { expand: ["line_items"] });
      await recordSale(full);
    } catch (e) {
      console.error("recordSale failed", e);
      return NextResponse.json({ error: "processing failed" }, { status: 500 }); // Stripe retries
    }
  }
  return NextResponse.json({ ok: true });
}
