// checks what the browser sends to /api/checkout. never trust the client:
// every id must exist in settings, and prices are recomputed from them on the server.
import { countries, documents, returns, speeds, translationLanguages, type ReturnId } from "@/data/settings";
import type { OrderItem, TranslationChoice } from "@/lib/pricing";

export type Locale = "en" | "ro";

export type CustomerDetails = {
  name: string;
  email: string;
  phone: string;
  /** empty when the customer collects in person */
  address: string;
  postcode: string;
  /** ISO code, GB or one of settings.countries */
  country: string;
  notes: string;
  /** optional date the customer needs the documents by (YYYY-MM-DD), empty if none. missing on older orders */
  deadline?: string;
  /** declarations ticked at checkout (consumer contracts regulations, authority to act). missing on older orders */
  consents?: { terms: true; authority: true; startNow: true; at: string };
};

export type CheckoutInput = {
  locale: Locale;
  items: OrderItem[];
  returnId: ReturnId;
  details: CustomerDetails;
};

const MAX_ITEMS = 20;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Result = { ok: true; value: CheckoutInput } | { ok: false; error: string };

function str(v: unknown, max: number) {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export function parseCheckoutInput(raw: unknown): Result {
  if (!raw || typeof raw !== "object") return { ok: false, error: "body" };
  const r = raw as Record<string, unknown>;

  const locale: Locale = r.locale === "ro" ? "ro" : "en";

  if (!Array.isArray(r.items) || r.items.length === 0 || r.items.length > MAX_ITEMS) return { ok: false, error: "items" };
  const items: OrderItem[] = [];
  for (const it of r.items as Record<string, unknown>[]) {
    const doc = documents.find((d) => d.slug === it?.documentSlug);
    const country = countries.find((c) => c.code === it?.countryCode);
    const speed = speeds.find((s) => s.id === it?.speed);
    // embassy-legalisation countries and "other" go to WhatsApp, never to payment
    if (!doc || !country || !country.hague || !speed) return { ok: false, error: "item" };
    const translation: TranslationChoice =
      doc.fixedTranslation && (translationLanguages as readonly unknown[]).includes(it.translation)
        ? (it.translation as TranslationChoice)
        : "none";
    items.push({ documentSlug: doc.slug, countryCode: country.code, speed: speed.id, translation });
  }

  const ret = returns.find((x) => x.id === r.returnId);
  if (!ret) return { ok: false, error: "return" };

  const d = (r.details ?? {}) as Record<string, unknown>;
  const pickup = ret.region === "pickup";
  const deadline = str(d.deadline, 10);
  const details: CustomerDetails = {
    name: str(d.name, 120),
    email: str(d.email, 200).toLowerCase(),
    phone: str(d.phone, 30),
    address: pickup ? "" : str(d.address, 300),
    postcode: pickup ? "" : str(d.postcode, 20).toUpperCase(),
    country: ret.region === "abroad" ? str(d.country, 2).toUpperCase() : "GB",
    notes: str(d.notes, 1000),
    deadline: /^\d{4}-\d{2}-\d{2}$/.test(deadline) && !Number.isNaN(Date.parse(deadline)) ? deadline : "",
    consents: { terms: true, authority: true, startNow: true, at: new Date().toISOString() },
  };
  if (details.name.length < 3) return { ok: false, error: "name" };
  if (!EMAIL_RE.test(details.email)) return { ok: false, error: "email" };
  if (details.phone.replace(/[^\d]/g, "").length < 9) return { ok: false, error: "phone" };
  if (!pickup) {
    if (details.address.length < 5) return { ok: false, error: "address" };
    if (details.postcode.length < 3) return { ok: false, error: "postcode" };
  }
  // abroad options need a country outside the UK that we know the DHL zone of
  if (ret.region === "abroad" && !countries.some((c) => c.code === details.country)) return { ok: false, error: "country" };
  if (d.terms !== true) return { ok: false, error: "terms" };
  if (d.authority !== true) return { ok: false, error: "authority" };
  if (d.startNow !== true) return { ok: false, error: "startNow" };

  return { ok: true, value: { locale, items, returnId: ret.id, details } };
}
