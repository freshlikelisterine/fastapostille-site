// price calculation. the same function runs on the server at checkout,
// the browser only uses it for the live preview.
import {
  countries,
  dhlZonePrices,
  documents,
  returns,
  speeds,
  surcharges,
  type ReturnId,
  type Speed,
  type SpeedId,
} from "@/data/settings";

/** "en" stays for orders placed before translations into English were dropped */
export type TranslationChoice = "none" | "ro" | "fr" | "es" | "en";

export type OrderItem = {
  documentSlug: string;
  countryCode: string;
  speed: SpeedId;
  translation: TranslationChoice;
};

export type PriceLine = { key: "fcdo" | "service" | "certification" | "translation" | "return"; amount: number };

/** apostille price (FCDO fee + service + VAT) of the n-th document (0-based) at this speed in one order */
export function apostillePrice(speed: Speed, n = 0) {
  const totals = speed.orderTotals;
  if (!totals?.length) return speed.fcdoFee + speed.serviceFee;
  if (n < totals.length) return totals[n] - (n > 0 ? totals[n - 1] : 0);
  return speed.eachAfter ?? totals[totals.length - 1] - totals[totals.length - 2];
}

/** lowest price per document at this speed, for "from £x" labels */
export const startingPrice = (speed: Speed) => apostillePrice(speed, 0);

/** price lines of each item, in order. next-day documents get cheaper the more there are in the order */
export function itemsLines(items: OrderItem[]): PriceLine[][] {
  const seen = new Map<SpeedId, number>();
  return items.map((item) => {
    const doc = documents.find((d) => d.slug === item.documentSlug);
    const speed = speeds.find((s) => s.id === item.speed) ?? speeds[0];
    const n = seen.get(speed.id) ?? 0;
    seen.set(speed.id, n + 1);
    const apostille = apostillePrice(speed, n);
    const lines: PriceLine[] = [
      { key: "fcdo", amount: speed.fcdoFee },
      { key: "service", amount: apostille - speed.fcdoFee },
    ];
    if (doc?.needsCertification) lines.push({ key: "certification", amount: surcharges.certification });
    if (doc?.fixedTranslation && item.translation !== "none") lines.push({ key: "translation", amount: surcharges.translation });
    return lines;
  });
}

/** total of each item, in order */
export function itemTotals(items: OrderItem[]) {
  return itemsLines(items).map((lines) => lines.reduce((sum, l) => sum + l.amount, 0));
}

/** return delivery price. DHL abroad depends on the country it goes to */
export function returnPrice(returnId: ReturnId | null, country?: string) {
  const r = returns.find((x) => x.id === returnId);
  if (!r) return 0;
  if (!r.byZone) return r.price;
  const zone = countries.find((c) => c.code === country)?.dhlZone ?? "eu";
  return dhlZonePrices[zone];
}

/** totals grouped by line type across all items, plus the return */
export function orderLines(items: OrderItem[], returnId: ReturnId | null, returnCountry?: string): PriceLine[] {
  const sums = new Map<PriceLine["key"], number>();
  for (const lines of itemsLines(items)) for (const l of lines) sums.set(l.key, (sums.get(l.key) ?? 0) + l.amount);
  if (returnId && returns.some((x) => x.id === returnId)) sums.set("return", returnPrice(returnId, returnCountry));
  const order: PriceLine["key"][] = ["fcdo", "service", "certification", "translation", "return"];
  return order.filter((k) => sums.has(k)).map((k) => ({ key: k, amount: sums.get(k)! }));
}

export function orderTotal(items: OrderItem[], returnId: ReturnId | null, returnCountry?: string) {
  return orderLines(items, returnId, returnCountry).reduce((sum, l) => sum + l.amount, 0);
}

/** short: drop the pence on whole amounts (£79 instead of £79.00), for tight spaces */
export function formatPrice(amount: number, locale: string, { short = false } = {}) {
  return new Intl.NumberFormat(locale === "ro" ? "ro-RO" : "en-GB", {
    style: "currency",
    currency: "GBP",
    currencyDisplay: "narrowSymbol",
    minimumFractionDigits: amount % 1 === 0 && (short || amount >= 1000) ? 0 : 2,
  }).format(amount);
}
