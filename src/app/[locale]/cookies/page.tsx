import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { LegalPage, legalTitle } from "@/components/LegalPage";

export async function generateMetadata({ params }: PageProps<"/[locale]/cookies">): Promise<Metadata> {
  const { locale } = await params;
  return { title: await legalTitle(locale, "cookies") };
}

export default async function CookiesPage({ params }: PageProps<"/[locale]/cookies">) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <LegalPage kind="cookies" />;
}
