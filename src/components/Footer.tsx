import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { contact } from "@/data/settings";
import { telHref, whatsappHref } from "@/lib/whatsapp";
import { Logo } from "./Logo";
import { LanguageSwitch } from "./LanguageSwitch";
import styles from "./Footer.module.css";

export async function Footer() {
  const t = await getTranslations("footer");
  const nav = await getTranslations("nav");
  const w = await getTranslations("whatsapp");
  const locale = (await getLocale()) as "ro" | "en";

  return (
    <footer className={styles.footer}>
      <div className="wrap">
        <p className={styles.disclaimer}>
          {t("disclaimer")}{" "}
          <a href="https://www.gov.uk/get-document-legalised" rel="noopener" target="_blank">
            {t("direct")}
          </a>
        </p>

        <div className={styles.grid}>
          <div className={styles.brand}>
            <Logo />
          </div>
          <div>
            <h2 className={styles.h}>{t("service")}</h2>
            <ul>
              <li><Link href="/order">{nav("order")}</Link></li>
              <li><Link href="/prices">{nav("prices")}</Link></li>
              <li><Link href="/check-document">{nav("check")}</Link></li>
              <li><Link href="/track">{nav("track")}</Link></li>
              <li><Link href="/business">{nav("business")}</Link></li>
            </ul>
          </div>
          <div>
            <h2 className={styles.h}>{t("contact")}</h2>
            <ul>
              <li><a href={whatsappHref(w("prefill"))} target="_blank" rel="noopener">WhatsApp</a></li>
              <li><a href={telHref()}>{contact.phoneDisplay}</a></li>
              <li><a href={`mailto:${contact.email}`}>{contact.email}</a></li>
              <li className={styles.plain}>{contact.hours[locale]}</li>
            </ul>
          </div>
          <div>
            <h2 className={styles.h}>{t("legal")}</h2>
            <ul>
              <li><Link href="/terms">{t("terms")}</Link></li>
              <li><Link href={{ pathname: "/terms", hash: "refunds" }}>{t("refunds")}</Link></li>
              <li><Link href={{ pathname: "/terms", hash: "complaints" }}>{t("complaints")}</Link></li>
              <li><Link href="/privacy">{t("privacy")}</Link></li>
              <li><Link href="/cookies">{t("cookies")}</Link></li>
            </ul>
          </div>
        </div>

        <p className={styles.company}>
          {t("companyLine", { company: contact.company, number: contact.companyNumber, ico: contact.ico })}
          <br />
          {contact.address}
        </p>
        <p className={styles.demo}>{t("demo")}</p>
        {/* english is the main site; romanian is offered quietly here */}
        <p className={styles.langLine}>
          <LanguageSwitch className={styles.lang} />
        </p>
      </div>
    </footer>
  );
}
