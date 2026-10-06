// Busca secretos en los archivos que versiona git (y en los que se agregarían con git add).
// Falla si encuentra una llave con forma real o un archivo .env distinto de .env.example.
// Uso: node scripts/quality/check-secrets.mjs   (lo corre CI en cada push)
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..", "..");

export const SECRET_PATTERNS = [
  { name: "llave de Anthropic", re: /sk-ant-[A-Za-z0-9_-]{20,}/ },
  { name: "llave de ElevenLabs", re: /\bsk_[a-f0-9]{40,}\b/ },
  { name: "token de Upstash", re: /\bA[A-Za-z0-9]{20,}[A-Za-z0-9=_-]{40,}\b(?=["'\s]|$)/ },
  { name: "llave de AWS", re: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: "token de GitHub", re: /\bgh[pousr]_[A-Za-z0-9]{36,}\b/ },
  { name: "token de Vercel", re: /\bvercel_[A-Za-z0-9]{24,}\b/i },
  { name: "llave privada", re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  // Una variable secreta con valor asignado en un archivo versionado.
  { name: "variable secreta con valor", re: /^\s*(ANTHROPIC_API_KEY|ELEVENLABS_API_KEY|UPSTASH_REDIS_REST_TOKEN|KV_REST_API_TOKEN|CHAT_SIGNING_SECRET)[ \t]*=[ \t]*[^\s#]+/m },
];

const BINARY = /\.(png|jpe?g|webp|avif|gif|ico|pdf|ttf|woff2?|zip|mp3|wav)$/i;

export function scanText(text) {
  return SECRET_PATTERNS.filter((p) => p.re.test(text)).map((p) => p.name);
}

function trackedFiles() {
  const out = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { cwd: ROOT });
  return out.toString("utf8").split("\0").filter(Boolean);
}

if (import.meta.main) {
  const problems = [];
  for (const f of trackedFiles()) {
    if (/(^|\/)\.env(\..+)?$/.test(f) && !f.endsWith(".env.example")) problems.push(`${f}: archivo .env versionado`);
    if (BINARY.test(f)) continue;
    let text;
    try {
      text = readFileSync(join(ROOT, f), "utf8");
    } catch {
      continue;
    }
    // Los tests de este script llevan ejemplos falsos a propósito.
    if (f === "tests/secrets.test.mjs") continue;
    for (const name of scanText(text)) problems.push(`${f}: ${name}`);
  }
  if (problems.length) {
    console.error(`Posibles secretos en el repositorio:\n${problems.map((p) => `  - ${p}`).join("\n")}`);
    process.exit(1);
  }
  console.log("ok  sin secretos en los archivos versionados");
}
