import es from "../content/ui.es.json" with { type: "json" };
import en from "../content/ui.en.json" with { type: "json" };
import projectsEs from "../content/projects.es.json" with { type: "json" };

export const ui = { es, en };
export const projectSlugs = projectsEs.projects.map((p) => p.slug);
/** Alias histórico: hoy todos los proyectos tienen página. */
export const featuredSlugs = projectSlugs;
export const locales = ["es", "en"] as const;
export const projectPath = (locale: "es" | "en", slug: string) => `/${locale}/${locale === "es" ? "proyectos" : "projects"}/${slug}`;

/** Todas las páginas del sitio, en ambos idiomas. */
export const allPages = locales.flatMap((l) => [`/${l}`, ...featuredSlugs.map((s) => projectPath(l, s))]);
