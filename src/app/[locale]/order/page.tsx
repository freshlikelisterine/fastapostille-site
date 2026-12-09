import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { OrderWizard } from "@/components/order/OrderWizard";
const stripeTestMode = () => false;

export async function generateMetadata({ params }: PageProps<"/[locale]/order">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "order" });
  return { title: t("metaTitle"), robots: { index: true } };
}

export default async function OrderPage({ params }: PageProps<"/[locale]/order">) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <div className="wrap">
      <OrderWizard testMode={stripeTestMode()} />
    </div>
  );
}
