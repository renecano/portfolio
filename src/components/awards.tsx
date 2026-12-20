import Image from "next/image";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { formatDate } from "@/lib/certifications";
import { cssVars } from "@/lib/css-vars";
import { getCertImage, getProfile, getProject } from "@/lib/content";
import { localizedPath } from "@/lib/site";
import { SectionHeading } from "./section-heading";

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/** "1º" → número que rueda hasta 1, con el sufijo al lado (el lugar completo lo dice el texto de la tarjeta). */
function Rank({ big, i }: { big: string; i: number }) {
  const digit = Number(big.match(/^\d/)?.[0] ?? 0);
  return (
    <div aria-hidden="true" className="absolute top-3 left-5 z-2 flex text-[110px] leading-none font-bold tracking-[-0.07em] sm:text-[120px]">
      <span className="roll">
        <span style={cssVars({ "--d": digit, "--i": i })}>
          {DIGITS.map((d) => (
            <b key={d}>{d}</b>
          ))}
        </span>
      </span>
      <span className="mt-[0.14em] ml-[0.04em] text-[0.42em] leading-none">{big.replace(/^\d/, "")}</span>
    </div>
  );
}

/** Concursos: tarjetas con la imagen del proyecto; los demás premios como cifras; el historial completo plegado. */
export async function Awards({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "achievements" });
  const profile = getProfile(locale);
  const items = profile.highlights.map((h) => {
    const project = h.projectSlug ? getProject(locale, h.projectSlug) : null;
    const href = project ? localizedPath(locale, { pathname: "/projects/[slug]", params: { slug: project.slug } }) : `${localizedPath(locale, "/")}#certifications`;
    return { ...h, project, href, image: project?.media[0] ?? null };
  });
  const cards = items.filter((h) => h.image);
  const tiles = items.filter((h) => !h.image);

  return (
    <section aria-labelledby="awards" data-reveal className="band defer-render py-24 sm:py-28">
      <div className="relative mx-auto max-w-[1200px] px-5 sm:px-8">
        <SectionHeading id="awards" title={t("title")} aside={t("count", { count: profile.highlights.length })} />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((h, i) => (
            <li
              key={h.title}
              style={{ ...cssVars({ "--i": i }), background: "#0b0e16", color: "#fff" }}
              className="award glow relative h-[340px] overflow-hidden rounded-[22px] sm:h-[420px]"
            >
              <Image src={h.image!.src} alt="" aria-hidden="true" fill sizes="(min-width: 1024px) 290px, (min-width: 640px) 50vw, 100vw" className="object-cover" />
              <div aria-hidden="true" className="award-shade absolute inset-0 z-1" />
              <Rank big={h.big} i={i} />
              <div className="absolute inset-x-5 bottom-5 z-2">
                <h3 className="text-[26px] leading-tight font-semibold tracking-[-0.025em]">
                  <a href={h.href} aria-label={t("seeProject", { title: h.title })} className="no-underline after:absolute after:inset-0 after:z-4 after:content-['']">
                    {h.title}
                  </a>
                </h3>
                <p className="mt-1.5 text-sm leading-normal" style={{ color: "rgba(255,255,255,0.82)" }}>
                  {h.meta}
                </p>
                <p className="mt-3 inline-block rounded-full px-2.5 py-1 text-xs backdrop-blur" style={{ background: "rgba(255,255,255,0.14)" }}>
                  {h.when}
                </p>
              </div>
            </li>
          ))}
        </ul>
        {tiles.length ? (
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {tiles.map((h, i) => (
              <li key={h.title} style={cssVars({ "--i": i + cards.length })} className="award glow relative flex items-center gap-6 overflow-hidden rounded-[22px] border border-line bg-surface p-6">
                <p aria-hidden="true" className="shrink-0 text-6xl leading-none font-bold tracking-[-0.06em] text-accent-text">
                  {h.big}
                </p>
                <div className="min-w-0">
                  <h3 className="text-lg font-semibold">
                    <a href={h.href} className="no-underline after:absolute after:inset-0 after:z-4 after:content-['']">
                      {h.title}
                    </a>
                  </h3>
                  <p className="text-[15px] text-muted">{h.meta}</p>
                  <p className="mt-1 font-mono text-xs text-muted">{h.when}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : null}
        <details className="group mt-6 rounded-2xl border border-line bg-surface px-5">
          <summary className="flex min-h-12 cursor-pointer items-center font-semibold">{t("allTitle", { count: profile.achievements.length })}</summary>
          <ol>
            {profile.achievements.map((a) => {
              const evidence = a.evidence ? getCertImage(a.evidence) : null;
              return (
                <li key={a.title} className="grid gap-x-6 gap-y-1 border-t border-line py-4 sm:grid-cols-[8rem_1fr]">
                  <p className="font-mono text-sm text-muted">
                    <time dateTime={a.date}>{formatDate(`${a.date}-01`, locale)}</time>
                  </p>
                  <div>
                    <p className="font-semibold">{a.title}</p>
                    <p className="text-muted">{a.detail}</p>
                    {evidence ? (
                      <a href={evidence.full.src} target="_blank" rel="noopener" className="mt-1 inline-flex min-h-11 items-center text-sm font-medium text-accent-text">
                        {t("evidence")} <span aria-hidden="true">&nbsp;↗</span>
                      </a>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>
        </details>
      </div>
    </section>
  );
}
