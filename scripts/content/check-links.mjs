// Comprueba en red cada URL publicada en content/ y escribe content/generated/link-report.json.
// No forma parte de los tests unitarios (depende de la red); se corre antes de publicar.
// La política (qué cuenta como roto, qué se reintenta) es pura y se prueba en tests/check-links.test.mjs.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, allUrls, textFiles } from "./lib.mjs";

// Sitios que bloquean peticiones automáticas a veces o siempre. Un bloqueo se reporta, pero no
// cuenta como roto; un 404 o un 410 sí, porque eso dice que la página ya no existe.
// Milenio (CloudFront) respondió 403 a los runners de GitHub en 2 de 4 corridas del 11-12 dic 2026
// y 200 en las otras dos, con el mismo link.
export const BOT_WALLS = [/linkedin\.com/, /udemy\.com|ude\.my/, /milenio\.com/];

// Respuestas que dan los muros anti-bots (999 es la de LinkedIn).
export const BLOCK_STATUSES = new Set([401, 403, 429, 999]);

// Fallos pasajeros que vale la pena reintentar: red caída (0), límite de peticiones y errores del servidor.
export const RETRY_STATUSES = new Set([0, 429, 500, 502, 503, 504]);

/** Clasifica una respuesta final: ok, bloqueada por un muro anti-bots o rota. */
export function classify(url, status) {
  const ok = status >= 200 && status < 400;
  const blocked = !ok && BLOCK_STATUSES.has(status) && BOT_WALLS.some((re) => re.test(url));
  return { ok, blocked, broken: !ok && !blocked };
}

/** Espera antes del siguiente intento: Retry-After en segundos (tope de 30 s) o 1.5 s × intento. */
export function retryDelayMs(attempt, retryAfter) {
  const seconds = Number(retryAfter);
  if (retryAfter != null && retryAfter !== "" && Number.isFinite(seconds) && seconds >= 0) {
    return Math.min(seconds, 30) * 1000;
  }
  return 1500 * (attempt + 1);
}

async function check(url, attempts = 3) {
  let last;
  for (let i = 0; i < attempts; i++) {
    last = await checkOnce(url);
    if (!RETRY_STATUSES.has(last.status) || i === attempts - 1) break;
    await new Promise((r) => setTimeout(r, retryDelayMs(i, last.retryAfter)));
  }
  return last;
}

async function checkOnce(url) {
  for (const method of ["HEAD", "GET"]) {
    try {
      const res = await fetch(url, {
        method,
        redirect: "follow",
        signal: AbortSignal.timeout(20000),
        headers: { "user-agent": "Mozilla/5.0 (portfolio link check)" },
      });
      if (res.ok || method === "GET") {
        return { status: res.status, finalUrl: res.url, retryAfter: res.headers.get("retry-after") };
      }
    } catch (e) {
      if (method === "GET") return { status: 0, error: e.message };
    }
  }
}

if (import.meta.main) {
  const urls = new Map();
  for (const f of textFiles(["content"], [".json", ".mdx"])) {
    if (f.path.startsWith("content/generated/")) continue;
    for (const u of allUrls(f.text)) (urls.get(u) ?? urls.set(u, new Set()).get(u)).add(f.path);
  }

  const results = [];
  for (const [url, files] of urls) {
    const r = await check(url);
    delete r.retryAfter; // solo sirve para esperar entre intentos; no va al reporte
    const { ok, blocked } = classify(url, r.status);
    results.push({ url, ...r, ok, blocked, files: [...files] });
    console.log(`${ok ? "ok " : blocked ? "bot" : "ERR"} ${r.status} ${url}`);
  }

  mkdirSync(join(ROOT, "content", "generated"), { recursive: true });
  writeFileSync(
    join(ROOT, "content", "generated", "link-report.json"),
    JSON.stringify({ checkedAt: new Date().toISOString(), results }, null, 2) + "\n",
  );
  const broken = results.filter((r) => !r.ok && !r.blocked);
  if (broken.length) {
    console.error(`\n${broken.length} link(s) roto(s)`);
    process.exit(1);
  }
  console.log(`\n${results.length} links revisados, ${results.filter((r) => r.blocked).length} detrás de bloqueo anti-bots`);
}
