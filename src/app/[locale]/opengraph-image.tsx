import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";

// the preview shown when a link to the site is shared (WhatsApp, Facebook, email).
// placeholder seal mark (option C2) until the real logo is designed.
export const alt = "FastApostille";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "home" });
  const f = await getTranslations({ locale, namespace: "footer" });
  // static instances of Inter Tight: the image renderer cannot read variable fonts
  const [light, regular] = await Promise.all([
    readFile(join(process.cwd(), "assets/InterTight-300.ttf")),
    readFile(join(process.cwd(), "assets/InterTight-400.ttf")),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "linear-gradient(135deg, #ffffff 0%, #f4f6f9 55%, #e4e9fb 100%)",
          color: "#1c1a1d",
          fontFamily: "Inter Tight",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", fontSize: 34, letterSpacing: "-0.02em" }}>
          <svg width="52" height="52" viewBox="0 0 32 32" style={{ marginRight: 16 }}>
            <circle cx="16" cy="16" r="14.6" fill="none" stroke="#2b45c4" strokeWidth="1.3" />
            <circle cx="16" cy="16" r="11.6" fill="#2b45c4" />
            <path d="M11.4 21.2L16 10.4l4.6 10.8" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="16" cy="17.6" r="1.5" fill="#fff" />
          </svg>
          <span>Fast</span>
          <span style={{ color: "#2b45c4" }}>Apostille</span>
        </div>
        <div style={{ display: "flex", fontSize: 76, fontWeight: 300, lineHeight: 1.05, letterSpacing: "-0.035em", maxWidth: 980 }}>
          {t("title")}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: "#6a6268" }}>
          <span>fastapostille.co.uk</span>
          <span>{f("disclaimer").split(".")[0]}.</span>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Inter Tight", data: light, style: "normal", weight: 300 },
        { name: "Inter Tight", data: regular, style: "normal", weight: 400 },
      ],
    },
  );
}
