import { describe, expect, it } from "vitest";
import { AiConfigError, DEFAULT_MODEL, assertMockAllowed, isProductionDeployment, readAiConfig, readLimits } from "../config";

describe("readAiConfig", () => {
  it("sin llaves no configura ningún proveedor", () => {
    const c = readAiConfig({});
    expect(c.llm).toBeNull();
    expect(c.tts).toBeNull();
    expect(c.stt).toBeNull();
    expect(c.upstash).toBeNull();
    expect(c.signingSecret).toBeNull();
    expect(c.mock).toBe(false);
  });

  it("con la llave de Anthropic usa el modelo por defecto y permite cambiarlo", () => {
    expect(readAiConfig({ ANTHROPIC_API_KEY: "sk-test" }).llm).toEqual({ provider: "anthropic", apiKey: "sk-test", model: DEFAULT_MODEL });
    expect(readAiConfig({ ANTHROPIC_API_KEY: "sk-test", ANTHROPIC_MODEL: "claude-sonnet-5-5" }).llm).toMatchObject({ model: "claude-sonnet-5-5" });
  });

  it("ignora variables vacías o con solo espacios", () => {
    expect(readAiConfig({ ANTHROPIC_API_KEY: "   ", ELEVENLABS_API_KEY: "" }).llm).toBeNull();
  });

  it("la voz necesita la llave de ElevenLabs y el VOICE_ID; la transcripción solo la llave", () => {
    const noVoice = readAiConfig({ ELEVENLABS_API_KEY: "el" });
    expect(noVoice.tts).toBeNull();
    expect(noVoice.stt).toMatchObject({ provider: "elevenlabs", model: "scribe_v2" });
    const voice = readAiConfig({ ELEVENLABS_API_KEY: "el", ELEVENLABS_VOICE_ID: "voice123" });
    expect(voice.tts).toMatchObject({ provider: "elevenlabs", voiceId: "voice123", model: "eleven_flash_v2_5" });
  });

  it("lee Upstash con sus nombres o con los de la integración de Vercel", () => {
    expect(readAiConfig({ UPSTASH_REDIS_REST_URL: "https://u", UPSTASH_REDIS_REST_TOKEN: "t" }).upstash).toEqual({ url: "https://u", token: "t" });
    expect(readAiConfig({ KV_REST_API_URL: "https://k", KV_REST_API_TOKEN: "t2" }).upstash).toEqual({ url: "https://k", token: "t2" });
    expect(readAiConfig({ UPSTASH_REDIS_REST_URL: "https://u" }).upstash).toBeNull();
  });

  it("firma con CHAT_SIGNING_SECRET o, si falta, con la llave de Anthropic", () => {
    expect(readAiConfig({ ANTHROPIC_API_KEY: "k", CHAT_SIGNING_SECRET: "s" }).signingSecret).toBe("s");
    expect(readAiConfig({ ANTHROPIC_API_KEY: "k" }).signingSecret).toBe("k");
  });

  it("AI_MOCK=true reemplaza los tres proveedores por mocks, aunque haya llaves", () => {
    const c = readAiConfig({ AI_MOCK: "true", ANTHROPIC_API_KEY: "k", ELEVENLABS_API_KEY: "e", ELEVENLABS_VOICE_ID: "v" });
    expect(c.mock).toBe(true);
    expect([c.llm, c.tts, c.stt]).toEqual([{ provider: "mock" }, { provider: "mock" }, { provider: "mock" }]);
    expect(c.signingSecret).toBeTruthy();
  });
});

describe("AI_MOCK nunca en producción", () => {
  it("detecta producción en Vercel o con DEPLOYMENT_ENV", () => {
    expect(isProductionDeployment({ VERCEL_ENV: "production" })).toBe(true);
    expect(isProductionDeployment({ DEPLOYMENT_ENV: "production" })).toBe(true);
    expect(isProductionDeployment({ VERCEL_ENV: "preview" })).toBe(false);
    expect(isProductionDeployment({ NODE_ENV: "production" })).toBe(false);
  });

  it("falla con AI_MOCK=true en producción, en la validación y al leer la configuración", () => {
    expect(() => assertMockAllowed({ AI_MOCK: "true", VERCEL_ENV: "production" })).toThrow(AiConfigError);
    expect(() => readAiConfig({ AI_MOCK: "true", DEPLOYMENT_ENV: "production" })).toThrow(/prohibido en producción/);
  });

  it("permite el mock en local y en previews, y producción sin mock", () => {
    expect(() => assertMockAllowed({ AI_MOCK: "true" })).not.toThrow();
    expect(() => assertMockAllowed({ AI_MOCK: "true", VERCEL_ENV: "preview" })).not.toThrow();
    expect(() => assertMockAllowed({ AI_MOCK: "false", VERCEL_ENV: "production" })).not.toThrow();
  });
});

describe("readLimits", () => {
  it("tiene valores por defecto y el límite duro es el doble del presupuesto", () => {
    const l = readLimits({});
    expect(l.maxInputChars).toBe(500);
    expect(l.maxMessagesPerSession).toBe(20);
    expect(l.dailyBudgetUsd).toBe(3);
    expect(l.dailyHardLimitUsd).toBe(6);
  });

  it("acepta valores válidos y rechaza los inválidos con un mensaje claro", () => {
    expect(readLimits({ CHAT_DAILY_BUDGET_USD: "1.5" }).dailyHardLimitUsd).toBe(3);
    expect(() => readLimits({ CHAT_MAX_INPUT_CHARS: "abc" })).toThrow(/CHAT_MAX_INPUT_CHARS/);
    expect(() => readLimits({ CHAT_MAX_INPUT_CHARS: "5" })).toThrow(AiConfigError);
    expect(() => readLimits({ CHAT_DAILY_BUDGET_USD: "5", CHAT_DAILY_HARD_LIMIT_USD: "2" })).toThrow(/CHAT_DAILY_HARD_LIMIT_USD/);
  });
});
