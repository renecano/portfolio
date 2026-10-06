import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getProjects } from "@/lib/content";
import { areaCounts } from "@/lib/projects";
import { ProjectCard } from "./project-card";
import { ProjectFilter } from "./project-filter";

export async function ProjectsSection({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "projects" });
  const { projects } = getProjects(locale);
  const large = projects.filter((p) => p.size === "large");
  const compact = projects.filter((p) => p.size === "compact");
  const areas = areaCounts(projects).map((a) => a.area);
  const areaLabels = Object.fromEntries(areas.map((a) => [a, t(`areas.${a}`)]));

  return (
    <section aria-labelledby="projects" className="mx-auto max-w-[1240px] px-5 py-14 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="font-mono text-[13px] text-accent">{t("countNote", { count: projects.length })}</p>
          <h2 id="projects" className="mt-1.5 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
            {t("title")}
          </h2>
        </div>
        <ProjectFilter
          areas={areas}
          itemAreas={projects.map((p) => p.areas)}
          containerId="projects-grid"
          labels={{
            group: t("filterLabel"),
            all: t("filterAll"),
            empty: t("filterEmpty"),
            count: Array.from({ length: projects.length + 1 }, (_, n) => t("filterCount", { count: n })),
            areas: areaLabels,
          }}
        />
      </div>
      <div id="projects-grid" className="mt-8 flex flex-col gap-5">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {large.map((p, i) => (
            <ProjectCard key={p.slug} project={p} locale={locale} preload={i === 0} />
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {compact.map((p) => (
            <ProjectCard key={p.slug} project={p} locale={locale} />
          ))}
        </div>
      </div>
    </section>
  );
}
