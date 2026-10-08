// Une los resultados de Lighthouse de los trabajos paralelos de CI (uno por grupo de páginas) en
// un solo results.json y su tabla results.md. Cada grupo ya aplicó el umbral a sus medianas.
//
// Uso: node scripts/quality/lighthouse-merge.mjs <carpeta con los results.json> <carpeta de salida>
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const DEVICE = { mobile: "Móvil", desktop: "Escritorio" };
const range = (xs) => (Math.min(...xs) === Math.max(...xs) ? `${xs[0]}` : `${Math.min(...xs)}–${Math.max(...xs)}`);

/** Une los resultados de varios grupos, en el orden de `order` (ids de grupo). */
export function mergeShards(shards, order = []) {
  if (!shards.length) throw new Error("No hay resultados de Lighthouse que unir.");
  const rank = (s) => (order.includes(s.group) ? order.indexOf(s.group) : order.length);
  const sorted = shards.toSorted((a, b) => rank(a) - rank(b));
  const results = ["mobile", "desktop"].flatMap((ff) => sorted.flatMap((s) => s.results.filter((r) => r.formFactor === ff).map((r) => ({ ...r, group: s.group, calibration: s.calibration }))));
  return {
    measuredAt: sorted.map((s) => s.measuredAt).sort().at(-1),
    lighthouseVersion: sorted[0].lighthouseVersion,
    runsPerPage: sorted[0].runsPerPage,
    threshold: sorted[0].threshold,
    shards: sorted.map((s) => ({ group: s.group, measuredAt: s.measuredAt, calibration: s.calibration })),
    results,
  };
}

export function renderMarkdown(merged) {
  const cal = merged.shards.map((s) => s.calibration).filter(Boolean);
  const method = cal.every((c) => c.method === "fixed") ? "fijo" : `calibrado por máquina contra PageSpeed Insights (k × BenchmarkIndex, k = ${cal[0].k})`;
  return [
    `Medido el ${merged.measuredAt.slice(0, 10)} con Lighthouse ${merged.lighthouseVersion} sobre un build de producción. Cada celda es la mediana de ${merged.runsPerPage.mobile} corridas en móvil y ${merged.runsPerPage.desktop} en escritorio, con el rango (mín–máx) de esas corridas cuando varía. El umbral de ${merged.threshold} se aplica a la mediana.`,
    "",
    `Móvil: red 4G lenta simulada y CPU frenada con un multiplicador ${method}: BenchmarkIndex ${range(cal.map((c) => c.benchmarkIndex))}, multiplicador ${range(cal.map((c) => c.multiplier))}× (${merged.shards.length} máquina(s)). Escritorio: sin freno de CPU.`,
    "",
    "| Dispositivo | Página | Rendimiento | Accesibilidad | Buenas prácticas | SEO | LCP | CLS | TBT | BenchmarkIndex · CPU |",
    "|---|---|---|---|---|---|---|---|---|---|",
    ...merged.results.map((r) => {
      const cell = (c) => (r.runs ? `${r.scores[c]}${Math.min(...r.runs[c]) !== Math.max(...r.runs[c]) ? ` (${range(r.runs[c])})` : ""}` : `${r.scores[c]}`);
      const c = r.calibration ?? merged.shards[0].calibration;
      const cpu = `${r.diagnostics?.cpuSlowdownMultiplier ?? (r.formFactor === "mobile" ? c.multiplier : 1)}×`;
      return `| ${DEVICE[r.formFactor]} | \`${r.path}\` | ${cell("performance")} | ${cell("accessibility")} | ${cell("best-practices")} | ${cell("seo")} | ${(r.metrics.lcp / 1000).toFixed(2)} s | ${r.metrics.cls.toFixed(3)} | ${Math.round(r.metrics.tbt)} ms | ${r.diagnostics?.benchmarkIndex ?? "—"} · ${cpu} |`;
    }),
    "",
  ].join("\n");
}

function findResults(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return findResults(p);
    return name === "results.json" ? [p] : [];
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [input, out] = process.argv.slice(2).map((p) => resolve(p));
  if (!input || !out) throw new Error("Uso: lighthouse-merge.mjs <entrada> <salida>");
  const { pageGroups } = await import("./lighthouse-pages.mjs");
  const shards = findResults(input).map((f) => JSON.parse(readFileSync(f, "utf8")));
  const merged = mergeShards(shards, pageGroups().map((g) => g.id));
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, "results.json"), JSON.stringify(merged, null, 2) + "\n");
  writeFileSync(join(out, "results.md"), renderMarkdown(merged));
  console.log(`ok  ${shards.length} grupo(s), ${merged.results.length} mediciones → ${out}`);
}
