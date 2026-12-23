import type { Lang } from "./i18n";

// Wholesale terms from the InoVela clinic proposal deck (p.8). Single source of truth for the order form,
// validation, and the staff notification. Prices are per box (30 sticks), JPY.
export const PLANS = {
  standard: { moq: 10, unitExcl: 2900, unitIncl: 3132 },
  partner: { moq: 30, unitExcl: 2680, unitIncl: 2894 },
} as const;
export type PlanId = keyof typeof PLANS;

export const REQUEST_KINDS = ["sample", "standard", "partner", "consult"] as const;
export type RequestKind = (typeof REQUEST_KINDS)[number];
export const isPlan = (k: RequestKind): k is PlanId => k === "standard" || k === "partner";

export const TIMINGS = ["april", "later", "undecided"] as const;
export type Timing = (typeof TIMINGS)[number];

// Lifecycle of a request, in order. New requests start as "received"; staff move them along in PocketBase.
export const ORDER_STATUSES = ["received", "confirmed", "preordered", "delivered"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type OrderInput = {
  kind: RequestKind;
  clinic: string;
  name: string;
  role: string;
  email: string;
  phone: string;
  zip: string;
  address: string;
  qty: number; // boxes; 0 unless kind is a plan
  timing: Timing;
  promo: boolean; // wants the free flyer / POP / staff sheet
  message: string;
  consent: boolean;
  lang: Lang;
  website: string; // honeypot: must stay empty
};

export type FieldErrors = Partial<Record<keyof OrderInput, true>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const s = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export function validateOrder(
  raw: unknown
): { ok: true; value: OrderInput } | { ok: false; errors: FieldErrors } {
  const r = (raw ?? {}) as Record<string, unknown>;
  const kind: RequestKind = REQUEST_KINDS.includes(r.kind as RequestKind) ? (r.kind as RequestKind) : "consult";
  const qtyIn = Number(r.qty);
  const value: OrderInput = {
    kind,
    clinic: s(r.clinic, 150),
    name: s(r.name, 100),
    role: s(r.role, 80),
    email: s(r.email, 200),
    phone: s(r.phone, 40),
    zip: s(r.zip, 20),
    address: s(r.address, 300),
    qty: isPlan(kind) && Number.isInteger(qtyIn) ? qtyIn : 0,
    timing: TIMINGS.includes(r.timing as Timing) ? (r.timing as Timing) : "undecided",
    promo: r.promo === true,
    message: s(r.message, 2000),
    consent: r.consent === true,
    lang: r.lang === "en" ? "en" : "ja",
    website: s(r.website, 200),
  };
  const errors: FieldErrors = {};
  if (!value.clinic) errors.clinic = true;
  if (!value.name) errors.name = true;
  if (!EMAIL.test(value.email)) errors.email = true;
  if (!value.phone) errors.phone = true;
  if (!value.consent) errors.consent = true;
  if (kind !== "consult") {
    if (!value.zip) errors.zip = true;
    if (!value.address) errors.address = true; // samples and deliveries both need an address
  }
  if (isPlan(kind) && (value.qty < PLANS[kind].moq || value.qty > 9999)) errors.qty = true;
  if (value.website) errors.website = true; // bot
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value };
}

export const orderCopy = {
  ja: {
    title: "ご注文・お問い合わせ",
    clinicOnly: "本窓口は医療機関（クリニック）様向けです。",
    lead: "2027年4月発売予定の「InoVela（イノベラ）」先行導入パートナー様を募集しています。試飲サンプル・先行予約・ご相談をこちらからどうぞ。",
    product: "InoVela 1箱30包入り ｜ 参考上代 4,480円（税抜）",
    kind: "ご希望の内容",
    kinds: {
      sample: "試飲サンプルのお申込み（無償）",
      standard: "標準卸プランで先行予約",
      partner: "パートナー大口卸プランで先行予約",
      consult: "まずは相談したい",
    } satisfies Record<RequestKind, string>,
    planLine: (excl: string, incl: string, moq: number) =>
      `卸価格 ${excl} / 箱（税抜）・税込 ${incl} ・ ${moq}箱〜`,
    qty: "数量（箱）",
    qtyMin: (n: number) => `${n}箱以上でお申込みいただけます。`,
    subtotal: "小計（税抜）",
    taxNote: "税込金額・お支払条件は、確認のご連絡にてご案内します。",
    clinic: "医療機関名（クリニック名）",
    name: "ご担当者名",
    role: "役職（任意）",
    email: "メールアドレス",
    phone: "電話番号",
    zip: "郵便番号",
    address: "納品先住所",
    optional: "（任意）",
    timing: "ご希望の納品時期",
    timings: {
      april: "2027年4月の初回ロットから",
      later: "2027年5月以降",
      undecided: "未定・相談したい",
    } satisfies Record<Timing, string>,
    promo: "無償の販促ツールを希望する（ブランドフライヤー・解説POP・スタッフ様向け説明シート）",
    message: "ご質問・ご要望（任意）",
    consent: "個人情報の取り扱いに同意します",
    privacy: "プライバシーポリシー",
    required: "必須項目をご確認ください。",
    submit: "送信する",
    sending: "送信中…",
    doneTitle: "お申込みありがとうございます",
    doneBody: "担当より営業日2日以内にご連絡し、お取引条件・お支払い・ご契約についてご案内します。この時点でお支払いは発生しません。確認メールをお送りしましたのでご確認ください。",
    error: "送信できませんでした。時間をおいて再度お試しください。",
  },
  en: {
    title: "Order & Contact",
    clinicOnly: "This desk is for medical clinics.",
    lead: "InoVela launches in April 2027 and we're recruiting founding partner clinics. Request samples, pre-order, or ask us anything here.",
    product: "InoVela, 30 sticks per box | Suggested retail ¥4,480 (excl. tax)",
    kind: "What would you like to do?",
    kinds: {
      sample: "Request tasting samples (free)",
      standard: "Pre-order on the Standard wholesale plan",
      partner: "Pre-order on the Partner bulk wholesale plan",
      consult: "I'd like to talk first",
    } satisfies Record<RequestKind, string>,
    planLine: (excl: string, incl: string, moq: number) =>
      `Wholesale ${excl} / box (excl. tax) · ${incl} incl. tax · from ${moq} boxes`,
    qty: "Quantity (boxes)",
    qtyMin: (n: number) => `Minimum order: ${n} boxes.`,
    subtotal: "Subtotal (excl. tax)",
    taxNote: "Tax-inclusive amounts and payment terms are confirmed in our reply.",
    clinic: "Clinic name",
    name: "Contact person",
    role: "Position (optional)",
    email: "Email",
    phone: "Phone",
    zip: "Postal code",
    address: "Delivery address",
    optional: " (optional)",
    timing: "Preferred delivery timing",
    timings: {
      april: "From the first lot in April 2027",
      later: "May 2027 or later",
      undecided: "Not decided, let's talk",
    } satisfies Record<Timing, string>,
    promo: "Send the free promo kit (brand flyer, explainer POP, staff info sheet)",
    message: "Questions or requests (optional)",
    consent: "I agree to the handling of my personal information",
    privacy: "Privacy policy",
    required: "Please check the required fields.",
    submit: "Send",
    sending: "Sending…",
    doneTitle: "Thank you for your request",
    doneBody: "We'll contact you within 2 business days about terms, payment, and the agreement. No payment is due at this stage. A confirmation email is on its way.",
    error: "Something went wrong. Please try again in a moment.",
  },
} as const;
