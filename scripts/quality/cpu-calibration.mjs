// Calibración del multiplicador de CPU de Lighthouse según la máquina que mide.
//
// Lighthouse emula un móvil de gama media frenando la CPU de la máquina (por defecto 4×), pero
// ese 4× solo es correcto en una máquina de referencia: en una más rápida, el móvil emulado queda
// más rápido que el real, y viceversa. Su documentación (docs/throttling.md) pide calibrar el
// multiplicador con el BenchmarkIndex de la máquina usando su calculadora oficial
// (lighthouse-cpu-throttling-calculator.vercel.app). Esta es la misma fórmula, tal cual.

/** El BenchmarkIndex mínimo con el que la calculadora acepta emular el dispositivo objetivo. */
export const MIN_BENCHMARK_INDEX = 150;

/**
 * Multiplicador recomendado para un BenchmarkIndex, con el rango que la calculadora considera
 * plausible. Lanza un error si la máquina es demasiado lenta para emular el dispositivo.
 */
export function cpuMultiplierFor(benchmarkIndex) {
  const bi = Number(benchmarkIndex);
  if (!Number.isFinite(bi) || bi < MIN_BENCHMARK_INDEX) {
    throw new Error(`BenchmarkIndex ${benchmarkIndex}: la máquina es demasiado lenta para emular el dispositivo de Lighthouse.`);
  }
  let multiplier, spread;
  if (bi >= 1300) {
    const t = (bi - 1300) / 233;
    multiplier = 3 + t;
    // Así está en la calculadora: Math.min(Math.max(t, 1.5, 0.3 * n)), es decir, el mayor de los tres.
    spread = Math.max(t, 1.5, 0.3 * multiplier);
  } else if (bi >= 800) {
    multiplier = 2 + (bi - 800) / 500;
    spread = 1.5;
  } else {
    multiplier = 1 + (bi - 150) / 650;
    spread = 0.5;
  }
  const round = (n) => Math.round(n * 10) / 10;
  return { multiplier: round(multiplier), range: [round(multiplier - spread / 2), round(multiplier + spread / 2)] };
}

export const median = (xs) => {
  if (!xs.length) throw new Error("median() sin datos");
  const s = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
};
