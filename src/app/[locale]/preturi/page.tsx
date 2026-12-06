import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { returns, speeds, surcharges } from "@/data/settings";
import { formatPrice } from "@/lib/pricing";
import { Calculator } from "@/components/Calculator";
import home from "../home.module.css";
import head from "../page-head.module.css";
import styles from "./prices.module.css";

export async function generateMetadata({ params }: PageProps<"/[locale]/preturi">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pricesPage" });
  return { title: t("metaTitle") };
}

export default async function PricesPage({ params }: PageProps<"/[locale]/preturi">) {
  const { locale: l } = await params;
  const locale = l as "ro" | "en";
  setRequestLocale(locale);
  const t = await getTranslations("pricesPage");
  const h = await getTranslations("home");
  const tl = await getTranslations("lines");
  const std = speeds[0];
  const stdTotal = std.fcdoFee + std.serviceFee;
  const fcdoPct = Math.round((std.fcdoFee / stdTotal) * 100);

  return (
    <>
      <section className={head.page} style={{ minHeight: 0 }}>
        <div className="wrap">
          <div className={head.head}>
            <h1>{t("title")}</h1>
            <p className="lead">{t("lead")}</p>
          </div>
          <div className={home.priceCards}>
            {speeds.map((s) => (
              <div key={s.id} className={`${home.priceCard} ${styles.card}`}>
                <h2 className={styles.cardTitle}>{s.name[locale]}</h2>
                <p className={home.price}>
                  {formatPrice(s.fcdoFee + s.serviceFee, locale)}
                  <span> {h("perDocument")}</span>
                </p>
                <p className="muted">{s.note[locale]}</p>
                <dl className={styles.mini}>
                  <div>
                    <dt>{tl("fcdo")}</dt>
                    <dd>{formatPrice(s.fcdoFee, locale)}</dd>
                  </div>
                  <div>
                    <dt>{tl("service")}</dt>
                    <dd>{formatPrice(s.serviceFee, locale)}</dd>
                  </div>
                </dl>
                <Link href={{ pathname: "/comanda", query: { viteza: s.id } }} className="btn btn-primary">
                  {h("ctaOrder")}
                </Link>
              </div>
            ))}
            <div className={`${home.priceCard} ${home.priceCardQuiet}`}>
              <h2 className={styles.cardTitle}>{h("sameDay")}</h2>
              <p className="muted">{h("sameDayBody")}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section band">
        <div className={`wrap ${styles.split}`}>
          <div>
            <h2>{t("whereTitle")}</h2>
            <p className="muted" style={{ marginTop: 12 }}>
              {t("whereBody")}
            </p>
          </div>
          <div>
            <div className={styles.bar} role="img" aria-label={`${tl("fcdo")} ${formatPrice(std.fcdoFee, locale)}, ${tl("service")} ${formatPrice(std.serviceFee, locale)}`}>
              <span style={{ width: `${fcdoPct}%` }} className={styles.barFcdo} />
              <span style={{ width: `${100 - fcdoPct}%` }} className={styles.barUs} />
            </div>
            <dl className={styles.legend}>
              <div>
                <dt>
                  <span className={styles.swFcdo} /> {tl("fcdo")}
                </dt>
                <dd>{formatPrice(std.fcdoFee, locale)}</dd>
              </div>
              <div>
                <dt>
                  <span className={styles.swUs} /> {tl("service")}
                </dt>
                <dd>{formatPrice(std.serviceFee, locale)}</dd>
              </div>
              <div className={styles.legendTotal}>
                <dt>{tl("total")}</dt>
                <dd>{formatPrice(stdTotal, locale)}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="section">
        <div className={`wrap ${styles.tables}`}>
          <div>
            <h2 className={styles.tableTitle}>{t("extrasTitle")}</h2>
            <table className={styles.table}>
              <tbody>
                <tr>
                  <th scope="row">
                    {t("extrasCert")}
                    <span>{t("extrasCertNote")}</span>
                  </th>
                  <td>+ {formatPrice(surcharges.certification, locale)}</td>
                </tr>
                <tr>
                  <th scope="row">
                    {t("extrasTranslation")}
                    <span>{t("extrasTranslationNote")}</span>
                  </th>
                  <td>+ {formatPrice(surcharges.translation, locale)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div>
            <h2 className={styles.tableTitle}>{t("returnsTitle")}</h2>
            <table className={styles.table}>
              <tbody>
                {returns.map((r) => (
                  <tr key={r.id}>
                    <th scope="row">
                      {r.name[locale]}
                      <span>{r.note[locale]}</span>
                    </th>
                    <td>{formatPrice(r.price, locale)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section band">
        <div className={`wrap ${styles.split}`}>
          <div>
            <h2>{t("refundTitle")}</h2>
            <p className="muted" style={{ marginTop: 12 }}>
              {t("refundBody")}
            </p>
          </div>
          <div>
            <Calculator />
          </div>
        </div>
      </section>
    </>
  );
}
