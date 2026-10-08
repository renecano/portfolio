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

/**
 * @param replicas [{ replica, benchmarkIndex, pages: { path: [[multiplicador, mediana], …] } }]
 * @param psi { path: mediana de rendimiento en PSI }
 */
export function fitK(replicas, psi) {
  const fits = [];
  for (const r of replicas) {
    for (const [path, points] of Object.entries(r.pages)) {
      if (!(path in psi)) continue;
      if (psi[path] >= 100) {
        // Con PSI en 100 cualquier freno suave también da 100: no dice qué multiplicador corresponde.
        fits.push({ replica: r.replica, path, benchmarkIndex: r.benchmarkIndex, usable: false, reason: "PSI en 100: saturado" });
        continue;
      }
      const { a, b, r2 } = linearFit(points);
      if (!(b < 0)) {
        fits.push({ replica: r.replica, path, benchmarkIndex: r.benchmarkIndex, usable: false, reason: "el puntaje no baja con el multiplicador", r2 });
        continue;
      }
      const mStar = (psi[path] - a) / b;
      const ms = points.map(([m]) => m);
      fits.push({ replica: r.replica, path, benchmarkIndex: r.benchmarkIndex, usable: true, a, b, r2, mStar, extrapolated: mStar < Math.min(...ms) || mStar > Math.max(...ms), k: mStar / r.benchmarkIndex });
    }
  }
  const usable = fits.filter((f) => f.usable);
  if (!usable.length) throw new Error("Ningún ajuste utilizable: revisa el estudio.");
  const k = median(usable.map((f) => f.k));
  // Validación: con k, ¿qué puntaje predice cada recta y cuánto se aleja de PSI?
  for (const f of usable) {
    f.predictedAtK = f.a + f.b * k * f.benchmarkIndex;
    f.errorVsPsi = f.predictedAtK - psi[f.path];
  }
  return { k, fits, medianAbsError: median(usable.map((f) => Math.abs(f.errorVsPsi))), maxAbsError: Math.max(...usable.map((f) => Math.abs(f.errorVsPsi))) };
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

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [studyDir, psiFile, outFile, runId] = process.argv.slice(2);
  const psiData = JSON.parse(readFileSync(resolve(psiFile), "utf8"));
  const psi = Object.fromEntries(psiData.results.map((r) => [r.path, r.median.performance]));
  const replicas = readStudy(resolve(studyDir));
  const fit = fitK(replicas, psi);
  const ciVersion = JSON.parse(readFileSync(resolve(import.meta.dirname, "..", "..", "node_modules", "lighthouse", "package.json"), "utf8")).version;
  const round = (n, d = 2) => Math.round(n * 10 ** d) / 10 ** d;
  const reference = {
    k: round(fit.k, 6),
    formula: "cpuSlowdownMultiplier = k × BenchmarkIndex de la máquina (redondeado a 0.1)",
    measuredAt: new Date().toISOString().slice(0, 10),
    lighthouse: { ci: ciVersion, psi: psiData.results[0].runs[0].lighthouseVersion },
    psi: {
      base: psiData.base,
      measuredAt: psiData.measuredAt,
      strategy: psiData.strategy,
      pages: Object.fromEntries(psiData.results.map((r) => [r.path, { median: r.median.performance, runs: r.runs.map((x) => x.scores.performance), medianTbt: Math.round(r.median.tbt), benchmarkIndex: r.median.benchmarkIndex, cpuSlowdownMultiplier: r.runs[0].cpuSlowdownMultiplier }])),
    },
    study: {
      workflowRun: runId ?? null,
      replicas: replicas.map((r) => ({ replica: r.replica, benchmarkIndex: r.benchmarkIndex, multiplierAtK: round(fit.k * r.benchmarkIndex, 1) })),
      fits: fit.fits.map((f) => ({ ...f, a: f.a && round(f.a), b: f.b && round(f.b), r2: round(f.r2), mStar: f.mStar && round(f.mStar), k: f.k && round(f.k, 6), predictedAtK: f.predictedAtK && round(f.predictedAtK, 1), errorVsPsi: f.errorVsPsi && round(f.errorVsPsi, 1) })),
      medianAbsError: round(fit.medianAbsError, 1),
      maxAbsError: round(fit.maxAbsError, 1),
    },
  };
  writeFileSync(resolve(outFile), JSON.stringify(reference, null, 2) + "\n");
  console.log(`k = ${reference.k} · error mediano frente a PSI ${reference.study.medianAbsError} puntos (máx. ${reference.study.maxAbsError})`);
  for (const r of reference.study.replicas) console.log(`  máquina ${r.replica}: BenchmarkIndex ${r.benchmarkIndex} → ${r.multiplierAtK}×`);
}
