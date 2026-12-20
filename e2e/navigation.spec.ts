import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { featuredSlugs, projectPath, ui } from "./helpers";

/** En pantallas chicas el idioma y el tema están dentro del menú: lo abre si hace falta. */
async function openMenuIfMobile(page: Page, locale: "es" | "en" = "es") {
  const menu = page.getByRole("button", { name: ui[locale].nav.menuOpen });
  if (await menu.isVisible()) await menu.click();
}

test.describe("idioma", () => {
  test("la primera visita detecta el idioma del navegador", async ({ browser }) => {
    // Chrome deriva Accept-Language del locale del contexto.
    for (const [locale, expected] of [
      ["en-US", "/en"],
      ["es-MX", "/es"],
      ["de-DE", "/es"],
    ] as const) {
      const ctx = await browser.newContext({ locale });
      const page = await ctx.newPage();
      await page.goto("/");
      await expect(page).toHaveURL(new RegExp(`${expected}$`), { timeout: 15_000 });
      await ctx.close();
    }
  });

  test("el selector lleva a la página equivalente y recuerda la elección", async ({ browser }) => {
    const ctx = await browser.newContext({ locale: "es-MX" });
    const page = await ctx.newPage();
    const slug = featuredSlugs[0];
    await page.goto(projectPath("es", slug));
    await openMenuIfMobile(page);
    await page.getByRole("link", { name: ui.es.nav.switchToLabel }).click();
    await expect(page).toHaveURL(new RegExp(`${projectPath("en", slug)}$`));
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    const cookie = (await ctx.cookies()).find((c) => c.name === "NEXT_LOCALE");
    expect(cookie?.value).toBe("en");
    expect(cookie!.expires).toBeGreaterThan(Date.now() / 1000 + 60 * 60 * 24 * 300);
    await page.goto("/");
    await expect(page).toHaveURL(/\/en$/);
    await ctx.close();
  });

  test("las rutas de proyecto están traducidas y la del otro idioma redirige", async ({ page }) => {
    const slug = featuredSlugs[1];
    await page.goto(`/es/projects/${slug}`);
    await expect(page).toHaveURL(new RegExp(`${projectPath("es", slug)}$`));
    await page.goto(`/en/proyectos/${slug}`);
    await expect(page).toHaveURL(new RegExp(`${projectPath("en", slug)}$`));
  });

  test("una ruta desconocida muestra el 404 localizado", async ({ page }) => {
    const res = await page.goto("/es/no-existe");
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(ui.es.meta.notFoundTitle);
  });
});

test.describe("teclado", () => {
  test("el primer Tab enfoca 'Saltar al contenido' y lleva al main", async ({ page }) => {
    await page.goto("/es");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: ui.es.meta.skipToContent });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#main$/);
  });

  test("el foco es visible en enlaces y botones", async ({ page }) => {
    await page.goto("/es");
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press("Tab");
      const outline = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement;
        const target = el.closest("label") ?? el;
        const s = getComputedStyle(el);
        const t = getComputedStyle(target);
        return Math.max(parseFloat(s.outlineWidth) || 0, parseFloat(t.outlineWidth) || 0) > 0 && (s.outlineStyle !== "none" || t.outlineStyle !== "none");
      });
      expect(outline, `elemento #${i + 1}`).toBe(true);
    }
  });

  test("el menú móvil abre, se cierra con Escape y devuelve el foco", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/es");
    const button = page.getByRole("button", { name: ui.es.nav.menuOpen });
    await button.click();
    const nav = page.getByRole("navigation", { name: ui.es.nav.label }).last();
    await expect(nav).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(nav).toBeHidden();
    await expect(page.getByRole("button", { name: ui.es.nav.menuOpen })).toBeFocused();
  });
});

test.describe("tema", () => {
  test("respeta la preferencia del sistema", async ({ browser }) => {
    const ctx = await browser.newContext({ colorScheme: "dark" });
    const page = await ctx.newPage();
    await page.goto("/es");
    await expect(page.locator("html")).toHaveClass(/dark/);
    await ctx.close();
  });

  test("la elección manual persiste al recargar", async ({ browser }) => {
    const ctx = await browser.newContext({ colorScheme: "dark" });
    const page = await ctx.newPage();
    await page.goto("/es");
    await openMenuIfMobile(page);
    // El cambio de tema va en una View Transition: el radio queda marcado en el cuadro siguiente, no al instante.
    await page.getByRole("radio", { name: ui.es.nav.themeLight }).click({ force: true });
    await expect(page.locator("html")).not.toHaveClass(/dark/);
    await page.reload();
    await expect(page.locator("html")).not.toHaveClass(/dark/);
    await openMenuIfMobile(page);
    await expect(page.getByRole("radio", { name: ui.es.nav.themeLight })).toBeChecked();
    await ctx.close();
  });
});
