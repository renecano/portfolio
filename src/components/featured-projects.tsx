import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getProjectPage, getProjects } from "@/lib/content";
import { localizedPath } from "@/lib/site";
import { ProjectMedia } from "./project-media";
import { SectionHeading } from "./section-heading";

export async function FeaturedProjects({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "projects" });
  const { featured } = getProjects(locale);

  return (
    <section aria-labelledby="projects" className="mx-auto max-w-[1200px] px-5 py-12 sm:px-8">
      <SectionHeading id="projects" title={t("featuredTitle")} aside={t("featuredNote")} />
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {featured.map((p, i) => {
          const page = getProjectPage(locale, p.slug);
          const href = { pathname: "/projects/[slug]", params: { slug: p.slug } } as const;
          return (
            <article key={p.slug} className="flex min-w-0 flex-col border border-line bg-surface">
              <div className="aspect-[16/10] overflow-hidden border-b border-line">
                <ProjectMedia
                  media={p.media}
                  diagram={page!.diagram}
                  sizes="(min-width: 1024px) 576px, 100vw"
                  preload={i === 0}
                />
              </div>
              <div className="flex flex-1 flex-col gap-3 p-6 sm:p-7">
                <p className="font-mono text-[13px] text-muted">{p.badge}</p>
                <h3 className="text-[28px] leading-tight font-semibold tracking-[-0.015em]">
                  <a href={localizedPath(locale, href)} className="no-underline hover:text-accent">
                    {p.title}
                  </a>
                </h3>
                <p className="text-[17px] text-muted">{p.subtitle}</p>
                <p>{p.summary}</p>
                <div className="mt-auto flex flex-col gap-4 pt-3">
                  <div className="border border-line bg-bg px-4 py-3">
                    <div className="font-mono text-xs tracking-[0.06em] text-muted uppercase">{p.fact.label}</div>
                    <div className="mt-1 text-xl font-semibold">{p.fact.value}</div>
                  </div>
                  <ul className="flex flex-wrap gap-1.5">
                    {p.tags.map((tag) => (
                      <li key={tag} className="bg-chip px-2 py-1 font-mono text-xs">
                        {tag}
                      </li>
                    ))}
                  </ul>
                  <a href={localizedPath(locale, href)} aria-label={t("readCaseLabel", { title: p.title })} className="font-medium text-accent">
                    {t("readCase")} <span aria-hidden="true">→</span>
                  </a>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
