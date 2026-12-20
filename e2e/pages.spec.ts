import { expect, test, type Page } from "@playwright/test";
import certifications from "../content/certifications.json" with { type: "json" };
import projectsEn from "../content/projects.en.json" with { type: "json" };
import projectsEs from "../content/projects.es.json" with { type: "json" };
import { allPages, locales, projectPath, ui } from "./helpers";

const projects = { es: projectsEs.projects, en: projectsEn.projects };

/** Baja por la página para que carguen las imágenes diferidas y devuelve las que no cargaron. */
async function brokenImages(page: Page) {
  await page.evaluate(async () => {
    // Las imágenes diferidas (loading="lazy") se piden ya: se comprueba que existan y carguen.
    document.querySelectorAll<HTMLImageElement>("img[loading=lazy]").forEach((img) => (img.loading = "eager"));
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 40));
    }
  });
  // Con carga paralela algunas imágenes diferidas tardan: se espera a que terminen (o fallen).
  await page
    .waitForFunction(() => Array.from(document.images).every((img) => img.closest("[inert]") || img.complete), null, { timeout: 20_000 })
    .catch(() => undefined);
  return page.evaluate(() =>
    Array.from(document.images)
      .filter((img) => !img.closest("[inert]") && (!img.complete || img.naturalWidth === 0))
      .map((img) => img.currentSrc || img.src),
  );
}

test.describe("navegación completa", () => {
  for (const l of locales) {
    test(`${l}: el menú lleva a cada sección del inicio`, async ({ page, isMobile }) => {
      await page.goto(`/${l}`);
      const sections = [
        [ui[l].nav.awards, "awards"],
        [ui[l].nav.tech, "tech"],
        [ui[l].nav.projects, "projects"],
        [ui[l].nav.experience, "experience"],
        [ui[l].nav.contact, "contact"],
      ] as const;
      for (const [name, id] of sections) {
        // Con teclado (Enter): no depende de que headless pinte cuadros a tiempo bajo carga.
        if (isMobile) await page.getByRole("button", { name: ui[l].nav.menuOpen }).press("Enter");
        await page.getByRole("navigation").getByRole("link", { name, exact: true }).first().press("Enter");
        await expect(page).toHaveURL(new RegExp(`#${id}$`));
        // Posición calculada directamente (toBeInViewport depende de cuadros que headless a veces retrasa).
        await expect
          .poll(() => page.evaluate((target) => {
            const r = document.getElementById(target)!.getBoundingClientRect();
            return r.top >= -1 && r.top < window.innerHeight;
          }, id))
          .toBe(true);
      }
    });

    test(`${l}: se recorren todos los casos con «siguiente» y se vuelve a la lista`, async ({ page }) => {
      test.setTimeout(120_000);
      const list = projects[l];
      await page.goto(projectPath(l, list[0].slug));
      for (let i = 1; i < list.length; i++) {
        await page.getByRole("link", { name: new RegExp(ui[l].projects.next) }).press("Enter");
        await expect(page).toHaveURL(new RegExp(`${projectPath(l, list[i].slug)}$`));
        await expect(page.locator("h1")).toHaveText(list[i].title);
      }
      await page.getByRole("link", { name: ui[l].projects.back }).press("Enter");
      await expect(page).toHaveURL(new RegExp(`/${l}#projects$`));
    });
  }
});

