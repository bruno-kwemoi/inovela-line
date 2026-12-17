import type { Lang } from "./i18n";

export const INQUIRY_TYPES = ["sample", "wholesale", "waitlist", "question", "other"] as const;
export type InquiryType = (typeof INQUIRY_TYPES)[number];

export type OrderInput = {
  type: InquiryType;
  name: string;
  org: string;
  email: string;
  phone: string;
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
  const value: OrderInput = {
    type: INQUIRY_TYPES.includes(r.type as InquiryType) ? (r.type as InquiryType) : "other",
    name: s(r.name, 100),
    org: s(r.org, 150),
    email: s(r.email, 200),
    phone: s(r.phone, 40),
    message: s(r.message, 2000),
    consent: r.consent === true,
    lang: r.lang === "ja" ? "ja" : "en",
    website: s(r.website, 200),
  };
  const errors: FieldErrors = {};
  if (!value.name) errors.name = true;
  if (!EMAIL.test(value.email)) errors.email = true;
  if (!value.consent) errors.consent = true;
  if (value.website) errors.website = true; // bot
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value };
}

export const orderCopy = {
  ja: {
    title: "ご注文・お問い合わせ",
    lead: "InoVela（イノベラ）は2027年4月発売予定です。先行のご登録・サンプルのお申込み・ご相談を承ります。",
    type: "ご用件",
    types: {
      sample: "試飲サンプルのお申込み",
      wholesale: "卸プラン・お取引のご相談",
      waitlist: "発売時のご案内（先行登録）",
      question: "商品についてのご質問",
      other: "その他",
    } satisfies Record<InquiryType, string>,
    name: "お名前",
    org: "クリニック・会社名（任意）",
    email: "メールアドレス",
    phone: "電話番号（任意）",
    message: "ご質問・ご要望（任意）",
    consent: "個人情報の取り扱いに同意します",
    privacy: "プライバシーポリシー",
    required: "必須項目をご確認ください。",
    submit: "送信する",
    sending: "送信中…",
    doneTitle: "送信ありがとうございます",
    doneBody: "担当より営業日2日以内にご連絡いたします。",
    error: "送信できませんでした。時間をおいて再度お試しください。",
  },
  en: {
    title: "Order & Contact",
    lead: "InoVela launches in April 2027. Pre-register, request a sample, or ask us anything.",
    type: "What can we help with?",
    types: {
      sample: "Request a sample",
      wholesale: "Wholesale / clinic partnership",
      waitlist: "Notify me at launch (pre-registration)",
      question: "Question about the product",
      other: "Other",
    } satisfies Record<InquiryType, string>,
    name: "Name",
    org: "Clinic / company (optional)",
    email: "Email",
    phone: "Phone (optional)",
    message: "Message (optional)",
    consent: "I agree to the handling of my personal information",
    privacy: "Privacy policy",
    required: "Please check the required fields.",
    submit: "Send",
    sending: "Sending…",
    doneTitle: "Thank you",
    doneBody: "We'll get back to you within 2 business days.",
    error: "Something went wrong. Please try again in a moment.",
  },
} as const;
