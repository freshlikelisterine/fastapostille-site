import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { LegalPage, legalTitle } from "@/components/LegalPage";

export async function generateMetadata({ params }: PageProps<"/[locale]/terms">): Promise<Metadata> {
  const { locale } = await params;
  return { title: await legalTitle(locale, "terms") };
}

export default async function TermsPage({ params }: PageProps<"/[locale]/terms">) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <LegalPage kind="terms" />;
}
