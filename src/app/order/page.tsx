import OrderForm from "./OrderForm";

export const metadata = { title: "InoVela | ご注文・お問い合わせ" };

export default function OrderPage({ searchParams }: { searchParams: { lang?: string } }) {
  // Clinics are in Japan: Japanese unless the rich menu explicitly asks for English (?lang=en).
  const lang = searchParams.lang === "en" ? "en" : "ja";
  return (
    <main lang={lang} className="mx-auto max-w-lg px-5 py-8">
      <OrderForm lang={lang} privacyUrl={process.env.PRIVACY_URL} />
    </main>
  );
}
