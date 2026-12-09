import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { contact, documents, returns, speeds } from "@/data/settings";
import { estimateBackBy } from "@/lib/dates";
import { DEMO_ORDER, docName, itemDetail, returnName } from "@/lib/order-text";
import { orders, type Order, type OrderStatus } from "@/lib/server/orders";
import { whatsappHref } from "@/lib/whatsapp";
import { carrierName, carrierTrackingUrl, isPickup } from "@/lib/order-flow";
import { Link } from "@/i18n/navigation";
import { Timeline, type TimelineStep } from "@/components/Timeline";
import { CopyLink } from "@/components/CopyLink";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import styles from "./track.module.css";

const stepKeys = ["received", "arrived", "submitted", "issued", "sent", "delivered"] as const;
type StepKey = (typeof stepKeys)[number];

type View = {
  placed: string;
  steps: { key: StepKey; at?: string }[];
  /** index of the step in progress */
  current: number;
  /** we have the order but not the envelope yet */
  waiting: boolean;
  expectedBack: string | null;
  items: { ro: string; en: string }[];
  returnTo: string;
  log: { at: string; ro: string; en: string; note?: string }[];
  status: OrderStatus;
  pickup: boolean;
  /** return tracking number and link to the carrier */
  tracking: { number: string; carrier: string; url: string } | null;
  /** private key, for the envelope slip link (real orders only) */
  slipKey: string | null;
};

// example order for the preview, at /track/AP-0042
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

// static preview: only the demo order is built
export function generateStaticParams() {
  return [{ id: DEMO_ORDER }];
}
export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/[locale]/urmareste/[id]">): Promise<Metadata> {
  const { locale, id } = await params;
  const t = await getTranslations({ locale, namespace: "track" });
  return { title: t("orderTitle", { id }), robots: { index: false } };
}

const stepOf: Partial<Record<OrderStatus, StepKey>> = {
  paid: "received",
  arrived: "arrived",
  submitted: "submitted",
  issued: "issued",
  sent: "sent",
  delivered: "delivered",
};

/** pickup orders are "ready to collect" and "collected" instead of sent and delivered */
const pickupKey = (key: StepKey, pickup: boolean) => (pickup && key === "sent" ? "ready" : pickup && key === "delivered" ? "collected" : key);

function demoView(): View {
  return {
    placed: demo.placed,
    steps: demo.steps.map((s) => ({ key: s.key, at: "at" in s ? s.at : undefined })),
    current: demo.current,
    waiting: false,
    expectedBack: demo.expectedBack,
    items: [...demo.items],
    returnTo: demo.returnTo,
    log: [...demo.log],
    status: "submitted",
    pickup: false,
    tracking: null,
    slipKey: null,
  };
}

async function orderView(order: Order): Promise<View> {
  const [tro, ten] = await Promise.all([
    getTranslations({ locale: "ro", namespace: "track" }),
    getTranslations({ locale: "en", namespace: "track" }),
  ]);
  const [sro, sen] = await Promise.all([
    getTranslations({ locale: "ro", namespace: "statusEmail" }),
    getTranslations({ locale: "en", namespace: "statusEmail" }),
  ]);
  const [oro, oen] = await Promise.all([
    getTranslations({ locale: "ro", namespace: "order" }),
    getTranslations({ locale: "en", namespace: "order" }),
  ]);
  const reached = order.events
    .filter((e) => !e.kind)
    .map((e) => ({ key: stepOf[e.status], at: e.at }))
    .filter((e): e is { key: StepKey; at: string } => !!e.key);
  const pickup = isPickup(order.returnId);
  const name = (t: typeof ten, key: StepKey) => t(`steps.${pickupKey(key, pickup)}`);
  const sent = order.events.findLast((e) => e.tracking);
  const statusStep = stepOf[order.status] ?? "received";
  const current = stepKeys.indexOf(statusStep);

  const slowest = Math.max(
    ...order.items.map((i) => {
      const s = speeds.find((x) => x.id === i.speed);
      const d = documents.find((x) => x.slug === i.documentSlug);
      return (s?.workingDays ?? 5) + (d?.needsCertification ? 1 : 0);
    }),
  );
  const ret = returns.find((r) => r.id === order.returnId);
  const back = estimateBackBy(new Date(order.paidAt ?? order.createdAt), slowest, ret?.workingDays ?? 1);
  const label = (o: typeof oen) => (lang: string) => o(`translationShort.${lang}`);

  return {
    placed: order.paidAt ?? order.createdAt,
    steps: stepKeys.map((key) => ({ key, at: reached.findLast((e) => e.key === key)?.at })),
    current,
    waiting: order.status === "paid",
    expectedBack: order.returnId === "pickup" ? null : back.toISOString(),
    items: order.items.map((i) => ({
      ro: `${docName(i.documentSlug, "ro")} · ${itemDetail(i, "ro", label(oro))}`,
      en: `${docName(i.documentSlug, "en")} · ${itemDetail(i, "en", label(oen))}`,
    })),
    // postcode only: the link may be shared with relatives
    returnTo: order.returnId === "pickup" ? returnName(order.returnId, order.locale) : `${returnName(order.returnId, order.locale)} · ${order.details.postcode}`,
    log: [...order.events].reverse().flatMap((e) => {
      if (e.kind === "message") return e.note ? [{ at: e.at, ro: `${sro("noteTitle")}:`, en: `${sen("noteTitle")}:`, note: e.note }] : [];
      const key = stepOf[e.status];
      if (!key) return [];
      const tracking = e.tracking ? ` ${carrierName(order.returnId)}: ${e.tracking}.` : "";
      return [
        {
          at: e.at,
          ro: (key === "received" ? tro("logPaid") : `${name(tro, key)}.`) + tracking,
          en: (key === "received" ? ten("logPaid") : `${name(ten, key)}.`) + tracking,
          note: e.note,
        },
      ];
    }),
    status: order.status,
    pickup,
    tracking: sent?.tracking
      ? { number: sent.tracking, carrier: carrierName(order.returnId), url: carrierTrackingUrl(order.returnId, sent.tracking) }
      : null,
    slipKey: order.trackToken,
  };
}

