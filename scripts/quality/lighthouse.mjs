// Mide Lighthouse (móvil y escritorio) en ambos idiomas sobre un build de producción indexable
// y falla si la mediana de alguna categoría queda por debajo de 95. Escribe results.{json,md}.
//
// Uso: npm run quality:lighthouse            (compila en .next-lighthouse y levanta el servidor)
//      LH_PAGES="/es,/en" …                  (solo esas páginas)
//      LH_BUILD_ONLY=1 …                     (solo compila; en CI un trabajo compila y los demás miden)
//      LH_SKIP_BUILD=1 …                     (usa el build que ya está en .next-lighthouse)
//      LH_CPU_MULTIPLIER=4 …                 (multiplicador fijo en vez de calibrarlo)
//      LH_BASE_URL=https://... …             (mide un despliegue existente)
//      LH_OUT=dir LH_GROUP=home …            (carpeta de salida y nombre del grupo, para CI)
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { join, resolve } from "node:path";
import * as chromeLauncher from "chrome-launcher";
import lighthouse from "lighthouse";
import { throttling } from "lighthouse/core/config/constants.js";
import desktopConfig from "lighthouse/core/config/desktop-config.js";
import { cpuMultiplierFor, median, readReference } from "./cpu-calibration.mjs";
import { renderMarkdown } from "./lighthouse-merge.mjs";
import { pageGroups } from "./lighthouse-pages.mjs";

const root = resolve(import.meta.dirname, "..", "..");
const THRESHOLD = 95;
const PORT = 3300;
const DIST = ".next-lighthouse";
const CATEGORIES = ["performance", "accessibility", "best-practices", "seo"];
const PAGES = process.env.LH_PAGES ? process.env.LH_PAGES.split(",") : pageGroups(root).flatMap((g) => g.pages);
// Mediana de varias corridas por página: una sola corrida varía ±2–3 puntos en móvil.
const RUNS = { mobile: Number(process.env.LH_RUNS ?? 5), desktop: Number(process.env.LH_RUNS_DESKTOP ?? 3) };
// Muestras del BenchmarkIndex para calibrar: también es una medición y también varía.
const CALIBRATION_SAMPLES = 3;
const outDir = resolve(root, process.env.LH_OUT ?? join("docs", "lighthouse"));

let server;
let base = process.env.LH_BASE_URL?.replace(/\/$/, "");

/** Si otro proceso ocupa el puerto, se mediría un build viejo sin saberlo: se aborta. */
async function assertPortFree(port) {
  await new Promise((resolve, reject) => {
    const probe = createServer()
      .once("error", () => reject(new Error(`El puerto ${port} está ocupado: detén ese servidor antes de medir.`)))
      .once("listening", () => probe.close(resolve))
      .listen(port);
  });
}

if (!base) {
  base = `http://localhost:${PORT}`;
  await assertPortFree(PORT);
  const env = { ...process.env, NEXT_DIST_DIR: DIST, SITE_INDEXABLE: "true", NEXT_PUBLIC_SITE_URL: base };
  if (process.env.LH_SKIP_BUILD) {
    if (!existsSync(join(root, DIST, "BUILD_ID"))) throw new Error(`LH_SKIP_BUILD: no hay build en ${DIST}.`);
  } else {
    console.log("Compilando build de medición…");
    const build = spawnSync("npx", ["next", "build"], { cwd: root, env, stdio: "inherit", shell: true });
    if (build.status !== 0) process.exit(build.status ?? 1);
    if (process.env.LH_BUILD_ONLY) process.exit(0);
  }
  server = spawn("npx", ["next", "start", "-p", String(PORT)], { cwd: root, env, shell: true, detached: process.platform !== "win32" });
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(`${base}/es`)).ok) break;
    } catch {}
    await new Promise((r) => setTimeout(r, 1000));
  }
}

// `npx next start` corre dentro de un shell: hay que cerrar todo el árbol de procesos.
function stopServer() {
  if (!server) return;
  if (process.platform === "win32") spawnSync("taskkill", ["/F", "/T", "/PID", String(server.pid)]);
  else {
    try {
      process.kill(-server.pid, "SIGTERM");
    } catch {
      server.kill();
    }
  }
}

