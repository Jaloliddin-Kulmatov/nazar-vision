import type { Metadata } from "next";
import { use } from "react";
import { useTranslations } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowRight, Clock } from "lucide-react";
import { Container, PageHero } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { guides } from "@/lib/guides";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/guides">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "guides" });
  const seo = await getTranslations({ locale, namespace: "seo" });
  return pageMeta(locale, "/guides", seo("guides"), t("subtitle"));
}

export default function GuidesPage({ params }: PageProps<"/[locale]/guides">) {
  const { locale } = use(params);
  setRequestLocale(locale);
  const t = useTranslations("guides");
  return (
    <>
      <PageHero eyebrow={t("eyebrow")} title={t("title")} subtitle={t("subtitle")} />
      <Container className="py-12 sm:py-16">
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {guides.map((g) => {
            const text = g.text[locale as Locale];
            return (
              <li key={g.slug}>
                <Link href={`/guides/${g.slug}`} className="group flex h-full flex-col rounded-xl border border-line bg-panel/60 p-6 transition-colors hover:border-cyan">
                  <p className="flex items-center gap-1.5 text-xs text-dim">
                    <Clock className="size-3.5" aria-hidden="true" /> {t("minutes", { n: g.minutes })}
                  </p>
                  <h2 className="mt-3 font-display text-lg font-bold leading-snug">{text.title}</h2>
                  <p className="mt-2 flex-1 text-sm text-muted">{text.description}</p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-cyan">
                    {t("read")} <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </Container>
    </>
  );
}
