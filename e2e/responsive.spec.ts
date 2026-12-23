import { expect, test } from "@playwright/test";
import { allPages } from "./helpers";

const WIDTHS = [360, 768, 1280, 1920];

for (const width of WIDTHS) {
  test(`sin scroll horizontal a ${width}px`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width, height: 900 });
    for (const path of allPages) {
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `${path} a ${width}px`).toBeLessThanOrEqual(0);
    }
  });

  test(`captura de inicio a ${width}px`, async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "una sola serie de capturas");
    await page.setViewportSize({ width, height: 900 });
    for (const locale of ["es", "en"]) {
      await page.goto(`/${locale}`);
      await page.screenshot({ path: `docs/screenshots/home-${locale}-${width}.png`, fullPage: false });
    }
  });
}

test("los objetivos táctiles miden al menos 44px en móvil", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/es");
  const small = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("header button, header a, header label, main button")]
      .filter((el) => el.offsetParent !== null)
      // Tamaño de layout: getBoundingClientRect incluiría la escala 0.9 con que esperan los chips antes de entrar.
      .map((el) => ({ el: el.outerHTML.slice(0, 80), width: el.offsetWidth, height: el.offsetHeight }))
      .filter((r) => r.height < 44 || r.width < 44),
  );
  expect(small).toEqual([]);
});
