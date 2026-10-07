// Revisa que ninguna llave llegue al navegador. Recorre lo que el cliente descarga de un build
// de producción: JavaScript y CSS de .next/static y el HTML/RSC prerenderizado de .next/server/app.
// Busca: (1) los nombres de las variables secretas, (2) sus valores reales si están definidos en el
// entorno del build (CI compila con llaves "canario" falsas para esto) y (3) patrones de llaves.
// Uso: npm run build && node scripts/quality/check-bundle.mjs [distDir]
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { SECRET_PATTERNS } from "./check-secrets.mjs";

const ROOT = resolve(import.meta.dirname, "..", "..");

export const SECRET_ENV = [
  "ANTHROPIC_API_KEY",
  "ELEVENLABS_API_KEY",
  "ELEVENLABS_VOICE_ID",
  "UPSTASH_REDIS_REST_URL",
  "UPSTASH_REDIS_REST_TOKEN",
  "KV_REST_API_URL",
  "KV_REST_API_TOKEN",
  "CHAT_SIGNING_SECRET",
];

const CLIENT_EXT = /\.(js|mjs|css|html|rsc|txt|json)$/;

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else if (CLIENT_EXT.test(name)) yield p;
  }
}

/** Devuelve los hallazgos en un texto que llega al cliente. */
export function scanClientText(text, env = {}) {
  const hits = [];
  for (const name of SECRET_ENV) {
    if (text.includes(name)) hits.push(`nombre de variable ${name}`);
    const value = env[name]?.trim();
    // Valores de 12+ caracteres: uno más corto podría aparecer por casualidad.
    if (value && value.length >= 12 && text.includes(value)) hits.push(`valor de ${name}`);
  }
  for (const p of SECRET_PATTERNS.filter((p) => p.name !== "variable secreta con valor")) if (p.re.test(text)) hits.push(p.name);
  return hits;
}

/** Archivos que descarga el navegador: estáticos y páginas prerenderizadas (no el código del servidor). */
export function clientFiles(distDir) {
  const files = [...walk(join(distDir, "static"))];
  try {
    files.push(...walk(join(distDir, "server", "app")).filter((f) => /\.(html|rsc|txt)$/.test(f)));
  } catch {
    // Sin páginas prerenderizadas.
  }
  return files;
}

if (import.meta.main) {
  const dist = resolve(ROOT, process.argv[2] ?? process.env.NEXT_DIST_DIR ?? ".next");
  const files = clientFiles(dist);
  if (!files.length) {
    console.error(`No hay archivos de cliente en ${relative(ROOT, dist)}: corre el build primero.`);
    process.exit(1);
  }
  const problems = [];
  for (const f of files) for (const h of scanClientText(readFileSync(f, "utf8"), process.env)) problems.push(`${relative(ROOT, f)}: ${h}`);
  const checked = SECRET_ENV.filter((n) => process.env[n]?.trim()).length;
  if (problems.length) {
    console.error(`Llaves o nombres de variables secretas en el bundle del cliente:\n${problems.map((p) => `  - ${p}`).join("\n")}`);
    process.exit(1);
  }
  console.log(`ok  ${files.length} archivos de cliente sin llaves (${checked} valores de variables secretas comprobados)`);
}
