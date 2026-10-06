import type { Area, Project } from "./types";

export const AREA_ORDER: Area[] = ["ia-ml", "full-stack", "data", "hackathon", "systems"];

/** Áreas presentes en los proyectos, en el orden fijo de AREA_ORDER, con su conteo. */
export function areaCounts(projects: Pick<Project, "areas">[]): { area: Area; count: number }[] {
  return AREA_ORDER.map((area) => ({ area, count: projects.filter((p) => p.areas.includes(area)).length })).filter((a) => a.count > 0);
}

export function filterByArea<T extends Pick<Project, "areas">>(projects: T[], area: Area | null): T[] {
  return area ? projects.filter((p) => p.areas.includes(area)) : projects;
}

/** Clase del punto de color de cada área (solo indicador visual, sin texto encima). */
export const AREA_DOT: Record<Area, string> = {
  "ia-ml": "bg-area-ia-ml",
  "full-stack": "bg-area-full-stack",
  data: "bg-area-data",
  hackathon: "bg-area-hackathon",
  systems: "bg-area-systems",
};
