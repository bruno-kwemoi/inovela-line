import type Stripe from "stripe";
import type { Lang } from "./i18n";
import { demoMode, stripe } from "./stripe";

// Products are managed in the Stripe Dashboard. A product shows up in the shop when its metadata has
//   channel = inovela
// Optional metadata: name_ja, name_en, desc_ja, desc_en, max_qty (default 10), sort (number, ascending).
export type CatalogItem = {
  priceId: string;
  currency: string;
  unitAmount: number;
  maxQty: number;
  name: Record<Lang, string>;
  description: Record<Lang, string>;
  image?: string;
};

// Placeholder products for DEMO_MODE only (clearly marked; prices are not real).
const DEMO_ITEMS: CatalogItem[] = [
  {
    priceId: "demo_single",
    currency: "jpy",
    unitAmount: 1000,
    maxQty: 10,
    name: { ja: "InoVela 単品［仮］", en: "InoVela single [placeholder]" },
    description: { ja: "商品説明（仮）。正式な内容に差し替えます。", en: "Placeholder description. To be replaced." },
  },
  {
    priceId: "demo_set",
    currency: "jpy",
    unitAmount: 2500,
    maxQty: 10,
    name: { ja: "InoVela お得なセット［仮］", en: "InoVela set [placeholder]" },
    description: { ja: "商品説明（仮）。正式な内容に差し替えます。", en: "Placeholder description. To be replaced." },
  },
];

let cache: { at: number; items: CatalogItem[] } | undefined;
const TTL_MS = 60_000;

export async function loadCatalog(): Promise<CatalogItem[]> {
  if (demoMode()) return DEMO_ITEMS;
  if (cache && Date.now() - cache.at < TTL_MS) return cache.items;

  const res = await stripe().prices.list({
    active: true,
    type: "one_time",
    limit: 100,
    expand: ["data.product"],
  });

  const rows: { sort: number; item: CatalogItem }[] = [];
  for (const price of res.data) {
    const p = price.product as Stripe.Product | Stripe.DeletedProduct;
    if (typeof p === "string" || p.deleted || !p.active) continue;
    if (p.metadata.channel !== "inovela" || price.unit_amount == null) continue;
    const m = p.metadata;
    rows.push({
      sort: Number(m.sort ?? 0) || 0,
      item: {
        priceId: price.id,
        currency: price.currency,
        unitAmount: price.unit_amount,
        maxQty: Math.min(Math.max(parseInt(m.max_qty ?? "10", 10) || 10, 1), 99),
        name: { ja: m.name_ja || p.name, en: m.name_en || p.name },
        description: { ja: m.desc_ja || p.description || "", en: m.desc_en || p.description || "" },
        image: p.images[0],
      },
    });
  }
  const items = rows.sort((a, b) => a.sort - b.sort).map((r) => r.item);
  cache = { at: Date.now(), items };
  return items;
}
