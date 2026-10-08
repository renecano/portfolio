import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import profileEs from "../content/profile.es.json" with { type: "json" };
import { locales, ui } from "./helpers";

const WCAG = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

const badge = (page: Page, l: "es" | "en") => page.getByRole("group", { name: ui[l].badge.label });
const faces = (page: Page) => page.locator(".badge-face");

test.describe("credencial del hero", () => {
  for (const l of locales) {
    test(`${l}: muestra foto, nombre y carrera; la foto carga`, async ({ page }) => {
      await page.goto(`/${l}`);
      const card = badge(page, l);
      await expect(card).toBeVisible();
      const photo = card.getByRole("img", { name: ui[l].badge.photoAlt });
      await expect(photo).toBeVisible();
      await expect(photo).toHaveAttribute("src", /\/profile\/rene-cano-(320|640)\.webp/);
      expect(await photo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
      await expect(card.getByText(profileEs.hero.name, { exact: true })).toBeVisible();
    });
  }

  test("el botón gira la credencial: el reverso muestra el contacto y la cara oculta queda inert", async ({ page }) => {
    // Comportamiento, no animación: sin movimiento el botón está quieto desde el inicio.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/es");
    const card = badge(page, "es");
    await expect(faces(page).nth(1)).toHaveAttribute("inert", "");
    // Con teclado (foco + Enter): no depende de que el navegador headless pinte cuadros a tiempo.
    await page.getByRole("button", { name: ui.es.badge.showBack }).press("Enter");
    await expect(card).toHaveAttribute("data-flipped", "true");
    await expect(faces(page).nth(0)).toHaveAttribute("inert", "");
    await expect(faces(page).nth(1)).not.toHaveAttribute("inert");
    await expect(card.getByRole("link", { name: /LinkedIn/ })).toHaveAttribute("href", profileEs.contact.linkedin);
    await expect(card.getByRole("link", { name: /GitHub/ })).toHaveAttribute("href", profileEs.contact.github);
    await expect(card.getByRole("link", { name: new RegExp(ui.es.badge.cv) })).toHaveAttribute("href", `/cv/${ui.es.cv.fileName}`);
    const qr = card.getByRole("img", { name: ui.es.badge.qrAlt });
    await expect(qr).toHaveAttribute("src", /^data:image\/svg\+xml;base64,/);
    // El correo sigue sin estar en el HTML hasta pulsar "Mostrar correo".
    expect(await page.content()).not.toContain(profileEs.contact.email);
    await card.getByRole("button", { name: ui.es.contact.revealEmail }).press("Enter");
    await expect(card.getByRole("link", { name: profileEs.contact.email })).toBeVisible();
    await page.getByRole("button", { name: ui.es.badge.showFront }).press("Enter");
    await expect(card).toHaveAttribute("data-flipped", "false");
  });

  test("con teclado: el botón de giro es enfocable y los links del reverso solo reciben foco al girar", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/en");
    const flip = page.getByRole("button", { name: ui.en.badge.showBack });
    await flip.focus();
    await page.keyboard.press("Enter");
    const linkedin = badge(page, "en").getByRole("link", { name: /LinkedIn/ });
    await linkedin.focus();
    await expect(linkedin).toBeFocused();
    await page.getByRole("button", { name: ui.en.badge.showFront }).press("Enter");
    // La cara oculta es inert: intentar enfocar su link no mueve el foco.
    const focusedHidden = await page.evaluate(() => {
      const link = document.querySelector<HTMLAnchorElement>(".badge-face-back a[href*='linkedin']")!;
      link.focus();
      return document.activeElement === link;
    });
    expect(focusedHidden).toBe(false);
  });

  test("el reflejo se enciende cuando la página ya cargó y se mueve con el scroll", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "animation-timeline solo en Chromium");
    await page.goto("/es");
    await expect(page.locator("[data-glare=on]")).toHaveCount(1, { timeout: 15_000 });
    // Se verifica la conexión del efecto (no el valor pintado, que en headless bajo carga llega tarde):
    // una animación badge-glare cuyo reloj es el scroll de la página.
    const wiring = await page.locator(".badge-glare").first().evaluate((el) =>
      el.getAnimations().map((a) => ({ name: (a as CSSAnimation).animationName, scroll: a.timeline instanceof ScrollTimeline })),
    );
    expect(wiring).toEqual([{ name: "badge-glare", scroll: true }]);
  });

  test("con prefers-reduced-motion no hay balanceo ni giro animado", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/es");
    const swing = page.locator(".badge-swing");
    const duration = await swing.evaluate((el) => parseFloat(getComputedStyle(el).animationDuration));
    expect(duration).toBeLessThan(0.01);
    const flipDuration = await page.locator(".badge-card").evaluate((el) => parseFloat(getComputedStyle(el).transitionDuration));
    expect(flipDuration).toBeLessThan(0.01);
  });

  for (const scheme of ["light", "dark"] as const) {
    test(`axe WCAG AA de la credencial, frente y reverso · tema ${scheme}`, async ({ page }) => {
      test.setTimeout(90_000);
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto("/es");
      await page.waitForFunction(() => document.getAnimations().every((a) => a.timeline !== document.timeline || a.playState === "finished"));
      const run = async () => (await new AxeBuilder({ page }).include("section[aria-labelledby=hero-title]").withTags(WCAG).analyze()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`);
      expect(await run()).toEqual([]);
      await page.getByRole("button", { name: ui.es.badge.showBack }).press("Enter");
      // Centrada en pantalla, como la vería alguien: así el encabezado fijo no tapa ningún link.
      await page.locator(".badge-card").evaluate((el) => el.scrollIntoView({ block: "center" }));
      await page.waitForFunction(() => document.getAnimations().every((a) => a.timeline !== document.timeline || a.playState === "finished"));
      expect(await run()).toEqual([]);
    });
  }
});
