// Límite de peticiones por IP. Con Upstash usa @upstash/ratelimit (ventana deslizante,
// compartida entre instancias). Sin Upstash, o si Upstash falla o tarda, usa una ventana
// fija en memoria: nunca deja pasar peticiones sin contar.
import { Ratelimit } from "@upstash/ratelimit";
import type { Redis } from "@upstash/redis";
import { MemoryStore } from "./store";

export type LimitRule = { name: string; max: number; windowSeconds: number };
export type LimitResult = { ok: true } | { ok: false; rule: string; retryAfterSeconds: number };

export interface RateLimiter {
  check(id: string): Promise<LimitResult>;
}

export class MemoryRateLimiter implements RateLimiter {
  constructor(
    private rules: LimitRule[],
    private store = new MemoryStore(),
    private now: () => number = Date.now,
  ) {}

  async check(id: string): Promise<LimitResult> {
    for (const r of this.rules) {
      const windowStart = Math.floor(this.now() / 1000 / r.windowSeconds) * r.windowSeconds;
      const count = await this.store.incrBy(`rl:${r.name}:${id}:${windowStart}`, 1, r.windowSeconds);
      if (count > r.max) {
        return { ok: false, rule: r.name, retryAfterSeconds: Math.max(1, windowStart + r.windowSeconds - Math.floor(this.now() / 1000)) };
      }
    }
    return { ok: true };
  }
}

const duration = (seconds: number) => `${seconds} s` as const;

export class UpstashRateLimiter implements RateLimiter {
  private limiters: { rule: LimitRule; rl: Ratelimit }[];

  constructor(
    redis: Redis,
    rules: LimitRule[],
    private fallback: RateLimiter,
  ) {
    this.limiters = rules.map((rule) => ({
      rule,
      rl: new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(rule.max, duration(rule.windowSeconds)),
        prefix: `chat:rl:${rule.name}`,
        ephemeralCache: new Map(),
        timeout: 1500,
        analytics: false,
      }),
    }));
  }

  async check(id: string): Promise<LimitResult> {
    try {
      for (const { rule, rl } of this.limiters) {
        const r = await rl.limit(id);
        // Si Redis no contestó a tiempo, la librería deja pasar: aquí se cuenta en memoria.
        if (r.reason === "timeout") return this.fallback.check(id);
        if (!r.success) return { ok: false, rule: rule.name, retryAfterSeconds: Math.max(1, Math.ceil((r.reset - Date.now()) / 1000)) };
      }
      return { ok: true };
    } catch (err) {
      console.warn("[chat] El límite en Upstash falló; se usa el de memoria.", err instanceof Error ? err.message : err);
      return this.fallback.check(id);
    }
  }
}
