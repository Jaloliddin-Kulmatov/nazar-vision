import type { Metadata } from "next";
import { use } from "react";
import { pageMeta } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";
import LegalPage from "@/components/LegalPage";

export async function generateMetadata({ params }: PageProps<"/[locale]/terms">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "terms" });
  const seo = await getTranslations({ locale, namespace: "seo" });
  return pageMeta(locale, "/terms", seo("terms"), t("subtitle"));
}

export default function Page({ params }: PageProps<"/[locale]/terms">) {
  const { locale } = use(params);
  setRequestLocale(locale);
  return <LegalPage namespace="terms" />;
}
