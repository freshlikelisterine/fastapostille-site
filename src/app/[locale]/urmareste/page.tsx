import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { TrackForm } from "@/components/TrackForm";
import styles from "../page-head.module.css";

export async function generateMetadata({ params }: PageProps<"/[locale]/urmareste">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "track" });
  return { title: t("metaTitle") };
}

export default async function TrackPage({ params }: PageProps<"/[locale]/urmareste">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("track");
  return (
    <section className={styles.page}>
      <div className="wrap" style={{ maxWidth: 680 }}>
        <div className={styles.head}>
          <h1>{t("title")}</h1>
          <p className="lead">{t("lead")}</p>
        </div>
        <TrackForm />
      </div>
    </section>
  );
}
