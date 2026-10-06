import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Analytics } from "@vercel/analytics/next";
import { ThemeProvider } from "@/components/theme-provider";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { routing, type Locale } from "@/i18n/routing";
import { getProfile } from "@/lib/content";
import { getSiteUrl, isIndexable, languageAlternates } from "@/lib/site";
import { jetbrainsMono, manrope, sora } from "../fonts";
import "../globals.css";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const dynamicParams = false;

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f5ff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0e1f" },
  ],
  colorScheme: "light dark",
};

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale: raw } = await params;
  if (!hasLocale(routing.locales, raw)) return {};
  const locale = raw as Locale;
  const profile = getProfile(locale);
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    metadataBase: new URL(getSiteUrl()),
    title: { default: profile.meta.title, template: `%s · ${t("siteName")}` },
    description: profile.meta.description,
    applicationName: t("siteName"),
    authors: [{ name: profile.hero.name, url: profile.contact.github }],
    alternates: { languages: languageAlternates("/") },
    openGraph: {
      type: "website",
      siteName: t("siteName"),
      locale: locale === "es" ? "es_MX" : "en_US",
      alternateLocale: locale === "es" ? ["en_US"] : ["es_MX"],
    },
    twitter: { card: "summary_large_image" },
    robots: isIndexable() ? { index: true, follow: true } : { index: false, follow: false },
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "meta" });

  return (
    <html lang={locale} suppressHydrationWarning className={`${sora.variable} ${manrope.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-dvh bg-bg font-sans text-[17px] leading-relaxed text-ink antialiased">
        <a href="#main" className="skip-link">
          {t("skipToContent")}
        </a>
        {/* Sin NextIntlClientProvider: los componentes de cliente reciben sus textos por props. */}
        <ThemeProvider>
          <SiteHeader locale={locale} />
          {children}
          <SiteFooter locale={locale} />
        </ThemeProvider>
        {/* El script de Vercel Web Analytics solo existe en despliegues de Vercel (sin cookies). */}
        {process.env.VERCEL === "1" ? <Analytics /> : null}
      </body>
    </html>
  );
}
