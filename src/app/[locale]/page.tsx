import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { Awards } from "@/components/awards";
import { Certifications } from "@/components/certifications";
import { ChatSection } from "@/components/chat/chat-section";
import { Contact } from "@/components/contact";
import { Experience } from "@/components/experience";
import { Hero } from "@/components/hero";
import { PersonJsonLd } from "@/components/json-ld";
import { Languages } from "@/components/languages";
import { PageEffects } from "@/components/page-effects";
import { ProjectsSection } from "@/components/projects-section";
import { TechSection } from "@/components/tech-section";
import type { Locale } from "@/i18n/routing";
import { CHAT_ENABLED } from "@/lib/chat-flag";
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

  return (
    <main id="main" tabIndex={-1} className="relative outline-none">
      <PersonJsonLd locale={locale} />
      <PageEffects />
      <Hero locale={locale} />
      <Awards locale={locale} />
      <TechSection locale={locale} />
      <ProjectsSection locale={locale} />
      {CHAT_ENABLED ? <ChatSection locale={locale} /> : null}
      <Experience locale={locale} />
      <Certifications locale={locale} />
      <Languages locale={locale} />
      <Contact locale={locale} />
    </main>
  );
}
