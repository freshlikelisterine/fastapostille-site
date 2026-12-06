"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { documentGroups, documents, returns, speeds, type ReturnId, type SpeedId } from "@/data/settings";
import { orderLines, orderTotal, formatPrice, type OrderItem } from "@/lib/pricing";
import { estimateBackBy, formatDay } from "@/lib/dates";
import { useToday } from "@/lib/useToday";
import { PriceLines } from "./PriceLines";
import styles from "./Calculator.module.css";

export function Calculator({ headingLevel = 2 }: { headingLevel?: 2 | 3 }) {
  const t = useTranslations("calc");
  const locale = useLocale() as "ro" | "en";
  const today = useToday();

  const [docSlug, setDocSlug] = useState("certificat-nastere");
  const [speed, setSpeed] = useState<SpeedId>("standard");
  const [translate, setTranslate] = useState(false);
  const [ret, setRet] = useState<ReturnId>("royalmail");

  const doc = documents.find((d) => d.slug === docSlug)!;
  const item: OrderItem = {
    documentSlug: docSlug,
    countryCode: "RO",
    speed,
    translation: doc.fixedTranslation && translate ? "ro" : "none",
  };
  const lines = orderLines([item], ret);
  const total = orderTotal([item], ret);
  const s = speeds.find((x) => x.id === speed)!;
  const r = returns.find((x) => x.id === ret)!;
  const back = today ? estimateBackBy(today, s.workingDays + (doc.needsCertification ? 1 : 0), r.workingDays) : null;
  const H = `h${headingLevel}` as const;

  return (
    <section className={styles.card} aria-labelledby="calc-title">
      <H id="calc-title" className={styles.title}>
        {t("title")}
      </H>

      <div className="field">
        <label className="label" htmlFor="calc-doc">
          {t("document")}
        </label>
        <select id="calc-doc" className="select" value={docSlug} onChange={(e) => setDocSlug(e.target.value)}>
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
        {doc.needsCertification && <p className={styles.note}>{t("certNote")}</p>}
      </div>

      <fieldset className={styles.fieldset}>
        <legend className="label">{t("speed")}</legend>
        <div className={styles.segment}>
          {speeds.map((sp) => (
            <label key={sp.id} className={styles.segItem}>
              <input type="radio" name="calc-speed" value={sp.id} checked={speed === sp.id} onChange={() => setSpeed(sp.id)} />
              <span>
                {sp.name[locale]}
                <small>{formatPrice(sp.fcdoFee + sp.serviceFee, locale)}</small>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {doc.fixedTranslation && (
        <label className={styles.check}>
          <input type="checkbox" checked={translate} onChange={(e) => setTranslate(e.target.checked)} />
          <span>{t("translation")}</span>
        </label>
      )}

      <div className="field">
        <label className="label" htmlFor="calc-return">
          {t("return")}
        </label>
        <select id="calc-return" className="select" value={ret} onChange={(e) => setRet(e.target.value as ReturnId)}>
          {returns.map((x) => (
            <option key={x.id} value={x.id}>
              {x.name[locale]} · {formatPrice(x.price, locale)}
            </option>
          ))}
        </select>
      </div>

      <PriceLines lines={lines} total={total} />

      <p className={styles.date} aria-live="polite">
        {back ? (
          <>
            <span className={styles.dot} aria-hidden="true" />
            <span>
              <strong>{t(ret === "pickup" ? "collectFrom" : "backBy", { date: formatDay(back, locale) })}</strong>{" "}
              <span className="muted">{t("backByNote")}</span>
            </span>
          </>
        ) : (
          <span>&nbsp;</span>
        )}
      </p>

      <Link
        href={{ pathname: "/comanda", query: { act: docSlug, viteza: speed, traducere: item.translation, retur: ret } }}
        className="btn btn-primary btn-block"
      >
        {t("continue")}
      </Link>
    </section>
  );
}
