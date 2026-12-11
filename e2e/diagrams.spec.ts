import { expect, test } from "@playwright/test";
import { locales, projectPath, ui } from "./helpers";

// Diagramas recorribles: pasar el cursor, enfocar o tocar un paso resalta lo que lo alimenta y lo que alimenta.
const SLUG = "pms";

for (const l of locales) {
  test.describe(`diagramas · ${l}`, () => {
    test("el cursor resalta el recorrido de un paso y lo demás se atenúa", async ({ page, isMobile }) => {
      test.skip(isMobile, "en móvil se prueba con toque");
      await page.goto(projectPath(l, SLUG));
      const fig = page.locator(`figure[data-diagram="${SLUG}.${l}"]`);
      await fig.scrollIntoViewIfNeeded();
      await expect(fig).not.toHaveAttribute("data-trace", "");
      const node = fig.locator('[data-node="M"]');
      await node.hover();
      await expect(fig).toHaveAttribute("data-trace", "");
      await expect(node).toHaveAttribute("data-active", "");
      const on = await fig.locator("[data-node][data-on]").count();
      const all = await fig.locator("[data-node]").count();
      expect(on).toBeGreaterThan(1);
      expect(on).toBeLessThan(all);
      await expect(fig.locator("figcaption")).toContainText(ui[l].projects.diagramFrom);
      await expect(fig.locator("figcaption")).toContainText(ui[l].projects.diagramTo);
      await page.mouse.move(5, 5);
      await expect(fig).not.toHaveAttribute("data-trace", "");
    });

    test("con teclado: enfocar resalta, Enter fija, Escape suelta", async ({ page }) => {
      await page.goto(projectPath(l, SLUG));
      const fig = page.locator(`figure[data-diagram="${SLUG}.${l}"]`);
      const node = fig.locator('[data-node="M"]');
      await node.focus();
      await expect(fig).toHaveAttribute("data-trace", "");
      await page.keyboard.press("Enter");
      await fig.locator('[data-node="A"]').dispatchEvent("pointerover");
      await expect(node).toHaveAttribute("data-active", "");
      await page.keyboard.press("Escape");
      await expect(fig).not.toHaveAttribute("data-trace", "");
    });

    test("tocar un paso lo fija y tocar fuera lo suelta; el link abre el SVG completo", async ({ page }) => {
      await page.goto(projectPath(l, SLUG));
      const fig = page.locator(`figure[data-diagram="${SLUG}.${l}"]`);
      await fig.locator('[data-node="M"]').dispatchEvent("click");
      await expect(fig).toHaveAttribute("data-trace", "");
      await fig.locator("svg.dg").dispatchEvent("click");
      await expect(fig).not.toHaveAttribute("data-trace", "");
      await expect(fig.getByRole("link", { name: ui[l].projects.openDiagram })).toHaveAttribute("href", `/diagrams/${SLUG}.${l}.svg`);
    });

    test("ningún texto del diagrama queda fuera de su caja", async ({ page }) => {
      await page.goto(projectPath(l, "croquis"));
      const fig = page.locator(`figure[data-diagram="croquis.${l}"]`);
      const bad = await fig.locator("[data-node]").evaluateAll((nodes) =>
        nodes
          .filter((n) => {
            const box = n.querySelector(".dg-box")!.getBoundingClientRect();
            return [...n.querySelectorAll("text")].some((t) => {
              const r = t.getBoundingClientRect();
              return r.left < box.left - 1 || r.right > box.right + 1;
            });
          })
          .map((n) => n.getAttribute("data-node")),
      );
      expect(bad).toEqual([]);
    });
  });
}
