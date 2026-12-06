import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["ro", "en"],
  defaultLocale: "ro",
  // no automatic redirect by browser language: the visitor chooses
  localeDetection: false,
  // same slugs in both languages: a static host cannot rewrite /en/prices to /en/preturi
  pathnames: {
    "/": "/",
    "/comanda": "/comanda",
    "/verifica-actul": "/verifica-actul",
    "/preturi": "/preturi",
    "/urmareste": "/urmareste",
    "/urmareste/[id]": "/urmareste/[id]",
    "/termeni": "/termeni",
    "/confidentialitate": "/confidentialitate",
    "/cookies": "/cookies",
  },
});

export type Locale = (typeof routing.locales)[number];
