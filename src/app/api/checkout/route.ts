import { NextRequest, NextResponse } from "next/server";
import { loadCatalog } from "@/lib/catalog";
import { parseCheckout } from "@/lib/shop";
import { baseUrl, demoMode, ordersOpen, stripe } from "@/lib/stripe";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  if (!ordersOpen()) return NextResponse.json({ error: "orders closed" }, { status: 403 });

  const parsed = parseCheckout(await req.json().catch(() => null));
  if (!parsed) return NextResponse.json({ error: "bad request" }, { status: 400 });

  try {
    // Never trust the client: only price IDs that are in the live catalog, quantity capped per product.
    const catalog = new Map((await loadCatalog()).map((c) => [c.priceId, c]));
    const line_items = parsed.items.flatMap((i) => {
      const c = catalog.get(i.priceId);
      return c && i.qty <= c.maxQty ? [{ price: i.priceId, quantity: i.qty }] : [];
    });
    if (!line_items.length || line_items.length !== parsed.items.length) {
      return NextResponse.json({ error: "invalid items" }, { status: 400 });
    }

    const { lang } = parsed;
    if (demoMode()) {
      // No Stripe, no order: go straight to the (demo) thank-you page.
      return NextResponse.json({ url: `${req.nextUrl.origin}/order/thanks?lang=${lang}&demo=1` });
    }
    const origin = baseUrl();
    const countries = (process.env.SHIP_COUNTRIES ?? "JP").split(",").map((s) => s.trim());
    const shippingRate = process.env.STRIPE_SHIPPING_RATE_ID;
    const legalText =
      lang === "ja"
        ? `ご注文前に[特定商取引法に基づく表記](${origin}/legal)をご確認ください。`
        : `Please review the [legal notice](${origin}/legal) before ordering.`;

    const session = await stripe().checkout.sessions.create({
      mode: "payment",
      line_items,
      locale: lang === "ja" ? "ja" : "en",
      phone_number_collection: { enabled: true },
      shipping_address_collection: {
        allowed_countries: countries as import("stripe").Stripe.Checkout.SessionCreateParams.ShippingAddressCollection.AllowedCountry[],
      },
      ...(shippingRate ? { shipping_options: [{ shipping_rate: shippingRate }] } : {}),
      ...(process.env.STRIPE_AUTOMATIC_TAX === "true" ? { automatic_tax: { enabled: true } } : {}),
      custom_text: { submit: { message: legalText } },
      metadata: { channel: "inovela", lang },
      success_url: `${origin}/order/thanks?lang=${lang}`,
      cancel_url: `${origin}/order?lang=${lang}`,
    });
    return NextResponse.json({ url: session.url });
  } catch (e) {
    console.error("checkout failed", e);
    return NextResponse.json({ error: "checkout failed" }, { status: 502 });
  }
}
