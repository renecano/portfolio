import type { Project } from "./types";

/**
 * Árbol de tecnologías de la portada: qué tecnologías se muestran, en qué grupo y cómo se reconocen
 * en el `stack` de cada caso (content/projects/<locale>/<slug>.mdx). Los nombres son propios (iguales
 * en los dos idiomas); el nombre de cada grupo viene de ui.<locale>.json (tech.groups).
 */
export const TECH_GROUPS = [
  { id: "languages", items: [["Python"], ["TypeScript"], ["Java"], ["C++", /^C\+\+/]] },
  { id: "ai", items: [["PyTorch"], ["Gymnasium"], ["Claude API"], ["OpenAI"], ["SUMO", /^SUMO/], ["Unity", /^Unity/], ["Three.js"]] },
  { id: "web", items: [["React", /^React( \d+)?$/], ["Next.js", /^Next\.js/], ["FastAPI"], ["PostgreSQL", /^PostgreSQL/], ["Supabase", /^Supabase/], ["SQLite"]] },
  { id: "quality", items: [["Playwright"], ["GitHub Actions"], ["Vercel"]] },
] as const satisfies readonly { id: string; items: readonly (readonly [string] | readonly [string, RegExp])[] }[];

export type TechGroupId = (typeof TECH_GROUPS)[number]["id"];
export type TechItem = { name: string; projects: number[] };

/** Para cada tecnología, los índices (en el orden de `stacks`) de los proyectos que la usan. */
export function buildTechMap(stacks: string[][]): { id: TechGroupId; items: TechItem[] }[] {
  return TECH_GROUPS.map((g) => ({
    id: g.id,
    items: g.items
      .map(([name, re]: readonly [string] | readonly [string, RegExp]) => ({
        name,
        projects: stacks.flatMap((stack, i) => (stack.some((t) => (re ? re.test(t) : t === name)) ? [i] : [])),
      }))
      .filter((t) => t.projects.length > 0),
  }));
}

/** Herramientas de las competencias que no están en el árbol (sin repetir por nombre). */
export function otherSkills(skills: string[], tree: string[]): string[] {
  const known = tree.map((n) => n.toLowerCase());
  const seen = new Set<string>();
  return skills.filter((s) => {
    const k = s.toLowerCase();
    if (seen.has(k) || known.some((n) => k === n || k.startsWith(`${n} `) || k.startsWith(`${n}/`))) return false;
    seen.add(k);
    return true;
  });
}

/** Título corto para listas: "PMS · Predicción…" → "PMS"; usa el título de portada si existe. */
export const shortTitle = (p: Pick<Project, "title" | "card">) => p.card?.title ?? p.title.split(/ [·:—] /)[0];
