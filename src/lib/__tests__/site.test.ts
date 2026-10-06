import { afterEach, describe, expect, it, vi } from "vitest";
import { getSiteUrl, isIndexable, languageAlternates, localizedPath } from "../site";

afterEach(() => vi.unstubAllEnvs());

describe("URL del sitio", () => {
  it("prefiere NEXT_PUBLIC_SITE_URL y quita la barra final", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://ejemplo.mx/");
    expect(getSiteUrl()).toBe("https://ejemplo.mx");
  });

  it("en producción de Vercel usa el dominio de producción", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "renecano.vercel.app");
    vi.stubEnv("VERCEL_URL", "preview-123.vercel.app");
    expect(getSiteUrl()).toBe("https://renecano.vercel.app");
  });

  it("en preview usa la URL del despliegue", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("VERCEL_URL", "preview-123.vercel.app");
    expect(getSiteUrl()).toBe("https://preview-123.vercel.app");
  });

  it("solo producción es indexable", () => {
    vi.stubEnv("SITE_INDEXABLE", "");
    vi.stubEnv("VERCEL_ENV", "preview");
    expect(isIndexable()).toBe(false);
    vi.stubEnv("VERCEL_ENV", "production");
    expect(isIndexable()).toBe(true);
  });
});

describe("rutas localizadas", () => {
  it("traduce el segmento de proyectos", () => {
    const href = { pathname: "/projects/[slug]", params: { slug: "urbanmindx" } } as const;
    expect(localizedPath("es", href)).toBe("/es/proyectos/urbanmindx");
    expect(localizedPath("en", href)).toBe("/en/projects/urbanmindx");
  });

  it("hreflang incluye ambos idiomas y x-default", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://ejemplo.mx");
    expect(languageAlternates("/")).toEqual({
      es: "https://ejemplo.mx/es",
      en: "https://ejemplo.mx/en",
      "x-default": "https://ejemplo.mx/es",
    });
  });
});
