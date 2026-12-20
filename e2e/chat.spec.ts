import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { chatInfoPath, locales, ui } from "./helpers";

// Estos tests corren contra el build con el chat PRENDIDO (npm run build:chat): uno sin llaves (estado
// "Próximamente") y otro con AI_MOCK=true. El servidor principal tiene el chat apagado: ver chat-off.spec.ts.
const CHAT = process.env.E2E_CHAT_BASE_URL ?? `http://localhost:${process.env.E2E_CHAT_PORT ?? 3202}`;
const MOCK = process.env.E2E_MOCK_BASE_URL ?? `http://localhost:${process.env.E2E_MOCK_PORT ?? 3201}`;
const WCAG = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

const chat = (page: Page) => page.locator("section[aria-labelledby=chat]");

/** Abre la página y baja hasta el chat: el panel se carga al acercarse a la pantalla. */
async function openChat(page: Page, path: string) {
  await page.goto(path);
  const section = chat(page);
  await section.scrollIntoViewIfNeeded();
  await expect(section.locator("[aria-busy=true]")).toHaveCount(0, { timeout: 15_000 });
  return section;
}

test.describe("chat sin llaves", () => {
  test.use({ baseURL: CHAT });

  for (const l of locales) {
    test(`${l}: muestra «${ui[l].chat.comingSoon}» y el aviso de transparencia`, async ({ page }) => {
      const section = await openChat(page, `/${l}`);
      await expect(section.getByRole("heading", { name: ui[l].chat.title })).toBeVisible();
      await expect(section.getByText(ui[l].chat.disclosure)).toBeVisible();
      await expect(section.getByText(ui[l].chat.comingSoon, { exact: true })).toBeVisible();
      await expect(section.getByText(ui[l].chat.comingSoonBody)).toBeVisible();
      await expect(section.getByRole("textbox")).toBeDisabled();
      await expect(section.getByRole("button", { name: ui[l].chat.send })).toBeDisabled();
      await expect(section.getByRole("link", { name: ui[l].chat.howItWorks })).toHaveAttribute("href", chatInfoPath(l));
    });
  }

  test("las rutas de API responden 503 AI_NOT_CONFIGURED sin llaves; el estado lo informa con 200", async ({ request }) => {
    const status = await request.get("/api/chat/status");
    expect(status.status()).toBe(200);
    expect(await status.json()).toEqual({ configured: false, code: "AI_NOT_CONFIGURED" });
    const calls = [
      request.post("/api/chat", { data: { locale: "es", message: "hola" } }),
      request.get("/api/chat/speech/00000000-0000-4000-8000-000000000000"),
      request.post("/api/chat/transcribe", { multipart: { locale: "es" } }),
    ];
    for (const res of await Promise.all(calls)) {
      expect(res.status()).toBe(503);
      expect((await res.json()).error.code).toBe("AI_NOT_CONFIGURED");
      expect(res.headers()["cache-control"]).toBe("no-store");
    }
  });

  test("ninguna llave ni variable del chat llega al HTML o al JavaScript del cliente", async ({ page }) => {
    const bodies: string[] = [];
    page.on("response", async (r) => {
      if (/\.(js|html)$|\/(es|en)$/.test(new URL(r.url()).pathname)) bodies.push(await r.text().catch(() => ""));
    });
    await openChat(page, "/es");
    await page.waitForLoadState("networkidle");
    const all = bodies.join("\n");
    for (const name of ["ANTHROPIC_API_KEY", "ELEVENLABS_API_KEY", "ELEVENLABS_VOICE_ID", "UPSTASH_REDIS_REST_TOKEN", "sk-ant-", "xi-api-key"]) {
      expect(all, name).not.toContain(name);
    }
  });

  for (const l of locales) {
    test(`${l}: la página «${ui[l].chat.howItWorks}» explica modelo, voz, datos y límites`, async ({ page }) => {
      await page.goto(chatInfoPath(l));
      await expect(page.locator("h1")).toBeVisible();
      const text = await page.locator("main").innerText();
      expect(text).toContain("Claude Opus 5.5");
      expect(text).toContain("ElevenLabs");
      expect(text).not.toMatch(/\{\w+\}/);
      await expect(page.getByRole("link", { name: ui[l].chat.backToChat })).toHaveAttribute("href", `/${l}#chat`);
    });
  }

  for (const l of locales) {
    test(`${l}: la página «${ui[l].chat.howItWorks}» no tiene violaciones de axe WCAG AA`, async ({ page }) => {
      await page.goto(chatInfoPath(l));
      const results = await new AxeBuilder({ page }).withTags(WCAG).analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
    });
  }
});

