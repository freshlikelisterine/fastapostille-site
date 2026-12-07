// price calculation. the same function runs on the server at checkout,
// the browser only uses it for the live preview.
import { documents, returns, speeds, surcharges, type ReturnId, type SpeedId } from "@/data/settings";

export type TranslationChoice = "none" | "ro" | "en";

export type OrderItem = {
  documentSlug: string;
  countryCode: string;
  speed: SpeedId;
  translation: TranslationChoice;
};

export type PriceLine = { key: "fcdo" | "service" | "certification" | "translation" | "return"; amount: number };

export function itemLines(item: OrderItem): PriceLine[] {
  const doc = documents.find((d) => d.slug === item.documentSlug);
  const speed = speeds.find((s) => s.id === item.speed) ?? speeds[0];
  const lines: PriceLine[] = [
    { key: "fcdo", amount: speed.fcdoFee },
    { key: "service", amount: speed.serviceFee },
  ];
  if (doc?.needsCertification) lines.push({ key: "certification", amount: surcharges.certification });
  if (doc?.fixedTranslation && item.translation !== "none") lines.push({ key: "translation", amount: surcharges.translation });
  return lines;
}

export function itemTotal(item: OrderItem) {
  return itemLines(item).reduce((sum, l) => sum + l.amount, 0);
}

/** totals grouped by line type across all items, plus the return */
export function orderLines(items: OrderItem[], returnId: ReturnId | null): PriceLine[] {
  const sums = new Map<PriceLine["key"], number>();
  for (const item of items) for (const l of itemLines(item)) sums.set(l.key, (sums.get(l.key) ?? 0) + l.amount);
  if (returnId) {
    const r = returns.find((x) => x.id === returnId);
    if (r) sums.set("return", r.price);
  }
  const order: PriceLine["key"][] = ["fcdo", "service", "certification", "translation", "return"];
  return order.filter((k) => sums.has(k)).map((k) => ({ key: k, amount: sums.get(k)! }));
}

export function orderTotal(items: OrderItem[], returnId: ReturnId | null) {
  return orderLines(items, returnId).reduce((sum, l) => sum + l.amount, 0);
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
