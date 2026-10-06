import { describe, expect, it } from "vitest";
import { collectTags, filterByTag, sharedTags } from "../projects";

const ps = [{ tags: ["Python", "FastAPI"] }, { tags: ["Python", "Next.js"] }, { tags: ["Java"] }];

describe("filtros por tecnología", () => {
  it("ordena por frecuencia y luego alfabéticamente", () => {
    expect(collectTags(ps)).toEqual(["Python", "FastAPI", "Java", "Next.js"]);
  });

  it("filtra por tecnología; sin filtro devuelve todo", () => {
    expect(filterByTag(ps, "Java")).toHaveLength(1);
    expect(filterByTag(ps, null)).toHaveLength(3);
    expect(filterByTag(ps, "Rust")).toHaveLength(0);
  });

  it("detecta las tecnologías compartidas", () => {
    expect([...sharedTags(ps)]).toEqual(["Python"]);
  });
});
