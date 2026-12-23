import { formatPrice } from "./money";
import { isPlan, orderCopy, PLANS, type OrderInput } from "./order-form";

// Email via Resend's REST API (no SDK). Needs RESEND_API_KEY and MAIL_FROM; otherwise emails are skipped.
// Optional: MAIL_REPLY_TO (replies from clinics go here), MAIL_NOTIFY_TO (staff copy of every request).
const API = process.env.RESEND_API_URL ?? "https://api.resend.com/emails";

async function send(to: string, subject: string, text: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM;
  if (!key || !from) return false;
  try {
    const res = await fetch(API, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [to],
        subject,
        text, // plain text only: clinic-supplied content is never rendered as HTML
        ...(process.env.MAIL_REPLY_TO ? { reply_to: process.env.MAIL_REPLY_TO } : {}),
      }),
    });
    if (!res.ok) console.error("email failed", res.status, await res.text());
    return res.ok;
  } catch (e) {
    console.error("email failed", e);
    return false;
  }
}

export function summaryLines(o: OrderInput): string[] {
  const t = orderCopy[o.lang];
  const ja = o.lang === "ja";
  const lines = [`■ ${t.kind}: ${t.kinds[o.kind]}`];
  if (isPlan(o.kind)) {
    const sub = formatPrice(o.qty * PLANS[o.kind].unitExcl, "jpy", o.lang);
    lines.push(ja ? `■ 数量: ${o.qty}箱（小計 ${sub}・税抜）` : `■ Quantity: ${o.qty} boxes (subtotal ${sub} excl. tax)`);
  }
  if (o.kind !== "consult") lines.push(`■ ${t.address}: 〒${o.zip} ${o.address}`);
  lines.push(`■ ${t.timing}: ${t.timings[o.timing]}`);
  lines.push(`■ ${ja ? "販促ツール" : "Promo kit"}: ${o.promo ? (ja ? "希望する" : "Yes") : ja ? "不要" : "No"}`);
  if (o.message) lines.push(`■ ${t.message.replace(/（任意）| \(optional\)/, "")}:`, o.message);
  return lines;
}

export async function sendClinicConfirmation(o: OrderInput): Promise<boolean> {
  const ja = o.lang === "ja";
  const text = ja
    ? [
        `${o.clinic} ${o.name} 様`,
        "",
        "InoVela（Wellna株式会社）です。このたびはお申込みありがとうございます。",
        "以下の内容で受け付けました。",
        "",
        ...summaryLines(o),
        "",
        "担当より営業日2日以内にご連絡し、お取引条件・お支払い・ご契約についてご案内します。",
        "この時点でお支払いは発生しません。",
        "",
        "本メールにお心当たりがない場合は、お手数ですが破棄してください。",
        "",
        "Wellna株式会社 InoVela窓口",
      ].join("\n")
    : [
        `Dear ${o.name} (${o.clinic}),`,
        "",
        "This is InoVela (Wellna Inc.). Thank you for your request. We received the following:",
        "",
        ...summaryLines(o),
        "",
        "We'll contact you within 2 business days about terms, payment, and the agreement.",
        "No payment is due at this stage.",
        "",
        "If you don't recognize this email, please ignore it.",
        "",
        "InoVela desk, Wellna Inc.",
      ].join("\n");
  return send(o.email, ja ? "【InoVela】お申込みを受け付けました" : "[InoVela] We received your request", text);
}

export async function sendStaffCopy(o: OrderInput): Promise<boolean> {
  const to = process.env.MAIL_NOTIFY_TO;
  if (!to) return false;
  const text = [
    `医療機関: ${o.clinic}`,
    `ご担当: ${o.name}${o.role ? `（${o.role}）` : ""}`,
    `Email: ${o.email}`,
    `電話: ${o.phone}`,
    "",
    ...summaryLines({ ...o, lang: "ja" }),
  ].join("\n");
  return send(to, `【InoVela】新規お申込み: ${o.clinic}`, text);
}
