import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "ro"],
  defaultLocale: "en",
  // no automatic redirect by browser language: the visitor chooses
  localeDetection: false,
  // internal names are the English paths; Romanian gets its own slugs
  pathnames: {
    "/": "/",
    "/order": "/order",
    "/order/confirmed": "/order/confirmed",
    "/check-document": "/check-document",
    "/prices": "/prices",
    "/business": "/business",
    "/track": "/track",
    "/track/[id]": "/track/[id]",
    "/track/[id]/slip": "/track/[id]/slip",
    "/terms": "/terms",
    "/privacy": "/privacy",
    "/cookies": "/cookies",
  },
});

export type Locale = (typeof routing.locales)[number];
