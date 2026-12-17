import { push } from "./line";
import { orderCopy, type OrderInput } from "./order-form";

// Where submissions go: PocketBase (collection "inovela_orders") and/or a LINE push to staff.
// Fields: type, name, org, email, phone, message, lang (all text).
export async function deliverOrder(o: OrderInput): Promise<boolean> {
  let delivered = false;

  const base = process.env.POCKETBASE_URL;
  const token = process.env.POCKETBASE_TOKEN;
  if (base && token) {
    const { website: _bot, consent: _c, ...record } = o;
    const res = await fetch(`${base}/api/collections/inovela_orders/records`, {
      method: "POST",
      headers: { Authorization: token, "Content-Type": "application/json" },
      body: JSON.stringify(record),
    }).catch((e) => {
      console.error("order save failed", e);
      return null;
    });
    if (res?.ok) delivered = true;
    else if (res) console.error("order save failed", res.status, await res.text());
  }

  const notify = process.env.LINE_NOTIFY_USER_ID; // staff LINE user ID or group ID
  if (notify) {
    const t = orderCopy.ja.types[o.type];
    const text = [
      "【InoVela】新しいお問い合わせ",
      `ご用件: ${t}`,
      `お名前: ${o.name}${o.org ? `（${o.org}）` : ""}`,
      `Email: ${o.email}${o.phone ? ` / ${o.phone}` : ""}`,
      `言語: ${o.lang}`,
      o.message ? `\n${o.message}` : "",
    ].join("\n");
    if (await push(notify, [{ type: "text", text: text.slice(0, 4900) }])) delivered = true;
  }

  if (!delivered) console.warn("order received but no destination configured:", o.email);
  return delivered || (!base && !notify); // unconfigured (dev) still returns ok
}
