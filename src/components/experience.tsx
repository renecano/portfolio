import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { cssVars } from "@/lib/css-vars";
import { getProjectSlugs, getProfile } from "@/lib/content";
import { localizedPath } from "@/lib/site";
import { SectionHeading } from "./section-heading";

/** Experiencia en línea de tiempo (se dibuja al llegar) y educación al lado. */
export async function Experience({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "experience" });
  const profile = getProfile(locale);
  const featured = new Set(getProjectSlugs());

  return (
    <section aria-labelledby="experience" data-reveal className="defer-render py-24 sm:py-28">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <SectionHeading id="experience" title={t("title")} />
        <div className="grid gap-10 lg:grid-cols-[3fr_2fr] lg:gap-14">
          <div>
            <h3 className="mb-5 text-[13px] font-medium text-muted">{t("experienceHeading")}</h3>
            <ol className="timeline relative flex flex-col gap-4 pl-9">
              {profile.experience.map((e, i) => (
                <li key={e.title + e.org} style={cssVars({ "--i": i })} className="tl-item glow relative rounded-2xl border border-line bg-surface p-5 sm:p-6">
                  <span aria-hidden="true" className="absolute top-7 -left-[34px] size-4 rounded-full border-4 border-bg bg-accent" />
                  <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                    <h4 className="text-lg font-semibold tracking-tight">{e.title}</h4>
                    <p className="font-mono text-[13px] text-muted">{e.period}</p>
                  </div>
                  <p className="text-[15px] text-accent-text">{e.context}</p>
                  <ul className="mt-3 flex flex-col gap-2 text-[15px] leading-relaxed">
                    {e.bullets.map((b) => (
                      <li key={b.text} className="relative pl-5 before:absolute before:top-[0.62em] before:left-0.5 before:size-1.5 before:rounded-full before:bg-accent-text">
                        {b.text}
                      </li>
                    ))}
                  </ul>
                  {e.projectSlug && featured.has(e.projectSlug) ? (
                    <a
                      href={localizedPath(locale, { pathname: "/projects/[slug]", params: { slug: e.projectSlug } })}
                      className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-accent-text"
                    >
                      {t("seeProject")} <span aria-hidden="true">→</span>
                    </a>
                  ) : null}
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h3 className="mb-5 text-[13px] font-medium text-muted">{t("educationHeading")}</h3>
            <ul className="flex flex-col gap-4">
              {profile.education.map((ed, i) => (
                <li key={ed.degree} style={cssVars({ "--i": i + 1 })} className="stagger glow relative overflow-hidden rounded-2xl border border-line bg-surface p-6">
                  <h4 className="text-lg font-semibold tracking-tight">{ed.degree}</h4>
                  <p className="mt-1 text-muted">
                    {ed.institution} · {ed.campus}
                  </p>
                  <p className="mt-3 inline-block rounded-full bg-accent-soft px-3 py-1 font-mono text-[13px] text-accent-text">{ed.status}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
