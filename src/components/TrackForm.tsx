"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import w from "@/components/order/OrderWizard.module.css";

export function TrackForm() {
  const t = useTranslations("track");
  const router = useRouter();
  const [id, setId] = useState("");
  const [email, setEmail] = useState("");

  return (
    <form
      className={w.form}
      onSubmit={(e) => {
        e.preventDefault();
        router.push({ pathname: "/urmareste/[id]", params: { id: id.trim().toUpperCase() || "AP-0042" } });
      }}
    >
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
        <button type="submit" className="btn btn-primary">
          {t("submit")}
        </button>
      </div>
      <p className="hint">{t("demo")}</p>
    </form>
  );
}
