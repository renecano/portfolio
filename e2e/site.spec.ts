import { expect, test } from "@playwright/test";
import profileEs from "../content/profile.es.json" with { type: "json" };
import projectsEs from "../content/projects.es.json" with { type: "json" };
import { allPages, featuredSlugs, projectPath, projectSlugs, ui } from "./helpers";

test.describe("contenido", () => {
  test("el correo no aparece en el HTML hasta que se pide", async ({ page, request }) => {
    test.setTimeout(180_000);
    for (const path of allPages) {
      const html = await (await request.get(path)).text();
      expect(html, path).not.toContain(profileEs.contact.email);
      expect(html, path).not.toContain("renecano.f%40");
    }
    await page.goto("/es");
    await page.getByRole("button", { name: ui.es.contact.revealEmail }).click();
    await expect(page.getByRole("link", { name: profileEs.contact.email })).toHaveAttribute("href", `mailto:${profileEs.contact.email}`);
  });

  test("todos los proyectos aparecen en orden y el filtro por área los reduce", async ({ page }) => {
    await page.goto("/es");
    const cards = page.locator("#projects-grid [data-areas]:visible");
    await expect(cards).toHaveCount(projectSlugs.length);
    const labels = await page.locator("#projects-grid [data-areas] a[aria-label]").evaluateAll((els) => els.map((e) => e.getAttribute("aria-label")));
    // En la portada se usa el título corto (o el de portada, sin nombres que el visitante no conoce).
    const short = (p: (typeof projectsEs.projects)[number]) => ("card" in p && p.card && "title" in p.card ? p.card.title : p.title.split(/ [·:—] /)[0]);
    expect(labels).toEqual(projectsEs.projects.map((p) => ui.es.projects.readCaseLabel.replace("{title}", short(p) as string)));
    const group = page.getByRole("group", { name: ui.es.projects.filterLabel });
    await group.getByRole("button", { name: ui.es.projects.areas["ia-ml"], exact: true }).click();
    await expect(group.getByRole("button", { name: ui.es.projects.areas["ia-ml"], exact: true })).toHaveAttribute("aria-pressed", "true");
    const expected = projectsEs.projects.filter((p) => p.areas.includes("ia-ml")).length;
    await expect(cards).toHaveCount(expected);
  });

  test("los casos tienen diagrama, resultados y límites", async ({ page }) => {
    test.setTimeout(180_000);
    for (const slug of featuredSlugs) {
      await page.goto(projectPath("es", slug));
      await expect(page.locator(`figure[data-diagram="${slug}.es"] svg.dg`)).toBeVisible();
      await expect(page.getByRole("heading", { level: 2, name: "Resultados" })).toBeVisible();
      await expect(page.getByRole("heading", { level: 2, name: "Límites conocidos" })).toBeVisible();
    }
  });

  test("ninguna página muestra 'undefined' ni claves de traducción", async ({ page }) => {
    test.setTimeout(180_000);
    for (const path of allPages) {
      await page.goto(path);
      const text = await page.locator("body").innerText();
      expect(text, path).not.toMatch(/undefined|\bnull\b|\w+\.\w+Label\b|MISSING_MESSAGE/);
    }
  });

  test("los CV se descargan como PDF", async ({ request }) => {
    for (const locale of ["es", "en"] as const) {
      const res = await request.get(`/cv/${ui[locale].cv.fileName}`);
      expect(res.status()).toBe(200);
      expect(res.headers()["content-type"]).toContain("application/pdf");
    }
  });
});

test.describe("SEO", () => {
  test("hreflang, canonical y Open Graph por idioma", async ({ page }) => {
    test.setTimeout(180_000);
    for (const path of allPages) {
      await page.goto(path);
      await expect(page.locator('link[rel="alternate"][hreflang="es"]')).toHaveCount(1);
      await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveCount(1);
      await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveCount(1);
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
      const og = await page.locator('meta[property="og:image"]').first().getAttribute("content");
      expect(og, path).toMatch(/opengraph-image/);
      await expect(page.locator('meta[property="og:image:alt"]').first()).toHaveAttribute("content", /.{10,}/);
    }
  });

  test("las imágenes OG existen y son PNG de 1200×630", async ({ page, request }) => {
    test.setTimeout(180_000);
    for (const path of allPages) {
      await page.goto(path);
      const url = await page.locator('meta[property="og:image"]').first().getAttribute("content");
      const res = await request.get(new URL(url!).pathname);
      expect(res.status(), path).toBe(200);
      expect(res.headers()["content-type"]).toContain("image/png");
      const buf = await res.body();
      expect(buf.readUInt32BE(16)).toBe(1200);
      expect(buf.readUInt32BE(20)).toBe(630);
    }
  });

  test("JSON-LD de tipo Person en el inicio", async ({ page }) => {
    await page.goto("/es");
    const data = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
    expect(data["@type"]).toBe("Person");
    expect(data.name).toBe(profileEs.hero.name);
    expect(data.sameAs).toContain(profileEs.contact.github);
    expect(JSON.stringify(data)).not.toContain(profileEs.contact.email);
  });

  test("sitemap con alternates y robots", async ({ request }) => {
    const sitemap = await (await request.get("/sitemap.xml")).text();
    for (const path of allPages) expect(sitemap).toContain(path);
    expect(sitemap).toContain('hreflang="x-default"');
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toMatch(/User-Agent: \*/i);
  });

  test("encabezados de seguridad", async ({ request }) => {
    const res = await request.get("/es");
    const h = res.headers();
    expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(h["x-content-type-options"]).toBe("nosniff");
    expect(h["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(h["x-powered-by"]).toBeUndefined();
  });
});

test.describe("movimiento reducido", () => {
  test.use({ reducedMotion: "reduce" });
  test("las animaciones de entrada se desactivan", async ({ page }) => {
    await page.goto("/es");
    const animations = await page.evaluate(() =>
      [...document.querySelectorAll(".rise")].map((el) => {
        const s = getComputedStyle(el);
        return { name: s.animationName, duration: parseFloat(s.animationDuration) };
      }),
    );
    expect(animations.length).toBeGreaterThan(0);
    for (const a of animations) expect(a.name === "none" || a.duration <= 0.001).toBe(true);
  });
});
