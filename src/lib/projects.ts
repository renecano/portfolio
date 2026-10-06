import type { SecondaryProject } from "./types";

/** Tecnologías únicas de los proyectos, ordenadas por frecuencia y luego alfabéticamente. */
export function collectTags(projects: Pick<SecondaryProject, "tags">[]): string[] {
  const count = new Map<string, number>();
  for (const p of projects) for (const t of p.tags) count.set(t, (count.get(t) ?? 0) + 1);
  return [...count.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([t]) => t);
}

export function filterByTag<T extends Pick<SecondaryProject, "tags">>(projects: T[], tag: string | null): T[] {
  return tag ? projects.filter((p) => p.tags.includes(tag)) : projects;
}

/** Tecnologías que aparecen en al menos `min` proyectos. */
export function sharedTags(projects: Pick<SecondaryProject, "tags">[], min = 2): Set<string> {
  const count = new Map<string, number>();
  for (const p of projects) for (const t of p.tags) count.set(t, (count.get(t) ?? 0) + 1);
  return new Set([...count].filter(([, n]) => n >= min).map(([t]) => t));
}
