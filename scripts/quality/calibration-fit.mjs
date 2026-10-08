// Calcula k para el CI (multiplicador de CPU = k × BenchmarkIndex de la máquina) a partir de:
//   - las medianas de PageSpeed Insights (scripts/quality/psi.mjs), el entorno de referencia;
//   - el estudio de CI (.github/workflows/lighthouse-calibration.yml): las mismas páginas con
//     multiplicadores fijos en varias máquinas, cada una con su BenchmarkIndex.
// Para cada máquina y página se ajusta una recta puntaje = a + b × multiplicador y se despeja el
// multiplicador con el que el CI da la mediana de PSI. k = mediana de (multiplicador / BenchmarkIndex).
//
// Uso: node scripts/quality/calibration-fit.mjs <carpeta del estudio> <psi móvil.json> <salida.json> [id de la corrida]
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { median } from "./cpu-calibration.mjs";

/** Recta por mínimos cuadrados y su R². */
export function linearFit(points) {
  const n = points.length;
  const mx = points.reduce((s, [x]) => s + x, 0) / n;
  const my = points.reduce((s, [, y]) => s + y, 0) / n;
  const sxx = points.reduce((s, [x]) => s + (x - mx) ** 2, 0);
  const sxy = points.reduce((s, [x, y]) => s + (x - mx) * (y - my), 0);
  const b = sxy / sxx;
  const a = my - b * mx;
  const ssTot = points.reduce((s, [, y]) => s + (y - my) ** 2, 0);
  const ssRes = points.reduce((s, [x, y]) => s + (y - (a + b * x)) ** 2, 0);
  return { a, b, r2: ssTot === 0 ? 1 : 1 - ssRes / ssTot };
}

// Filtros de confiabilidad de cada ajuste.
export const MIN_R2 = 0.8;
// Una página depende de la CPU si pierde al menos este puntaje por cada 1× de freno (mediana entre
// máquinas). Si no, su puntaje lo decide otra cosa (p. ej. una imagen en el LCP) y no sirve para k.
export const MIN_CPU_SLOPE = 1;

/**
 * @param replicas [{ replica, benchmarkIndex, pages: { path: [[multiplicador, mediana], …] } }]
 * @param psi { path: mediana de rendimiento en PSI }
 */
export function fitK(replicas, psi) {
  const fits = [];
  for (const r of replicas) {
    for (const [path, points] of Object.entries(r.pages)) {
      if (!(path in psi)) continue;
      const base = { replica: r.replica, path, benchmarkIndex: r.benchmarkIndex };
      if (psi[path] >= 100) {
        // Con PSI en 100 cualquier freno suave también da 100: no dice qué multiplicador corresponde.
        fits.push({ ...base, usable: false, reason: "PSI en 100: saturado" });
        continue;
      }
      const { a, b, r2 } = linearFit(points);
      const ms = points.map(([m]) => m);
      const mStar = b < 0 ? (psi[path] - a) / b : null;
      fits.push({ ...base, a, b, r2, mStar, k: mStar && mStar / r.benchmarkIndex, usable: true, range: [Math.min(...ms), Math.max(...ms)] });
    }
  }
  // Páginas que no dependen de la CPU: fuera, en todas las máquinas.
  const slopes = {};
  for (const f of fits.filter((f) => f.b !== undefined)) (slopes[f.path] ??= []).push(f.b);
  const cpuInsensitive = Object.entries(slopes).filter(([, bs]) => -median(bs) < MIN_CPU_SLOPE).map(([p]) => p);
  for (const f of fits.filter((f) => f.usable)) {
    const reason = cpuInsensitive.includes(f.path)
      ? `no depende de la CPU (pierde ${(-median(slopes[f.path])).toFixed(1)} puntos por 1×; mínimo ${MIN_CPU_SLOPE})`
      : !(f.mStar > 0)
        ? "el multiplicador despejado no es positivo"
        : f.r2 < MIN_R2
          ? `ajuste poco confiable (R² ${f.r2.toFixed(2)} < ${MIN_R2})`
          : f.mStar < f.range[0] || f.mStar > f.range[1]
            ? `fuera del rango medido (${f.mStar.toFixed(2)}× fuera de ${f.range[0]}–${f.range[1]}×)`
            : null;
    if (reason) Object.assign(f, { usable: false, reason });
  }
  const usable = fits.filter((f) => f.usable);
  if (!usable.length) throw new Error("Ningún ajuste utilizable: revisa el estudio.");
  const k = median(usable.map((f) => f.k));
  // Validación: con k, ¿qué puntaje predice cada recta y cuánto se aleja de PSI?
  for (const f of usable) {
    f.predictedAtK = f.a + f.b * k * f.benchmarkIndex;
    f.errorVsPsi = f.predictedAtK - psi[f.path];
  }
  return { k, fits, cpuInsensitive, medianAbsError: median(usable.map((f) => Math.abs(f.errorVsPsi))), maxAbsError: Math.max(...usable.map((f) => Math.abs(f.errorVsPsi))) };
}

