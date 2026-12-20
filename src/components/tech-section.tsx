import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { cssVars } from "@/lib/css-vars";
import { getProfile, getProjectPage, getProjects } from "@/lib/content";
import { buildTechMap, otherSkills, shortTitle } from "@/lib/tech-map";
import { SectionHeading } from "./section-heading";
import { TechTree } from "./tech-tree";

/** Tecnologías: el árbol tecnología → proyectos y, debajo, las demás herramientas de las competencias. */
export async function TechSection({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "tech" });
  const { projects } = getProjects(locale);
  const profile = getProfile(locale);
  const map = buildTechMap(projects.map((p) => getProjectPage(locale, p.slug)?.stack ?? []));
  const names = map.flatMap((g) => g.items.map((i) => i.name));
  // Los idiomas tienen su propia sección: se excluye el grupo que respalda profile.languages.
  const tools = otherSkills(
    profile.skills.filter((s) => !s.src?.includes("profile.languages")).flatMap((s) => s.items),
    names,
  );
  const groups = map.map((g) => ({
    label: t(`groups.${g.id}`),
    items: g.items.map((i) => ({ ...i, status: t("status", { name: i.name, count: i.projects.length }) })),
  }));

  return (
    <section aria-labelledby="tech" data-reveal className="defer-render py-24 sm:py-28">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <SectionHeading id="tech" title={t("title")} aside={t("aside", { tech: names.length, projects: projects.length })} />
        <div className="dots relative overflow-hidden rounded-[26px] border border-line bg-surface p-5 sm:p-10">
          <p className="relative mb-7 text-[15px] text-muted">{t("hint")}</p>
          <TechTree groups={groups} projects={projects.map(shortTitle)} listLabel={t("listLabel")} />
          <div className="relative mt-8 border-t border-line pt-6">
            <h3 className="mb-3 text-[13px] font-medium text-muted">{t("more")}</h3>
            <ul className="flex flex-wrap gap-1.5">
              {tools.map((s, i) => (
                <li key={s} style={cssVars({ "--i": Math.min(i, 12) })} className="stagger rounded-md bg-subtle px-2.5 py-1 text-[13px]">
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
