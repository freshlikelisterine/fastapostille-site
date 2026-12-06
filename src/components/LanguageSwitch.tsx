"use client";

import { useLocale, useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import { usePathname, useRouter } from "@/i18n/navigation";
import styles from "./Header.module.css";

// keeps the visitor on the same page, with the same query (wizard answers live in sessionStorage)
export function LanguageSwitch() {
  const t = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();
  const params = useParams();
  const router = useRouter();
  const other = locale === "ro" ? "en" : "ro";

  function onClick() {
    const query = Object.fromEntries(new URLSearchParams(window.location.search));
    router.replace(
      // @ts-expect-error pathname and params always match the current route
      { pathname, params, query },
      { locale: other, scroll: false },
    );
  }

  return (
    <button type="button" className={styles.lang} onClick={onClick} lang={other} aria-label={t("switchLabel")}>
      {t("switchTo")}
    </button>
  );
}
