import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { getProjectSlugs } from "@/lib/content";
import { getSiteUrl, languageAlternates, localizedPath } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  const hrefs = [
    { href: "/" as const, priority: 1 },
    ...getProjectSlugs().map((slug) => ({ href: { pathname: "/projects/[slug]" as const, params: { slug } }, priority: 0.8 })),
    { href: { pathname: "/how-the-chat-works" as const, params: {} }, priority: 0.3 },
  ];
  return hrefs.flatMap(({ href, priority }) =>
    routing.locales.map((locale) => ({
      url: base + localizedPath(locale, href),
      changeFrequency: "monthly" as const,
      priority,
      alternates: { languages: languageAlternates(href) },
    })),
  );
}
