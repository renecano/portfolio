import { describe, expect, it } from "vitest";
import { formatDate, groupCertifications } from "../certifications";
import type { CertCategory, Certification } from "../types";

const cats: CertCategory[] = [
  { id: "b", order: 2, label: { es: "Be", en: "Bee" } },
  { id: "a", order: 1, label: { es: "A es", en: "A" } },
  { id: "empty", order: 3, label: { es: "Vacia", en: "Empty" } },
];

const base: Omit<Certification, "id" | "category" | "relevance" | "tier"> = {
  name: "N",
  issuer: "I",
  issued: "2025-01-01",
  expires: null,
  credentialId: null,
  verify: { url: null, status: "missing" },
  skills: { es: ["x"], en: ["y"] },
  alt: { es: "alt es", en: "alt en" },
  show: true,
};

const cert = (o: Partial<Certification> & Pick<Certification, "id" | "category" | "relevance" | "tier">): Certification => ({
  ...base,
  ...o,
});

describe("groupCertifications", () => {
  const items = [
    cert({ id: "a2", category: "a", relevance: 2, tier: "certification" }),
    cert({ id: "a1", category: "a", relevance: 1, tier: "certification", verify: { url: "https://v.example/1", status: "ok" } }),
    cert({ id: "a3", category: "a", relevance: 3, tier: "course" }),
    cert({ id: "b1", category: "b", relevance: 1, tier: "certification", expires: "2020-01-01" }),
    cert({ id: "b2", category: "b", relevance: 2, tier: "certification", show: false }),
    cert({ id: "b3", category: "b", relevance: 3, tier: "certification", verify: { url: "https://u.example", status: "blocked" } }),
    cert({ id: "r1", category: null, relevance: 1, tier: "recognition" }),
  ];
  const groups = groupCertifications(items, cats, {}, "en", "2026-10-06");

  it("ordena las categorías y quita las vacías", () => {
    expect(groups.map((g) => g.id)).toEqual(["a", "b"]);
    expect(groups[0].label).toBe("A");
  });

  it("separa certificaciones y cursos, ordenados por relevancia", () => {
    expect(groups[0].certifications.map((c) => c.id)).toEqual(["a1", "a2"]);
    expect(groups[0].courses.map((c) => c.id)).toEqual(["a3"]);
  });

  it("oculta vencidas, ocultas y reconocimientos", () => {
    const ids = groups.flatMap((g) => [...g.certifications, ...g.courses]).map((c) => c.id);
    expect(ids).toEqual(["a1", "a2", "a3", "b3"]);
  });

  it("solo ofrece verificar cuando existe el link, aunque bloquee bots", () => {
    expect(groups[0].certifications[0].verifyUrl).toBe("https://v.example/1");
    expect(groups[0].certifications[1].verifyUrl).toBeNull();
    expect(groups[1].certifications[0].verifyUrl).toBe("https://u.example");
  });

  it("usa el idioma pedido en alt y habilidades", () => {
    expect(groups[0].certifications[0].alt).toBe("alt en");
    expect(groups[0].certifications[0].skills).toEqual(["y"]);
  });
});

describe("formatDate", () => {
  it("formatea por idioma sin desfase de zona horaria", () => {
    expect(formatDate("2026-06-01", "es")).toMatch(/jun.*2026/);
    expect(formatDate("2026-06-01", "en")).toMatch(/Jun.*2026/);
    expect(formatDate("2025-12-12", "es", "day")).toMatch(/12.*diciembre.*2025/);
  });

  it("devuelve null sin fecha", () => {
    expect(formatDate(null, "es")).toBeNull();
  });
});
