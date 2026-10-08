// Mide Lighthouse (móvil y escritorio) en ambos idiomas sobre un build de producción indexable
// y falla si alguna categoría queda por debajo de 95. Escribe docs/lighthouse/results.{json,md}.
//
// Uso: npm run quality:lighthouse            (compila en .next-lighthouse y levanta el servidor)
//      LH_BASE_URL=https://... npm run quality:lighthouse   (mide un despliegue existente)
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { join, resolve } from "node:path";
import * as chromeLauncher from "chrome-launcher";
import lighthouse from "lighthouse";
import desktopConfig from "lighthouse/core/config/desktop-config.js";

const root = resolve(import.meta.dirname, "..", "..");
const THRESHOLD = 95;
const PORT = 3300;
const CATEGORIES = ["performance", "accessibility", "best-practices", "seo"];
// Todas las páginas del sitio, en ambos idiomas, a partir del contenido.
const featured = JSON.parse(readFileSync(join(root, "content", "projects.es.json"), "utf8")).projects.map((p) => p.slug);
const ALL_PAGES = ["/es", "/en", ...featured.flatMap((s) => [`/es/proyectos/${s}`, `/en/projects/${s}`]), "/es/como-funciona-el-chat", "/en/how-the-chat-works"];
// LH_PAGES="/es,/en" permite medir un subconjunto.
const PAGES = process.env.LH_PAGES ? process.env.LH_PAGES.split(",") : ALL_PAGES;
// Mediana de varias corridas para reducir ruido. Móvil varía ±2–3 puntos entre corridas;
// escritorio da 100 con margen amplio, así que basta una corrida.
const RUNS = { mobile: Number(process.env.LH_RUNS ?? 5), desktop: Number(process.env.LH_RUNS_DESKTOP ?? 1) };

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
  const env = { ...process.env, NEXT_DIST_DIR: ".next-lighthouse", SITE_INDEXABLE: "true", NEXT_PUBLIC_SITE_URL: base };
  console.log("Compilando build de medición…");
  const build = spawnSync("npx", ["next", "build"], { cwd: root, env, stdio: "inherit", shell: true });
  if (build.status !== 0) process.exit(build.status ?? 1);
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
const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
const results = [];

