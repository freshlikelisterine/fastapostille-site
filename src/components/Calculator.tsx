"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { documentGroups, documents, returns, speeds, surcharges, type ReturnId, type SpeedId } from "@/data/settings";
import { orderLines, orderTotal, formatPrice, startingPrice, type OrderItem } from "@/lib/pricing";
import { estimateBackBy, formatDay } from "@/lib/dates";
import { useToday } from "@/lib/useToday";
import styles from "./Calculator.module.css";

const MAX_COPIES = 10;

function Chevron() {
  return (
    <svg className={styles.chevron} width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M3 4.5l3 3 3-3" />
    </svg>
  );
}

export function Calculator({ headingLevel = 2 }: { headingLevel?: 2 | 3 }) {
  const t = useTranslations("calc");
  const tl = useTranslations("lines");
  const locale = useLocale() as "ro" | "en";
  const today = useToday();

  const [docSlug, setDocSlug] = useState("certificat-nastere");
  const [speed, setSpeed] = useState<SpeedId>("standard");
  const [ret, setRet] = useState<ReturnId>("royalmail");
  const [copies, setCopies] = useState(1);

  const doc = documents.find((d) => d.slug === docSlug)!;
  const item: OrderItem = { documentSlug: docSlug, countryCode: "RO", speed, translation: "none" };
  const items = Array.from({ length: copies }, () => item);
  const lines = orderLines(items, ret);
  const total = orderTotal(items, ret);
  const s = speeds.find((x) => x.id === speed)!;
  const r = returns.find((x) => x.id === ret)!;
  const back = today ? estimateBackBy(today, s.workingDays + (doc.needsCertification ? 1 : 0), r.workingDays) : null;
  const price = (n: number) => formatPrice(n, locale, { short: true });
  const H = `h${headingLevel}` as const;

  return (
    <section id="price" className={styles.card} aria-labelledby="calc-title">
      <H id="calc-title" className={styles.title}>
        {t("title")}
      </H>

      <div className={styles.rows}>
        <label className={styles.row}>
          <span className={styles.rowLabel}>{t("document")}</span>
          <select className={styles.rowSelect} value={docSlug} onChange={(e) => setDocSlug(e.target.value)}>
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
          <Chevron />
        </label>

        <label className={styles.row}>
          <span className={styles.rowLabel}>{t("return")}</span>
          <select className={styles.rowSelect} value={ret} onChange={(e) => setRet(e.target.value as ReturnId)}>
            {returns.map((x) => (
              <option key={x.id} value={x.id}>
                {x.shortName[locale]} · {x.byZone ? t("fromPrice", { price: price(x.price) }) : x.price ? price(x.price) : t("free")}
              </option>
            ))}
          </select>
          <Chevron />
        </label>

        <div className={styles.row}>
          <span className={styles.rowLabel} id="calc-copies">
            {t("copies")}
          </span>
          <div className={styles.stepper} role="group" aria-labelledby="calc-copies">
            <button type="button" aria-label={t("fewer")} disabled={copies <= 1} onClick={() => setCopies((n) => Math.max(1, n - 1))}>
              −
            </button>
            <output aria-live="polite">{copies}</output>
            <button type="button" aria-label={t("more")} disabled={copies >= MAX_COPIES} onClick={() => setCopies((n) => Math.min(MAX_COPIES, n + 1))}>
              +
            </button>
          </div>
        </div>
      </div>

      <fieldset className={styles.fieldset}>
        <legend className={styles.srOnly}>{t("speed")}</legend>
        <div className={styles.segment}>
          {speeds.map((sp) => (
            <label key={sp.id} className={styles.segItem}>
              <input type="radio" name="calc-speed" value={sp.id} checked={speed === sp.id} onChange={() => setSpeed(sp.id)} />
              <span>
                {sp.name[locale]}
                <small>
                  {price(startingPrice(sp))} · {sp.shortNote[locale]}
                </small>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {doc.needsCertification && <p className={styles.note}>{t("certNote", { price: price(surcharges.certification) })}</p>}

      <details className={styles.details}>
        <summary className={styles.summary}>
          <span className={styles.totalLabel}>
            <span>{t("total")}</span>
            <span className={styles.more}>
              {t("breakdown")} <Chevron />
            </span>
          </span>
          <strong className={styles.total} aria-live="polite">
            {formatPrice(total, locale)}
          </strong>
        </summary>
        <dl className={styles.lines}>
          {lines.map((l) => (
            <div key={l.key}>
              <dt>
                {tl(l.key)}
                {copies > 1 && l.key !== "return" ? ` × ${copies}` : ""}
              </dt>
              <dd>{formatPrice(l.amount, locale)}</dd>
            </div>
          ))}
        </dl>
        <p className={styles.includes}>{t("includes")}</p>
      </details>

      <Link
        href={{ pathname: "/comanda", query: { act: docSlug, viteza: speed, retur: ret, ...(copies > 1 ? { nr: copies } : {}) } }}
        className={`btn btn-primary btn-block ${styles.cta}`}
      >
        <span>{t("continue")}</span>
        <small aria-live="polite">
          {back ? t(ret === "pickup" ? "collectFrom" : "backBy", { date: formatDay(back, locale) }) : " "}
        </small>
      </Link>
    </section>
  );
}
