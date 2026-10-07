import { beforeEach, describe, expect, it, vi } from "vitest";

// Ratelimit de Upstash simulado: cada prueba decide qué devuelve o si lanza.
const limitMock = vi.fn();
vi.mock("@upstash/ratelimit", () => {
  class Ratelimit {
    static slidingWindow = (max: number, window: string) => ({ max, window });
    limit = limitMock;
  }
  return { Ratelimit };
});

const { MemoryRateLimiter, UpstashRateLimiter } = await import("../rate-limit");
const { readAiConfig } = await import("../config");
const { getStore, MemoryStore } = await import("../store");

const rules = [{ name: "minute", max: 1, windowSeconds: 60 }];
const fakeRedis = {} as never;

describe("límite por IP con Upstash", () => {
  beforeEach(() => {
    limitMock.mockReset();
  });

  it("usa la respuesta de Upstash cuando contesta", async () => {
    limitMock.mockResolvedValueOnce({ success: true, reset: Date.now() + 60_000 });
    limitMock.mockResolvedValueOnce({ success: false, reset: Date.now() + 30_000 });
    const rl = new UpstashRateLimiter(fakeRedis, rules, new MemoryRateLimiter(rules));
    expect(await rl.check("ip")).toEqual({ ok: true });
    const blocked = await rl.check("ip");
    expect(blocked).toMatchObject({ ok: false, rule: "minute" });
    expect((blocked as { retryAfterSeconds: number }).retryAfterSeconds).toBeGreaterThan(0);
  });

  it("si Upstash lanza un error, cuenta en memoria (nunca deja pasar sin contar)", async () => {
    limitMock.mockRejectedValue(new Error("ECONNREFUSED"));
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const rl = new UpstashRateLimiter(fakeRedis, rules, new MemoryRateLimiter(rules));
    expect((await rl.check("ip")).ok).toBe(true);
    expect(await rl.check("ip")).toMatchObject({ ok: false });
    warn.mockRestore();
  });

  it("si Upstash no responde a tiempo (la librería deja pasar), cuenta en memoria", async () => {
    limitMock.mockResolvedValue({ success: true, limit: 0, remaining: 0, reset: 0, reason: "timeout" });
    const rl = new UpstashRateLimiter(fakeRedis, rules, new MemoryRateLimiter(rules));
    expect((await rl.check("ip")).ok).toBe(true);
    expect(await rl.check("ip")).toMatchObject({ ok: false });
  });
});

describe("sin Upstash", () => {
  it("la configuración no lo activa y el almacén es memoria no compartida", () => {
    const config = readAiConfig({ ANTHROPIC_API_KEY: "k" });
    expect(config.upstash).toBeNull();
    const store = getStore(config.upstash);
    expect(store).toBeInstanceOf(MemoryStore);
    expect(store.shared).toBe(false);
  });
});