// En CI, Chrome a veces no abre su puerto de depuración al primer intento: se reintenta.
async function launchChrome(attempts = 3) {
  for (let i = 1; ; i++) {
    try {
      return await chromeLauncher.launch({ chromeFlags: ["--headless=new", "--no-sandbox", "--disable-dev-shm-usage"] });
    } catch (err) {
      if (i >= attempts) throw err;
      console.warn(`  Chrome no arrancó (intento ${i}): ${err.message}`);
      await new Promise((r) => setTimeout(r, 2000 * i));
    }
  }
}

let chrome;
try {
  chrome = await launchChrome();
} catch (err) {
  stopServer();
  throw err;
}

const mobileConfig = (cpuSlowdownMultiplier) => ({
  extends: "lighthouse:default",
  settings: { throttling: { ...throttling.mobileSlow4G, cpuSlowdownMultiplier } },
});
const run = (path, config, categories = CATEGORIES) =>
  lighthouse(`${base}${path}`, { port: chrome.port, output: "json", logLevel: "error", onlyCategories: categories }, config);

const results = [];
let calibration;

try {
  // Calentamiento: la primera respuesta de un servidor recién arrancado es mucho más lenta
  // (en producción, Vercel sirve estas páginas estáticas ya listas). Se pide cada página y se
  // descarta una corrida de escritorio.
  for (const path of PAGES) await fetch(`${base}${path}`).catch(() => undefined);
  await run(PAGES[0], desktopConfig, ["performance"]);

  // Calibración: Lighthouse calcula el BenchmarkIndex de esta máquina al inicio de cada corrida.
  // Las corridas de calentamiento en móvil dan las muestras y luego se descartan. El multiplicador
  // es k × BenchmarkIndex, con k medido contra PageSpeed Insights (psi-reference.json).
  const fixed = process.env.LH_CPU_MULTIPLIER ? Number(process.env.LH_CPU_MULTIPLIER) : null;
  const samples = [];
  for (let i = 0; i < CALIBRATION_SAMPLES; i++) {
    const { lhr } = await run(PAGES[0], mobileConfig(fixed ?? throttling.mobileSlow4G.cpuSlowdownMultiplier), ["performance"]);
    samples.push(Math.round(lhr.environment.benchmarkIndex));
  }
  const benchmarkIndex = median(samples);
  const reference = fixed ? null : readReference(root);
  calibration = fixed
    ? { method: "fixed", benchmarkIndex, samples, multiplier: fixed }
    : { method: "psi-k", k: reference.k, referenceDate: reference.measuredAt, benchmarkIndex, samples, multiplier: cpuMultiplierFor(benchmarkIndex, reference.k) };
  console.log(`BenchmarkIndex ${benchmarkIndex} (muestras ${samples.join(", ")}) → multiplicador de CPU ${calibration.multiplier}× ${fixed ? "(fijo por LH_CPU_MULTIPLIER)" : "(calibrado)"}`);
  const configs = { mobile: mobileConfig(calibration.multiplier), desktop: desktopConfig };

  // LH_RUNS_DESKTOP=0 (o LH_RUNS=0) omite ese dispositivo; lo usa el estudio de calibración.
  for (const formFactor of ["mobile", "desktop"].filter((ff) => RUNS[ff] > 0)) {
    for (const path of PAGES) {
      const runs = [];
      for (let i = 0; i < RUNS[formFactor]; i++) {
        // Una corrida con error (score null, p. ej. NO_FCP) se repite: nunca se cuenta como 0.
        let lhr;
        for (let attempt = 1; attempt <= 3; attempt++) {
          ({ lhr } = await run(path, configs[formFactor]));
          if (CATEGORIES.every((c) => typeof lhr.categories[c].score === "number")) break;
          console.warn(`  reintento ${attempt} en ${formFactor} ${path}: ${lhr.runtimeError?.code ?? "score nulo"}`);
          lhr = null;
        }
        if (!lhr) throw new Error(`Lighthouse no pudo medir ${formFactor} ${path} tras 3 intentos`);
        runs.push(lhr);
      }
      const perRun = Object.fromEntries(CATEGORIES.map((c) => [c, runs.map((r) => Math.round(r.categories[c].score * 100))]));
      const scores = Object.fromEntries(CATEGORIES.map((c) => [c, median(perRun[c])]));
      const metric = (id) => median(runs.map((r) => r.audits[id].numericValue));
      const metrics = {
        lcp: metric("largest-contentful-paint"),
        cls: metric("cumulative-layout-shift"),
        tbt: metric("total-blocking-time"),
        fcp: metric("first-contentful-paint"),
        si: metric("speed-index"),
      };
      // Diagnóstico de la corrida mediana: qué elemento fue el LCP y cuándo se pintó de verdad.
      const mid = runs.toSorted((a, b) => a.categories.performance.score - b.categories.performance.score)[Math.floor(runs.length / 2)];
      const lcpNode = (mid.audits["lcp-breakdown-insight"]?.details?.items ?? []).find((i) => i.type === "node");
      const observed = mid.audits.metrics?.details?.items?.[0] ?? {};
      const diagnostics = {
        lcpElement: lcpNode?.nodeLabel?.slice(0, 80) ?? null,
        lcpSelector: lcpNode?.selector ?? null,
        observedFcp: observed.observedFirstContentfulPaint,
        observedLcp: observed.observedLargestContentfulPaint,
        benchmarkIndex: Math.round(median(runs.map((r) => r.environment?.benchmarkIndex ?? 0))),
        // El multiplicador que Lighthouse aplicó de verdad (de su propia configuración).
        cpuSlowdownMultiplier: mid.configSettings.throttling.cpuSlowdownMultiplier,
      };
      const issues = CATEGORIES.flatMap((c) =>
        mid.categories[c].auditRefs
          .map((ref) => mid.audits[ref.id])
          .filter((a) => a.score !== null && a.score < 1 && a.scoreDisplayMode !== "informative" && a.scoreDisplayMode !== "manual")
          .map((a) => `${c}: ${a.id}`),
      );
      results.push({ formFactor, path, scores, runs: perRun, metrics, issues, diagnostics });
      const range = (c) => `${Math.min(...perRun[c])}–${Math.max(...perRun[c])}`;
      console.log(`${formFactor.padEnd(7)} ${path.padEnd(36)} ${CATEGORIES.map((c) => `${c.slice(0, 4)} ${scores[c]}`).join("  ")}  (rend. ${range("performance")} en ${runs.length})`);
    }
  }
} finally {
  await chrome.kill();
  stopServer();
}

