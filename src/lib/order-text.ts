// plain-text descriptions of an order, shared by the confirmation page, tracking and emails
import { countries, documents, returns, speeds } from "@/data/settings";
import type { OrderItem } from "@/lib/pricing";
import type { CustomerDetails, Locale } from "@/lib/order-input";

/** the example order on the tracking page */
export const DEMO_ORDER = "AP-0042";

export const docName = (slug: string, locale: Locale) => documents.find((d) => d.slug === slug)?.name[locale] ?? slug;

export const countryName = (code: string, locale: Locale) =>
  code === "GB" ? (locale === "ro" ? "Regatul Unit" : "United Kingdom") : (countries.find((c) => c.code === code)?.name[locale] ?? code);

export const returnName = (id: string, locale: Locale) => returns.find((r) => r.id === id)?.name[locale] ?? id;

/** "Romania · Standard · Romanian translation". translation labels come from messages (order.translationShort.*) */
export function itemDetail(item: OrderItem, locale: Locale, translationLabel: (lang: Exclude<OrderItem["translation"], "none">) => string) {
  const parts = [countryName(item.countryCode, locale), speeds.find((s) => s.id === item.speed)?.name[locale] ?? item.speed];
  if (item.translation !== "none") parts.push(translationLabel(item.translation));
  return parts.join(" · ");
}

export function addressLines(details: CustomerDetails, locale: Locale) {
  return [details.address, details.postcode, countryName(details.country, locale)].filter(Boolean);
}

export const hasNextDay = (items: OrderItem[]) => items.some((i) => i.speed === "nextday");
