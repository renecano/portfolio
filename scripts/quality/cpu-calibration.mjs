// Calibración del multiplicador de CPU de Lighthouse según la máquina que mide.
//
// Lighthouse emula un móvil frenando la CPU de la máquina, así que el mismo multiplicador da
// resultados distintos en máquinas más rápidas o más lentas. La referencia es PageSpeed Insights
// (PSI): el CI usa multiplicador = k × BenchmarkIndex, con k elegido dentro del rango de
// multiplicadores en que el CI queda a ±3 puntos de PSI en las mismas páginas
// (scripts/quality/calibration-fit.mjs). k y su evidencia viven en scripts/quality/psi-reference.json.
//
// Antes se usó la fórmula de la calculadora oficial de Lighthouse; en las máquinas de GitHub
// (BenchmarkIndex 2200–4300) daba 6.9–15.8× y el CI quedaba 10–15 puntos por debajo de PSI.
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..", "..");

export function readReference(root = ROOT) {
  const ref = JSON.parse(readFileSync(join(root, "scripts", "quality", "psi-reference.json"), "utf8"));
  if (!(ref.k > 0)) throw new Error("psi-reference.json no tiene un k válido.");
  return ref;
}

/** Multiplicador para esta máquina: k × BenchmarkIndex, redondeado a 0.1. */
export function cpuMultiplierFor(benchmarkIndex, k) {
  const bi = Number(benchmarkIndex);
  if (!Number.isFinite(bi) || bi <= 0) throw new Error(`BenchmarkIndex inválido: ${benchmarkIndex}`);
  if (!(k > 0)) throw new Error(`k inválido: ${k}`);
  const multiplier = Math.round(k * bi * 10) / 10;
  // Por debajo de 1× habría que acelerar la CPU: la máquina es más lenta que el móvil emulado.
  if (multiplier < 1) throw new Error(`BenchmarkIndex ${bi}: la máquina es demasiado lenta para emular el móvil de referencia (${multiplier}×).`);
  return multiplier;
}

export const median = (xs) => {
  if (!xs.length) throw new Error("median() sin datos");
  const s = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
};
