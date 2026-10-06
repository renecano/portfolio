import "server-only";
import { DailyBudget } from "./budget";
import { getAiConfig, type AiConfig } from "./config";
import { AnthropicProvider } from "./providers/anthropic";
import { ElevenLabsSTT, ElevenLabsTTS } from "./providers/elevenlabs";
import { MockLLM, MockSTT, MockTTS } from "./providers/mock";
import type { LLMProvider, STTProvider, TTSProvider } from "./providers/types";
import { MemoryRateLimiter, UpstashRateLimiter, type RateLimiter, type LimitRule } from "./rate-limit";
import { getStore, ResilientStore, type CounterStore } from "./store";

/** Todo lo que necesitan las rutas del chat. Los tests construyen uno a mano con mocks. */
export type ChatDeps = {
  config: AiConfig;
  llm: LLMProvider | null;
  tts: TTSProvider | null;
  stt: STTProvider | null;
  store: CounterStore;
  budget: DailyBudget;
  chatLimiter: RateLimiter;
  voiceLimiter: RateLimiter;
};

export function createLLM(c: AiConfig["llm"]): LLMProvider | null {
  if (!c) return null;
  return c.provider === "mock" ? new MockLLM() : new AnthropicProvider(c.apiKey, c.model);
}

export function createTTS(c: AiConfig["tts"]): TTSProvider | null {
  if (!c) return null;
  return c.provider === "mock" ? new MockTTS() : new ElevenLabsTTS(c.apiKey, c.voiceId, c.model);
}

export function createSTT(c: AiConfig["stt"]): STTProvider | null {
  if (!c) return null;
  return c.provider === "mock" ? new MockSTT() : new ElevenLabsSTT(c.apiKey, c.model);
}

export function chatRules(config: AiConfig): LimitRule[] {
  return [
    { name: "minute", max: config.limits.ratePerMinute, windowSeconds: 60 },
    { name: "day", max: config.limits.ratePerDay, windowSeconds: 86_400 },
  ];
}

export function voiceRules(config: AiConfig): LimitRule[] {
  return [{ name: "voice-minute", max: config.limits.voiceRatePerMinute, windowSeconds: 60 }];
}

function limiter(store: CounterStore, rules: LimitRule[]): RateLimiter {
  const memory = new MemoryRateLimiter(rules);
  return store instanceof ResilientStore ? new UpstashRateLimiter(store.primary.redis, rules, memory) : memory;
}

let deps: ChatDeps | null = null;

export function getChatDeps(): ChatDeps {
  if (deps) return deps;
  const config = getAiConfig();
  const store = getStore(config.upstash);
  deps = {
    config,
    llm: createLLM(config.llm),
    tts: createTTS(config.tts),
    stt: createSTT(config.stt),
    store,
    budget: new DailyBudget(store, config.limits),
    chatLimiter: limiter(store, chatRules(config)),
    voiceLimiter: limiter(store, voiceRules(config)),
  };
  return deps;
}
