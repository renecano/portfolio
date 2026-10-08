// PageSpeed Insights (PSI): el entorno de referencia contra el que se calibra el CI.
// Corre la API de PSI varias veces por página y guarda lo necesario para comparar con el CI:
// puntajes, métricas, BenchmarkIndex y multiplicador de CPU de Google, elemento LCP y JS por script.
//
// La llave sale de PSI_API_KEY (o de .env.local). Nunca se imprime: los errores se limpian.
// Uso: node scripts/quality/psi.mjs --base https://… --pages /es,/en --strategy mobile|desktop --runs 5 --out archivo.json
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { median } from "./cpu-calibration.mjs";

const ROOT = resolve(import.meta.dirname, "..", "..");
const API = "https://www.googleapis.com/pagespeedonline/v5/runPagespeed";
const CATEGORIES = ["performance", "accessibility", "best-practices", "seo"];

export function readKey(env = process.env, root = ROOT) {
  if (env.PSI_API_KEY) return env.PSI_API_KEY.trim();
  const file = join(root, ".env.local");
  if (existsSync(file)) {
    const line = readFileSync(file, "utf8").split(/\r?\n/).find((l) => l.startsWith("PSI_API_KEY="));
    if (line) return line.slice("PSI_API_KEY=".length).trim().replace(/^["']|["']$/g, "");
  }
  throw new Error("Falta PSI_API_KEY (variable de entorno o .env.local).");
}

/** Quita la llave de cualquier texto antes de mostrarlo. */
export const redact = (text, key) => (key ? String(text).split(key).join("***") : String(text));

/** Lo que se compara con el CI, a partir del reporte de Lighthouse que devuelve PSI. */
export function summarize(lhr) {
  const a = lhr.audits;
  const metric = (id) => a[id]?.numericValue ?? null;
  return {
    fetchTime: lhr.fetchTime,
    lighthouseVersion: lhr.lighthouseVersion,
    scores: Object.fromEntries(CATEGORIES.filter((c) => lhr.categories[c]).map((c) => [c, Math.round(lhr.categories[c].score * 100)])),
    metrics: { fcp: metric("first-contentful-paint"), lcp: metric("largest-contentful-paint"), tbt: metric("total-blocking-time"), cls: metric("cumulative-layout-shift"), si: metric("speed-index") },
    benchmarkIndex: Math.round(lhr.environment?.benchmarkIndex ?? 0),
    cpuSlowdownMultiplier: lhr.configSettings?.throttling?.cpuSlowdownMultiplier ?? null,
    screenWidth: lhr.configSettings?.screenEmulation?.width ?? null,
    lcpElement: (a["lcp-breakdown-insight"]?.details?.items ?? []).find((i) => i.type === "node")?.nodeLabel?.slice(0, 80) ?? null,
    bootup: (a["bootup-time"]?.details?.items ?? []).slice(0, 6).map((i) => ({ url: i.url.replace(/^https?:\/\/[^/]+/, ""), total: Math.round(i.total), scripting: Math.round(i.scripting) })),
    failingPerformance: (lhr.categories.performance?.auditRefs ?? []).filter((r) => r.weight > 0 && a[r.id]?.score !== null && a[r.id]?.score < 1).map((r) => r.id),
    runtimeError: lhr.runtimeError?.code ?? null,
    // Desglose del LCP (de la traza observada): espera del servidor, retraso hasta pedir el recurso,
    // descarga del recurso y retraso hasta pintarlo.
    lcpBreakdown: Object.fromEntries(
      (a["lcp-breakdown-insight"]?.details?.items ?? []).filter((i) => i.type === "table").flatMap((t) => t.items).map((i) => [i.subpart, Math.round(i.duration)]),
    ),
    // Imágenes descargadas, de mayor a menor, y el ahorro que estima Lighthouse al servirlas mejor.
    images: (a["network-requests"]?.details?.items ?? [])
      .filter((r) => r.resourceType === "Image")
      .sort((x, y) => (y.transferSize ?? 0) - (x.transferSize ?? 0))
      .slice(0, 4)
      .map((r) => ({ url: r.url.replace(/^https?:\/\/[^/]+/, ""), transferSize: r.transferSize, mimeType: r.mimeType })),
    imageDeliverySavings: (a["image-delivery-insight"]?.details?.items ?? []).map((i) => ({ url: String(i.url ?? i.node?.snippet ?? "").replace(/^https?:\/\/[^/]+/, "").slice(0, 120), totalBytes: i.totalBytes, wastedBytes: i.wastedBytes })),
  };
}

export async function runPsi(url, strategy, key, attempts = 5) {
  const q = new URLSearchParams({ url, strategy });
  for (const c of CATEGORIES) q.append("category", c);
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(`${API}?${q}&key=${encodeURIComponent(key)}`, { signal: AbortSignal.timeout(180_000) });
      const body = await res.json();
      if (!res.ok || body.error) throw new Error(`PSI ${res.status}: ${body.error?.message ?? "sin detalle"}`);
      return summarize(body.lighthouseResult);
    } catch (err) {
      if (i >= attempts) throw new Error(redact(err.message, key));
      await new Promise((r) => setTimeout(r, 10_000 * i));
    }
  }
}

