"use client";

import { useState } from "react";
import type { Lang } from "@/lib/i18n";
import { INQUIRY_TYPES, orderCopy, type FieldErrors, type InquiryType } from "@/lib/order-form";

const input =
  "w-full rounded-lg border border-burgundy/30 bg-white px-3 py-3 text-base outline-none focus:border-burgundy focus:ring-2 focus:ring-burgundy/20";
const bad = "border-red-500";

export default function OrderForm({ lang, privacyUrl }: { lang: Lang; privacyUrl?: string }) {
  const t = orderCopy[lang];
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [errors, setErrors] = useState<FieldErrors>({});

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const payload = {
      type: f.get("type") as InquiryType,
      name: f.get("name"),
      org: f.get("org"),
      email: f.get("email"),
      phone: f.get("phone"),
      message: f.get("message"),
      consent: f.get("consent") === "on",
      website: f.get("website"),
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
        <p className="mt-3">{t.doneBody}</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <header>
        <h1 className="text-2xl font-bold text-burgundy">{t.title}</h1>
        <p className="mt-2 text-sm leading-relaxed">{t.lead}</p>
      </header>

      <label className="block">
        <span className="mb-1 block text-sm font-medium">{t.type}</span>
        <select name="type" defaultValue="sample" className={input}>
          {INQUIRY_TYPES.map((k) => (
            <option key={k} value={k}>
              {t.types[k]}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="mb-1 block text-sm font-medium">{t.name} *</span>
        <input name="name" autoComplete="name" className={`${input} ${errors.name ? bad : ""}`} />
      </label>

      <label className="block">
        <span className="mb-1 block text-sm font-medium">{t.org}</span>
        <input name="org" autoComplete="organization" className={input} />
      </label>

      <label className="block">
        <span className="mb-1 block text-sm font-medium">{t.email} *</span>
        <input
          name="email"
          type="email"
          autoComplete="email"
          className={`${input} ${errors.email ? bad : ""}`}
        />
      </label>

      <label className="block">
        <span className="mb-1 block text-sm font-medium">{t.phone}</span>
        <input name="phone" type="tel" autoComplete="tel" className={input} />
      </label>

      <label className="block">
        <span className="mb-1 block text-sm font-medium">{t.message}</span>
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
