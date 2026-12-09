import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";

const base = (process.env.SITE_URL || "https://fastapostille.co.uk").replace(/\/$/, "");

// public content pages only: order steps, confirmation and tracking stay out of search
const pages = ["/", "/comanda", "/verifica-actul", "/preturi", "/firme", "/termeni", "/confidentialitate", "/cookies"] as const;

const path = (page: (typeof pages)[number], locale: "en" | "ro") => {
  const p = routing.pathnames[page];
  const local = typeof p === "string" ? p : p[locale];
  return `${base}/${locale}${local === "/" ? "" : local}`;
};

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map((page) => ({
    url: path(page, "en"),
    changeFrequency: "monthly",
    priority: page === "/" ? 1 : page === "/comanda" || page === "/preturi" ? 0.8 : 0.5,
    alternates: { languages: { en: path(page, "en"), ro: path(page, "ro") } },
  }));
}