test.describe("páginas de proyecto", () => {
  for (const l of locales) {
    for (const p of projects[l]) {
      test(`${l}/${p.slug}: imágenes y diagrama cargan; los links son válidos`, async ({ page, request }) => {
        test.setTimeout(90_000);
        await page.goto(projectPath(l, p.slug));
        await expect(page.locator("h1")).toHaveText(p.title);
        // El diagrama va dentro de la página (SVG recorrible), con todos sus pasos y flechas.
        const diagram = page.locator(`figure[data-diagram="${p.slug}.${l}"]`);
        await expect(diagram).toHaveCount(1);
        expect(await diagram.locator("svg.dg [data-node]").count()).toBeGreaterThan(2);
        expect(await diagram.locator("svg.dg .dg-edge").count()).toBeGreaterThan(1);
        expect(await brokenImages(page)).toEqual([]);
        const hrefs = await page.locator("main a[href]").evaluateAll((as) => as.map((a) => a.getAttribute("href")!));
        for (const href of hrefs) {
          if (href.startsWith("#") || href.startsWith("mailto:")) continue;
          if (href.startsWith("/")) {
            expect((await request.get(href)).status(), href).toBe(200);
          } else {
            // Los externos se comprueban en red en el job "links" (npm run content:links); aquí, que sean https.
            expect(href, "link externo sin https").toMatch(/^https:\/\//);
          }
        }
      });
    }
  }
});

test.describe("certificaciones", () => {
  // Los reconocimientos se muestran en «Logros», no en esta sección.
  const visible = certifications.items.filter((c) => c.show && c.tier !== "recognition");
  const withVerify = visible.filter((c) => c.verify.url);

  for (const l of locales) {
    test(`${l}: las miniaturas cargan y cada certificación tiene «Verificar» o el aviso de que no hay link`, async ({ page }) => {
      test.setTimeout(90_000);
      await page.goto(`/${l}`);
      const section = page.locator("section[aria-labelledby=certifications]");
      await section.scrollIntoViewIfNeeded();
      await section.evaluate((s) => s.querySelectorAll("details").forEach((d) => (d.open = true)));
      expect(await brokenImages(page)).toEqual([]);
      await expect(section.locator("img")).toHaveCount(visible.length);
      for (const c of withVerify) {
        await expect(section.getByRole("link", { name: ui[l].certifications.verifyLabel.replace("{name}", c.name) })).toHaveAttribute("href", c.verify.url!);
      }
      // Las certificaciones sin link lo dicen; en los cursos simplemente no hay botón.
      await expect(section.getByText(ui[l].certifications.noVerify)).toHaveCount(visible.filter((c) => c.tier === "certification" && !c.verify.url).length);
      // La imagen completa de cada certificado se puede abrir.
      const full = await section.locator("a[href^='/certs/']").evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute("href")!))]);
      expect(full.length).toBe(visible.length);
    });
  }
});

test.describe("CV", () => {
  for (const l of locales) {
    test(`${l}: el botón «${ui[l].hero.ctaCv}» descarga el PDF del idioma`, async ({ page }) => {
      await page.goto(`/${l}`);
      const download = page.waitForEvent("download");
      await page.getByRole("link", { name: ui[l].hero.ctaCvLabel }).click();
      const file = await download;
      expect(file.suggestedFilename()).toBe(ui[l].cv.fileName);
      const path = await file.path();
      const { readFileSync } = await import("node:fs");
      expect(readFileSync(path!).subarray(0, 5).toString()).toBe("%PDF-");
    });
  }
});

test("ningún link interno del sitio está roto (incluidas las anclas)", async ({ page, request }) => {
  test.setTimeout(180_000);
  const targets = new Map<string, string>();
  for (const path of allPages) {
    await page.goto(path);
    const hrefs = await page.locator("a[href]").evaluateAll((as) => as.map((a) => a.getAttribute("href")!));
    for (const href of hrefs) {
      if (href.startsWith("/") || href.startsWith("#")) targets.set(href.startsWith("#") ? `${path}${href}` : href, path);
    }
  }
  const pageCache = new Map<string, string>();
  for (const [href, from] of targets) {
    const [path, hash] = href.split("#");
    const res = await request.get(path);
    expect(res.status(), `${href} (desde ${from})`).toBe(200);
    if (hash && res.headers()["content-type"]?.includes("text/html")) {
      if (!pageCache.has(path)) pageCache.set(path, await res.text());
      expect(pageCache.get(path), `ancla #${hash} en ${path} (desde ${from})`).toContain(`id="${hash}"`);
    }
  }
  expect(targets.size).toBeGreaterThan(40);
});

