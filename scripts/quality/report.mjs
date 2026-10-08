// Escribe en el README las mediciones: Lighthouse por página, idioma y dispositivo, tiempos de
// carga y tamaño del bundle. Lee uno o varios results.json de Lighthouse (cada uno, el artefacto
// "lighthouse" de una corrida completa de CI) y docs/bundle/bundle.json (npm run quality:bundle-size).
// Con varias corridas, cada celda es la mediana de las medianas y el rango cubre todas las
// corridas individuales: así el README muestra la variación medida, no una sola corrida.
// Uso: node scripts/quality/report.mjs [results.json …]
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { median } from "./cpu-calibration.mjs";

const ROOT = resolve(import.meta.dirname, "..", "..");
const files = process.argv.slice(2).length ? process.argv.slice(2) : [join(ROOT, "docs", "lighthouse", "results.json")];
const measurements = files.map((f) => JSON.parse(readFileSync(resolve(f), "utf8")));
const bundle = JSON.parse(readFileSync(join(ROOT, "docs", "bundle", "bundle.json"), "utf8"));

const pageKey = (path) => path.replace(/^\/(es|en)/, "").replace(/^\/(proyectos|projects)\//, "").replace("/como-funciona-el-chat", "chat").replace("/how-the-chat-works", "chat") || "inicio";
const name = (key) => (key === "inicio" ? "Inicio" : key === "chat" ? "Cómo funciona el chat" : key);
const find = (lh, ff, locale, key) => lh.results.find((r) => r.formFactor === ff && r.path.startsWith(`/${locale}`) && pageKey(r.path) === key);
const keys = [...new Set(measurements[0].results.map((r) => pageKey(r.path)))];
for (const lh of measurements) {
  if (new Set(lh.results.map((r) => pageKey(r.path))).size < 15) {
    throw new Error("Un results.json no cubre todas las páginas: usa el artefacto de una corrida completa (PR a main, semanal o manual).");
  }
}

/** La misma página en todas las corridas: medianas, corridas individuales y métricas. */
function get(ff, locale, key) {
  const rs = measurements.map((lh) => find(lh, ff, locale, key)).filter(Boolean);
  if (!rs.length) return null;
  const cats = Object.keys(rs[0].scores);
  return {
    scores: Object.fromEntries(cats.map((c) => [c, median(rs.map((r) => r.scores[c]))])),
    all: Object.fromEntries(cats.map((c) => [c, rs.flatMap((r) => r.runs?.[c] ?? [r.scores[c]])])),
    metrics: Object.fromEntries(Object.keys(rs[0].metrics).map((m) => [m, median(rs.map((r) => r.metrics[m]))])),
  };
}
const span = (xs) => (Math.min(...xs) === Math.max(...xs) ? `${xs[0]}` : `${Math.min(...xs)}–${Math.max(...xs)}`);
const cell = (r, c = "performance") => {
  if (!r) return "—";
  return Math.min(...r.all[c]) === Math.max(...r.all[c]) ? `${r.scores[c]}` : `${r.scores[c]} (${span(r.all[c])})`;
};
const calibrations = measurements.flatMap((lh) => lh.shards?.map((s) => s.calibration) ?? [lh.calibration]).filter(Boolean);
const dates = measurements.map((lh) => lh.measuredAt.slice(0, 10)).sort();
const { runsPerPage } = measurements[0];

const lhTable = [
  `Medido en CI (Ubuntu, GitHub Actions) sobre un build de producción: ${measurements.length} corrida(s) completa(s) de CI ${dates[0] !== dates.at(-1) ? `entre el ${dates[0]} y el ${dates.at(-1)}` : `del ${dates[0]}`}, cada página con ${runsPerPage.mobile} corridas en móvil y ${runsPerPage.desktop} en escritorio. Cada celda muestra la mediana y, entre paréntesis, el rango de todas las corridas individuales cuando varía. El umbral del CI (95) se aplica a la mediana de cada página.`,
  "",
  calibrations.length
    ? `Móvil: Moto G Power emulado con 4G lenta simulada. El freno de CPU es k × BenchmarkIndex de cada máquina, con k calibrado contra PageSpeed Insights (ver «Calibración contra PageSpeed Insights»): BenchmarkIndex ${span(calibrations.map((c) => c.benchmarkIndex))} → multiplicador ${span(calibrations.map((c) => c.multiplier))}× en ${calibrations.length} máquina(s). Escritorio: sin freno de CPU.`
    : "Móvil: Moto G Power emulado, CPU 4× más lenta y 4G lenta simulada.",
  "",
  "| Página | Rend. móvil ES | Rend. móvil EN | Rend. escritorio ES | Rend. escritorio EN | Accesibilidad | Buenas prácticas | SEO |",
  "|---|---|---|---|---|---|---|---|",
  ...keys.map((k) => {
    const all = ["mobile", "desktop"].flatMap((ff) => ["es", "en"].map((l) => get(ff, l, k))).filter(Boolean);
    const min = (c) => Math.min(...all.map((r) => r.scores[c]));
    return `| ${name(k)} | ${cell(get("mobile", "es", k))} | ${cell(get("mobile", "en", k))} | ${cell(get("desktop", "es", k))} | ${cell(get("desktop", "en", k))} | ${min("accessibility")} | ${min("best-practices")} | ${min("seo")} |`;
  }),
  "",
  "Accesibilidad, buenas prácticas y SEO muestran la menor de las medianas de los 4 casos (2 idiomas × 2 dispositivos).",
].join("\n");

const s = (n) => (n / 1000).toFixed(2);
const desktopLcp = keys.flatMap((k) => ["es", "en"].map((l) => get("desktop", l, k)?.metrics.lcp)).filter((n) => n !== undefined);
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
  `En escritorio, el LCP queda entre ${s(Math.min(...desktopLcp))} y ${s(Math.max(...desktopLcp))} s.`,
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

// Calibración: k, el estudio y la comparación por página entre el CI y PageSpeed Insights.
const reference = JSON.parse(readFileSync(join(ROOT, "scripts", "quality", "psi-reference.json"), "utf8"));
const psiFiles = Object.fromEntries(["mobile", "desktop"].map((ff) => [ff, JSON.parse(readFileSync(join(ROOT, "docs", "lighthouse-calibration", `psi-${ff}.json`), "utf8"))]));
const psiPaths = [...new Set(Object.values(psiFiles).flatMap((f) => f.results.map((r) => r.path)))];
const ciMedian = (ff, path) => {
  const xs = measurements.map((lh) => lh.results.find((r) => r.formFactor === ff && r.path === path)?.scores.performance).filter((n) => n !== undefined);
  return xs.length ? median(xs) : undefined;
};
const psiCell = (ff, path) => {
  const r = psiFiles[ff].results.find((x) => x.path === path);
  return r ? { median: r.median.performance, runs: r.runs.map((x) => x.scores.performance) } : null;
};
const signed = (n) => (n === undefined ? "—" : `${n > 0 ? "+" : ""}${n}`);
const { study } = reference;
const calibrationText = [
  "### Calibración contra PageSpeed Insights",
  "",
  `PageSpeed Insights (PSI) es el entorno de referencia. El CI frena la CPU con \`multiplicador = k × BenchmarkIndex\` de cada máquina, con **k = ${reference.k}** (\`scripts/quality/psi-reference.json\`, medido el ${reference.measuredAt}).`,
  "",
  "Cómo se midió:",
  "",
  `1. **PSI:** 5 corridas independientes por página sobre el preview de este código. PSI devuelve el mismo reporte si se pide la misma URL poco después, así que \`scripts/quality/psi.mjs\` intercala páginas, espera 75 s entre pedidos a una URL y descarta reportes repetidos. Lighthouse ${reference.lighthouse.psi} en PSI y ${reference.lighthouse.ci} en el CI.`,
  `2. **CI:** las mismas páginas con multiplicadores fijos de ${study.multipliers.join(", ")}× en ${study.replicas.length} máquinas de GitHub (BenchmarkIndex ${span(study.replicas.map((r) => Math.round(r.benchmarkIndex)))}; workflow \`lighthouse-calibration.yml\`, corrida ${study.workflowRun}).`,
  `3. **Resultado:** ${study.fit.usable ? `el ajuste por rectas dio k = ${study.fit.k}.` : `no se pudo ajustar k con rectas: ${study.fit.reason}. Entre 1.5× y 3× el puntaje del CI casi no cambia; el ruido entre corridas (±2) es mayor que el efecto del freno.`} Por eso k sale del **rango medido**: los multiplicadores con los que todas las páginas quedan a ±${study.maxDiff} puntos de PSI son ${study.withinMaxDiff.join(", ")}×. Con k = ${reference.k}, una máquina típica de GitHub (BenchmarkIndex ${Math.round(study.typicalBenchmarkIndex)}) usa ${(Math.round(reference.k * study.typicalBenchmarkIndex * 10) / 10).toFixed(1)}×, dentro de ese rango.`,
  "",
  "Estudio (mediana del CI entre máquinas y diferencia con la mediana de PSI):",
  "",
  `| Página | PSI | ${study.multipliers.map((m) => `CI ${m}×`).join(" | ")} |`,
  `|---|---|${study.multipliers.map(() => "---").join("|")}|`,
  ...Object.entries(study.table).map(([path, t]) => `| \`${path}\` | ${t.psi} | ${study.multipliers.map((m) => {
    const x = t.byMultiplier.find((y) => y.multiplier === m);
    return x ? `${x.ci} (${signed(x.diff)})` : "—";
  }).join(" | ")} |`),
  "",
  "Lo que muestra el estudio: el inicio queda ~2 puntos por debajo de PSI con cualquier freno de 1.5× a 3× (la diferencia no viene de la CPU) y se sale del ±3 con 4×. Helada no depende de la CPU: su puntaje lo limita la imagen del LCP.",
  "",
  "Comparación con la corrida completa del CI (mediana del CI con k; mediana y corridas de PSI):",
  "",
  "| Página | Móvil CI | Móvil PSI | Diferencia | Escritorio CI | Escritorio PSI | Diferencia |",
  "|---|---|---|---|---|---|---|",
  ...psiPaths.map((path) => {
    const [m, d] = [psiCell("mobile", path), psiCell("desktop", path)];
    const [cm, cd] = [ciMedian("mobile", path), d ? ciMedian("desktop", path) : undefined];
    return `| \`${path}\` | ${cm ?? "—"} | ${m ? `${m.median} (${m.runs.join(", ")})` : "—"} | ${m && cm !== undefined ? signed(cm - m.median) : "—"} | ${d ? cd : "—"} | ${d ? `${d.median} (${d.runs.join(", ")})` : "—"} | ${d && cd !== undefined ? signed(cd - d.median) : "—"} |`;
  }),
  "",
  (() => {
    const out = psiPaths
      .map((path) => [path, ciMedian("mobile", path), psiCell("mobile", path)?.median])
      .filter(([, c, p]) => c !== undefined && p !== undefined && Math.abs(c - p) > study.maxDiff);
    return out.length
      ? `Fuera de ±${study.maxDiff} en esta comparación: ${out.map(([path, c, p]) => `\`${path}\` (${signed(c - p)})`).join(", ")}. Con 5 corridas por lado, ±2 de ruido en cada uno basta para esa diferencia; si se repite en la revisión semanal, hay que repetir el estudio.`
      : `Todas las páginas quedan a ±${study.maxDiff} de PSI.`;
  })(),
  "",
  "En escritorio, PSI varía por la máquina que le toca: una de 10 corridas cayó en una máquina con BenchmarkIndex 201 y dio 73 (bloqueo de 646 ms) contra 100 en las demás; los scripts fueron los mismos, solo más lentos.",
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
readme = replace(readme, "CALIBRATION", calibrationText);
writeFileSync(readmePath, readme);
console.log(`ok  README actualizado con Lighthouse (${measurements.length} corrida(s) de CI), tiempos de carga y bundle`);
