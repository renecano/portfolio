import { describe, expect, it } from "vitest";
import { areaCounts, COVER_TONES, coverTone, filterByArea } from "../projects";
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

  it("asigna portadas cíclicas por ranking", () => {
    expect(coverTone(1)).toBe(COVER_TONES[0]);
    expect(coverTone(COVER_TONES.length + 1)).toBe(COVER_TONES[0]);
  });
});
