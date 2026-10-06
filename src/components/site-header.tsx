import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { localizedPath } from "@/lib/site";
import { LanguageSwitcher } from "./language-switcher";
import { MobileNav } from "./mobile-nav";
import { ThemeSwitcher } from "./theme-switcher";

export const SECTION_IDS = {
  projects: "projects",
  certifications: "certifications",
  experience: "experience",
  contact: "contact",
} as const;

export async function SiteHeader({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "nav" });
  const home = localizedPath(locale, "/");
  const links = (Object.keys(SECTION_IDS) as (keyof typeof SECTION_IDS)[]).map((key) => ({
    href: `${home}#${SECTION_IDS[key]}`,
    label: t(key),
  }));
  // Los componentes de cliente reciben sus textos ya resueltos: next-intl no viaja al navegador.
  const language = { text: t("switchTo"), label: t("switchToLabel"), target: locale === "es" ? "en" : "es" } as const;
  const theme = { legend: t("theme"), system: t("themeSystem"), light: t("themeLight"), dark: t("themeDark") };

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-[var(--header)] backdrop-blur-md">
      <div className="relative mx-auto flex max-w-[1240px] items-center justify-between gap-4 px-5 py-3 sm:px-8">
        <a href={home} className="inline-flex min-h-11 items-center gap-2.5 font-display text-[17px] font-bold no-underline">
          <span aria-hidden="true" className="bg-brand inline-flex size-9 items-center justify-center rounded-xl font-mono text-sm text-white shadow-glow">
            {t("monogram")}
          </span>
          <span>
            {t("brand")}
            <span className="text-accent">/</span>
            <span className="font-medium text-muted">{t("brandSuffix")}</span>
          </span>
        </a>
        <nav aria-label={t("label")} className="hidden items-center gap-1 text-[15px] font-semibold lg:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="rounded-xl px-3.5 py-2 no-underline hover:bg-surface-2 hover:text-accent">
              {l.label}
            </a>
          ))}
        </nav>
        {/* En pantallas chicas el idioma y el tema viven dentro del menú. */}
        <div className="hidden items-center gap-2 lg:flex">
          <LanguageSwitcher labels={language} />
          <ThemeSwitcher name="theme" labels={theme} />
        </div>
        <MobileNav links={links} labels={{ open: t("menuOpen"), close: t("menuClose"), nav: t("label") }} language={language} theme={theme} />
      </div>
    </header>
  );
}
