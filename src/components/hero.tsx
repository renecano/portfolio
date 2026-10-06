import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getProfile } from "@/lib/content";

const TONES = {
  coral: "bg-coral text-night",
  sun: "bg-sun text-night",
  mint: "bg-mint text-night",
  violet: "bg-violet text-night",
} as const;

export async function Hero({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "hero" });
  const cv = await getTranslations({ locale, namespace: "cv" });
  const profile = getProfile(locale);

  return (
    <section aria-labelledby="hero-title" className="halos">
      <div className="mx-auto grid max-w-[1240px] gap-5 px-5 pt-10 pb-12 sm:px-8 sm:pt-16 lg:grid-cols-[1.55fr_1fr]">
        <div className="relative min-w-0 overflow-hidden rounded-[2rem] border border-line bg-surface/80 p-7 shadow-card backdrop-blur-sm sm:p-11">
          <p className="rise inline-flex items-center gap-2 rounded-full border border-line bg-surface-2 py-1 pr-3.5 pl-1 text-sm font-semibold">
            <span className="bg-brand rounded-full px-2.5 py-0.5 text-xs font-bold text-white">{profile.highlights[0].big}</span>
            {profile.highlights[0].title}
          </p>
          <h1 id="hero-title" className="rise rise-1 mt-6 font-display text-5xl leading-none font-extrabold tracking-[-0.04em] sm:text-7xl">
            {profile.hero.name}
          </h1>
          <p className="rise rise-1 text-brand mt-4 font-display text-2xl leading-tight font-semibold sm:text-3xl">{profile.hero.headline}</p>
          <p className="rise rise-2 mt-5 max-w-[52ch] text-lg text-muted">{profile.hero.role}</p>
          <div className="rise rise-3 mt-8 flex flex-wrap gap-3">
            <a
              href={`/cv/${cv("fileName")}`}
              download
              aria-label={t("ctaCvLabel")}
              className="bg-brand inline-flex min-h-13 items-center gap-2.5 rounded-2xl px-6 font-bold text-white no-underline shadow-glow transition-transform hover:-translate-y-0.5"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 3v12m0 0l-5-5m5 5l5-5M5 21h14" />
              </svg>
              {t("ctaCv")}
            </a>
            <a href="#chat" className="inline-flex min-h-13 items-center gap-2.5 rounded-2xl border border-line bg-surface px-5 font-bold no-underline shadow-soft hover:border-accent">
              {t("ctaChat")}
              <span className="rounded-full bg-chip px-2 py-0.5 text-xs font-bold text-chip-ink">{t("comingSoon")}</span>
            </a>
            <a href="#contact" className="inline-flex min-h-13 items-center px-3 font-semibold underline underline-offset-[6px] hover:text-accent">
              {t("ctaContact")}
            </a>
          </div>
        </div>
        <ul aria-label={t("highlightsLabel")} className="grid grid-cols-2 gap-5">
          {profile.highlights.map((h, i) => (
            <li key={h.title} className={`lift flex flex-col justify-between rounded-[1.75rem] p-5 shadow-card sm:p-6 ${TONES[h.tone]} ${i === 0 || i === 3 ? "col-span-2" : ""}`}>
              <span className={`font-display leading-none font-extrabold tracking-tight ${i === 0 ? "text-6xl sm:text-7xl" : "text-5xl"}`}>{h.big}</span>
              <span className="mt-4">
                <span className="block font-bold">{h.title}</span>
                <span className="block text-sm font-medium text-night/80">{h.meta}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
