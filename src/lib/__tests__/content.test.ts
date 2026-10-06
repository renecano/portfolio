import { describe, expect, it } from "vitest";
import {
  getCertifications,
  getFeaturedSlugs,
  getNeighbors,
  getProfile,
  getProjectPage,
  getProjects,
  splitFrontmatter,
} from "../content";

describe("contenido", () => {
  it("los destacados son los mismos en ambos idiomas", () => {
    expect(getProjects("en").featured.map((p) => p.slug)).toEqual(getFeaturedSlugs());
  });

  it("cada destacado tiene página con diagrama y cuerpo en ambos idiomas", () => {
    for (const locale of ["es", "en"] as const) {
      for (const slug of getFeaturedSlugs()) {
        const page = getProjectPage(locale, slug)!;
        expect(page.locale).toBe(locale);
        expect(page.diagram.src).toBe(`/diagrams/${slug}.${locale}.svg`);
        expect(page.body).toContain("## ");
      }
    }
  });

  it("un slug desconocido o malicioso no tiene página", () => {
    expect(getProjectPage("es", "no-existe")).toBeNull();
    expect(getProjectPage("es", "../../package")).toBeNull();
  });

  it("anterior y siguiente siguen el orden de destacados", () => {
    const [first, second] = getFeaturedSlugs();
    expect(getNeighbors("es", first).previous).toBeNull();
    expect(getNeighbors("es", first).next?.slug).toBe(second);
  });

  it("el perfil coincide entre idiomas en contacto y número de logros", () => {
    expect(getProfile("es").contact).toEqual(getProfile("en").contact);
    expect(getProfile("es").achievements.length).toBe(getProfile("en").achievements.length);
  });

  it("toda certificación visible tiene miniatura", () => {
    const groups = getCertifications("es");
    expect(groups.length).toBeGreaterThan(0);
    for (const g of groups) for (const c of [...g.certifications, ...g.courses]) expect(c.thumb?.src).toMatch(/^\/certs\/.+-thumb\.webp$/);
  });

  it("splitFrontmatter rechaza archivos sin frontmatter", () => {
    expect(() => splitFrontmatter("# sin frontmatter")).toThrow();
    expect(splitFrontmatter("---\na: 1\n---\nhola").data).toEqual({ a: 1 });
  });
});