// Si el BenchmarkIndex cambió mucho mientras se medía (otra carga en la máquina), la calibración
// ya no corresponde: se avisa, y queda registrado en el resultado.
const during = median(results.map((r) => r.diagnostics.benchmarkIndex).filter(Boolean));
const drift = Math.abs(during - calibration.benchmarkIndex) / calibration.benchmarkIndex;
calibration.benchmarkIndexDuringRuns = during;
if (drift > 0.15) console.warn(`Aviso: el BenchmarkIndex pasó de ${calibration.benchmarkIndex} a ${during} durante la medición (${Math.round(drift * 100)} %).`);

mkdirSync(outDir, { recursive: true });
const lighthouseVersion = JSON.parse(readFileSync(join(root, "node_modules", "lighthouse", "package.json"), "utf8")).version;
const output = {
  measuredAt: new Date().toISOString(),
  lighthouseVersion,
  base,
  group: process.env.LH_GROUP ?? null,
  runsPerPage: RUNS,
  threshold: THRESHOLD,
  calibration,
  results,
};
writeFileSync(join(outDir, "results.json"), JSON.stringify(output, null, 2) + "\n");
writeFileSync(join(outDir, "results.md"), renderMarkdown({ ...output, shards: [output] }));

// El README se actualiza con scripts/quality/report.mjs a partir de los resultados de CI.

const below = results.filter((r) => CATEGORIES.some((c) => r.scores[c] < THRESHOLD));
if (below.length) {
  console.error(`\n${below.length} medición(es) con mediana por debajo de ${THRESHOLD}:`);
  for (const r of below) console.error(`  ${r.formFactor} ${r.path}: ${JSON.stringify(r.scores)} · corridas ${JSON.stringify(r.runs.performance)}\n    ${r.issues.join("\n    ")}`);
  process.exit(1);
}
console.log(`\nMedianas ≥ ${THRESHOLD} en todas las categorías. Resultados en ${outDir}.`);
