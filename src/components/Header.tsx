import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { whatsappHref } from "@/lib/whatsapp";
import { Logo } from "./Logo";
import { LanguageSwitch } from "./LanguageSwitch";
import { NavLinks } from "./NavLinks";
import { MobileMenu } from "./MobileMenu";
import { WhatsAppIcon } from "./WhatsAppIcon";
import styles from "./Header.module.css";

export async function Header() {
  const t = await getTranslations("nav");
  const w = await getTranslations("whatsapp");

  return (
    <header className={styles.header}>
      <div className={`wrap ${styles.inner}`}>
        <Link href="/" className={styles.brand} aria-label={`FastApostille, ${t("home")}`}>
          <Logo />
        </Link>

        <nav className={styles.nav} aria-label={t("menu")}>
          <NavLinks />
        </nav>

        <div className={styles.actions}>
          <span className={styles.langDesktop}>
            <LanguageSwitch />
          </span>
          <a className={styles.wa} href={whatsappHref(w("prefill"))} target="_blank" rel="noopener">
            <WhatsAppIcon />
            <span className={styles.waText}>{w("short")}</span>
          </a>
          <Link href="/comanda" className={`btn btn-primary ${styles.cta}`}>
            {t("order")}
          </Link>
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
