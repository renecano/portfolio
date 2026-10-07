import { expect, test, type Page } from "@playwright/test";
import { locales, ui } from "./helpers";

// Voz del chat con el servidor AI_MOCK: micrófono simulado por Chromium (sin permisos reales) y
// reproducción de audio sin gesto previo. Estas opciones crean otro navegador, por eso viven aquí.
const MOCK = process.env.E2E_MOCK_BASE_URL ?? `http://localhost:${process.env.E2E_MOCK_PORT ?? 3201}`;

test.use({
  baseURL: MOCK,
  permissions: ["microphone"],
  launchOptions: { args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"] },
});
test.describe.configure({ timeout: 90_000 });

async function openChat(page: Page, path: string) {
  await page.goto(path);
  const section = page.locator("section[aria-labelledby=chat]");
  await section.scrollIntoViewIfNeeded();
  await expect(section.locator("[aria-busy=true]")).toHaveCount(0, { timeout: 30_000 });
  return section;
}

for (const l of locales) {
  test(`${l}: entrada por voz — graba con el micrófono simulado y el servidor transcribe`, async ({ page }) => {
    const section = await openChat(page, `/${l}`);
    const upload = page.waitForResponse((r) => r.url().endsWith("/api/chat/transcribe"));
    await section.getByRole("button", { name: ui[l].chat.micLabel }).click();
    const stop = section.getByRole("button", { name: ui[l].chat.micStopLabel });
    await expect(stop).toBeVisible();
    await expect(section.getByText(ui[l].chat.recording.split("{seconds}")[0].trim())).toBeVisible();
    await page.waitForTimeout(1200);
    await stop.click();
    const res = await upload;
    expect(res.status()).toBe(200);
    await expect(section.getByRole("textbox", { name: ui[l].chat.inputLabel })).toHaveValue(/AI_MOCK/);
  });

  test(`${l}: reproducción de audio — la respuesta se escucha y se puede detener`, async ({ page }) => {
    const section = await openChat(page, `/${l}`);
    await section.getByRole("switch", { name: ui[l].chat.voiceToggle }).check();
    const audio = page.waitForResponse((r) => r.url().includes("/api/chat/speech/") && r.status() === 200);
    await section.getByRole("textbox", { name: ui[l].chat.inputLabel }).fill(l === "es" ? "hola" : "hi");
    await section.getByRole("button", { name: ui[l].chat.send }).click();
    expect((await audio).headers()["content-type"]).toBe("audio/wav");
    // Mientras suena, el botón ofrece detenerlo; el tono de prueba dura 0.4 s.
    await expect(section.getByRole("button", { name: ui[l].chat.stopAudio })).toBeVisible();
    await expect(section.getByRole("button", { name: ui[l].chat.playLabel })).toBeVisible({ timeout: 10_000 });
    // Reproducir de nuevo a mano.
    const again = page.waitForResponse((r) => r.url().includes("/api/chat/speech/"));
    await section.getByRole("button", { name: ui[l].chat.playLabel }).click();
    expect((await again).status()).toBe(200);
  });
}

test("sin transcripción en el servidor, dicta con la Web Speech API del navegador", async ({ page }) => {
  // Reconocimiento del navegador simulado: devuelve un texto fijo.
  await page.addInitScript(() => {
    class FakeRecognition {
      lang = "";
      interimResults = false;
      continuous = false;
      maxAlternatives = 1;
      onresult: ((e: unknown) => void) | null = null;
      onerror: ((e: unknown) => void) | null = null;
      onend: (() => void) | null = null;
      start() {
        setTimeout(() => {
          this.onresult?.({ results: [Object.assign([{ transcript: `web speech ${this.lang}` }], { isFinal: true })] });
          this.onend?.();
        }, 300);
      }
      stop() {
        this.onend?.();
      }
      abort() {}
    }
    // Chrome ya expone la versión sin prefijo: se reemplazan las dos.
    Object.defineProperty(window, "SpeechRecognition", { value: FakeRecognition, configurable: true, writable: true });
    Object.defineProperty(window, "webkitSpeechRecognition", { value: FakeRecognition, configurable: true, writable: true });
  });
  // El servidor no puede transcribir (p. ej. presupuesto de voz agotado).
  await page.route("**/api/chat/transcribe", (route) =>
    route.fulfill({ status: 503, contentType: "application/json", body: JSON.stringify({ error: { code: "VOICE_UNAVAILABLE", reason: "budget" } }) }),
  );
  const section = await openChat(page, "/es");
  await section.getByRole("button", { name: ui.es.chat.micLabel }).click();
  await page.waitForTimeout(800);
  await section.getByRole("button", { name: ui.es.chat.micStopLabel }).click();
  await expect(section.getByText(ui.es.chat.browserStt)).toBeVisible();
  await expect(section.getByRole("textbox", { name: ui.es.chat.inputLabel })).toHaveValue("web speech es-MX");
});
