import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { dhlZoneNames, dhlZonePrices, professional, returns, speeds, surcharges, type DhlZone } from "@/data/settings";
import { formatPrice, startingPrice } from "@/lib/pricing";
import { telHref } from "@/lib/whatsapp";
import { Calculator } from "@/components/Calculator";
import home from "../home.module.css";
import head from "../page-head.module.css";
import styles from "./prices.module.css";

// sheets under the top one, each peeking 4px lower and a little narrower
function pile(extra: number) {
  const layers: string[] = [];
  for (let i = 1; i <= extra; i++) {
    const y = i * 4;
    const spread = -i * 1.5;
    layers.push(`0 ${y}px 0 ${spread}px #fff`, `0 ${y + 1}px 0 ${spread}px #cfc9cd`);
  }
  return layers.length ? layers.join(", ") : undefined;
}

export async function generateMetadata({ params }: PageProps<"/[locale]/prices">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pricesPage" });
  return { title: t("metaTitle") };
}

const zoneOrder: DhlZone[] = ["eu", "europe", "americas", "world", "special"];

export default async function PricesPage({ params }: PageProps<"/[locale]/prices">) {
  const { locale: l } = await params;
  const locale = l as "ro" | "en";
  setRequestLocale(locale);
  const t = await getTranslations("pricesPage");
  const h = await getTranslations("home");
  const tl = await getTranslations("lines");
  const tc = await getTranslations("calc");
  const std = speeds[0];
  const stdTotal = startingPrice(std);
  const fcdoPct = Math.round((std.fcdoFee / stdTotal) * 100);
  const nextDay = speeds.find((s) => s.orderTotals?.length);
  const ukReturns = returns.filter((r) => r.region === "uk");
  const rmIntl = returns.find((r) => r.id === "rmintl");
  const pickup = returns.find((r) => r.region === "pickup");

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
                  {formatPrice(startingPrice(s), locale)}
                  <span> {s.orderTotals ? t("firstDocument") : h("perDocument")}</span>
                </p>
                <p className="muted">{s.note[locale]}</p>
                <dl className={styles.mini}>
                  <div>
                    <dt>{tl("fcdo")}</dt>
                    <dd>{formatPrice(s.fcdoFee, locale)}</dd>
                  </div>
                  <div>
                    <dt>{tl("service")}</dt>
                    <dd>{formatPrice(startingPrice(s) - s.fcdoFee, locale)}</dd>
                  </div>
                </dl>
                <Link href={{ pathname: "/order", query: { speed: s.id } }} className="btn btn-primary">
                  {h("ctaOrder")}
                </Link>
              </div>
            ))}
            <div className={`${home.priceCard} ${home.priceCardQuiet}`}>
              <h2 className={styles.cardTitle}>{h("sameDay")}</h2>
              <p className="muted">{h("sameDayBody")}</p>
              <a className="btn btn-secondary" href={telHref()}>
                {h("sameDayCta")}
              </a>
            </div>
          </div>
        </div>
      </section>

      {nextDay?.orderTotals && (
        <section className="section band">
          <div className="wrap">
            <h2>{t("tiersTitle")}</h2>
            <p className="muted" style={{ marginTop: 12, maxWidth: "40rem" }}>
              {t("tiersBody")}
            </p>
            {/* each tier is drawn as a sheet of paper; the pile behind it grows with the count */}
            <dl className={styles.tiers}>
              {nextDay.orderTotals.map((total, i) => (
                <div key={i} className={styles.sheet} style={{ boxShadow: pile(i) }}>
                  <dt>{t("tiersCount", { n: i + 1 })}</dt>
                  <dd>
                    <span className={styles.sheetPrice}>{formatPrice(total, locale)}</span>
                    <span className={styles.sheetEach}>
                      {t("tiersEach", { price: formatPrice(Math.round((total / (i + 1)) * 100) / 100, locale) })}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
            {nextDay.eachAfter && (
              <p className={styles.tiersAfter}>
                {t("tiersAfter", { n: nextDay.orderTotals.length })}: <strong>+ {formatPrice(nextDay.eachAfter, locale)}</strong>
              </p>
            )}
          </div>
        </section>
      )}

      <section className="section">
        <div className={`wrap ${styles.split}`}>
          <div>
            <h2>{t("whereTitle")}</h2>
            <p className="muted" style={{ marginTop: 12 }}>
              {t("whereBody")}
            </p>
          </div>
          <div>
            <div className={styles.bar} role="img" aria-label={`${tl("fcdo")} ${formatPrice(std.fcdoFee, locale)}, ${tl("service")} ${formatPrice(stdTotal - std.fcdoFee, locale)}`}>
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
                <dd>{formatPrice(stdTotal - std.fcdoFee, locale)}</dd>
              </div>
              <div className={styles.legendTotal}>
                <dt>{tl("total")}</dt>
                <dd>{formatPrice(stdTotal, locale)}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="section band">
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
                <tr>
                  <th scope="row">
                    {t("extrasDropOff")}
                    <span>{t("extrasDropOffNote")}</span>
                  </th>
                  <td>{tc("free")}</td>
                </tr>
              </tbody>
            </table>
            <h2 className={styles.tableTitle} style={{ marginTop: 40 }}>
              {t("businessTitle")}
            </h2>
            <p className="muted">
              {t("businessBody", { fee: formatPrice(professional.fee, locale), n: professional.perDocuments })}{" "}
              <Link href="/business" className="text-link">
                {t("businessLink")}
              </Link>
            </p>
          </div>
          <div>
            <h2 className={styles.tableTitle}>{t("returnsTitle")}</h2>
            <table className={styles.table}>
              <caption className={styles.caption}>{t("returnsUk")}</caption>
              <tbody>
                {ukReturns.map((r) => (
                  <tr key={r.id}>
                    <th scope="row">
                      {r.name[locale]}
                      <span>{r.note[locale]}</span>
                    </th>
                    <td>{formatPrice(r.price, locale)}</td>
                  </tr>
                ))}
                {pickup && (
                  <tr>
                    <th scope="row">
                      {pickup.name[locale]}
                      <span>{pickup.note[locale]}</span>
                    </th>
                    <td>{tc("free")}</td>
                  </tr>
                )}
              </tbody>
            </table>
            <table className={styles.table}>
              <caption className={styles.caption}>{t("returnsAbroad")}</caption>
              <tbody>
                {rmIntl && (
                  <tr>
                    <th scope="row">
                      {rmIntl.name[locale]}
                      <span>{rmIntl.note[locale]}</span>
                    </th>
                    <td>{formatPrice(rmIntl.price, locale)}</td>
                  </tr>
                )}
                {zoneOrder.map((z) => (
                  <tr key={z}>
                    <th scope="row">
                      DHL Express
                      <span>{dhlZoneNames[z][locale]}</span>
                    </th>
                    <td>{formatPrice(dhlZonePrices[z], locale)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section">
        <div className={`wrap ${styles.split}`}>
          <div>
            <h2>{t("refundTitle")}</h2>
            <p className="muted" style={{ marginTop: 12 }}>
              {t("refundBody")}
            </p>
            <p style={{ marginTop: 12 }}>
              <Link href="/terms" className="text-link">
                {t("refundLink")}
              </Link>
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
