// Mide lo que descarga el navegador en la primera visita a cada tipo de página, a partir de un
// build de producción: HTML (con CSS inline) y el JavaScript que referencia, en bruto, gzip y brotli.
// También mide los chunks que se cargan después (el panel del chat, al acercarse a la pantalla).
// Escribe docs/bundle/bundle.json. Uso: npm run build && node scripts/quality/bundle-report.mjs
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { brotliCompressSync, gzipSync } from "node:zlib";

const ROOT = resolve(import.meta.dirname, "..", "..");
const DIST = resolve(ROOT, process.argv[2] ?? ".next");

const PAGES = [
  { label: "Inicio", file: "es.html" },
  { label: "Caso de proyecto", file: "es/projects/urbanmindx.html" },
  { label: "Cómo funciona el chat", file: "es/how-the-chat-works.html" },
];

const sizes = (buf) => ({ raw: buf.length, gzip: gzipSync(buf, { level: 9 }).length, brotli: brotliCompressSync(buf).length });
const add = (a, b) => ({ raw: a.raw + b.raw, gzip: a.gzip + b.gzip, brotli: a.brotli + b.brotli });
const zero = { raw: 0, gzip: 0, brotli: 0 };

function scriptsOf(html) {
  const srcs = new Set();
  for (const m of html.matchAll(/<script[^>]+src="(\/_next\/static\/[^"]+\.js)"/g)) srcs.add(m[1]);
  return [...srcs];
}

// Con el chat apagado (build normal) la página del chat no existe: se mide solo con el build de .next-chat.
const pages = PAGES.filter(({ file }) => existsSync(join(DIST, "server", "app", file))).map(({ label, file }) => {
  const html = readFileSync(join(DIST, "server", "app", file));
  const js = scriptsOf(html.toString("utf8"))
    // Los polyfills son nomodule: los navegadores modernos no los descargan.
    .filter((src) => !/polyfill/.test(src))
    .map((src) => sizes(readFileSync(join(DIST, src.replace("/_next/", "")))))
    .reduce(add, zero);
  const cssHrefs = [...new Set([...html.toString("utf8").matchAll(/<link[^>]+href="(\/_next\/static\/[^"]+\.css)"/g)].map((m) => m[1]))];
  const css = cssHrefs.map((href) => sizes(readFileSync(join(DIST, href.replace("/_next/", ""))))).reduce(add, zero);
  return { label, html: sizes(html), css, js, total: add(add(sizes(html), css), js) };
});

// Chunk del panel del chat: el único que contiene el parser SSE del cliente.
const chunksDir = join(DIST, "static", "chunks");
const chatChunk = readdirSync(chunksDir)
  .filter((f) => f.endsWith(".js"))
  .map((f) => ({ f, buf: readFileSync(join(chunksDir, f)) }))
  .find(({ buf }) => buf.includes("/api/chat/status"));

const report = { measuredAt: new Date().toISOString(), pages, lazy: chatChunk ? { label: "Panel del chat (diferido)", ...sizes(chatChunk.buf) } : null };
mkdirSync(join(ROOT, "docs", "bundle"), { recursive: true });
writeFileSync(join(ROOT, "docs", "bundle", "bundle.json"), `${JSON.stringify(report, null, 2)}\n`);
const kb = (n) => `${(n / 1024).toFixed(1)} KB`;
for (const p of pages) console.log(`${p.label.padEnd(24)} HTML ${kb(p.html.brotli)} br · JS ${kb(p.js.brotli)} br (${kb(p.js.raw)} sin comprimir) · total ${kb(p.total.brotli)} br`);
if (report.lazy) console.log(`${report.lazy.label.padEnd(24)} ${kb(report.lazy.brotli)} br`);
