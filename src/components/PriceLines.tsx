"use client";

import { useLocale, useTranslations } from "next-intl";
import { formatPrice, type PriceLine } from "@/lib/pricing";
import styles from "./PriceLines.module.css";

export function PriceLines({ lines, total }: { lines: PriceLine[]; total: number }) {
  const t = useTranslations("lines");
  const locale = useLocale();
  return (
    <div className={styles.wrap}>
      <dl className={styles.lines}>
        {lines.map((l) => (
          <div key={l.key} className={styles.row}>
            <dt>{t(l.key)}</dt>
            <dd>{formatPrice(l.amount, locale)}</dd>
          </div>
        ))}
      </dl>
      <div className={styles.total} aria-live="polite">
        <span>{t("total")}</span>
        <strong>{formatPrice(total, locale)}</strong>
      </div>
      <p className={styles.includes}>{t("includes")}</p>
    </div>
  );
}