// PSI devuelve el mismo reporte si se pide la misma URL poco después (se vio con 14–30 s): se
// deja al menos este tiempo entre dos pedidos de una URL y se descartan los reportes repetidos.
const MIN_GAP_MS = 75_000;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Corre `runs` veces cada página, intercalando páginas y una a la vez (cada corrida de PSI va en
 * una máquina de Google). Solo cuenta corridas independientes: un reporte con la misma hora de
 * captura que otro ya contado es una copia en caché y se repite.
 */
export async function measure({ base, pages, strategy, runs, key, log = console.log, gapMs = MIN_GAP_MS }) {
  const out = Object.fromEntries(pages.map((p) => [p, []]));
  const seen = Object.fromEntries(pages.map((p) => [p, new Set()]));
  const last = {};
  const failures = [];
  const cached = Object.fromEntries(pages.map((p) => [p, 0]));
  for (let round = 0; round < runs * 3 && pages.some((p) => out[p].length < runs); round++) {
    for (const path of pages.filter((p) => out[p].length < runs)) {
      const wait = (last[path] ?? 0) + gapMs - Date.now();
      if (wait > 0) await sleep(wait);
      last[path] = Date.now();
      let r;
      try {
        r = await runPsi(`${base}${path}`, strategy, key);
      } catch (err) {
        // Una corrida que PSI no pudo completar se registra y no se cuenta (nunca como 0).
        failures.push({ path, error: err.message });
        log(`${strategy.padEnd(7)} ${path.padEnd(32)} falló: ${err.message.slice(0, 120)}`);
        continue;
      }
      if (seen[path].has(r.fetchTime)) {
        cached[path]++;
        log(`${strategy.padEnd(7)} ${path.padEnd(32)} reporte repetido (caché de PSI), se repite`);
        continue;
      }
      seen[path].add(r.fetchTime);
      out[path].push(r);
      log(`${strategy.padEnd(7)} ${path.padEnd(32)} #${out[path].length} rend. ${r.scores.performance} TBT ${Math.round(r.metrics.tbt)} ms LCP ${Math.round(r.metrics.lcp)} ms BI ${r.benchmarkIndex}${r.runtimeError ? ` error ${r.runtimeError}` : ""}`);
    }
  }
  for (const [path, rs] of Object.entries(out)) {
    if (rs.length < 3) throw new Error(`PSI: solo ${rs.length} corrida(s) independientes en ${path}; hacen falta al menos 3.`);
  }
  return Object.entries(out).map(([path, rs]) => ({
    path,
    strategy,
    runs: rs,
    failures: failures.filter((f) => f.path === path),
    cachedDiscarded: cached[path],
    median: { performance: median(rs.map((r) => r.scores.performance)), tbt: median(rs.map((r) => r.metrics.tbt)), lcp: median(rs.map((r) => r.metrics.lcp)), benchmarkIndex: median(rs.map((r) => r.benchmarkIndex)) },
  }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arg = (name, fallback) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : fallback);
  const base = arg("--base")?.replace(/\/$/, "");
  if (!base) throw new Error("Falta --base");
  const key = readKey();
  const strategy = arg("--strategy", "mobile");
  const results = await measure({ base, pages: arg("--pages", "/es,/en").split(","), strategy, runs: Number(arg("--runs", 5)), key });
  const outFile = arg("--out");
  if (outFile) {
    mkdirSync(dirname(resolve(outFile)), { recursive: true });
    writeFileSync(resolve(outFile), JSON.stringify({ measuredAt: new Date().toISOString(), base, strategy, results }, null, 2) + "\n");
  }
  for (const r of results) console.log(`mediana ${strategy} ${r.path}: rend. ${r.median.performance}, TBT ${Math.round(r.median.tbt)} ms, LCP ${Math.round(r.median.lcp)} ms, BI ${r.median.benchmarkIndex} (corridas ${r.runs.map((x) => x.scores.performance).join(", ")})`);
}
