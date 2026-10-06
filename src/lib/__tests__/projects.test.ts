import { describe, expect, it } from "vitest";
import { AREA_DOT, AREA_ORDER, areaCounts, filterByArea } from "../projects";
import type { Area } from "../types";

const ps: { areas: Area[] }[] = [{ areas: ["ia-ml", "hackathon"] }, { areas: ["full-stack"] }, { areas: ["ia-ml"] }];

describe("filtro por área", () => {
  it("cuenta las áreas en orden fijo y omite las vacías", () => {
    expect(areaCounts(ps)).toEqual([
      { area: "ia-ml", count: 2 },
      { area: "full-stack", count: 1 },
      { area: "hackathon", count: 1 },
    ]);
  });

  it("filtra por área; sin filtro devuelve todo", () => {
    expect(filterByArea(ps, "ia-ml")).toHaveLength(2);
    expect(filterByArea(ps, null)).toHaveLength(3);
    expect(filterByArea(ps, "data")).toHaveLength(0);
  });

  it("cada área tiene su indicador de color", () => {
    for (const a of AREA_ORDER) expect(AREA_DOT[a]).toMatch(/^bg-area-/);
  });
});
