"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

// marks the current page with aria-current; the header styles it as a filled pill
export function NavLinks() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const current = (base: string) => (pathname === base || pathname.startsWith(`${base}/`) ? "page" : undefined);

  return (
    <>
      <Link href="/preturi" aria-current={current("/preturi")}>
        {t("prices")}
      </Link>
      <Link href={{ pathname: "/", hash: "cum-functioneaza" }}>{t("how")}</Link>
      <Link href="/verifica-actul" aria-current={current("/verifica-actul")}>
        {t("check")}
      </Link>
      <Link href="/urmareste" aria-current={current("/urmareste")}>
        {t("track")}
      </Link>
    </>
  );
}
