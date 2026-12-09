import type { MetadataRoute } from "next";

const base = (process.env.SITE_URL || "https://fastapostille.co.uk").replace(/\/$/, "");

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/admin","/en/track/", "/ro/urmareste/", "/en/order/confirmed", "/ro/comanda/confirmare"] },
    sitemap: `${base}/sitemap.xml`,
  };
}
