// Escribe en el README las mediciones: Lighthouse por página, idioma y dispositivo, tiempos de
// carga y tamaño del bundle. Lee docs/lighthouse/results.json (de CI: artefacto "lighthouse", o de
// una corrida local completa) y docs/bundle/bundle.json (npm run quality:bundle-size).
// Uso: node scripts/quality/report.mjs [ruta de results.json]
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..", "..");
const lh = JSON.parse(readFileSync(resolve(process.argv[2] ?? join(ROOT, "docs", "lighthouse", "results.json")), "utf8"));
const bundle = JSON.parse(readFileSync(join(ROOT, "docs", "bundle", "bundle.json"), "utf8"));

const pageKey = (path) => path.replace(/^\/(es|en)/, "").replace(/^\/(proyectos|projects)\//, "").replace("/como-funciona-el-chat", "chat").replace("/how-the-chat-works", "chat") || "inicio";
const name = (key) => (key === "inicio" ? "Inicio" : key === "chat" ? "Cómo funciona el chat" : key);
const get = (ff, locale, key) => lh.results.find((r) => r.formFactor === ff && r.path.startsWith(`/${locale}`) && pageKey(r.path) === key);
const keys = [...new Set(lh.results.map((r) => pageKey(r.path)))];
if (keys.length < 15) throw new Error("results.json no cubre todas las páginas: mide con npm run quality:lighthouse sin LH_PAGES.");

const s = (n) => (n / 1000).toFixed(2);
const lhTable = [
  `Medido el ${lh.measuredAt.slice(0, 10)} en CI (Ubuntu, GitHub Actions) sobre un build de producción, mediana de ${lh.runsPerPage.mobile} corridas en móvil y ${lh.runsPerPage.desktop} en escritorio. Móvil: Moto G Power emulado, CPU 4× más lenta y 4G lenta simulada. El umbral del CI es 95 en cada categoría.`,
  "",
  "| Página | Rend. móvil ES | Rend. móvil EN | Rend. escritorio ES | Rend. escritorio EN | Accesibilidad | Buenas prácticas | SEO |",
  "|---|---|---|---|---|---|---|---|",
  ...keys.map((k) => {
    const all = ["mobile", "desktop"].flatMap((ff) => ["es", "en"].map((l) => get(ff, l, k))).filter(Boolean);
    const min = (c) => Math.min(...all.map((r) => r.scores[c]));
    return `| ${name(k)} | ${get("mobile", "es", k)?.scores.performance ?? "—"} | ${get("mobile", "en", k)?.scores.performance ?? "—"} | ${get("desktop", "es", k)?.scores.performance ?? "—"} | ${get("desktop", "en", k)?.scores.performance ?? "—"} | ${min("accessibility")} | ${min("best-practices")} | ${min("seo")} |`;
  }),
  "",
  "Accesibilidad, buenas prácticas y SEO muestran el mínimo de los 4 casos (2 idiomas × 2 dispositivos).",
].join("\n");

const timesTable = [
  "Mediana en móvil (red y CPU simuladas, el peor caso que mide Lighthouse). FCP: primer contenido; LCP: elemento más grande; TBT: bloqueo del hilo principal; CLS: desplazamiento de diseño.",
  "",
  "| Página | FCP ES / EN | LCP ES / EN | TBT ES / EN | CLS |",
  "|---|---|---|---|---|",
  ...keys.map((k) => {
    const [es, en] = [get("mobile", "es", k), get("mobile", "en", k)];
    const pair = (f) => `${f(es)} / ${f(en)}`;
    return `| ${name(k)} | ${pair((r) => (r?.metrics.fcp ? `${s(r.metrics.fcp)} s` : "—"))} | ${pair((r) => `${s(r.metrics.lcp)} s`)} | ${pair((r) => `${Math.round(r.metrics.tbt)} ms`)} | ${Math.max(es.metrics.cls, en.metrics.cls).toFixed(3)} |`;
  }),
  "",
  `En escritorio, el LCP queda entre ${s(Math.min(...lh.results.filter((r) => r.formFactor === "desktop").map((r) => r.metrics.lcp)))} y ${s(Math.max(...lh.results.filter((r) => r.formFactor === "desktop").map((r) => r.metrics.lcp)))} s.`,
].join("\n");

const kb = (n) => `${(n / 1024).toFixed(1)} KB`;
const bundleTable = [
  `Medido el ${bundle.measuredAt.slice(0, 10)} sobre el build de producción (\`npm run quality:bundle-size\`). Es lo que descarga el navegador en la primera visita.`,
  "",
  "| Página | HTML (brotli) | CSS (brotli) | JavaScript (brotli) | JavaScript sin comprimir | Total (brotli) |",
  "|---|---|---|---|---|---|",
  ...bundle.pages.map((p) => `| ${p.label} | ${kb(p.html.brotli)} | ${kb(p.css?.brotli ?? 0)} | ${kb(p.js.brotli)} | ${kb(p.js.raw)} | ${kb(p.total.brotli)} |`),
  ...(bundle.lazy ? [`| ${bundle.lazy.label} | — | — | ${kb(bundle.lazy.brotli)} | ${kb(bundle.lazy.raw)} | se carga al acercarse al chat |`] : []),
].join("\n");

const replace = (text, tag, body) => {
  const re = new RegExp(`<!-- ${tag}:START -->[\\s\\S]*<!-- ${tag}:END -->`);
  if (!re.test(text)) throw new Error(`Falta el marcador ${tag} en el README`);
  return text.replace(re, `<!-- ${tag}:START -->\n${body}\n<!-- ${tag}:END -->`);
};

const readmePath = join(ROOT, "README.md");
let readme = readFileSync(readmePath, "utf8");
readme = replace(readme, "LIGHTHOUSE", lhTable);
readme = replace(readme, "LOADTIMES", timesTable);
readme = replace(readme, "BUNDLE", bundleTable);
writeFileSync(readmePath, readme);
console.log("ok  README actualizado con Lighthouse, tiempos de carga y bundle");
