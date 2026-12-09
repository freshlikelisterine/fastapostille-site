import { getFormatter, getTranslations } from "next-intl/server";
import head from "@/app/[locale]/page-head.module.css";
import styles from "./LegalPage.module.css";

export type LegalKind = "terms" | "privacy" | "cookies";

// draft date until the client signs off the texts
const UPDATED = new Date("2026-12-09");

/** one section: a heading, one or more paragraphs, an optional anchor id for links like /terms#refunds */
type Section = { id?: string; h: string; p: string | string[] };

export async function legalTitle(locale: string, kind: LegalKind) {
  const t = await getTranslations({ locale, namespace: `legal.${kind}` });
  return t("title");
}

export async function LegalPage({ kind }: { kind: LegalKind }) {
  const t = await getTranslations("legal");
  const format = await getFormatter();
  const sections = t.raw(`${kind}.sections`) as Section[];

  return (
    <section className={head.page}>
      <div className={`wrap ${head.narrow}`}>
        <div className={head.head}>
          <h1>{t(`${kind}.title`)}</h1>
          <p className="lead">{t(`${kind}.lead`)}</p>
          <p className={styles.meta}>
            {t("updated", { date: format.dateTime(UPDATED, { day: "numeric", month: "long", year: "numeric" }) })}
          </p>
        </div>
        <p className={styles.draft}>{t("draft")}</p>
        <div className={styles.body}>
          {sections.map((s) => (
            <section key={s.h} id={s.id}>
              <h2>{s.h}</h2>
              {(Array.isArray(s.p) ? s.p : [s.p]).map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
