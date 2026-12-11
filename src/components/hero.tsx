import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { CHAT_ENABLED } from "@/lib/chat-flag";
import { getProfile } from "@/lib/content";
import { ProfileBadge } from "./profile-badge";

export async function Hero({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "hero" });
  const cv = await getTranslations({ locale, namespace: "cv" });
  const profile = getProfile(locale);

  return (
    <section aria-labelledby="hero-title" className="mx-auto max-w-[1200px] overflow-x-clip px-5 pt-14 pb-10 sm:px-8 sm:pt-20">
      <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-16">
        <div className="min-w-0 lg:pt-6">
          <p className="rise inline-flex items-center gap-2 text-[13px] font-medium text-muted">
            <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-accent" />
            {profile.hero.role}
          </p>
          <h1 id="hero-title" className="rise rise-1 mt-5 text-5xl leading-[1.04] font-semibold tracking-[-0.035em] sm:text-[64px]">
            {profile.hero.name}
          </h1>
          <p className="rise rise-2 mt-5 max-w-[58ch] text-lg leading-relaxed text-muted sm:text-xl">{profile.hero.tagline}</p>
          <dl className="rise rise-2 mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[15px]">
            {profile.hero.facts.map((f) => (
              <div key={f.label} className="flex items-baseline gap-2">
                <dt className="text-muted">{f.label}</dt>
                <dd className="m-0 font-semibold">{f.value}</dd>
              </div>
            ))}
          </dl>
          <div className="rise rise-3 mt-8 flex flex-wrap gap-3">
            <a
              href={`/cv/${cv("fileName")}`}
              download
              aria-label={t("ctaCvLabel")}
              className="btn-glow inline-flex min-h-11 items-center gap-2 rounded-lg bg-accent px-4.5 text-[15px] font-semibold text-on-accent no-underline hover:bg-accent-hover"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 3v12m0 0l-5-5m5 5l5-5M5 21h14" />
              </svg>
              {t("ctaCv")}
            </a>
            <a href="#contact" className="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface px-4.5 text-[15px] font-semibold no-underline hover:border-ink/40">
              {t("ctaContact")}
            </a>
            {CHAT_ENABLED ? (
              <a href="#chat" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-surface px-4.5 text-[15px] font-semibold no-underline hover:border-ink/40">
                {t("ctaChat")}
                <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs font-medium text-accent-text">{t("chatBadge")}</span>
              </a>
            ) : null}
          </div>
          {/* Logros junto a la credencial: llenan la columna izquierda y en móvil aparecen antes que ella. */}
          <dl aria-label={t("highlightsLabel")} className="rise rise-3 hero-panel mt-12 grid grid-cols-2 overflow-hidden rounded-2xl border border-line bg-surface">
            {profile.highlights.map((h, i) => (
              <div
                key={h.title}
                className={`min-w-0 border-line px-4 py-4 sm:px-5 sm:py-5 ${i % 2 === 0 ? "border-r" : ""} ${i < profile.highlights.length - 2 ? "border-b" : ""}`}
              >
                <dt className="text-[13px] text-muted">{h.title}</dt>
                <dd className="m-0 mt-1.5 text-3xl font-semibold tracking-tight">{h.big}</dd>
                <dd className="m-0 mt-0.5 text-[13px] text-muted">{h.meta}</dd>
              </div>
            ))}
          </dl>
        </div>
        <ProfileBadge locale={locale} />
      </div>

    </section>
  );
}
