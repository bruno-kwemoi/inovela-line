import { legalRows } from "@/lib/legal";

export const dynamic = "force-dynamic";
export const metadata = { title: "特定商取引法に基づく表記 | InoVela" };

export default function Legal() {
  return (
    <main className="mx-auto max-w-2xl px-5 py-8">
      <h1 className="text-xl font-bold text-burgundy">特定商取引法に基づく表記</h1>
      <p className="text-sm">Notation based on the Act on Specified Commercial Transactions</p>
      <dl className="mt-6 divide-y divide-burgundy/20 rounded-2xl bg-white text-sm">
        {legalRows().map((r) => (
          <div key={r.ja} className="grid gap-1 p-4 sm:grid-cols-3">
            <dt className="font-bold">
              {r.ja}
              <span className="block text-xs font-normal opacity-70">{r.en}</span>
            </dt>
            <dd className="whitespace-pre-line sm:col-span-2">{r.value}</dd>
          </div>
        ))}
      </dl>
    </main>
  );
}
