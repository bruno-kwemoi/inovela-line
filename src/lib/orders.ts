import { push } from "./line";
import { formatPrice } from "./money";
import { sendClinicConfirmation, sendStaffCopy } from "./mail";
import { isPlan, orderCopy, PLANS, type OrderInput } from "./order-form";

// Where submissions go: PocketBase (collection "inovela_orders") and/or a LINE push to staff.
// PocketBase text fields: kind, clinic, name, role, email, phone, zip, address, timing, message, lang;
// number: qty; bool: promo; status (text, "received" on arrival: see ORDER_STATUSES).
export async function deliverOrder(o: OrderInput): Promise<boolean> {
  let delivered = false;

  const base = process.env.POCKETBASE_URL;
  const token = process.env.POCKETBASE_TOKEN;
  if (base && token) {
    const { website: _bot, consent: _c, ...record } = o;
    const res = await fetch(`${base}/api/collections/inovela_orders/records`, {
      method: "POST",
      headers: { Authorization: token, "Content-Type": "application/json" },
      body: JSON.stringify({ ...record, status: "received" }),
    }).catch((e) => {
      console.error("order save failed", e);
      return null;
    });
    if (res?.ok) delivered = true;
    else if (res) console.error("order save failed", res.status, await res.text());
  }

  const notify = process.env.LINE_NOTIFY_USER_ID; // staff LINE user ID or group ID
  if (notify) {
    const t = orderCopy.ja;
    const lines = [
      "【InoVela】クリニック様からのお申込み",
      `内容: ${t.kinds[o.kind]}`,
      `医療機関: ${o.clinic}`,
      `ご担当: ${o.name}${o.role ? `（${o.role}）` : ""}`,
      `Email: ${o.email}`,
      `電話: ${o.phone}`,
    ];
    if (isPlan(o.kind)) {
      lines.push(`数量: ${o.qty}箱（小計 ${formatPrice(o.qty * PLANS[o.kind].unitExcl, "jpy", "ja")}・税抜）`);
    }
    if (o.kind !== "consult") lines.push(`納品先: 〒${o.zip} ${o.address}`);
    lines.push(`納品時期: ${t.timings[o.timing]}`, `販促ツール: ${o.promo ? "希望する" : "不要"}`, `言語: ${o.lang}`);
    if (o.message) lines.push("", o.message);
    if (await push(notify, [{ type: "text", text: lines.join("\n").slice(0, 4900) }])) delivered = true;
  }

  // Emails are best-effort: a mail failure never fails the request itself.
  const mailed = await Promise.all([sendClinicConfirmation(o), sendStaffCopy(o)]);
  if (mailed.some(Boolean)) delivered = true;

  if (!delivered) console.warn("order received but no destination configured:", o.email);
  return delivered || (!base && !notify && !process.env.RESEND_API_KEY); // unconfigured (dev) still returns ok
}
