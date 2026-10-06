// Precios por millón de tokens (USD) de la API de Anthropic, tomados de la tabla de modelos
// vigente al 2026-09-25. Sirven para el tope de gasto diario: si cambian los precios,
// actualiza esta tabla. Un modelo desconocido se cobra con el precio más alto de la tabla,
// así el tope nunca subestima el gasto.

export type ModelPrice = { input: number; output: number; cacheWrite: number; cacheRead: number };

export const MODEL_PRICES: Record<string, ModelPrice> = {
  "claude-fable-5-1": { input: 10, output: 50, cacheWrite: 12.5, cacheRead: 0.25 },
  "claude-opus-5-5": { input: 4, output: 20, cacheWrite: 5, cacheRead: 0.2 },
  "claude-opus-5": { input: 5, output: 25, cacheWrite: 6.25, cacheRead: 0.5 },
  "claude-opus-4-8": { input: 5, output: 25, cacheWrite: 6.25, cacheRead: 0.5 },
  "claude-sonnet-5-5": { input: 2, output: 10, cacheWrite: 2.5, cacheRead: 0.2 },
  "claude-sonnet-5": { input: 2, output: 10, cacheWrite: 2.5, cacheRead: 0.2 },
  "claude-haiku-4-5": { input: 1, output: 5, cacheWrite: 1.25, cacheRead: 0.1 },
};

const MOST_EXPENSIVE: ModelPrice = Object.values(MODEL_PRICES).reduce((a, b) => (b.output > a.output ? b : a));

export function priceFor(model: string | null | undefined): ModelPrice {
  return (model && MODEL_PRICES[model]) || MOST_EXPENSIVE;
}

export type TokenUsage = {
  model: string | null;
  inputTokens: number;
  outputTokens: number;
  cacheWriteTokens: number;
  cacheReadTokens: number;
};

export function llmCostUsd(u: TokenUsage): number {
  const p = priceFor(u.model);
  return (u.inputTokens * p.input + u.outputTokens * p.output + u.cacheWriteTokens * p.cacheWrite + u.cacheReadTokens * p.cacheRead) / 1_000_000;
}

/** Peor caso de una petición: todo el prompt sin caché (escritura) y la salida completa. */
export function llmWorstCaseUsd(model: string, promptTokens: number, maxOutputTokens: number): number {
  const p = priceFor(model);
  return (promptTokens * Math.max(p.input, p.cacheWrite) + maxOutputTokens * p.output) / 1_000_000;
}

export const ttsCostUsd = (chars: number, usdPer1kChars: number) => (chars / 1000) * usdPer1kChars;
export const sttCostUsd = (seconds: number, usdPerHour: number) => (seconds / 3600) * usdPerHour;

/** Estimación rápida de tokens (≈ 3.5 caracteres por token en español/inglés). Solo para reservar presupuesto. */
export const estimateTokens = (chars: number) => Math.ceil(chars / 3.5);

/** Montos en micro-dólares enteros para contadores atómicos. */
export const toMicros = (usd: number) => Math.ceil(usd * 1_000_000);
export const fromMicros = (micros: number) => micros / 1_000_000;
