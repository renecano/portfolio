import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { formatDate } from "@/lib/certifications";
import { getCertImage, getProfile } from "@/lib/content";
import { SectionHeading } from "./section-heading";

export async function Achievements({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "achievements" });
  const profile = getProfile(locale);

  return (
    <section aria-labelledby="achievements" className="defer-render mx-auto max-w-[1200px] px-5 py-12 sm:px-8">
      <SectionHeading id="achievements" title={t("title")} />
      <div className="mt-8 grid gap-12 lg:grid-cols-[3fr_2fr]">
        <div>
          <h3 className="font-mono text-sm tracking-[0.06em] text-muted uppercase">{t("awardsHeading")}</h3>
          <ol className="mt-4">
            {profile.achievements.map((a) => {
              const evidence = a.evidence ? getCertImage(a.evidence) : null;
              return (
                <li key={a.title} className="grid gap-x-6 gap-y-1 border-b border-line py-4 sm:grid-cols-[8rem_1fr]">
                  <p className="font-mono text-sm text-muted">
                    <time dateTime={a.date}>{formatDate(`${a.date}-01`, locale)}</time>
                  </p>
                  <div>
                    <p className="font-semibold">{a.title}</p>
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
        <div>
          <h3 className="font-mono text-sm tracking-[0.06em] text-muted uppercase">{t("skillsHeading")}</h3>
          <dl className="mt-4">
            {profile.skills.map((s) => (
              <div key={s.group} className="border-b border-line py-4">
                <dt className="font-semibold">{s.group}</dt>
                <dd className="m-0 mt-2">
                  <ul className="flex flex-wrap gap-1.5">
                    {s.items.map((i) => (
                      <li key={i} className="bg-chip px-2 py-1 font-mono text-xs">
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