try {
  // Calentamiento: la primera respuesta de un servidor recién arrancado es mucho más lenta
  // (en producción, Vercel sirve estas páginas estáticas ya listas). Se pide cada página y se
  // descarta una corrida de Lighthouse por dispositivo antes de medir.
  for (const path of PAGES) await fetch(`${base}${path}`).catch(() => undefined);
  for (const formFactor of ["mobile", "desktop"]) {
    await lighthouse(`${base}${PAGES[0]}`, { port: chrome.port, output: "json", logLevel: "error", onlyCategories: ["performance"] }, formFactor === "desktop" ? desktopConfig : undefined);
  }

  for (const formFactor of ["mobile", "desktop"]) {
    for (const path of PAGES) {
      const runs = [];
      for (let i = 0; i < RUNS[formFactor]; i++) {
        // Una corrida con error (score null, p. ej. NO_FCP) se repite: nunca se cuenta como 0.
        let lhr;
        for (let attempt = 1; attempt <= 3; attempt++) {
          ({ lhr } = await lighthouse(
            `${base}${path}`,
            { port: chrome.port, output: "json", logLevel: "error", onlyCategories: CATEGORIES },
            formFactor === "desktop" ? desktopConfig : undefined,
          ));
          if (CATEGORIES.every((c) => typeof lhr.categories[c].score === "number")) break;
          console.warn(`  reintento ${attempt} en ${formFactor} ${path}: ${lhr.runtimeError?.code ?? "score nulo"}`);
          lhr = null;
        }
        if (!lhr) throw new Error(`Lighthouse no pudo medir ${formFactor} ${path} tras 3 intentos`);
        runs.push(lhr);
      }
      const scores = Object.fromEntries(CATEGORIES.map((c) => [c, median(runs.map((r) => Math.round(r.categories[c].score * 100)))]));
      const metrics = {
        lcp: median(runs.map((r) => r.audits["largest-contentful-paint"].numericValue)),
        cls: median(runs.map((r) => r.audits["cumulative-layout-shift"].numericValue)),
        tbt: median(runs.map((r) => r.audits["total-blocking-time"].numericValue)),
        fcp: median(runs.map((r) => r.audits["first-contentful-paint"].numericValue)),
        si: median(runs.map((r) => r.audits["speed-index"].numericValue)),
      };
      // Diagnóstico: qué elemento fue el LCP y cuándo se pintó de verdad (sin simulación).
      const mid = runs.toSorted((a, b) => a.audits["largest-contentful-paint"].numericValue - b.audits["largest-contentful-paint"].numericValue)[Math.floor(runs.length / 2)];
      const lcpNode = (mid.audits["lcp-breakdown-insight"]?.details?.items ?? []).find((i) => i.type === "node");
      const observed = mid.audits.metrics?.details?.items?.[0] ?? {};
      const diagnostics = { lcpElement: lcpNode?.nodeLabel?.slice(0, 80) ?? null, lcpSelector: lcpNode?.selector ?? null, observedFcp: observed.observedFirstContentfulPaint, observedLcp: observed.observedLargestContentfulPaint, benchmarkIndex: Math.round(mid.environment?.benchmarkIndex ?? 0) };
      const failing = runs.at(-1);
      const issues = CATEGORIES.flatMap((c) =>
        failing.categories[c].auditRefs
          .map((ref) => failing.audits[ref.id])
          .filter((a) => a.score !== null && a.score < 1 && a.scoreDisplayMode !== "informative" && a.scoreDisplayMode !== "manual")
          .map((a) => `${c}: ${a.id}`),
      );
      results.push({ formFactor, path, scores, metrics, issues, diagnostics });
      console.log(`${formFactor.padEnd(7)} ${path.padEnd(28)} ${CATEGORIES.map((c) => `${c.slice(0, 4)} ${scores[c]}`).join("  ")}`);
    }
  }
} finally {
  await chrome.kill();
  stopServer();
}

const outDir = join(root, "docs", "lighthouse");
mkdirSync(outDir, { recursive: true });
const measuredAt = new Date().toISOString();
writeFileSync(join(outDir, "results.json"), JSON.stringify({ measuredAt, base, runsPerPage: RUNS, threshold: THRESHOLD, results }, null, 2) + "\n");

const rows = results.map(
  (r) =>
    `| ${r.formFactor === "mobile" ? "Móvil" : "Escritorio"} | \`${r.path}\` | ${CATEGORIES.map((c) => r.scores[c]).join(" | ")} | ${(r.metrics.lcp / 1000).toFixed(2)} s | ${r.metrics.cls.toFixed(3)} | ${Math.round(r.metrics.tbt)} ms |`,
);
writeFileSync(
  join(outDir, "results.md"),
  [
    `Medido el ${measuredAt.slice(0, 10)} con Lighthouse ${JSON.parse(readFileSync(join(root, "node_modules", "lighthouse", "package.json"), "utf8")).version} sobre un build de producción local (${base}), mediana de ${RUNS.mobile} corridas por página en móvil y ${RUNS.desktop} en escritorio. Móvil: Moto G Power emulado con CPU 4× más lenta y red 4G lenta simulada.`,
    "",
    "| Dispositivo | Página | Rendimiento | Accesibilidad | Buenas prácticas | SEO | LCP | CLS | TBT |",
    "|---|---|---|---|---|---|---|---|---|",
    ...rows,
    "",
  ].join("\n"),
);

// El README se actualiza con scripts/quality/report.mjs a partir de results.json (de CI o local),
// y solo cuando la medición cubre todas las páginas.

const below = results.filter((r) => CATEGORIES.some((c) => r.scores[c] < THRESHOLD));
if (below.length) {
  console.error(`\n${below.length} medición(es) por debajo de ${THRESHOLD}:`);
  for (const r of below) console.error(`  ${r.formFactor} ${r.path}: ${JSON.stringify(r.scores)}\n    ${r.issues.join("\n    ")}`);
  process.exit(1);
}
console.log(`\nTodas las categorías ≥ ${THRESHOLD}. Resultados en docs/lighthouse/.`);
