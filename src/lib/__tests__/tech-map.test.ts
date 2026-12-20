import { describe, expect, it } from "vitest";
import { getProjectPage, getProjects } from "../content";
import { buildTechMap, otherSkills, shortTitle, TECH_GROUPS } from "../tech-map";

describe("árbol de tecnologías", () => {
  it("relaciona cada tecnología con los proyectos cuyo stack la menciona", () => {
    const map = buildTechMap([["Python", "FastAPI"], ["TypeScript", "React 19"], ["C++17", "Python"]]);
    const find = (n: string) => map.flatMap((g) => g.items).find((t) => t.name === n);
    expect(find("Python")?.projects).toEqual([0, 2]);
    expect(find("React")?.projects).toEqual([1]);
    expect(find("C++")?.projects).toEqual([2]);
    expect(find("Java")).toBeUndefined();
  });

  it("con el contenido real, cada tecnología del árbol aparece en al menos un proyecto", () => {
    for (const locale of ["es", "en"] as const) {
      const stacks = getProjects(locale).projects.map((p) => getProjectPage(locale, p.slug)!.stack);
      const map = buildTechMap(stacks);
      const configured = TECH_GROUPS.flatMap((g) => g.items.map((i) => i[0]));
      expect(map.flatMap((g) => g.items.map((i) => i.name))).toEqual(configured);
    }
  });

  it("las demás herramientas no repiten las del árbol", () => {
    expect(otherSkills(["React", "Flask", "Next.js", "Supabase (RLS)", "Flask"], ["React", "Next.js", "Supabase"])).toEqual(["Flask"]);
  });

  it("el título corto usa el de portada o la primera parte del título", () => {
    expect(shortTitle({ title: "PMS · Predicción de Movimiento del Sargazo" })).toBe("PMS");
    expect(shortTitle({ title: "CESVI RAT", card: { title: "Base de datos de peritajes" } })).toBe("Base de datos de peritajes");
  });
});
