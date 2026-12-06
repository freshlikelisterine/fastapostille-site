import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { contact } from "@/data/settings";
import { whatsappHref } from "@/lib/whatsapp";
import { Timeline, type TimelineStep } from "@/components/Timeline";
import { CopyLink } from "@/components/CopyLink";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import styles from "./track.module.css";

// demo order. in the build this comes from the database, opened with a private token in the link.
const demo = {
  placed: "2026-12-01T18:42:00",
  steps: [
    { key: "received", at: "2026-12-01T18:42:00" },
    { key: "arrived", at: "2026-12-02T11:05:00" },
    { key: "submitted", at: "2026-12-03T09:30:00" },
    { key: "issued" },
    { key: "sent" },
    { key: "delivered" },
  ],
  current: 2,
  expectedBack: "2026-12-08",
  items: [
    { ro: "Certificat de naștere · România · Normal · traducere în română", en: "Birth certificate · Romania · Standard · Romanian translation" },
    { ro: "Certificat de căsătorie · România · Normal", en: "Marriage certificate · Romania · Standard" },
  ],
  returnTo: "Royal Mail Special Delivery · Manchester M14",
  log: [
    { at: "2026-12-03T09:30:00", ro: "Actele au fost depuse la FCDO.", en: "Documents submitted to the FCDO." },
    { at: "2026-12-02T15:20:00", ro: "Verificare făcută de Ana: ambele acte sunt în regulă.", en: "Checked by Ana: both documents are in order." },
    { at: "2026-12-02T11:05:00", ro: "Plicul a ajuns la birou (Royal Mail AB123456789GB).", en: "Envelope arrived at our office (Royal Mail AB123456789GB)." },
    { at: "2026-12-01T18:42:00", ro: "Comanda a fost plătită.", en: "Order paid." },
  ],
} as const;

export async function generateMetadata({ params }: PageProps<"/[locale]/urmareste/[id]">): Promise<Metadata> {
  const { locale, id } = await params;
  const t = await getTranslations({ locale, namespace: "track" });
  return { title: t("orderTitle", { id }), robots: { index: false } };
}

export function generateStaticParams() {
  return [{ id: "AP-0042" }];
}

export default async function OrderTrackingPage({ params }: PageProps<"/[locale]/urmareste/[id]">) {
  const { locale: l, id } = await params;
  const locale = l as "ro" | "en";
  setRequestLocale(locale);
  const t = await getTranslations("track");
  const w = await getTranslations("whatsapp");
  const lc = locale === "ro" ? "ro-RO" : "en-GB";
  const day = (iso: string) => new Intl.DateTimeFormat(lc, { weekday: "short", day: "numeric", month: "short" }).format(new Date(iso));
  const dayTime = (iso: string) =>
    new Intl.DateTimeFormat(lc, { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
  const longDay = (iso: string) => new Intl.DateTimeFormat(lc, { weekday: "long", day: "numeric", month: "long" }).format(new Date(iso));

  const steps: TimelineStep[] = demo.steps.map((s, i) => {
    const state = i < demo.current ? "done" : i === demo.current ? "current" : "upcoming";
    return {
      title: t(`steps.${s.key}`),
      state,
      stateLabel: t(state === "done" ? "done" : state === "current" ? "current" : "upcoming"),
      date: "at" in s ? day(s.at) : undefined,
      note: t(`stepNotes.${s.key}`),
    };
  });
  const current = demo.steps[demo.current].key;

  return (
    <section className={styles.page}>
      <div className="wrap">
        <header className={styles.head}>
          <p className="muted">{t("placed", { date: longDay(demo.placed) })}</p>
          <h1>{t("orderTitle", { id })}</h1>
        </header>

        <div className={styles.grid}>
          <div className={styles.main}>
            <div className={styles.now}>
              <p className={styles.nowLabel}>{t("now")}</p>
              <p className={styles.nowTitle}>{t(`steps.${current}`)}</p>
              <p className={styles.nowBody}>{t("nextBody", { date: longDay(demo.expectedBack) })}</p>
            </div>

            <Timeline steps={steps} />

            <div className={styles.log}>
              <h2 className={styles.h2}>{t("log")}</h2>
              <ul>
                {demo.log.map((e) => (
                  <li key={e.at}>
                    <time dateTime={e.at}>{dayTime(e.at)}</time>
                    <span>{e[locale]}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <aside className={styles.side}>
            <div className={styles.card}>
              <h2 className={styles.h2}>{t("items")}</h2>
              <ul className={styles.items}>
                {demo.items.map((i) => (
                  <li key={i.en}>{i[locale]}</li>
                ))}
              </ul>
              <p className={styles.small}>
                <span className="muted">{t("returnTo")}:</span> {demo.returnTo}
              </p>
            </div>
            <div className={styles.card}>
              <p className={styles.small}>{t("share")}</p>
              <CopyLink />
            </div>
            <div className={styles.card}>
              <h2 className={styles.h2}>{t("help")}</h2>
              <p className={styles.small}>{t("helpBody", { hours: contact.hours[locale].toLowerCase() })}</p>
              <a className="btn btn-primary" href={whatsappHref(`${w("prefill")} ${id}`)} target="_blank" rel="noopener">
                <WhatsAppIcon size={20} />
                WhatsApp
              </a>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
