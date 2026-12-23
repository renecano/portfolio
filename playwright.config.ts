import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.E2E_PORT ?? 3200);
const baseURL = process.env.E2E_BASE_URL ?? `http://localhost:${PORT}`;
// Segundo servidor con los proveedores de prueba (AI_MOCK=true) para las pruebas del chat.
// El servidor principal corre con el chat apagado; el de «chat sin llaves» debe mostrar "Próximamente".
const MOCK_PORT = Number(process.env.E2E_MOCK_PORT ?? 3201);
const mockURL = process.env.E2E_MOCK_BASE_URL ?? `http://localhost:${MOCK_PORT}`;
process.env.E2E_MOCK_BASE_URL = mockURL;
// Tercer servidor: el build con el chat prendido (.next-chat, npm run build:chat) y sin llaves, para
// probar el «Próximamente». El servidor principal usa el build normal, con el chat apagado.
const CHAT_PORT = Number(process.env.E2E_CHAT_PORT ?? 3202);
const chatURL = process.env.E2E_CHAT_BASE_URL ?? `http://localhost:${CHAT_PORT}`;
process.env.E2E_CHAT_BASE_URL = chatURL;
const CHAT_DIST = { NEXT_DIST_DIR: ".next-chat" };

// Ninguna llave real llega a las pruebas, aunque existan en el entorno local.
const NO_KEYS = { ANTHROPIC_API_KEY: "", ELEVENLABS_API_KEY: "", ELEVENLABS_VOICE_ID: "", UPSTASH_REDIS_REST_URL: "", UPSTASH_REDIS_REST_TOKEN: "", KV_REST_API_URL: "", KV_REST_API_TOKEN: "" };

export default defineConfig({
  testDir: "e2e",
  outputDir: "test-results",
  // Corre con los servidores ya arriba: deja en caché las imágenes que piden las páginas.
  globalSetup: "./e2e/warm-images.ts",
  fullyParallel: true,
  // Dos workers también en local: con más, Chrome headless se queda sin cuadros y las pruebas fallan por carga.
  workers: 2,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : [["list"]],
  use: {
    baseURL,
    trace: "retain-on-failure",
    // En local se usa el Chrome instalado; en CI, el Chromium que instala Playwright.
    ...(process.env.CI ? {} : { channel: "chrome" }),
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], ...(process.env.CI ? {} : { channel: "chrome" }) } },
    { name: "mobile", use: { ...devices["Pixel 7"], ...(process.env.CI ? {} : { channel: "chrome" }) } },
  ],
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : [
        { command: `npx next start -p ${PORT}`, url: `${baseURL}/es`, reuseExistingServer: !process.env.CI, timeout: 120_000, env: { ...NO_KEYS, AI_MOCK: "" } },
        { command: `npx next start -p ${MOCK_PORT}`, url: `${mockURL}/es`, reuseExistingServer: !process.env.CI, timeout: 120_000, env: { ...NO_KEYS, ...CHAT_DIST, AI_MOCK: "true", CHAT_RATE_LIMIT_PER_MINUTE: "600", CHAT_RATE_LIMIT_PER_DAY: "10000" } },
        { command: `npx next start -p ${CHAT_PORT}`, url: `${chatURL}/es`, reuseExistingServer: !process.env.CI, timeout: 120_000, env: { ...NO_KEYS, ...CHAT_DIST, AI_MOCK: "" } },
      ],
});
