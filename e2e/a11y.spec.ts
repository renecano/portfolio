import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { allPages } from "./helpers";

const WCAG = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

for (const scheme of ["light", "dark"] as const) {
  test.describe(`axe WCAG AA · tema ${scheme}`, () => {
    test.use({ colorScheme: scheme });
    for (const path of allPages) {
      test(`${path} no tiene violaciones`, async ({ page }) => {
        // La página de inicio tiene 35 certificados: axe tarda más con varios workers en paralelo.
        test.setTimeout(90_000);
        await page.goto(path);
        // Se audita el estado final: axe mediría mal el contraste a mitad de la animación de entrada.
        // Las animaciones ligadas al scroll y los ciclos decorativos infinitos (resplandor de la foto, pulsos del árbol) nunca "terminan": no se esperan.
        await page.waitForFunction(() => document.getAnimations().every((a) => a.timeline !== document.timeline || a.playState === "finished" || a.effect?.getComputedTiming().iterations === Infinity));
        // Abre los <details> para auditar también los cursos colapsados.
        await page.evaluate(() => document.querySelectorAll("details").forEach((d) => (d.open = true)));
        const results = await new AxeBuilder({ page }).withTags(WCAG).analyze();
        const summary = results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`);
        expect(summary).toEqual([]);
      });
    }
  });
}

test("toda imagen tiene texto alternativo", async ({ page }) => {
  test.setTimeout(180_000);
  for (const path of allPages) {
    await page.goto(path);
    const missing = await page.locator("img:not([alt])").count();
    const emptyNotDecorative = await page.locator('img[alt=""]:not([aria-hidden="true"])').count();
    expect(missing, path).toBe(0);
    expect(emptyNotDecorative, path).toBe(0);
  }
});

test("cada página tiene landmarks y un solo h1", async ({ page }) => {
  test.setTimeout(180_000);
  for (const path of allPages) {
    await page.goto(path);
    await expect(page.getByRole("banner")).toHaveCount(1);
    await expect(page.getByRole("main")).toHaveCount(1);
    await expect(page.getByRole("contentinfo")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveCount(1);
  }
});
