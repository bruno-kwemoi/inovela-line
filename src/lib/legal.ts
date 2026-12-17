// 特定商取引法に基づく表記 (Act on Specified Commercial Transactions). Required for online sales in Japan.
// Values come from env so nothing is invented here; `npm run launch:check` fails while any is missing.
// Have the final wording reviewed by Wellna's legal advisor.

export const MISSING = "【要記入】";
const env = (k: string) => process.env[k]?.trim() || MISSING;

export const legalRows = () =>
  [
    { ja: "販売業者", en: "Seller", value: env("LEGAL_SELLER") },
    { ja: "運営統括責任者", en: "Representative", value: env("LEGAL_REPRESENTATIVE") },
    { ja: "所在地", en: "Address", value: env("LEGAL_ADDRESS") },
    { ja: "電話番号", en: "Phone", value: env("LEGAL_PHONE") },
    { ja: "メールアドレス", en: "Email", value: env("LEGAL_EMAIL") },
    { ja: "販売価格", en: "Prices", value: env("LEGAL_PRICES") },
    { ja: "商品代金以外の必要料金", en: "Additional fees", value: env("LEGAL_EXTRA_FEES") },
    { ja: "お支払方法", en: "Payment methods", value: env("LEGAL_PAYMENT_METHODS") },
    { ja: "お支払時期", en: "Payment timing", value: env("LEGAL_PAYMENT_TIMING") },
    { ja: "商品の引渡時期", en: "Delivery", value: env("LEGAL_DELIVERY") },
    { ja: "返品・交換について", en: "Returns & exchanges", value: env("LEGAL_RETURNS") },
  ] as const;
