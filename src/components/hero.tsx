import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { CHAT_ENABLED } from "@/lib/chat-flag";
import { getProfile } from "@/lib/content";
import { HeroWaves } from "./hero-waves";
import { KineticName } from "./kinetic-name";

/** "Trabajo con **IA** y **web**" → texto con las partes entre ** en negritas. */
function Emphasis({ text }: { text: string }) {
  return text.split("**").map((part, i) => (i % 2 ? <b key={i} className="font-semibold text-ink">{part}</b> : part));
}

const ARROW = "M7 17L17 7M8 7h9v9";

function Arrow() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ARROW} />
    </svg>
  );
}

const LINK =
  "inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-bg px-4 text-[15px] font-medium no-underline transition-colors hover:border-accent-text [&>svg]:text-accent-text";

export async function Hero({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "hero" });
  const cv = await getTranslations({ locale, namespace: "cv" });
  const profile = getProfile(locale);

  return (
    <section aria-labelledby="hero-title" className="relative overflow-x-clip">
      <HeroWaves className="pointer-events-none absolute inset-x-0 bottom-0 h-[17%] w-full lg:h-[26%]" />
      <div className="relative mx-auto grid max-w-[1200px] items-center gap-2 px-5 pt-6 pb-[20svh] sm:px-8 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-[1.35fr_0.65fr] lg:gap-10 lg:pt-4 lg:pb-[26svh]">
        <div className="order-2 lg:order-1">
          <KineticName
            id="hero-title"
            name={profile.hero.name}
            className="rise text-[clamp(3.1rem,6.6vw,6rem)] leading-[0.95] font-semibold tracking-[-0.05em] whitespace-nowrap"
          />
          <p className="rise rise-1 mt-5 text-base text-muted sm:text-[17px]">{profile.hero.school}</p>
          <p className="rise rise-2 mt-6 max-w-[31rem] text-[clamp(1.5rem,2.6vw,2.1rem)] leading-[1.35] font-medium tracking-[-0.025em] text-muted">
            <Emphasis text={profile.hero.work} />
          </p>
          <div className="rise rise-3 mt-8 flex flex-wrap gap-2.5">
            <a href="#projects" className="btn-glow inline-flex min-h-11 items-center gap-2 rounded-xl bg-accent px-4.5 text-[15px] font-semibold text-on-accent no-underline hover:bg-accent-hover">
              {t("ctaProjects")}
            </a>
            <a href={`/cv/${cv("fileName")}`} download aria-label={t("ctaCvLabel")} className={LINK}>
              {t("ctaCv")}
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 4v12m0 0l-5-5m5 5l5-5M5 20h14" />
              </svg>
            </a>
            <a href={profile.contact.github} target="_blank" rel="noopener noreferrer me" className={LINK}>
              {t("github")}
              <Arrow />
            </a>
            <a href={profile.contact.linkedin} target="_blank" rel="noopener noreferrer me" className={LINK}>
              {t("linkedin")}
              <Arrow />
            </a>
            {CHAT_ENABLED ? (
              <a href="#chat" className={LINK}>
                {t("ctaChat")}
                <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs font-medium text-accent-text">{t("chatBadge")}</span>
              </a>
            ) : null}
          </div>
        </div>
        <div className="relative order-1 justify-self-center lg:order-2">
          <div aria-hidden="true" className="hero-glow" />
          {/* eslint-disable-next-line @next/next/no-img-element -- WebP con transparencia ya optimizados (400/800 px); srcset elige según la densidad */}
          <img
            src="/profile/rene-cano-cutout-400.webp"
            srcSet="/profile/rene-cano-cutout-400.webp 400w, /profile/rene-cano-cutout-800.webp 800w"
            sizes="(min-width: 1024px) 380px, 230px"
            alt={t("photoAlt")}
            width={400}
            height={400}
            decoding="async"
            fetchPriority="high"
            className="hero-photo relative block size-[230px] object-contain lg:size-[min(380px,28vw)]"
          />
        </div>
      </div>
    </section>
  );
}
