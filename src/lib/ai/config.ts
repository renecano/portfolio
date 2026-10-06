// Configuración del chat "Habla con René" leída de variables de entorno. Es una función
// pura de `env` para poder probarla; el servidor la llama con process.env.
// Ninguna de estas variables llega al cliente: no llevan el prefijo NEXT_PUBLIC_.

export type Env = Record<string, string | undefined>;

export const DEFAULT_MODEL = "claude-opus-5-5";
export const DEFAULT_TTS_MODEL = "eleven_flash_v2_5";
export const DEFAULT_STT_MODEL = "scribe_v2";

export type Limits = {
  /** Caracteres máximos de cada mensaje del visitante. */
  maxInputChars: number;
  /** Tope de tokens de salida por respuesta (incluye el razonamiento interno del modelo). */
  maxOutputTokens: number;
  /** Caracteres máximos de la respuesta que se muestra y se convierte en voz. */
  maxResponseChars: number;
  /** Mensajes del visitante por sesión (cookie de 24 h). */
  maxMessagesPerSession: number;
  /** Mensajes previos que se reenvían al modelo como contexto. */
  maxHistoryMessages: number;
  ratePerMinute: number;
  ratePerDay: number;
  /** Peticiones de voz (TTS + STT) por minuto y por IP. */
  voiceRatePerMinute: number;
  /** Segundos máximos de una grabación de voz. */
  maxRecordingSeconds: number;
  /** Bytes máximos del audio que se sube para transcribir. */
  maxAudioBytes: number;
  /** Gasto diario (USD) a partir del cual se apaga la voz y queda solo texto. */
  dailyBudgetUsd: number;
  /** Gasto diario (USD) a partir del cual también se pausa el texto hasta el día siguiente. */
  dailyHardLimitUsd: number;
};

export type AiConfig = {
  /** Despliegue de producción: el mock queda prohibido. */
  production: boolean;
  mock: boolean;
  llm: { provider: "anthropic"; apiKey: string; model: string } | { provider: "mock" } | null;
  tts: { provider: "elevenlabs"; apiKey: string; voiceId: string; model: string; usdPer1kChars: number } | { provider: "mock" } | null;
  stt: { provider: "elevenlabs"; apiKey: string; model: string; usdPerHour: number } | { provider: "mock" } | null;
  upstash: { url: string; token: string } | null;
  /** Secreto con el que se firman las respuestas del asistente que el cliente reenvía. */
  signingSecret: string | null;
  limits: Limits;
};

export class AiConfigError extends Error {}

const clean = (v: string | undefined) => {
  const s = v?.trim();
  return s ? s : undefined;
};

function num(env: Env, key: string, fallback: number, { min = 0, max = Number.POSITIVE_INFINITY } = {}): number {
  const raw = clean(env[key]);
  if (raw === undefined) return fallback;
  const n = Number(raw);
  if (!Number.isFinite(n) || n < min || n > max) {
    throw new AiConfigError(`${key}="${raw}" no es válido: debe ser un número entre ${min} y ${max}.`);
  }
  return n;
}

/** Producción real: Vercel production o DEPLOYMENT_ENV=production en otro hosting. */
export function isProductionDeployment(env: Env): boolean {
  return env.VERCEL_ENV === "production" || clean(env.DEPLOYMENT_ENV) === "production";
}

/** Falla si AI_MOCK está activo en producción. Se llama en el build y al arrancar el servidor. */
export function assertMockAllowed(env: Env): void {
  if (clean(env.AI_MOCK) === "true" && isProductionDeployment(env)) {
    throw new AiConfigError("AI_MOCK=true está prohibido en producción. Quita la variable del entorno de producción.");
  }
}

