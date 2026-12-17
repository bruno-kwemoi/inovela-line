import { headers } from "next/headers";
import Link from "next/link";
import { pickLang } from "@/lib/i18n";
import { loadCatalog, type CatalogItem } from "@/lib/catalog";
import { demoMode, ordersOpen } from "@/lib/stripe";
import { shopCopy } from "@/lib/shop";
import OrderForm from "./OrderForm";
import Shop from "./Shop";

export const dynamic = "force-dynamic";
export const metadata = { title: "InoVela | Order & Contact" };

export default async function OrderPage({ searchParams }: { searchParams: { lang?: string } }) {
  // ?lang= comes from the rich menu link; fall back to the browser language.
  const accept = headers().get("accept-language") ?? "";
  const lang = searchParams.lang ? pickLang(searchParams.lang) : pickLang(accept);
  const t = shopCopy[lang];

  // Before launch (ORDERS_OPEN != "true") the page is the pre-registration / inquiry form.
  if (!ordersOpen()) {
    return (
      <main lang={lang} className="mx-auto max-w-lg px-5 py-8">
        <OrderForm lang={lang} privacyUrl={process.env.PRIVACY_URL} />
      </main>
    );
  }

  let items: CatalogItem[] = [];
  try {
    items = await loadCatalog();
  } catch (e) {
    console.error("catalog load failed", e);
  }

  return (
    <main lang={lang} className="mx-auto max-w-lg px-5 py-8">
      {demoMode() && (
        <p className="mb-5 rounded-lg bg-yellow-100 px-3 py-2 text-center text-xs font-bold">{t.demoBanner}</p>
      )}
      <Shop lang={lang} items={items} />
      <nav className="mt-8 space-y-2 text-center text-sm underline">
        <div>
          <Link href={`/contact?lang=${lang}`}>{t.contact}</Link>
        </div>
        <div>
          <Link href="/legal">{t.legal}</Link>
        </div>
      </nav>
    </main>
  );
}
