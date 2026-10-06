import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Achievements } from "@/components/achievements";
import { Certifications } from "@/components/certifications";
import { ChatTeaser } from "@/components/chat-teaser";
import { Contact } from "@/components/contact";
import { Experience } from "@/components/experience";
import { FeaturedProjects } from "@/components/featured-projects";
import { Hero } from "@/components/hero";
import { PersonJsonLd } from "@/components/json-ld";
import { OtherProjects } from "@/components/other-projects";
import { SectionHeading } from "@/components/section-heading";
import type { Locale } from "@/i18n/routing";
import { getProfile } from "@/lib/content";
import { getSiteUrl, languageAlternates, localizedPath } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const profile = getProfile(locale);
  if (!profile) return {};
  return {
    title: { absolute: profile.meta.title },
    description: profile.meta.description,
    alternates: { canonical: getSiteUrl() + localizedPath(locale, "/"), languages: languageAlternates("/") },
    openGraph: { title: profile.meta.title, description: profile.meta.description, url: localizedPath(locale, "/") },
  };
}

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "projects" });

  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <PersonJsonLd locale={locale} />
      <Hero locale={locale} />
      <FeaturedProjects locale={locale} />
      <section aria-labelledby="other-projects" className="defer-render mx-auto max-w-[1200px] px-5 py-12 sm:px-8">
        <SectionHeading id="other-projects" title={t("otherTitle")} />
        <OtherProjects locale={locale} />
      </section>
      <ChatTeaser locale={locale} />
      <Certifications locale={locale} />
      <Achievements locale={locale} />
      <Experience locale={locale} />
      <Contact locale={locale} />
    </main>
  );
}
