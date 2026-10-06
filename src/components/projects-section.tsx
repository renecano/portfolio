import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getProjects } from "@/lib/content";
import { AREA_DOT, areaCounts } from "@/lib/projects";
import { ProjectCard, ProjectRow } from "./project-card";
import { ProjectFilter } from "./project-filter";

export async function ProjectsSection({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "projects" });
  const { projects } = getProjects(locale);
  const large = projects.filter((p) => p.size === "large");
  const compact = projects.filter((p) => p.size === "compact");
  const areas = areaCounts(projects).map((a) => a.area);

  return (
    <section aria-labelledby="projects" className="mx-auto max-w-[1200px] px-5 py-12 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-5 border-b border-line pb-5">
        <div>
          <h2 id="projects" className="text-3xl font-semibold tracking-tight">
            {t("title")}
          </h2>
          <p className="mt-1.5 text-[15px] text-muted">{t("countNote", { count: projects.length })}</p>
        </div>
        <ProjectFilter
          areas={areas.map((a) => ({ id: a, label: t(`areas.${a}`), dot: AREA_DOT[a] }))}
          itemAreas={projects.map((p) => p.areas)}
          containerId="projects-grid"
          labels={{
            group: t("filterLabel"),
            all: t("filterAll"),
            empty: t("filterEmpty"),
            count: Array.from({ length: projects.length + 1 }, (_, n) => t("filterCount", { count: n })),
          }}
        />
      </div>
      <div id="projects-grid" className="mt-6 flex flex-col gap-5">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {large.map((p, i) => (
            <ProjectCard key={p.slug} project={p} locale={locale} preload={i === 0} />
          ))}
        </div>
        <ul className="overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
          {compact.map((p) => (
            <ProjectRow key={p.slug} project={p} locale={locale} />
          ))}
        </ul>
      </div>
    </section>
  );
}
