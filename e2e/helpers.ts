import es from "../content/ui.es.json" with { type: "json" };
import en from "../content/ui.en.json" with { type: "json" };
import projectsEs from "../content/projects.es.json" with { type: "json" };

export const ui = { es, en };
export const projectSlugs = projectsEs.projects.map((p) => p.slug);
/** Alias histórico: hoy todos los proyectos tienen página. */
export const featuredSlugs = projectSlugs;
export const locales = ["es", "en"] as const;
export const projectPath = (locale: "es" | "en", slug: string) => `/${locale}/${locale === "es" ? "proyectos" : "projects"}/${slug}`;

export const chatInfoPath = (locale: "es" | "en") => (locale === "es" ? "/es/como-funciona-el-chat" : "/en/how-the-chat-works");

/** Todas las páginas del sitio con el chat apagado (el build normal), en ambos idiomas. */
export const allPages = locales.flatMap((l) => [`/${l}`, ...featuredSlugs.map((s) => projectPath(l, s))]);
