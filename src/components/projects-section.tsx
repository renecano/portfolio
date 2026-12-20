import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getProjects } from "@/lib/content";
import { AREA_DOT, areaCounts } from "@/lib/projects";
import { ProjectCard, ProjectRow } from "./project-card";
import { ProjectFilter } from "./project-filter";
import { SectionHeading } from "./section-heading";

/** Los primeros del ranking van en el mosaico; el resto, en lista. */
const BENTO = 7;

export async function ProjectsSection({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "projects" });
  const { projects } = getProjects(locale);
  const featured = projects.slice(0, BENTO);
  const rest = projects.slice(BENTO);
  const areas = areaCounts(projects).map((a) => a.area);

  return (
    <section aria-labelledby="projects" data-reveal className="band defer-render py-24 sm:py-28">
      <div className="relative mx-auto max-w-[1200px] px-5 sm:px-8">
        <SectionHeading id="projects" title={t("title")} aside={t("countNote", { count: projects.length })} />
        <div className="mb-6">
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
        <div id="projects-grid" className="flex flex-col gap-5">
          <div className="bento grid gap-4.5 sm:grid-cols-2">
            {featured.map((p, i) => (
              <ProjectCard key={p.slug} project={p} locale={locale} index={i} />
            ))}
          </div>
          <div>
            <h3 className="mb-3 text-lg font-semibold">{t("otherTitle")}</h3>
            <ul className="overflow-hidden rounded-2xl border border-line bg-surface">
              {rest.map((p, i) => (
                <ProjectRow key={p.slug} project={p} locale={locale} index={i} />
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
