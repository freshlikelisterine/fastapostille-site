import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Checker } from "@/components/checker/Checker";
import styles from "../page-head.module.css";

export async function generateMetadata({ params }: PageProps<"/[locale]/check-document">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "checker" });
  return { title: t("metaTitle") };
}

export default async function CheckerPage({ params }: PageProps<"/[locale]/check-document">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("checker");
  return (
    <section className={`band ${styles.page}`}>
      <div className={`wrap ${styles.narrow}`}>
        <div className={styles.head}>
          <h1>{t("title")}</h1>
          <p className="lead">{t("lead")}</p>
        </div>
        <Checker />
      </div>
    </section>
  );
}
