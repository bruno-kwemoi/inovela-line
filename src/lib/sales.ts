import type Stripe from "stripe";
import { push } from "./line";
import { formatPrice } from "./money";

// Called from the Stripe webhook once a Checkout Session is actually paid.
// Returns normally on success; throws on failure so Stripe retries the webhook.
export async function recordSale(s: Stripe.Checkout.Session): Promise<void> {
  const base = process.env.POCKETBASE_URL;
  const token = process.env.POCKETBASE_TOKEN;

  if (base && token) {
    // Collection "inovela_sales": session_id (text, unique), email, name, phone, amount (number),
    // currency, lang, items (text), address (text)
    const headers = { Authorization: token, "Content-Type": "application/json" };
    const url = `${base}/api/collections/inovela_sales/records`;
    const q = encodeURIComponent(`session_id="${s.id}"`);
    const found = (await (await fetch(`${url}?filter=${q}&perPage=1`, { headers })).json()) as {
      items?: unknown[];
    };
    if (found.items?.length) return; // already processed (Stripe retry)

    const ship = s.collected_information?.shipping_details;
    const res = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify({
        session_id: s.id,
        email: s.customer_details?.email ?? "",
        name: ship?.name ?? s.customer_details?.name ?? "",
        phone: s.customer_details?.phone ?? "",
        amount: s.amount_total ?? 0,
        currency: s.currency ?? "jpy",
        lang: s.metadata?.lang ?? "",
        items: lineItemsText(s),
        address: addressText(s),
      }),
    });
    if (!res.ok) throw new Error(`PocketBase save failed: ${res.status} ${await res.text()}`);
  }

  const notify = process.env.LINE_NOTIFY_USER_ID;
  if (notify) {
    const total = formatPrice(s.amount_total ?? 0, s.currency ?? "jpy", "ja");
    const ship = s.collected_information?.shipping_details;
    const text = [
      "【InoVela】ご注文（お支払い済み）",
      lineItemsText(s),
      `合計: ${total}`,
      "",
      `お名前: ${ship?.name ?? s.customer_details?.name ?? ""}`,
      `Email: ${s.customer_details?.email ?? ""}`,
      `電話: ${s.customer_details?.phone ?? ""}`,
      `お届け先: ${addressText(s)}`,
      `Stripe: ${s.id}`,
    ].join("\n");
    const ok = await push(notify, [{ type: "text", text: text.slice(0, 4900) }]);
    if (!ok) throw new Error("LINE push failed");
  }

  if (!(base && token) && !notify) console.warn("sale paid but no destination configured:", s.id);
}

function lineItemsText(s: Stripe.Checkout.Session): string {
  return (s.line_items?.data ?? []).map((i) => `・${i.description} × ${i.quantity}`).join("\n");
}

function addressText(s: Stripe.Checkout.Session): string {
  const a = s.collected_information?.shipping_details?.address;
  if (!a) return "";
  return [a.country, a.postal_code, a.state, a.city, a.line1, a.line2].filter(Boolean).join(" ");
}
