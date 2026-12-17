import { headers } from "next/headers";
import { pickLang } from "@/lib/i18n";
import OrderForm from "../order/OrderForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "InoVela | Contact" };

export default function ContactPage({ searchParams }: { searchParams: { lang?: string } }) {
  const accept = headers().get("accept-language") ?? "";
  const lang = searchParams.lang ? pickLang(searchParams.lang) : pickLang(accept);
  return (
    <main lang={lang} className="mx-auto max-w-lg px-5 py-8">
      <OrderForm lang={lang} privacyUrl={process.env.PRIVACY_URL} />
    </main>
  );
}
