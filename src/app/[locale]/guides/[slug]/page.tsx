import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { use } from "react";
import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { ArrowLeft, Clock } from "lucide-react";
import { ButtonLink, Container } from "@/components/ui";
import { DemoCards } from "@/components/sections";
import { Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { site } from "@/config/site";
import { getGuide, guides } from "@/lib/guides";
import { pageMeta } from "@/lib/seo";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => guides.map((g) => ({ locale, slug: g.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/guides/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const g = getGuide(slug);
  if (!g) return {};
  const text = g.text[locale as Locale];
  return { ...pageMeta(locale, `/guides/${slug}`, text.title, text.description), openGraph: { type: "article", title: text.title, description: text.description } };
}

export default function GuidePage({ params }: PageProps<"/[locale]/guides/[slug]">) {
  const { locale, slug } = use(params);
  setRequestLocale(locale);
  const g = getGuide(slug);
  if (!g) notFound();
  const t = useTranslations("guides");
  const text = g.text[locale as Locale];
  const date = new Date(g.updated).toLocaleDateString(locale === "uz" ? "uz-Latn" : locale, { day: "numeric", month: "long", year: "numeric" });
  const ld = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: text.title,
    description: text.description,
    inLanguage: locale,
    dateModified: g.updated,
    url: `${site.url}/${locale}/guides/${g.slug}`,
    publisher: { "@type": "Organization", name: site.name, url: site.url },
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <Container className="max-w-3xl pb-6 pt-8 sm:pt-12">
        <Link href="/guides" className="mb-6 inline-flex min-h-10 items-center gap-1.5 text-sm text-muted hover:text-text">
          <ArrowLeft className="size-4" aria-hidden="true" /> {t("all")}
        </Link>
        <h1 className="font-display text-3xl font-bold leading-tight text-balance sm:text-4xl">{text.title}</h1>
        <p className="mt-4 text-lg text-muted">{text.description}</p>
        <p className="mt-4 flex items-center gap-3 text-sm text-dim">
          <Clock className="size-4" aria-hidden="true" /> {t("minutes", { n: g.minutes })} · {t("updated", { date })}
        </p>
      </Container>
      <Container className="max-w-3xl pb-12">
        {text.blocks.map((b) => (
          <section key={b.h} className="mt-10">
            <h2 className="font-display text-2xl font-bold">{b.h}</h2>
            {b.p?.map((p) => (
              <p key={p} className="mt-4 text-[16px] leading-relaxed text-muted">
                {p}
              </p>
            ))}
            {b.list && (
              <ul className="mt-4 space-y-2.5">
                {b.list.map((it) => (
                  <li key={it} className="flex gap-3 text-[16px] leading-relaxed text-muted">
                    <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-cyan" aria-hidden="true" />
                    <span>{it}</span>
                  </li>
                ))}
              </ul>
            )}
            {b.table && (
              <div className="mt-4 overflow-x-auto rounded-xl border border-line">
                <table className="w-full text-sm">
                  <thead className="bg-panel text-left">
                    <tr>
                      {b.table.head.map((h) => (
                        <th key={h} className="px-4 py-2.5 font-semibold">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.table.rows.map((r) => (
                      <tr key={r.join("|")} className="border-t border-line">
                        {r.map((c, i) => (
                          <td key={i} className={`px-4 py-2.5 ${i === 0 ? "tabular font-medium" : "text-muted"}`}>
                            {c}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ))}

        <div className="mt-14 rounded-2xl border border-cyan/40 bg-gradient-to-br from-cyan/10 via-panel to-panel p-6 sm:p-8">
          <p className="font-display text-xl font-bold">{t("ctaTitle")}</p>
          <p className="mt-2 text-muted">{t("ctaText")}</p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={`/contact?need=check${g.demo ? `&demo=${g.demo}` : ""}`}>{t("ctaButton")}</ButtonLink>
            <ButtonLink href="/pilot" variant="ghost">
              {t("ctaPilot")}
            </ButtonLink>
          </div>
        </div>
      </Container>
      {g.demo && (
        <Container className="pb-16">
          <h2 className="mb-6 font-display text-2xl font-bold">{t("tryDemo")}</h2>
          <DemoCards only={[g.demo]} />
        </Container>
      )}
    </article>
  );
}
