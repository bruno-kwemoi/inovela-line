"use client";

import { useState } from "react";
import type { Lang } from "@/lib/i18n";
import { formatPrice } from "@/lib/money";
import {
  isPlan,
  orderCopy,
  PLANS,
  REQUEST_KINDS,
  TIMINGS,
  type FieldErrors,
  type RequestKind,
} from "@/lib/order-form";

const input =
  "w-full rounded-lg border border-burgundy/30 bg-white px-3 py-3 text-base outline-none focus:border-burgundy focus:ring-2 focus:ring-burgundy/20";
const bad = "!border-red-500";

export default function OrderForm({ lang, privacyUrl }: { lang: Lang; privacyUrl?: string }) {
  const t = orderCopy[lang];
  const [kind, setKind] = useState<RequestKind>("sample");
  const [qty, setQty] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [errors, setErrors] = useState<FieldErrors>({});

  const plan = isPlan(kind) ? PLANS[kind] : null;
  const qtyNum = Number(qty);
  const subtotal = plan && Number.isInteger(qtyNum) && qtyNum > 0 ? qtyNum * plan.unitExcl : 0;
  const needsAddress = kind !== "consult";

  function pick(k: RequestKind) {
    setKind(k);
    if (isPlan(k)) setQty(String(PLANS[k].moq));
    else setQty("");
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "");
    const payload = {
      kind,
      qty: plan ? qtyNum : 0,
      clinic: get("clinic"),
      name: get("name"),
      role: get("role"),
      email: get("email"),
      phone: get("phone"),
      zip: get("zip"),
      address: get("address"),
      timing: get("timing"),
      promo: f.get("promo") === "on",
      message: get("message"),
      consent: f.get("consent") === "on",
      website: get("website"),
      lang,
    };
    setStatus("sending");
    setErrors({});
    try {
      const res = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) return setStatus("done");
      if (res.status === 400) setErrors(((await res.json()) as { errors: FieldErrors }).errors);
      setStatus("error");
    } catch {
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div className="rounded-2xl bg-blush p-8 text-center">
        <h1 className="text-xl font-bold">{t.doneTitle}</h1>
        <p className="mt-3 text-sm leading-relaxed">{t.doneBody}</p>
      </div>
    );
  }

  const field = (label: string, required: boolean) => (
    <span className="mb-1 block text-sm font-medium">
      {label}
      {required ? " *" : ""}
    </span>
  );

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <header>
        <h1 className="text-2xl font-bold text-burgundy">{t.title}</h1>
        <p className="mt-1 text-xs font-bold">{t.clinicOnly}</p>
        <p className="mt-2 text-sm leading-relaxed">{t.lead}</p>
        <p className="mt-2 text-xs opacity-80">{t.product}</p>
      </header>

      <fieldset className="space-y-2">
        <legend className="mb-1 text-sm font-medium">{t.kind}</legend>
        {REQUEST_KINDS.map((k) => (
          <label
            key={k}
            className={`block cursor-pointer rounded-xl border-2 bg-white p-3 ${
              kind === k ? "border-burgundy" : "border-transparent"
            }`}
          >
            <span className="flex items-start gap-2">
              <input
                type="radio"
                name="kind"
                checked={kind === k}
                onChange={() => pick(k)}
                className="mt-1 h-4 w-4"
              />
              <span>
                <span className="block text-sm font-bold">{t.kinds[k]}</span>
                {isPlan(k) && (
                  <span className="mt-0.5 block text-xs">
                    {t.planLine(
                      formatPrice(PLANS[k].unitExcl, "jpy", lang),
                      formatPrice(PLANS[k].unitIncl, "jpy", lang),
                      PLANS[k].moq
                    )}
                  </span>
                )}
              </span>
            </span>
          </label>
        ))}
      </fieldset>

      {plan && (
        <div className="rounded-xl bg-blush p-4">
          <label className="block">
            {field(t.qty, true)}
            <input
              inputMode="numeric"
              value={qty}
              onChange={(e) => setQty(e.target.value.replace(/\D/g, ""))}
              className={`${input} ${errors.qty ? bad : ""}`}
            />
          </label>
          <p className={`mt-1 text-xs ${errors.qty ? "text-red-600" : ""}`}>{t.qtyMin(plan.moq)}</p>
          <p className="mt-3 flex items-baseline justify-between text-sm">
            <span>{t.subtotal}</span>
            <span className="text-lg font-bold">{formatPrice(subtotal, "jpy", lang)}</span>
          </p>
          <p className="mt-1 text-xs">{t.taxNote}</p>
        </div>
      )}

      <label className="block">
        {field(t.clinic, true)}
        <input name="clinic" autoComplete="organization" className={`${input} ${errors.clinic ? bad : ""}`} />
      </label>
      <label className="block">
        {field(t.name, true)}
        <input name="name" autoComplete="name" className={`${input} ${errors.name ? bad : ""}`} />
      </label>
      <label className="block">
        {field(t.role, false)}
        <input name="role" autoComplete="organization-title" className={input} />
      </label>
      <label className="block">
        {field(t.email, true)}
        <input name="email" type="email" autoComplete="email" className={`${input} ${errors.email ? bad : ""}`} />
      </label>
      <label className="block">
        {field(t.phone, true)}
        <input name="phone" type="tel" autoComplete="tel" className={`${input} ${errors.phone ? bad : ""}`} />
      </label>

      <div className="grid grid-cols-3 gap-3">
        <label className="col-span-1 block">
          {field(t.zip, needsAddress)}
          <input name="zip" autoComplete="postal-code" className={`${input} ${errors.zip ? bad : ""}`} />
        </label>
        <label className="col-span-2 block">
          {field(t.address, needsAddress)}
          <input
            name="address"
            autoComplete="street-address"
            className={`${input} ${errors.address ? bad : ""}`}
          />
        </label>
      </div>

      <label className="block">
        {field(t.timing, false)}
        <select name="timing" defaultValue="april" className={input}>
          {TIMINGS.map((k) => (
            <option key={k} value={k}>
              {t.timings[k]}
            </option>
          ))}
        </select>
      </label>

      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="promo" defaultChecked className="mt-1 h-4 w-4" />
        <span>{t.promo}</span>
      </label>

      <label className="block">
        {field(t.message, false)}
        <textarea name="message" rows={4} className={input} />
      </label>

      {/* honeypot: hidden from people, bots fill it */}
      <input
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
      />

      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="consent" className="mt-1 h-4 w-4" />
        <span className={errors.consent ? "text-red-600" : ""}>
          {t.consent}
          {privacyUrl && (
            <>
              {" "}
              (
              <a href={privacyUrl} target="_blank" rel="noopener noreferrer" className="underline">
                {t.privacy}
              </a>
              )
            </>
          )}
        </span>
      </label>

      {Object.keys(errors).length > 0 && <p className="text-sm text-red-600">{t.required}</p>}
      {status === "error" && Object.keys(errors).length === 0 && (
        <p className="text-sm text-red-600">{t.error}</p>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="w-full rounded-full bg-burgundy py-3.5 text-base font-bold text-white disabled:opacity-60"
      >
        {status === "sending" ? t.sending : t.submit}
      </button>
    </form>
  );
}
