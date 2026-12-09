import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { contact, nextDayCutoff, professional } from "@/data/settings";
import { formatPrice } from "@/lib/pricing";
import { whatsappHref } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import head from "../page-head.module.css";
import styles from "./business.module.css";

export async function generateMetadata({ params }: PageProps<"/[locale]/business">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "business" });
  return { title: t("metaTitle"), description: t("lead") };
}

export default async function BusinessPage({ params }: PageProps<"/[locale]/business">) {
  const { locale: l } = await params;
  const locale = l as "ro" | "en";
  setRequestLocale(locale);
  const t = await getTranslations("business");
  const points = t.raw("points") as { h: string; p: string }[];

  return (
    <>
      <section className={head.page} style={{ minHeight: 0 }}>
        <div className={`wrap ${head.narrow}`}>
          <div className={head.head}>
            <h1>{t("title")}</h1>
            <p className="lead">{t("lead")}</p>
          </div>
          <div className={styles.figure}>
            <p className={styles.number}>{formatPrice(professional.fee, locale, { short: true })}</p>
            <p className={styles.label}>{t("figure", { n: professional.perDocuments })}</p>
          </div>
          <p className="muted">{t("figureNote")}</p>
        </div>
      </section>

      <section className="section band">
        <div className={`wrap ${head.narrow}`}>
          <h2>{t("pointsTitle")}</h2>
          <div className={styles.points}>
            {points.map((pt) => (
              <div key={pt.h}>
                <h3>{pt.h}</h3>
                <p className="muted">{pt.p.replace("{cutoff}", nextDayCutoff)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className={`wrap ${head.narrow}`}>
          <h2>{t("contactTitle")}</h2>
          <p className="muted" style={{ marginTop: 12 }}>
            {t("contactBody")}
          </p>
          <div className={styles.actions}>
            <a className="btn btn-primary" href={`mailto:${contact.email}?subject=${encodeURIComponent(t("emailSubject"))}`}>
              {t("emailCta")}
            </a>
            <a className="btn btn-secondary" href={whatsappHref(t("whatsappPrefill"))} target="_blank" rel="noopener">
              <WhatsAppIcon size={20} />
              WhatsApp
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
