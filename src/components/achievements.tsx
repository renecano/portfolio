import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { formatDate } from "@/lib/certifications";
import { getCertImage, getProfile } from "@/lib/content";
import { SectionHeading } from "./section-heading";

export async function Achievements({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "achievements" });
  const profile = getProfile(locale);

  return (
    <section aria-labelledby="achievements" className="defer-render mx-auto max-w-[1240px] px-5 py-14 sm:px-8">
      <SectionHeading id="achievements" title={t("title")} />
      <div className="mt-8 grid gap-6 lg:grid-cols-[3fr_2fr]">
        <div className="rounded-3xl border border-line bg-surface p-6 shadow-card sm:p-8">
          <h3 className="flex items-center gap-2 font-display text-lg font-bold"><span aria-hidden="true" className="bg-brand size-2.5 rounded-full" />{t("awardsHeading")}</h3>
          <ol className="mt-4">
            {profile.achievements.map((a) => {
              const evidence = a.evidence ? getCertImage(a.evidence) : null;
              return (
                <li key={a.title} className="grid gap-x-6 gap-y-1 border-b border-line py-4 last:border-0 sm:grid-cols-[8rem_1fr]">
                  <p className="font-mono text-sm text-muted">
                    <time dateTime={a.date}>{formatDate(`${a.date}-01`, locale)}</time>
                  </p>
                  <div>
                    <p className="font-display font-bold">{a.title}</p>
                    <p className="text-muted">{a.detail}</p>
                    {evidence ? (
                      <a href={evidence.full.src} target="_blank" rel="noopener" className="mt-1 inline-block text-sm font-medium text-accent">
                        {t("evidence")} <span aria-hidden="true">↗</span>
                      </a>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
        <div className="rounded-3xl border border-line bg-surface p-6 shadow-card sm:p-8">
          <h3 className="flex items-center gap-2 font-display text-lg font-bold"><span aria-hidden="true" className="bg-brand size-2.5 rounded-full" />{t("skillsHeading")}</h3>
          <dl className="mt-4">
            {profile.skills.map((s) => (
              <div key={s.group} className="border-b border-line py-4 last:border-0">
                <dt className="font-display font-bold">{s.group}</dt>
                <dd className="m-0 mt-2">
                  <ul className="flex flex-wrap gap-1.5">
                    {s.items.map((i) => (
                      <li key={i} className="rounded-full bg-chip px-2.5 py-1 text-xs font-bold text-chip-ink">
                        {i}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
