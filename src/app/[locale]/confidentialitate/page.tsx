import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { LegalPage, legalTitle } from "@/components/LegalPage";

export async function generateMetadata({ params }: PageProps<"/[locale]/confidentialitate">): Promise<Metadata> {
  const { locale } = await params;
  return { title: await legalTitle(locale, "privacy") };
}

export default async function PrivacyPage({ params }: PageProps<"/[locale]/confidentialitate">) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <LegalPage kind="privacy" />;
}
