"use client";

import { useMemo, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { formatPrice } from "@/lib/money";
import { shopCopy } from "@/lib/shop";
import type { CatalogItem } from "@/lib/catalog";

export default function Shop({ lang, items }: { lang: Lang; items: CatalogItem[] }) {
  const t = shopCopy[lang];
  const [qty, setQty] = useState<Record<string, number>>({});
  const [state, setState] = useState<"idle" | "busy" | "error">("idle");
  const [empty, setEmpty] = useState(false);

  const total = useMemo(
    () => items.reduce((sum, i) => sum + i.unitAmount * (qty[i.priceId] ?? 0), 0),
    [items, qty]
  );
  const currency = items[0]?.currency ?? "jpy";

  async function checkout() {
    const chosen = items
      .filter((i) => (qty[i.priceId] ?? 0) > 0)
      .map((i) => ({ priceId: i.priceId, qty: qty[i.priceId] }));
    if (!chosen.length) return setEmpty(true);
    setEmpty(false);
    setState("busy");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lang, items: chosen }),
      });
      const data = (await res.json()) as { url?: string };
      if (res.ok && data.url) {
        window.location.href = data.url;
        return;
      }
    } catch {
      /* fall through */
    }
    setState("error");
  }

  if (!items.length) return <p className="py-10 text-center">{t.noItems}</p>;

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold text-burgundy">{t.title}</h1>
        <p className="mt-2 text-sm leading-relaxed">{t.lead}</p>
      </header>

      <ul className="space-y-4">
        {items.map((i) => (
          <li key={i.priceId} className="flex gap-4 rounded-2xl bg-white p-4 shadow-sm">
            {i.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={i.image} alt="" className="h-20 w-20 rounded-lg object-cover" />
            )}
            <div className="flex-1">
              <p className="font-bold">{i.name[lang]}</p>
              {i.description[lang] && <p className="mt-1 text-xs leading-relaxed">{i.description[lang]}</p>}
              <p className="mt-2 text-lg font-bold text-burgundy">
                {formatPrice(i.unitAmount, i.currency, lang)}
              </p>
              <label className="mt-2 flex items-center gap-2 text-sm">
                {t.qty}
                <select
                  value={qty[i.priceId] ?? 0}
                  onChange={(e) => setQty({ ...qty, [i.priceId]: Number(e.target.value) })}
                  className="rounded-lg border border-burgundy/30 bg-white px-2 py-2"
                >
                  {Array.from({ length: i.maxQty + 1 }, (_, n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </li>
        ))}
      </ul>

      <div className="flex items-center justify-between rounded-2xl bg-blush px-4 py-3">
        <span className="text-sm">{t.total}</span>
        <span className="text-xl font-bold">{formatPrice(total, currency, lang)}</span>
      </div>

      {empty && <p className="text-sm text-red-600">{t.empty}</p>}
      {state === "error" && <p className="text-sm text-red-600">{t.error}</p>}

      <button
        onClick={checkout}
        disabled={state === "busy"}
        className="w-full rounded-full bg-burgundy py-3.5 text-base font-bold text-white disabled:opacity-60"
      >
        {state === "busy" ? t.redirecting : t.checkout}
      </button>
    </div>
  );
}