test.describe("marca, datos del perfil y capturas", () => {
  for (const l of locales) {
    test(`${l}: el hero muestra nombre, escuela, a qué me dedico, foto y enlaces`, async ({ page }) => {
      await page.goto(`/${l}`);
      const profile = (await import(`../content/profile.${l}.json`, { with: { type: "json" } })).default as { hero: { name: string; school: string; work: string } };
      const hero = page.locator("section[aria-labelledby=hero-title]");
      await expect(page.getByRole("heading", { level: 1, name: profile.hero.name })).toBeVisible();
      await expect(hero.getByText(profile.hero.school, { exact: true })).toBeVisible();
      // "Trabajo con **IA**…": el texto visible es el mismo sin los asteriscos.
      await expect(hero.locator("p", { hasText: profile.hero.work.replaceAll("**", "").slice(0, 20) })).toHaveText(profile.hero.work.replaceAll("**", ""));
      await expect(hero.getByRole("img", { name: ui[l].hero.photoAlt })).toBeVisible();
      for (const name of [ui[l].hero.ctaProjects, ui[l].hero.github, ui[l].hero.linkedin]) await expect(hero.getByRole("link", { name, exact: true })).toBeVisible();
      // El oleaje es decorativo: no se anuncia.
      await expect(hero.locator("canvas")).toHaveAttribute("aria-hidden", "true");
    });
  }

  test("favicon, ícono de iOS y archivos de marca existen", async ({ request, page }) => {
    for (const [path, type] of [["/icon.svg", "image/svg+xml"], ["/apple-icon.png", "image/png"], ["/brand/rene-cano-symbol.svg", "image/svg+xml"], ["/brand/rene-cano-icon-512.png", "image/png"]] as const) {
      const res = await request.get(path);
      expect(res.status(), path).toBe(200);
      expect(res.headers()["content-type"], path).toContain(type);
    }
    await page.goto("/es");
    await expect(page.locator('link[rel="icon"][href*="icon.svg"]')).toHaveCount(1);
    await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveCount(1);
    // El símbolo del encabezado es SVG, no texto.
    await expect(page.getByRole("banner").locator("a svg").first()).toBeVisible();
  });

  for (const l of locales) {
    test(`${l}: los casos con varias capturas muestran la galería y abren cada imagen`, async ({ page, request }) => {
      for (const p of projects[l].filter((x) => x.media.length > 1)) {
        await page.goto(projectPath(l, p.slug));
        const gallery = page.getByRole("list", { name: ui[l].projects.gallery });
        await expect(gallery.getByRole("img")).toHaveCount(p.media.length - 1);
        for (const m of p.media.slice(1)) {
          await expect(gallery.getByRole("img", { name: m.alt })).toBeVisible();
          expect((await request.get(m.src)).status()).toBe(200);
        }
      }
    });
  }

  for (const l of locales) {
    test(`${l}: el tráiler de Mixtle no se carga hasta dar play`, async ({ page }) => {
      const requests: string[] = [];
      page.on("request", (r) => requests.push(r.url()));
      await page.goto(projectPath(l, "mixtle-al-rescate"));
      await expect(page.locator("video")).toHaveCount(0);
      await page.waitForLoadState("networkidle");
      expect(requests.filter((u) => u.endsWith("trailer.mp4"))).toEqual([]);
      await page.getByRole("button", { name: new RegExp(ui[l].projects.playVideo.replace("{title}", "Mixtle al rescate")) }).click();
      const video = page.locator("video");
      await expect(video).toHaveCount(1);
      await expect(video).toHaveAttribute("controls", "");
      await expect.poll(() => requests.some((u) => u.endsWith("trailer.mp4"))).toBe(true);
    });
  }

  for (const l of locales) {
    test(`${l}: el tráiler de Croquis no pide nada a YouTube hasta dar play`, async ({ page }) => {
      const requests: string[] = [];
      page.on("request", (r) => requests.push(r.url()));
      const youtube = () => requests.filter((u) => /youtube|youtu\.be|ytimg|googlevideo/.test(u));
      // Sin red externa en la prueba; la política de contenido se aplica antes de que la petición salga.
      await page.route("https://www.youtube-nocookie.com/**", (r) => r.fulfill({ contentType: "text/html", body: "<!doctype html>" }));
      await page.goto(projectPath(l, "croquis"));
      await page.waitForLoadState("networkidle");
      await expect(page.locator("iframe")).toHaveCount(0);
      expect(youtube()).toEqual([]);
      await expect(page.getByRole("link", { name: ui[l].projects.watchOnYouTube })).toHaveAttribute("href", "https://youtu.be/mUWk-sZgdjM");
      await page.getByRole("button", { name: ui[l].projects.playVideo.replace("{title}", "Croquis") }).click();
      await expect(page.locator("iframe")).toHaveAttribute("src", /^https:\/\/www\.youtube-nocookie\.com\/embed\/mUWk-sZgdjM/);
      await expect.poll(() => youtube().some((u) => u.includes("/embed/mUWk-sZgdjM"))).toBe(true);
    });
  }

  test("ningún curso sin fecha dice «sin vencimiento»", async ({ page }) => {
    await page.goto("/es");
    const section = page.locator("section[aria-labelledby=certifications]");
    await section.evaluate((s) => s.querySelectorAll("details").forEach((d) => (d.open = true)));
    await expect(section.getByText(ui.es.certifications.noExpiry)).toHaveCount(0);
  });
});
