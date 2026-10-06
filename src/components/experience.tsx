import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getProjectSlugs, getProfile } from "@/lib/content";
import { localizedPath } from "@/lib/site";
import { SectionHeading } from "./section-heading";

export async function Experience({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "experience" });
  const profile = getProfile(locale);
  const featured = new Set(getProjectSlugs());

  return (
    <section aria-labelledby="experience" className="defer-render mx-auto max-w-[1240px] px-5 py-14 sm:px-8">
      <SectionHeading id="experience" title={t("title")} />
      <div className="mt-8 grid gap-6 lg:grid-cols-[3fr_2fr]">
        <div className="rounded-3xl border border-line bg-surface p-6 shadow-card sm:p-8">
          <h3 className="flex items-center gap-2 font-display text-lg font-bold"><span aria-hidden="true" className="bg-brand size-2.5 rounded-full" />{t("experienceHeading")}</h3>
          <ol className="mt-4">
            {profile.experience.map((e) => (
              <li key={e.title + e.org} className="border-b border-line py-5 last:border-0">
                <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                  <h4 className="font-display text-lg font-bold">{e.title}</h4>
                  <p className="font-mono text-sm text-muted">{e.period}</p>
                </div>
                <p className="text-muted">{e.org}</p>
                <ul className="mt-3 flex flex-col gap-2">
                  {e.bullets.map((b) => (
                    <li
                      key={b.text}
                      className="relative pl-6 before:absolute before:top-[0.8em] before:left-1 before:h-px before:w-2.5 before:bg-accent before:rounded-full before:h-1.5 before:w-1.5 before:top-[0.65em]"
                    >
                      {b.text}
                    </li>
                  ))}
                </ul>
                {e.projectSlug && featured.has(e.projectSlug) ? (
                  <a href={localizedPath(locale, { pathname: "/projects/[slug]", params: { slug: e.projectSlug } })}
                    className="mt-2 inline-flex min-h-11 items-center text-sm font-bold text-accent"
                  >
                    {t("seeProject")} <span aria-hidden="true">→</span>
                  </a>
                ) : null}
              </li>
            ))}
          </ol>
        </div>
        <div className="rounded-3xl border border-line bg-surface p-6 shadow-card sm:p-8">
          <h3 className="flex items-center gap-2 font-display text-lg font-bold"><span aria-hidden="true" className="bg-brand size-2.5 rounded-full" />{t("educationHeading")}</h3>
          <ul className="mt-4">
            {profile.education.map((ed) => (
              <li key={ed.degree} className="border-b border-line py-5 last:border-0">
                <h4 className="font-display text-lg font-bold">{ed.degree}</h4>
                <p className="text-muted">
                  {ed.institution} · {ed.campus}
                </p>
                <p className="mt-1 font-mono text-sm text-muted">{ed.status}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
