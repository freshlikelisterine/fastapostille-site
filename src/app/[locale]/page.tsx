import Image from "next/image";
import { asset } from "@/lib/asset";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { contact, documents, speeds, surcharges } from "@/data/settings";
import { formatPrice, startingPrice } from "@/lib/pricing";
import { telHref, whatsappHref } from "@/lib/whatsapp";
import { Calculator } from "@/components/Calculator";
import { StepsDiagram } from "@/components/StepsDiagram";
import { TrackScene } from "@/components/TrackScene";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import styles from "./home.module.css";
import { Arrow } from "@/components/Arrow";
import { JumpLink } from "@/components/JumpLink";

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale: l } = await params;
  const locale = l as "ro" | "en";
  setRequestLocale(locale);
  const t = await getTranslations("home");
  const w = await getTranslations("whatsapp");

  const direct = documents.filter((d) => !d.needsCertification);
  const certified = documents.filter((d) => d.needsCertification);
  const standard = speeds.find((s) => s.id === "standard")!;

  return (
    <>
      {/* hero */}
      <section className={styles.hero}>
        <div className={`wrap ${styles.heroGrid}`}>
          <div className={styles.heroText}>
            <h1>{t("title")}</h1>
            <p className="lead">{t("lead")}</p>
            <div className={styles.heroCtas}>
              {/* mobile only: the calculator sits below the fold */}
              <JumpLink to="price" className={`btn btn-secondary ${styles.jumpToPrice}`}>
                {t("ctaPrice")}
              </JumpLink>
              <Link href="/check-document" className="btn btn-quiet">
                {t("ctaCheck")}
              </Link>
            </div>
          </div>
          <div className={styles.heroCalc}>
            <Calculator />
          </div>
        </div>
      </section>

      {/* on your own or with us */}
      <section className={`band ${styles.compareBand}`} aria-label={t("compare.label")}>
        <div className={`wrap ${styles.compare}`}>
          <div className={styles.compareRow}>
            <h2>{t("compare.diyTitle")}</h2>
            <p>{t("compare.diy", { fee: formatPrice(standard.fcdoFee, locale, { short: true }) })}</p>
          </div>
          <div className={`${styles.compareRow} ${styles.compareUs}`}>
            <h2>{t("compare.usTitle")}</h2>
            <p>{t("compare.us", { price: formatPrice(startingPrice(standard), locale, { short: true }) })}</p>
          </div>
        </div>
      </section>

      {/* what an apostille is */}
      <section className="section">
        <div className={`wrap ${styles.what}`}>
          <div className={styles.whatText}>
            <h2>{t("whatTitle")}</h2>
            <p className={styles.bigText}>{t("whatBody")}</p>
          </div>
          <Image
            className={styles.photo}
            src={asset("/images/apostila.webp")}
            alt={t("whatImageAlt")}
            width={2000}
            height={1250}
            sizes="(min-width: 960px) 560px, 100vw"
          />
        </div>
      </section>

      {/* how it works */}
      <section id="cum-functioneaza" className={`section ${styles.howSection}`}>
        <div className="wrap">
          <div className={styles.howHead}>
            <div className={styles.whatText}>
              <h2>{t("howTitle")}</h2>
              <p className="lead">{t("howLead")}</p>
            </div>
            <Image
              className={`${styles.photo} ${styles.photoLeft}`}
              src={asset("/images/plic.webp")}
              alt={t("howImageAlt")}
              width={2000}
              height={1022}
              sizes="(min-width: 960px) 640px, 100vw"
            />
          </div>
          <StepsDiagram
            steps={(["phone", "envelope", "check", "home"] as const).map((icon, i) => ({
              title: t(`steps.s${i + 1}t`),
              body: t(`steps.s${i + 1}b`),
              icon,
              ours: i >= 2,
            }))}
          />
        </div>
      </section>

      {/* prices */}
      <section className="section band">
        <div className="wrap">
          <div className={styles.sectionHead}>
            <h2>{t("pricesTitle")}</h2>
            <p className="lead">{t("pricesLead")}</p>
          </div>
          <div className={styles.priceCards}>
            {speeds.map((s) => (
              <div key={s.id} className={styles.priceCard}>
                <h3>{s.name[locale]}</h3>
                <p className={styles.price}>
                  {formatPrice(startingPrice(s), locale)}
                  <span> {t("perDocument")}</span>
                </p>
                <p className="muted">{s.note[locale]}</p>
                {s.orderTotals && s.orderTotals.length > 1 && (
                  <p className="muted small">{t("nextdayMore", { price: formatPrice(s.orderTotals[1], locale) })}</p>
                )}
                <Link
                  href={{ pathname: "/order", query: { speed: s.id } }}
                  className={`btn ${s.id === "standard" ? "btn-primary" : "btn-secondary"}`}
                >
                  {t("ctaOrder")}
                </Link>
              </div>
            ))}
            <div className={`${styles.priceCard} ${styles.priceCardQuiet}`}>
              <h3>{t("sameDay")}</h3>
              <p className="muted">{t("sameDayBody")}</p>
              <a className="btn btn-secondary" href={telHref()}>
                {t("sameDayCta")}
              </a>
            </div>
          </div>
          <p className={styles.more}>
            <Link href="/prices" className="text-link">
              {t("pricesMore")}
            </Link>
          </p>
        </div>
      </section>

      {/* documents */}
      <section className="section">
        <div className="wrap">
          <div className={styles.sectionHead}>
            <h2>{t("docsTitle")}</h2>
            <p className="lead">{t("docsLead")}</p>
          </div>
          <div className={styles.docCols}>
            {[
              { key: "direct", title: t("docsDirect"), note: t("docsDirectNote"), list: direct },
              {
                key: "certified",
                title: t("docsCertified"),
                note: t("docsCertifiedNote", { price: formatPrice(surcharges.certification, locale) }),
                list: certified,
              },
            ].map((g) => (
              <div key={g.key} className={styles.docPanel}>
                <div className={styles.docPanelHead}>
                  <h3>{g.title}</h3>
                  <p className="muted small">{g.note}</p>
                </div>
                <ul className={styles.docList}>
                  {g.list.map((d) => (
                    <li key={d.slug}>
                      <Link href={{ pathname: "/order", query: { doc: d.slug } }}>
                        {d.name[locale]}
                        <Arrow />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className={styles.missing}>
            {t("docsMissing")}{" "}
            <a className="text-link" href={whatsappHref(w("prefill"))} target="_blank" rel="noopener">
              {w("photo")}
            </a>
          </p>
        </div>
      </section>

      {/* tracking */}
      <section className="section band">
        <div className={`wrap ${styles.trackGrid}`}>
          <div className={styles.whatText}>
            <h2>{t("trackTitle")}</h2>
            <p className="lead">{t("trackLead")}</p>
            <p className={styles.trackCta}>
              <Link href={{ pathname: "/track/[id]", params: { id: "AP-0042" } }} className="btn btn-secondary">
                {t("trackCta")}
              </Link>
            </p>
          </div>
          <TrackScene />
        </div>
      </section>

      {/* translation */}
      <section className="section">
        <div className={`wrap ${styles.what}`}>
          <div className={styles.whatText}>
            <h2>{t("translateTitle")}</h2>
            <p className={styles.bodyText}>{t("translateBody")}</p>
          </div>
          <Image
            className={styles.photo}
            src={asset("/images/traducere.webp")}
            alt={t("translateImageAlt")}
            width={2000}
            height={1376}
            sizes="(min-width: 960px) 640px, 100vw"
          />
        </div>
      </section>

      {/* people */}
      <section className={`section ${styles.howSection}`}>
        <div className={`wrap ${styles.howHead}`}>
          <div className={styles.whatText}>
            <h2>{t("peopleTitle")}</h2>
            <p className={styles.bodyText}>{t("peopleBody")}</p>
            <ul className={styles.people}>
              <li>
                <span className={styles.avatar} aria-hidden="true">
                  ?
                </span>
                <span>
                  <strong>*name*</strong>
                  <span className="muted">{t("personRole1")}</span>
                </span>
              </li>
            </ul>
          </div>
          <Image
            className={`${styles.photo} ${styles.photoLeft}`}
            src={asset("/images/verificare.webp")}
            alt={t("peopleImageAlt")}
            width={2000}
            height={1163}
            sizes="(min-width: 960px) 640px, 100vw"
          />
        </div>
      </section>

      {/* reviews: slots until the google reviews are pulled in */}
      <section className="section band">
        <div className="wrap">
          <div className={styles.sectionHead}>
            <h2>{t("reviews.title")}</h2>
            <p className="lead">{t("reviews.lead")}</p>
          </div>
          <ul className={styles.reviews}>
            {[1, 2, 3].map((n) => (
              <li key={n} className={styles.review}>
                <span className={styles.stars} role="img" aria-label={t("reviews.stars")}>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <svg key={s} viewBox="0 0 20 20" aria-hidden="true">
                      <path d="M10 1.8l2.5 5.2 5.7.8-4.1 4 1 5.6L10 14.7l-5.1 2.7 1-5.6-4.1-4 5.7-.8z" />
                    </svg>
                  ))}
                </span>
                <blockquote>*review*</blockquote>
                <p className={styles.reviewer}>
                  <strong>*name*</strong>
                  <span className="muted">Google · *date*</span>
                </p>
              </li>
            ))}
          </ul>
          <p className={styles.more}>
            <span className="muted">{t("reviews.summary", { rating: "*rating*", count: "*count*" })}</span>
          </p>
        </div>
      </section>

      {/* faq */}
      <section className="section">
        <div className={`wrap ${styles.faqGrid}`}>
          <h2>{t("faqTitle")}</h2>
          <div className={styles.faq}>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <details key={n}>
                <summary>{t(`faq.q${n}`)}</summary>
                <p>{t(`faq.a${n}`)}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* contact */}
      <section className="section band">
        <div className={`wrap ${styles.what}`}>
          <div className={styles.contact}>
            <h2>{t("contactTitle")}</h2>
            <p className="lead">{t("contactLead")}</p>
            <div className={styles.heroCtas}>
              <a className="btn btn-primary" href={whatsappHref(w("prefill"))} target="_blank" rel="noopener">
                <WhatsAppIcon size={20} />
                {w("photo")}
              </a>
              <a className="btn btn-secondary" href={`tel:${contact.phoneDisplay.replace(/\s/g, "")}`}>
                {contact.phoneDisplay}
              </a>
            </div>
            <p className="muted small">{contact.hours[locale]}</p>
          </div>
          <Image
            className={styles.photo}
            src={asset("/images/livrare.webp")}
            alt={t("contactImageAlt")}
            width={2000}
            height={1295}
            sizes="(min-width: 960px) 640px, 100vw"
          />
        </div>
      </section>
    </>
  );
}