/** Lee la carpeta del estudio: <réplica>/m<multiplicador>/results.json. */
export function readStudy(dir) {
  const replicas = [];
  for (const rep of readdirSync(dir).filter((d) => statSync(join(dir, d)).isDirectory())) {
    const pages = {};
    const samples = [];
    for (const mDir of readdirSync(join(dir, rep)).filter((d) => /^m[\d.]+$/.test(d))) {
      const file = join(dir, rep, mDir, "results.json");
      let res;
      try {
        res = JSON.parse(readFileSync(file, "utf8"));
      } catch {
        continue; // ese multiplicador no terminó en esa máquina
      }
      samples.push(...res.calibration.samples);
      for (const r of res.results.filter((x) => x.formFactor === "mobile")) {
        (pages[r.path] ??= []).push([res.calibration.multiplier, r.scores.performance]);
      }
    }
    if (samples.length) replicas.push({ replica: rep, benchmarkIndex: median(samples), samples, pages });
  }
  return replicas;
}

/**
 * Tabla del estudio: mediana del CI entre máquinas para cada página y multiplicador, su diferencia
 * con PSI y los multiplicadores con los que todas las páginas quedan a ±maxDiff de PSI.
 */
export function measuredRange(replicas, psi, maxDiff = 3) {
  const table = {};
  for (const r of replicas) {
    for (const [path, points] of Object.entries(r.pages)) {
      if (!(path in psi)) continue;
      for (const [m, score] of points) ((table[path] ??= { psi: psi[path], runs: {} }).runs[m] ??= []).push(score);
    }
  }
  const multipliers = [...new Set(Object.values(table).flatMap((t) => Object.keys(t.runs).map(Number)))].sort((a, b) => a - b);
  for (const t of Object.values(table)) {
    // Lista en orden de multiplicador (un objeto pondría primero las claves enteras).
    t.byMultiplier = multipliers.filter((m) => t.runs[m]).map((m) => ({ multiplier: m, ci: median(t.runs[m]), diff: median(t.runs[m]) - t.psi }));
  }
  const diffAt = (t, m) => t.byMultiplier.find((x) => x.multiplier === m)?.diff;
  const within = multipliers.filter((m) => Object.values(table).every((t) => diffAt(t, m) !== undefined && Math.abs(diffAt(t, m)) <= maxDiff));
  return { table, multipliers, within, maxDiff };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  // Uso: … <estudio> <psi móvil.json> <salida.json> [id de la corrida] [--k valor]
  // Con --k (o si ningún ajuste pasa los filtros) se usa el modo «rango medido»: k se elige dentro
  // de los multiplicadores con los que todas las páginas quedan a ±3 de PSI, y se valida aquí.
  const args = process.argv.slice(2);
  const kArg = args.includes("--k") ? Number(args[args.indexOf("--k") + 1]) : null;
  const [studyDir, psiFile, outFile, runId] = args.filter((a, i) => a !== "--k" && args[i - 1] !== "--k");
  const psiData = JSON.parse(readFileSync(resolve(psiFile), "utf8"));
  const psi = Object.fromEntries(psiData.results.map((r) => [r.path, r.median.performance]));
  const replicas = readStudy(resolve(studyDir));
  const range = measuredRange(replicas, psi);
  let fit = null;
  try {
    fit = fitK(replicas, psi);
  } catch {
    // ningún ajuste confiable: queda el rango medido
  }
  const round = (n, d = 2) => Math.round(n * 10 ** d) / 10 ** d;
  const typicalBi = median(replicas.map((r) => r.benchmarkIndex));
  let method, k;
  if (kArg === null && fit) [method, k] = ["fit", fit.k];
  else {
    if (!(kArg > 0)) throw new Error("Ningún ajuste pasa los filtros: elige k dentro del rango medido con --k.");
    if (!range.within.length) throw new Error("Con ningún multiplicador medido el CI queda a ±3 de PSI en todas las páginas.");
    const atTypical = kArg * typicalBi;
    const [lo, hi] = [Math.min(...range.within), Math.max(...range.within)];
    if (atTypical < lo || atTypical > hi) throw new Error(`k = ${kArg} da ${atTypical.toFixed(2)}× con BenchmarkIndex ${typicalBi}, fuera del rango medido ${lo}–${hi}×.`);
    [method, k] = ["measured-range", kArg];
  }
  const ciVersion = JSON.parse(readFileSync(resolve(import.meta.dirname, "..", "..", "node_modules", "lighthouse", "package.json"), "utf8")).version;
  const reference = {
    k: round(k, 6),
    method,
    formula: "cpuSlowdownMultiplier = k × BenchmarkIndex de la máquina (redondeado a 0.1)",
    measuredAt: new Date().toISOString().slice(0, 10),
    lighthouse: { ci: ciVersion, psi: psiData.results[0].runs[0].lighthouseVersion },
    psi: {
      base: psiData.base,
      measuredAt: psiData.measuredAt,
      strategy: psiData.strategy,
      pages: Object.fromEntries(psiData.results.map((r) => [r.path, { median: r.median.performance, runs: r.runs.map((x) => x.scores.performance), medianTbt: Math.round(r.median.tbt), benchmarkIndex: r.median.benchmarkIndex }])),
    },
    study: {
      workflowRun: runId ?? null,
      multipliers: range.multipliers,
      typicalBenchmarkIndex: typicalBi,
      replicas: replicas.map((r) => ({ replica: r.replica, benchmarkIndex: r.benchmarkIndex, multiplierAtK: round(k * r.benchmarkIndex, 1) })),
      maxDiff: range.maxDiff,
      withinMaxDiff: range.within,
      table: Object.fromEntries(Object.entries(range.table).map(([p, t]) => [p, { psi: t.psi, byMultiplier: t.byMultiplier }])),
      fit: fit
        ? { usable: fit.fits.filter((f) => f.usable).length, of: fit.fits.length, k: round(fit.k, 6), medianAbsError: round(fit.medianAbsError, 1) }
        : { usable: 0, reason: `ningún ajuste pasa los filtros (R² ≥ ${MIN_R2}, multiplicador positivo y dentro del rango, página que pierde ≥ ${MIN_CPU_SLOPE} punto por 1×)` },
    },
  };
  writeFileSync(resolve(outFile), JSON.stringify(reference, null, 2) + "\n");
  console.log(`k = ${reference.k} (${method}) · rango a ±${range.maxDiff} de PSI: ${range.within.join(", ")}× · BenchmarkIndex típico ${typicalBi} → ${round(k * typicalBi, 1)}×`);
  for (const [p, t] of Object.entries(range.table)) console.log(`  ${p.padEnd(24)} PSI ${t.psi} · ${t.byMultiplier.map((x) => `${x.multiplier}×: ${x.ci} (${x.diff > 0 ? "+" : ""}${x.diff})`).join("  ")}`);
}
