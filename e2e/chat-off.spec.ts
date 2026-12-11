import { expect, test } from "@playwright/test";
import { chatInfoPath, locales, ui } from "./helpers";

// El servidor principal es el build normal: el chat «Habla con René» está APAGADO (NEXT_PUBLIC_CHAT_ENABLED sin valor).
// Con el chat prendido, las pruebas están en chat.spec.ts y chat-voice.spec.ts.

const chatUi = (l: "es" | "en") => ui[l].chat;
/** Textos propios del chat que no deben aparecer en ninguna parte con el chat apagado. */
const chatTexts = (l: "es" | "en") => [chatUi(l).title, chatUi(l).comingSoon, chatUi(l).disclosure, chatUi(l).howItWorks, chatUi(l).voiceToggle, ui[l].hero.ctaChat];

test.describe("chat apagado", () => {
  for (const l of locales) {
    test(`${l}: la portada no muestra el botón, la sección, el menú ni links del chat`, async ({ page }) => {
      await page.goto(`/${l}`);
      await expect(page.locator("#chat")).toHaveCount(0);
      await expect(page.locator('a[href="#chat"], a[href*="como-funciona-el-chat"], a[href*="how-the-chat-works"]')).toHaveCount(0);
      const html = await (await page.request.get(`/${l}`)).text();
      for (const t of chatTexts(l)) expect(html, t).not.toContain(t.replace(/&/g, "&amp;"));
      // Ni siquiera con el menú móvil abierto.
      const menu = page.getByRole("button", { name: /menú|menu/i });
      if (await menu.isVisible()) {
        await menu.click();
        await expect(page.getByRole("link", { name: /\bchat\b|habla con|talk to/i })).toHaveCount(0);
      }
    });

    test(`${l}: «Cómo funciona el chat» responde 404 y no se ofrece en ningún idioma`, async ({ request }) => {
      for (const path of [chatInfoPath("es"), chatInfoPath("en")]) {
        const res = await request.get(path);
        expect(res.status(), path).toBe(404);
        const body = await res.text();
        expect(body).not.toContain("Claude Opus");
        expect(body).not.toContain("ElevenLabs");
      }
    });

    test(`${l}: la imagen Open Graph del chat responde 404 y la de la portada no habla de él`, async ({ request, page }) => {
      const og = await request.get(`${chatInfoPath(l)}/opengraph-image/card`);
      expect(og.status()).toBe(404);
      await page.goto(`/${l}`);
      const meta = await page.locator('head meta[name="description"], head meta[property^="og:"], head title').evaluateAll((els) =>
        els.map((e) => e.getAttribute("content") ?? e.textContent ?? "").join(" "),
      );
      for (const t of chatTexts(l)) expect(meta, t).not.toContain(t);
      expect(meta).not.toMatch(/pr[oó]ximamente|coming soon|\bvoz\b|\bvoice\b/i);
    });
  }

  test("las rutas /api/chat* responden 404 sin cuerpo", async ({ request }) => {
    const calls = [
      request.get("/api/chat/status"),
      request.post("/api/chat", { data: { locale: "es", message: "hola" } }),
      request.get("/api/chat/speech/00000000-0000-4000-8000-000000000000"),
      request.post("/api/chat/transcribe", { multipart: { locale: "es" } }),
    ];
    for (const res of await Promise.all(calls)) {
      expect(res.status()).toBe(404);
      expect(await res.text()).toBe("");
    }
  });

  test("el sitemap no incluye la página del chat", async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    expect(xml).toContain("/es/proyectos/");
    expect(xml).not.toMatch(/como-funciona-el-chat|how-the-chat-works/);
  });

  test("el micrófono queda bloqueado en la política de permisos", async ({ request }) => {
    const res = await request.get("/es");
    expect(res.headers()["permissions-policy"]).toContain("microphone=()");
  });
});
