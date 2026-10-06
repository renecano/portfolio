import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getProjects } from "@/lib/content";
import { collectTags, sharedTags } from "@/lib/projects";
import { ProjectFilter } from "./project-filter";

/**
 * Tarjetas renderizadas en el servidor (no se hidratan). El filtro es un componente de cliente
 * mínimo que solo alterna `hidden` en las tarjetas según su atributo data-tags.
 */
export async function OtherProjects({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "projects" });
  const { secondary } = getProjects(locale);
  const tags = collectTags(secondary);
  const shared = [...sharedTags(secondary)];

  return (
    <div>
      <ProjectFilter
        tags={tags}
        shared={shared}
        itemTags={secondary.map((p) => p.tags)}
        listId="other-projects-list"
        labels={{
          group: t("filterLabel"),
          all: t("filterAll"),
          empty: t("filterEmpty"),
          less: t("filterLess"),
          count: Array.from({ length: secondary.length + 1 }, (_, n) => t("filterCount", { count: n })),
          more: Array.from({ length: tags.length + 1 }, (_, n) => t("filterMore", { count: n })),
        }}
      />
      <ul id="other-projects-list" className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {secondary.map((p) => (
          <li
            key={p.slug}
            data-tags={JSON.stringify(p.tags)}
            className={`flex flex-col gap-3 border bg-surface p-5 ${p.highlight ? "border-accent sm:col-span-2 lg:col-span-3" : "border-line"}`}
          >
            {p.badge ? <p className="font-mono text-[13px] text-accent">{p.badge}</p> : null}
            <h3 className="text-xl font-semibold tracking-[-0.01em]">{p.title}</h3>
            <p>{p.summary}</p>
            {p.myRole ? <p className="text-muted">{p.myRole}</p> : null}
            {p.status ? (
              <p className="font-mono text-[13px] text-muted">
                {t("status")}: {p.status}
              </p>
            ) : null}
            <ul className="mt-auto flex flex-wrap gap-1.5 pt-1">
              {p.tags.map((tg) => (
                <li key={tg} className="bg-chip px-2 py-1 font-mono text-xs">
                  {tg}
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-4 text-[15px]">
              {p.links.demo ? (
                <a href={p.links.demo} target="_blank" rel="noopener noreferrer" className="font-medium text-accent">
                  {t("demo")} <span aria-hidden="true">↗</span>
                </a>
              ) : null}
              {p.links.repo ? (
                <a href={p.links.repo} target="_blank" rel="noopener noreferrer" className="font-medium text-accent">
                  {t("repo")} <span aria-hidden="true">↗</span>
                </a>
              ) : (
                <span className="text-muted">{t("privateRepo")}</span>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
