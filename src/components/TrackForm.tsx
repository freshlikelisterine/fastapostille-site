"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import w from "@/components/order/OrderWizard.module.css";

export function TrackForm() {
  const t = useTranslations("track");
  const locale = useLocale();
  const [id, setId] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<"notFound" | "lookupError" | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      // static preview: only the demo order exists
      if (id.trim().toUpperCase() === "AP-0042") return window.location.assign(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/${locale}/urmareste/AP-0042/`);
      if (process.env.NEXT_PUBLIC_BASE_PATH !== undefined) return (setError("notFound"), setBusy(false));
      const res = await fetch("/api/track", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ number: id, email, locale }),
      });
      const data = (await res.json().catch(() => ({}))) as { url?: string };
      if (res.ok && data.url) return window.location.assign(data.url);
      setError(res.status === 404 ? "notFound" : "lookupError");
    } catch {
      setError("lookupError");
    }
    setBusy(false);
  }

  return (
    <form className={w.form} onSubmit={onSubmit} noValidate>
      {error && (
        <div className={w.errorSummary} role="alert">
          <p>{t(error)}</p>
        </div>
      )}
      <div className="field">
        <label className="label" htmlFor="t-id">
          {t("number")}
        </label>
        <p className="hint" id="t-id-hint">
          {t("numberHint")}
        </p>
        <input id="t-id" className="input" value={id} onChange={(e) => setId(e.target.value)} aria-describedby="t-id-hint" autoComplete="off" />
      </div>
      <div className="field">
        <label className="label" htmlFor="t-email">
          {t("email")}
        </label>
        <input id="t-email" className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div>
        <button type="submit" className="btn btn-primary" disabled={busy} aria-busy={busy}>
          {t("submit")}
        </button>
      </div>
      <p className="hint">{t("demo")}</p>
    </form>
  );
}
