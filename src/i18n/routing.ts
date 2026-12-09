import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "ro"],
  defaultLocale: "en",
  // no automatic redirect by browser language: the visitor chooses
  localeDetection: false,
  pathnames: {
    "/": "/",
    "/comanda": "/comanda",
    "/comanda/confirmare": "/comanda/confirmare",
    "/verifica-actul": "/verifica-actul",
    "/preturi": "/preturi",
    "/firme": "/firme",
    "/urmareste": "/urmareste",
    "/urmareste/[id]": "/urmareste/[id]",
    "/urmareste/[id]/fisa": "/urmareste/[id]/fisa",
    "/termeni": "/termeni",
    "/confidentialitate": "/confidentialitate",
    "/cookies": "/cookies",
  },
});

export type Locale = (typeof routing.locales)[number];
