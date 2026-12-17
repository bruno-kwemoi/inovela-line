import Link from "next/link";
import { pickLang } from "@/lib/i18n";
import { shopCopy } from "@/lib/shop";

export default function Thanks({ searchParams }: { searchParams: { lang?: string; demo?: string } }) {
  const lang = pickLang(searchParams.lang);
  const t = shopCopy[lang];
  return (
    <main lang={lang} className="mx-auto max-w-lg px-5 py-12">
      <div className="rounded-2xl bg-blush p-8 text-center">
        <h1 className="text-xl font-bold">{t.thanksTitle}</h1>
        <p className="mt-3 text-sm leading-relaxed">{searchParams.demo === "1" ? t.demoThanks : t.thanksBody}</p>
        <Link href={`/order?lang=${lang}`} className="mt-6 inline-block text-sm underline">
          {t.back}
        </Link>
      </div>
    </main>
  );
}