test.describe("chat con proveedores de prueba (AI_MOCK)", () => {
  test.use({ baseURL: MOCK });
  // Cada prueba espera respuestas en streaming; con varios workers el servidor tarda más.
  test.describe.configure({ timeout: 90_000 });

  for (const l of locales) {
    test(`${l}: pregunta y recibe una respuesta en streaming, marcada como prueba`, async ({ page }) => {
      const section = await openChat(page, `/${l}`);
      await expect(section.getByText(ui[l].chat.mockNotice)).toBeVisible();
      const input = section.getByRole("textbox", { name: ui[l].chat.inputLabel });
      await input.fill(l === "es" ? "¿Qué hiciste en LivHire?" : "What did you do on LivHire?");
      await section.getByRole("button", { name: ui[l].chat.send }).click();
      const log = section.getByRole("log");
      await expect(log.getByText(ui[l].chat.assistant)).toBeVisible();
      await expect(log).toContainText(l === "es" ? "[Modo de prueba AI_MOCK]" : "[AI_MOCK test mode]", { timeout: 15_000 });
      await expect(input).toHaveValue("");
      await expect(input).toBeEnabled();
    });
  }

  test("las preguntas sugeridas envían el mensaje y el historial firmado permite seguir la conversación", async ({ page }) => {
    const section = await openChat(page, "/es");
    await section.getByRole("button", { name: ui.es.chat.suggestions[0] }).click();
    const log = section.getByRole("log");
    await expect(log).toContainText("AI_MOCK", { timeout: 15_000 });
    // Mientras llega la respuesta, el botón es "Detener"; al terminar vuelve "Enviar".
    await expect(section.getByRole("button", { name: ui.es.chat.send })).toBeVisible({ timeout: 15_000 });
    const input = section.getByRole("textbox", { name: ui.es.chat.inputLabel });
    await input.fill("¿Y después?");
    await input.press("Enter");
    await expect(log.getByText(ui.es.chat.assistant)).toHaveCount(2);
    await expect(log).not.toContainText(ui.es.chat.errors.FORBIDDEN, { timeout: 15_000 });
    await expect(log.locator("text=AI_MOCK")).toHaveCount(2, { timeout: 15_000 });
    await section.getByRole("button", { name: ui.es.chat.newChat }).click();
    await expect(log.getByText(ui.es.chat.empty)).toBeVisible();
  });

  test("la voz: el interruptor activa la reproducción y cada respuesta tiene «Escuchar»", async ({ page }) => {
    const section = await openChat(page, "/en");
    const toggle = section.getByRole("switch", { name: ui.en.chat.voiceToggle });
    await expect(toggle).toBeEnabled();
    await toggle.check();
    const audio = page.waitForResponse((r) => r.url().includes("/api/chat/speech/") && r.status() === 200);
    await section.getByRole("textbox").fill("Hi");
    await section.getByRole("button", { name: ui.en.chat.send }).click();
    expect((await audio).headers()["content-type"]).toBe("audio/wav");
    await expect(section.getByRole("button", { name: new RegExp(`${ui.en.chat.playLabel}|${ui.en.chat.stopAudio}`) })).toBeVisible();
  });

  test("respeta el largo máximo del mensaje en la interfaz y en el servidor", async ({ page, request }) => {
    const input = (await openChat(page, "/es")).getByRole("textbox");
    await input.fill("a".repeat(800));
    expect((await input.inputValue()).length).toBe(500);
    const res = await request.post("/api/chat", { data: { locale: "es", message: "a".repeat(501) }, headers: { origin: MOCK } });
    expect(res.status()).toBe(400);
  });

  test("una negativa del modelo muestra un mensaje claro", async ({ page }) => {
    const section = await openChat(page, "/es");
    await section.getByRole("textbox").fill("__mock_refusal__");
    await section.getByRole("button", { name: ui.es.chat.send }).click();
    await expect(section.getByRole("log")).toContainText(ui.es.chat.errors.REFUSED, { timeout: 15_000 });
  });

  test("con #chat en la URL el panel se carga de inmediato", async ({ page }) => {
    await page.goto("/en#chat");
    await expect(chat(page).getByRole("textbox", { name: ui.en.chat.inputLabel })).toBeEnabled({ timeout: 15_000 });
  });

  for (const l of locales) {
    test(`${l}: fallos con mensaje claro — límite alcanzado, API caída y respuesta vacía`, async ({ page }) => {
      const section = await openChat(page, `/${l}`);
      const input = section.getByRole("textbox", { name: ui[l].chat.inputLabel });
      const send = section.getByRole("button", { name: ui[l].chat.send });
      const log = section.getByRole("log");

      // API caída: el proveedor mock falla y el servidor responde 502.
      await input.fill("__mock_down__");
      await send.click();
      await expect(log).toContainText(ui[l].chat.errors.UPSTREAM_ERROR, { timeout: 15_000 });

      // Respuesta vacía: el modelo termina sin texto.
      await input.fill("__mock_empty__");
      await send.click();
      await expect(log).toContainText(ui[l].chat.errors.EMPTY_RESPONSE, { timeout: 15_000 });

      // Límite por IP: el servidor de pruebas tiene un límite alto, así que se simula su respuesta 429.
      await page.route("**/api/chat", (route) =>
        route.fulfill({ status: 429, contentType: "application/json", headers: { "retry-after": "42" }, body: JSON.stringify({ error: { code: "RATE_LIMITED", retryAfterSeconds: 42 } }) }),
      );
      await input.fill(l === "es" ? "hola" : "hi");
      await send.click();
      await expect(log).toContainText(ui[l].chat.errors.RATE_LIMITED.replace("{seconds}", "42"));
      // Después de cada fallo se puede seguir escribiendo.
      await expect(input).toBeEnabled();
    });
  }

  test("rechaza peticiones de otro origen", async ({ request }) => {
    const res = await request.post("/api/chat", { data: { locale: "es", message: "hola" }, headers: { origin: "https://evil.example" } });
    expect(res.status()).toBe(403);
  });

  for (const scheme of ["light", "dark"] as const) {
    test(`axe WCAG AA del chat con una conversación · tema ${scheme}`, async ({ page }) => {
      test.setTimeout(90_000);
      await page.emulateMedia({ colorScheme: scheme });
      const section = await openChat(page, "/es");
      await section.getByRole("textbox").fill("hola");
      await section.getByRole("button", { name: ui.es.chat.send }).click();
      await expect(section.getByRole("log")).toContainText("AI_MOCK", { timeout: 15_000 });
      await expect(section.getByRole("button", { name: ui.es.chat.send })).toBeVisible();
      await page.waitForFunction(() => document.getAnimations().every((a) => a.timeline !== document.timeline || a.playState === "finished" || a.effect?.getComputedTiming().iterations === Infinity));
      const results = await new AxeBuilder({ page }).include("section[aria-labelledby=chat]").withTags(WCAG).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
    });
  }
});
