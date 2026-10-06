import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { formatDate } from "@/lib/certifications";
import { getProfile } from "@/lib/content";

export async function Hero({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "hero" });
  const cv = await getTranslations({ locale, namespace: "cv" });
  const profile = getProfile(locale);
  const highlights = profile.achievements.slice(0, 4);

  return (
    <section aria-labelledby="hero-title" className="mx-auto flex max-w-[1200px] flex-wrap items-end gap-14 px-5 pt-16 pb-14 sm:px-8 sm:pt-24 sm:pb-18">
      <div className="min-w-0 flex-[999_1_560px]">
        <p className="rise mb-5 font-mono text-sm tracking-[0.02em] text-muted">{profile.hero.role}</p>
        <h1 id="hero-title" className="rise rise-1 text-[52px] leading-[1.02] font-semibold tracking-[-0.03em] sm:text-[76px]">
          {profile.hero.name}
        </h1>
        <p className="rise rise-2 mt-7 max-w-[34ch] text-[21px] leading-[1.45] sm:text-2xl">{profile.hero.tagline}</p>
        <div className="rise rise-3 mt-10 flex flex-wrap gap-3">
          <a
            href={`/cv/${cv("fileName")}`}
            download
            aria-label={t("ctaCvLabel")}
            className="inline-flex min-h-12 items-center gap-2.5 bg-accent px-5.5 font-semibold text-accent-ink no-underline hover:opacity-90"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3v12m0 0l-5-5m5 5l5-5M5 21h14" />
            </svg>
            {t("ctaCv")}
          </a>
          <a href="#contact" className="inline-flex min-h-12 items-center border border-ink px-5.5 font-medium no-underline hover:bg-ink hover:text-bg">
            {t("ctaContact")}
          </a>
          <a href="#chat" className="inline-flex min-h-12 items-center gap-2.5 border border-line px-5.5 font-medium no-underline hover:border-ink">
            {t("ctaChat")}
            <span className="bg-chip px-2 py-0.5 font-mono text-xs text-muted">{t("comingSoon")}</span>
          </a>
        </div>
      </div>
      <dl aria-label={t("highlightsLabel")} className="m-0 flex-[1_1_300px] border-t border-line-strong text-[15px]">
        {highlights.map((a) => (
          <div key={a.title} className="flex justify-between gap-4 border-b border-line py-3.5">
            <dt>{a.title}</dt>
            <dd className="m-0 shrink-0 text-right font-mono text-sm text-muted">{formatDate(`${a.date}-01`, locale)}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
