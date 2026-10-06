import type { Area, Project } from "./types";

export const AREA_ORDER: Area[] = ["ia-ml", "full-stack", "data", "hackathon", "systems"];

/** Áreas presentes en los proyectos, en el orden fijo de AREA_ORDER, con su conteo. */
export function areaCounts(projects: Pick<Project, "areas">[]): { area: Area; count: number }[] {
  return AREA_ORDER.map((area) => ({ area, count: projects.filter((p) => p.areas.includes(area)).length })).filter((a) => a.count > 0);
}

export function filterByArea<T extends Pick<Project, "areas">>(projects: T[], area: Area | null): T[] {
  return area ? projects.filter((p) => p.areas.includes(area)) : projects;
}

/** Paleta de portadas por posición en el ranking (cíclica). Solo estilo, sin texto. */
export const COVER_TONES = [
  "from-[#2a1f7a] via-[#6d4aff] to-[#22d3ee]",
  "from-[#7a1240] via-[#db2777] to-[#f9a8d4]",
  "from-[#0c3a5e] via-[#0284c7] to-[#7dd3fc]",
  "from-[#064e3b] via-[#059669] to-[#6ee7b7]",
  "from-[#7c2d12] via-[#ea580c] to-[#fdba74]",
  "from-[#312e81] via-[#4f46e5] to-[#a5b4fc]",
] as const;

export const coverTone = (rank: number) => COVER_TONES[(rank - 1) % COVER_TONES.length];
