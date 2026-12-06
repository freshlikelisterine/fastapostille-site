"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { documentGroups, documents, surcharges } from "@/data/settings";
import { formatPrice } from "@/lib/pricing";
import { whatsappHref } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import w from "@/components/order/OrderWizard.module.css";
import styles from "./Checker.module.css";
import { Arrow } from "@/components/Arrow";

type Step = "act" | "uk" | "forma" | "rezultat";
type Result = "ok" | "cert" | "noUk" | "copy" | "unsure";

export function Checker() {
  const t = useTranslations("checker");
  const o = useTranslations("order");
  const wa = useTranslations("whatsapp");
  const locale = useLocale() as "ro" | "en";
  const [step, setStep] = useState<Step>("act");
  const [slug, setSlug] = useState<string>("");
  const [result, setResult] = useState<Result | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const started = useRef(false);

  const doc = documents.find((d) => d.slug === slug);

  useEffect(() => {
    if (!started.current) {
      started.current = true;
      return;
    }
    headingRef.current?.focus();
  }, [step]);

  function finish(r: Result) {
    setResult(r);
    setStep("rezultat");
  }

  function answerUk(answer: "yes" | "no" | "unsure") {
    if (answer === "no") return finish("noUk");
    if (answer === "unsure") return finish("unsure");
    if (doc?.needsCertification) return finish("cert");
    setStep("forma");
  }

  const heading = (text: string) => (
    <h2 className={w.question} tabIndex={-1} ref={headingRef}>
      {text}
    </h2>
  );

  const back = (to: Step) => (
    <button type="button" className={w.back} onClick={() => setStep(to)}>
      <Arrow back /> {o("back")}
    </button>
  );

  const choice = (label: string, onClick: () => void) => (
    <button type="button" className={styles.choice} onClick={onClick}>
      {label}
      <Arrow />
    </button>
  );

  const docLabel = doc ? doc.name[locale].toLowerCase() : "";

  return (
    <div className={styles.box}>
      {step === "act" && (
        <div className={w.main}>
          {heading(t("q1"))}
          <div className="field">
            <label className="visually-hidden" htmlFor="chk-doc">
              {t("q1")}
            </label>
            <select id="chk-doc" className="select" value={slug} onChange={(e) => setSlug(e.target.value)}>
              <option value="">…</option>
              {documentGroups.map((g) => (
                <optgroup key={g.id} label={g.name[locale]}>
                  {documents
                    .filter((d) => d.group === g.id)
                    .map((d) => (
                      <option key={d.slug} value={d.slug}>
                        {d.name[locale]}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </div>
          <div className={w.actions}>
            <button type="button" className="btn btn-primary" disabled={!slug} onClick={() => setStep("uk")}>
              {o("continue")}
            </button>
            <button type="button" className="btn btn-quiet" onClick={() => finish("unsure")}>
              {o("documentMissing")}
            </button>
          </div>
        </div>
      )}

      {step === "uk" && (
        <div className={w.main}>
          {back("act")}
          {heading(t("q2"))}
          <p className={w.hint}>{t("q2hint")}</p>
          <div className={styles.choices}>
            {choice(t("yes"), () => answerUk("yes"))}
            {choice(t("no"), () => answerUk("no"))}
            {choice(t("unsure"), () => answerUk("unsure"))}
          </div>
        </div>
      )}

      {step === "forma" && (
        <div className={w.main}>
          {back("uk")}
          {heading(t("q3"))}
          <div className={styles.choices}>
            {choice(t("original"), () => finish("ok"))}
            {choice(t("photocopy"), () => finish("copy"))}
            {choice(t("unsure"), () => finish("unsure"))}
          </div>
        </div>
      )}

      {step === "rezultat" && result && (
        <div className={w.main}>
          <span className={`${styles.badge} ${result === "ok" || result === "cert" ? styles.badgeOk : styles.badgeNo}`} aria-hidden="true">
            {result === "ok" || result === "cert" ? "✓" : result === "unsure" ? "?" : "!"}
          </span>
          {heading(
            result === "ok"
              ? t("okTitle", { doc: docLabel })
              : result === "cert"
                ? t("certTitle")
                : result === "noUk"
                  ? t("noUkTitle")
                  : result === "copy"
                    ? t("copyTitle")
                    : t("unsureTitle"),
          )}
          <p className={w.body}>
            {result === "ok"
              ? t("okBody")
              : result === "cert"
                ? t("certBody", { doc: docLabel, price: formatPrice(surcharges.certification, locale) })
                : result === "noUk"
                  ? t("noUkBody")
                  : result === "copy"
                    ? t("copyBody")
                    : t("unsureBody")}
          </p>
          <div className={w.actions}>
            {(result === "ok" || result === "cert") && (
              <Link href={{ pathname: "/comanda", query: { act: slug } }} className="btn btn-primary">
                {t("orderCta")}
              </Link>
            )}
            {(result === "unsure" || result === "copy") && (
              <a className="btn btn-primary" href={whatsappHref(wa("prefill"))} target="_blank" rel="noopener">
                <WhatsAppIcon size={20} />
                {wa("photo")}
              </a>
            )}
            <button
              type="button"
              className="btn btn-quiet"
              onClick={() => {
                setSlug("");
                setResult(null);
                setStep("act");
              }}
            >
              {t("again")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