export default async function OrderTrackingPage({ params }: PageProps<"/[locale]/urmareste/[id]">) {
  const { locale: l, id: rawId } = await params;
  const locale = l as "ro" | "en";
  setRequestLocale(locale);
  const id = decodeURIComponent(rawId).toUpperCase();
  const k: string | undefined = undefined;

  let view: View;
  if (id === DEMO_ORDER) view = demoView();
  else {
    // real orders open only with the private key from the confirmation email
    const order = /^AP-\d{4,}$/.test(id) && typeof k === "string" ? await orders().byNumber(id) : null;
    if (!order || order.trackToken !== k) notFound();
    view = await orderView(order);
  }

  const t = await getTranslations("track");
  const w = await getTranslations("whatsapp");
  const lc = locale === "ro" ? "ro-RO" : "en-GB";
  const day = (iso: string) => new Intl.DateTimeFormat(lc, { weekday: "short", day: "numeric", month: "short" }).format(new Date(iso));
  const dayTime = (iso: string) =>
    new Intl.DateTimeFormat(lc, { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
  const longDay = (iso: string) => new Intl.DateTimeFormat(lc, { weekday: "long", day: "numeric", month: "long" }).format(new Date(iso));

  const steps: TimelineStep[] = view.steps.map((s, i) => {
    const state = i < view.current ? "done" : i === view.current ? "current" : "upcoming";
    const key = pickupKey(s.key, view.pickup);
    return {
      title: t(`steps.${key}`),
      state,
      stateLabel: t(state === "done" ? "done" : state === "current" ? "current" : "upcoming"),
      date: s.at ? day(s.at) : undefined,
      note: t(`stepNotes.${key}`),
    };
  });
  const current = pickupKey(view.steps[view.current].key, view.pickup);
  const nowBody = (() => {
    switch (view.status) {
      case "paid":
        return t("waitingBody");
      case "arrived":
        return view.expectedBack ? t("arrivedBody", { date: longDay(view.expectedBack) }) : null;
      case "submitted":
        return view.expectedBack ? t("nextBody", { date: longDay(view.expectedBack) }) : null;
      case "issued":
        return t(view.pickup ? "issuedPickupBody" : "issuedBody");
      case "sent":
        return t(view.pickup ? "readyBody" : "sentBody");
      case "delivered":
        return t(view.pickup ? "collectedBody" : "deliveredBody");
      default:
        return null;
    }
  })();

  return (
    <section className={styles.page}>
      <div className="wrap">
        <header className={styles.head}>
          <p className="muted">{t("placed", { date: longDay(view.placed) })}</p>
          <h1>{t("orderTitle", { id })}</h1>
        </header>

        <div className={styles.grid}>
          <div className={styles.main}>
            <div className={styles.now}>
              <p className={styles.nowLabel}>{t("now")}</p>
              <p className={styles.nowTitle}>{t(`steps.${current}`)}</p>
              {nowBody && <p className={styles.nowBody}>{nowBody}</p>}
              {view.tracking && (
                <p className={styles.nowBody}>
                  {t("trackingNumber", { carrier: view.tracking.carrier })}: <strong>{view.tracking.number}</strong>
                  <br />
                  <a className="text-link" href={view.tracking.url} target="_blank" rel="noopener">
                    {t("trackCarrier", { carrier: view.tracking.carrier })}
                  </a>
                </p>
              )}
              {view.waiting && view.slipKey && (
                <p className={styles.nowBody}>
                  <Link className="text-link" href={{ pathname: "/urmareste/[id]/fisa", params: { id }, query: { k: view.slipKey } }}>
                    {t("slipLink")}
                  </Link>
                </p>
              )}
            </div>

            <Timeline steps={steps} />

            <div className={styles.log}>
              <h2 className={styles.h2}>{t("log")}</h2>
              <ul>
                {view.log.map((e) => (
                  <li key={e.at}>
                    <time dateTime={e.at}>{dayTime(e.at)}</time>
                    <span>
                      {e[locale]}
                      {e.note && <span className={styles.logNote}>{e.note}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <aside className={styles.side}>
            <div className={styles.card}>
              <h2 className={styles.h2}>{t("items")}</h2>
              <ul className={styles.items}>
                {view.items.map((i, idx) => (
                  <li key={idx}>{i[locale]}</li>
                ))}
              </ul>
              <p className={styles.small}>
                <span className="muted">{t("returnTo")}:</span> {view.returnTo}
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
