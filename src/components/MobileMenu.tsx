"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { contact } from "@/data/settings";
import { whatsappHref } from "@/lib/whatsapp";
import { NavLinks } from "./NavLinks";
import { LanguageSwitch } from "./LanguageSwitch";
import { WhatsAppIcon } from "./WhatsAppIcon";
import styles from "./Header.module.css";

// fullscreen menu under the header on phones and tablets; contact buttons pinned to the bottom
export function MobileMenu() {
  const t = useTranslations("nav");
  const w = useTranslations("whatsapp");
  const pathname = usePathname();
  const locale = useLocale() as "ro" | "en";
  const [open, setOpen] = useState(false);

  // close after navigating (the header stays mounted between pages)
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.documentElement.classList.add("menu-open");
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.classList.remove("menu-open");
    };
  }, [open]);

  return (
    <div className={styles.menu}>
      <button
        type="button"
        className={styles.menuBtn}
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="visually-hidden">{t("menu")}</span>
        <span className={styles.burger} aria-hidden="true" />
      </button>

      <div id="mobile-menu" className={styles.menuPanel} data-open={open} inert={!open}>
        {/* a click on the current page's link does not change the pathname, so close here too */}
        <nav className={styles.menuLinks} aria-label={t("menu")} onClick={() => setOpen(false)}>
          <NavLinks />
          <Link href="/comanda" className="btn btn-primary btn-block">
            {t("order")}
          </Link>
        </nav>

        <div className={styles.menuContact}>
          <div className={styles.menuLang}>
            <LanguageSwitch />
          </div>
          <div className={styles.menuButtons}>
            <a className="btn btn-secondary" href={whatsappHref(w("prefill"))} target="_blank" rel="noopener">
              <WhatsAppIcon size={20} />
              {w("short")}
            </a>
            <a className="btn btn-secondary" href={`tel:${contact.phoneDisplay.replace(/\s/g, "")}`}>
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 3.5h3.2l1.6 4.2-2.1 1.4a11 11 0 0 0 7.2 7.2l1.4-2.1 4.2 1.6V19a1.5 1.5 0 0 1-1.6 1.5A16.5 16.5 0 0 1 3.5 5.1 1.5 1.5 0 0 1 5 3.5z" />
              </svg>
              {contact.phoneDisplay}
            </a>
          </div>
          <p className={styles.menuHours}>{contact.hours[locale]}</p>
        </div>
      </div>
    </div>
  );
}
