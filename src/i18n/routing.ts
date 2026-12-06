import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["ro", "en"],
  defaultLocale: "ro",
  // no automatic redirect by browser language: the visitor chooses
  localeDetection: false,
  pathnames: {
    "/": "/",
    "/comanda": { ro: "/comanda", en: "/order" },
    "/verifica-actul": { ro: "/verifica-actul", en: "/check-document" },
    "/preturi": { ro: "/preturi", en: "/prices" },
    "/urmareste": { ro: "/urmareste", en: "/track" },
    "/urmareste/[id]": { ro: "/urmareste/[id]", en: "/track/[id]" },
    "/termeni": { ro: "/termeni", en: "/terms" },
    "/confidentialitate": { ro: "/confidentialitate", en: "/privacy" },
    "/cookies": "/cookies",
  },
});

export type Locale = (typeof routing.locales)[number];
