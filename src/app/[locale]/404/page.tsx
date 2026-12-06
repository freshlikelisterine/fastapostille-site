import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import NotFound from "../not-found";

// rendered as a normal page so the static build has our 404; it is copied to /404.html after the build
export const metadata: Metadata = { robots: { index: false } };

export default async function NotFoundPage({ params }: PageProps<"/[locale]/404">) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <NotFound />;
}
