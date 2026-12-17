import type { Lang } from "./i18n";

export type CheckoutRequest = { lang: Lang; items: { priceId: string; qty: number }[] };

export function parseCheckout(raw: unknown): CheckoutRequest | null {
  const r = (raw ?? {}) as { lang?: unknown; items?: unknown };
  if (!Array.isArray(r.items)) return null;
  const items = r.items
    .map((i) => ({ priceId: String((i as { priceId?: unknown }).priceId ?? ""), qty: Number((i as { qty?: unknown }).qty) }))
    .filter((i) => i.priceId && Number.isInteger(i.qty) && i.qty > 0);
  if (!items.length) return null;
  return { lang: r.lang === "ja" ? "ja" : "en", items };
}

export const shopCopy = {
  ja: {
    title: "InoVela ご注文",
    lead: "国産40:1イノシトール「InoVela（イノベラ）」のご注文はこちらから。お支払いは安全な決済ページ（Stripe）で行います。",
    qty: "数量",
    total: "合計（税込）",
    checkout: "ご注文手続きへ",
    redirecting: "決済ページへ移動中…",
    empty: "数量を選択してください。",
    error: "決済ページを開けませんでした。時間をおいて再度お試しください。",
    noItems: "現在ご注文可能な商品はありません。",
    legal: "特定商取引法に基づく表記",
    contact: "ご相談・卸のお問い合わせ",
    thanksTitle: "ご注文ありがとうございます",
    thanksBody: "ご注文を承りました。確認メールをお送りします。コンビニ払いの場合は、お支払い完了後に発送準備を開始します。",
    back: "ご注文ページに戻る",
    demoBanner: "デモ表示：商品・価格は仮のものです。実際のご注文・お支払いは行われません。",
    demoThanks: "デモのため、注文は作成されていません。",
  },
  en: {
    title: "Order InoVela",
    lead: "Order InoVela, a Japan-made 40:1 inositol supplement. Payment is handled on a secure checkout page (Stripe).",
    qty: "Quantity",
    total: "Total (tax included)",
    checkout: "Proceed to checkout",
    redirecting: "Redirecting to checkout…",
    empty: "Please choose a quantity.",
    error: "Couldn't open checkout. Please try again in a moment.",
    noItems: "No products are available to order right now.",
    legal: "Notation based on the Specified Commercial Transactions Act",
    contact: "Questions & wholesale inquiries",
    thanksTitle: "Thank you for your order",
    thanksBody: "We've received your order and will email a confirmation. For convenience-store payments, we start preparing shipment once payment is complete.",
    back: "Back to order page",
    demoBanner: "Demo: products and prices are placeholders. No real order or payment is made.",
    demoThanks: "This was a demo; no order was created.",
  },
} as const;
