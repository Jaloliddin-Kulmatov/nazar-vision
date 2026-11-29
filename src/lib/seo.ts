import type { Metadata } from "next";
import { site } from "@/config/site";
import { routing } from "@/i18n/routing";

/** Search snippets get cut at about 160 characters: end on a full sentence, or on a word with "…". */
export function snippet(text: string, max = 160): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
  if (end > max * 0.5) return cut.slice(0, end + 1);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

/** Canonical address and the same page in every language (hreflang). `path` is "" for home or e.g. "/pilot". */
export function alternatesFor(locale: string, path: string): Metadata["alternates"] {
  return {
    canonical: `${site.url}/${locale}${path}`,
    languages: {
      ...Object.fromEntries(routing.locales.map((l) => [l, `${site.url}/${l}${path}`])),
      "x-default": `${site.url}/${routing.defaultLocale}${path}`,
    },
  };
}

/** Title, short description, canonical, language versions and link-preview text for one page. */
export function pageMeta(locale: string, path: string, title: string, description: string, opts: { absoluteTitle?: boolean } = {}): Metadata {
  const desc = snippet(description);
  return {
    title: opts.absoluteTitle ? { absolute: title } : title,
    description: desc,
    alternates: alternatesFor(locale, path),
    openGraph: { title, description: desc, url: `${site.url}/${locale}${path}` },
  };
}
