import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { whatsappHref } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import head from "./page-head.module.css";
import styles from "./not-found.module.css";

export default function NotFound() {
  const t = useTranslations("notFound");
  const w = useTranslations("whatsapp");

  return (
    <section className={`band ${head.page}`}>
      <div className={`wrap ${styles.box}`}>
        <p className={styles.code} aria-hidden="true">
          404
        </p>
        <h1>{t("title")}</h1>
        <p className="lead">{t("lead")}</p>
        <div className={styles.actions}>
          <Link href="/" className="btn btn-primary">
            {t("home")}
          </Link>
          <Link href="/urmareste" className="btn btn-secondary">
            {t("track")}
          </Link>
          <a className="btn btn-secondary" href={whatsappHref(w("prefill"))} target="_blank" rel="noopener">
            <WhatsAppIcon size={18} />
            {w("short")}
          </a>
        </div>
      </div>
    </section>
  );
}
