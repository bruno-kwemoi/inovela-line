import type { Lang } from "./i18n";

const ZERO_DECIMAL = new Set(["jpy", "krw", "vnd"]);

export function formatPrice(amount: number, currency: string, lang: Lang): string {
  const major = ZERO_DECIMAL.has(currency.toLowerCase()) ? amount : amount / 100;
  return new Intl.NumberFormat(lang === "ja" ? "ja-JP" : "en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(major);
}