export function readLimits(env: Env): Limits {
  const dailyBudgetUsd = num(env, "CHAT_DAILY_BUDGET_USD", 3, { min: 0, max: 1000 });
  return {
    maxInputChars: num(env, "CHAT_MAX_INPUT_CHARS", 500, { min: 20, max: 4000 }),
    maxOutputTokens: num(env, "CHAT_MAX_OUTPUT_TOKENS", 1500, { min: 256, max: 8000 }),
    maxResponseChars: num(env, "CHAT_MAX_RESPONSE_CHARS", 1200, { min: 200, max: 5000 }),
    maxMessagesPerSession: num(env, "CHAT_MAX_MESSAGES_PER_SESSION", 20, { min: 1, max: 500 }),
    maxHistoryMessages: num(env, "CHAT_MAX_HISTORY_MESSAGES", 10, { min: 0, max: 40 }),
    ratePerMinute: num(env, "CHAT_RATE_LIMIT_PER_MINUTE", 6, { min: 1, max: 600 }),
    ratePerDay: num(env, "CHAT_RATE_LIMIT_PER_DAY", 60, { min: 1, max: 10000 }),
    voiceRatePerMinute: num(env, "CHAT_VOICE_RATE_LIMIT_PER_MINUTE", 8, { min: 1, max: 600 }),
    maxRecordingSeconds: num(env, "CHAT_MAX_RECORDING_SECONDS", 30, { min: 5, max: 120 }),
    maxAudioBytes: num(env, "CHAT_MAX_AUDIO_BYTES", 1_000_000, { min: 50_000, max: 10_000_000 }),
    dailyBudgetUsd,
    dailyHardLimitUsd: num(env, "CHAT_DAILY_HARD_LIMIT_USD", dailyBudgetUsd * 2, { min: dailyBudgetUsd, max: 10000 }),
  };
}

export function readAiConfig(env: Env): AiConfig {
  assertMockAllowed(env);
  const production = isProductionDeployment(env);
  const mock = clean(env.AI_MOCK) === "true";
  const limits = readLimits(env);

  const anthropicKey = clean(env.ANTHROPIC_API_KEY);
  const elevenKey = clean(env.ELEVENLABS_API_KEY);
  const voiceId = clean(env.ELEVENLABS_VOICE_ID);
  const upstashUrl = clean(env.UPSTASH_REDIS_REST_URL) ?? clean(env.KV_REST_API_URL);
  const upstashToken = clean(env.UPSTASH_REDIS_REST_TOKEN) ?? clean(env.KV_REST_API_TOKEN);

  const llm: AiConfig["llm"] = mock
    ? { provider: "mock" }
    : anthropicKey
      ? { provider: "anthropic", apiKey: anthropicKey, model: clean(env.ANTHROPIC_MODEL) ?? DEFAULT_MODEL }
      : null;

  const tts: AiConfig["tts"] = mock
    ? { provider: "mock" }
    : elevenKey && voiceId
      ? {
          provider: "elevenlabs",
          apiKey: elevenKey,
          voiceId,
          model: clean(env.ELEVENLABS_TTS_MODEL) ?? DEFAULT_TTS_MODEL,
          usdPer1kChars: num(env, "ELEVENLABS_TTS_USD_PER_1K_CHARS", 0.1, { min: 0, max: 10 }),
        }
      : null;

  const stt: AiConfig["stt"] = mock
    ? { provider: "mock" }
    : elevenKey
      ? {
          provider: "elevenlabs",
          apiKey: elevenKey,
          model: clean(env.ELEVENLABS_STT_MODEL) ?? DEFAULT_STT_MODEL,
          usdPerHour: num(env, "ELEVENLABS_STT_USD_PER_HOUR", 0.22, { min: 0, max: 100 }),
        }
      : null;

  return {
    production,
    mock,
    llm,
    tts,
    stt,
    upstash: upstashUrl && upstashToken ? { url: upstashUrl, token: upstashToken } : null,
    signingSecret: clean(env.CHAT_SIGNING_SECRET) ?? anthropicKey ?? (mock ? "ai-mock-signing-secret" : null),
    limits,
  };
}

let cached: AiConfig | null = null;

/** Configuración del proceso actual (se lee una vez por instancia). */
export function getAiConfig(): AiConfig {
  cached ??= readAiConfig(process.env);
  return cached;
}

/** Solo para tests. */
export function resetAiConfigCache() {
  cached = null;
}
