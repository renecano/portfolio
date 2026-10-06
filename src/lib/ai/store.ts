// Almacén de contadores y datos efímeros del chat (límites, gasto diario, textos para voz).
// En producción usa Upstash Redis (compartido entre instancias serverless). Sin Upstash usa
// memoria del proceso: sirve en local, pero cada instancia lleva su propia cuenta, por eso
// el servidor apaga la voz en producción cuando el almacén no es compartido.
import { Redis } from "@upstash/redis";

export interface CounterStore {
  /** true si todas las instancias ven los mismos datos. */
  readonly shared: boolean;
  /** Suma `by` a la llave y devuelve el total. Si la llave es nueva, expira en `ttlSeconds`. */
  incrBy(key: string, by: number, ttlSeconds: number): Promise<number>;
  getNumber(key: string): Promise<number>;
  setJson(key: string, value: unknown, ttlSeconds: number): Promise<void>;
  getJson<T>(key: string): Promise<T | null>;
}

type Entry = { value: unknown; expiresAt: number };

export class MemoryStore implements CounterStore {
  readonly shared = false;
  private data = new Map<string, Entry>();

  constructor(private now: () => number = Date.now) {}

  private live(key: string): Entry | undefined {
    const e = this.data.get(key);
    if (e && e.expiresAt <= this.now()) {
      this.data.delete(key);
      return undefined;
    }
    return e;
  }

  async incrBy(key: string, by: number, ttlSeconds: number) {
    const e = this.live(key);
    const value = (typeof e?.value === "number" ? e.value : 0) + by;
    this.data.set(key, { value, expiresAt: e?.expiresAt ?? this.now() + ttlSeconds * 1000 });
    if (this.data.size > 10_000) this.sweep();
    return value;
  }

  async getNumber(key: string) {
    const v = this.live(key)?.value;
    return typeof v === "number" ? v : 0;
  }

  async setJson(key: string, value: unknown, ttlSeconds: number) {
    this.data.set(key, { value: structuredClone(value), expiresAt: this.now() + ttlSeconds * 1000 });
  }

  async getJson<T>(key: string) {
    const e = this.live(key);
    return e ? (structuredClone(e.value) as T) : null;
  }

  private sweep() {
    const now = this.now();
    for (const [k, e] of this.data) if (e.expiresAt <= now) this.data.delete(k);
  }
}

export class UpstashStore implements CounterStore {
  readonly shared = true;
  constructor(readonly redis: Redis) {}

  async incrBy(key: string, by: number, ttlSeconds: number) {
    const [total] = await this.redis.pipeline().incrby(key, by).expire(key, ttlSeconds, "NX").exec<[number, number]>();
    return total;
  }

  async getNumber(key: string) {
    const v = await this.redis.get<number | string>(key);
    return v === null ? 0 : Number(v);
  }

  async setJson(key: string, value: unknown, ttlSeconds: number) {
    await this.redis.set(key, value, { ex: ttlSeconds });
  }

  async getJson<T>(key: string) {
    return (await this.redis.get<T>(key)) ?? null;
  }
}

export function createUpstashRedis(url: string, token: string) {
  // Pocos reintentos: si Redis no responde, el chat debe degradar rápido, no colgarse.
  return new Redis({ url, token, retry: { retries: 1, backoff: () => 100 }, automaticDeserialization: true });
}

/**
 * Upstash con respaldo en memoria: si Redis falla, la operación se repite en memoria y el
 * almacén se marca como no compartido durante un minuto (con eso se apaga la voz).
 */
export class ResilientStore implements CounterStore {
  private failedAt = 0;
  private warned = false;

  constructor(
    readonly primary: UpstashStore,
    private fallback: MemoryStore,
    private now: () => number = Date.now,
  ) {}

  get shared() {
    return this.now() - this.failedAt > 60_000;
  }

  private async run<T>(op: (s: CounterStore) => Promise<T>): Promise<T> {
    if (this.shared) {
      try {
        return await op(this.primary);
      } catch (err) {
        this.failedAt = this.now();
        if (!this.warned) {
          this.warned = true;
          console.warn("[chat] Upstash no respondió; se usa memoria local temporalmente.", err instanceof Error ? err.message : err);
        }
      }
    }
    return op(this.fallback);
  }

  incrBy(key: string, by: number, ttlSeconds: number) {
    return this.run((s) => s.incrBy(key, by, ttlSeconds));
  }
  getNumber(key: string) {
    return this.run((s) => s.getNumber(key));
  }
  setJson(key: string, value: unknown, ttlSeconds: number) {
    return this.run((s) => s.setJson(key, value, ttlSeconds));
  }
  getJson<T>(key: string) {
    return this.run((s) => s.getJson<T>(key));
  }
}

let memory: MemoryStore | null = null;
let resilient: ResilientStore | null = null;

export function getMemoryStore() {
  memory ??= new MemoryStore();
  return memory;
}

export function getStore(upstashConfig: { url: string; token: string } | null): CounterStore {
  if (upstashConfig) {
    resilient ??= new ResilientStore(new UpstashStore(createUpstashRedis(upstashConfig.url, upstashConfig.token)), getMemoryStore());
    return resilient;
  }
  return getMemoryStore();
}

/** Llave del día en UTC (el tope diario se reinicia a las 00:00 UTC). */
export const dayKey = (now = new Date()) => now.toISOString().slice(0, 10);

/** Segundos que faltan para que termine el día UTC, más una hora de margen. */
export function secondsUntilDayEnd(now = new Date()) {
  const end = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
  return Math.ceil((end - now.getTime()) / 1000) + 3600;
}
