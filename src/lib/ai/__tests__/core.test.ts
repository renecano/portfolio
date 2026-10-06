import { describe, expect, it } from "vitest";
import { DailyBudget } from "../budget";
import { MOCK_LONG_TRIGGER, MockLLM, MockSTT, MockTTS, mockWav } from "../providers/mock";
import { MODEL_PRICES, estimateTokens, llmCostUsd, llmWorstCaseUsd, priceFor, sttCostUsd, ttsCostUsd } from "../pricing";
import { KNOWLEDGE_VERSION, NOT_IN_KB, buildSystemPrompt } from "../prompt";
import { MemoryRateLimiter } from "../rate-limit";
import { getOrCreateSession, readSessionId, sessionCookie } from "../session";
import { signAssistantMessage, verifyAssistantMessage } from "../signing";
import { createSseParser, encodeEvent } from "../sse";
import { MemoryStore, ResilientStore, UpstashStore, dayKey, secondsUntilDayEnd } from "../store";

describe("precios", () => {
  it("calcula el costo de Claude Opus 5.5 con caché", () => {
    const usd = llmCostUsd({ model: "claude-opus-5-5", inputTokens: 1_000_000, outputTokens: 1_000_000, cacheWriteTokens: 1_000_000, cacheReadTokens: 1_000_000 });
    expect(usd).toBeCloseTo(4 + 20 + 5 + 0.2);
  });

  it("un modelo desconocido se cobra con el precio más alto", () => {
    const max = Math.max(...Object.values(MODEL_PRICES).map((p) => p.output));
    expect(priceFor("modelo-inventado").output).toBe(max);
    expect(priceFor(null).output).toBe(max);
  });

  it("el peor caso nunca es menor que el costo real con los mismos tokens", () => {
    const worst = llmWorstCaseUsd("claude-opus-5-5", 10_000, 1500);
    const real = llmCostUsd({ model: "claude-opus-5-5", inputTokens: 500, outputTokens: 1500, cacheWriteTokens: 0, cacheReadTokens: 9500 });
    expect(worst).toBeGreaterThan(real);
  });

  it("voz y transcripción", () => {
    expect(ttsCostUsd(1000, 0.1)).toBeCloseTo(0.1);
    expect(sttCostUsd(3600, 0.22)).toBeCloseTo(0.22);
    expect(estimateTokens(35)).toBe(10);
  });
});

describe("almacén en memoria", () => {
  it("suma, expira y guarda JSON con copia", async () => {
    let now = 0;
    const s = new MemoryStore(() => now);
    expect(await s.incrBy("a", 2, 10)).toBe(2);
    expect(await s.incrBy("a", 3, 10)).toBe(5);
    now = 11_000;
    expect(await s.getNumber("a")).toBe(0);
    const obj = { x: 1 };
    await s.setJson("j", obj, 5);
    obj.x = 2;
    expect(await s.getJson("j")).toEqual({ x: 1 });
    now = 17_000;
    expect(await s.getJson("j")).toBeNull();
  });

  it("dayKey y secondsUntilDayEnd usan UTC", () => {
    const d = new Date("2026-10-06T23:00:00Z");
    expect(dayKey(d)).toBe("2026-10-06");
    expect(secondsUntilDayEnd(d)).toBe(3600 + 3600);
  });
});

describe("almacén resiliente", () => {
  it("si Upstash falla, usa memoria y deja de considerarse compartido por un minuto", async () => {
    let now = 1_000_000;
    const broken = { incrBy: () => Promise.reject(new Error("down")) } as unknown as UpstashStore;
    const s = new ResilientStore(broken, new MemoryStore(() => now), () => now);
    expect(s.shared).toBe(true);
    expect(await s.incrBy("k", 1, 60)).toBe(1);
    expect(s.shared).toBe(false);
    now += 61_000;
    expect(s.shared).toBe(true);
  });
});

describe("tope de gasto diario", () => {
  const make = (budget = 1, hard = 2) => new DailyBudget(new MemoryStore(), { dailyBudgetUsd: budget, dailyHardLimitUsd: hard }, () => new Date("2026-10-06T12:00:00Z"));

  it("reserva, ajusta al costo real y libera", async () => {
    const b = make();
    const r = await b.reserve(0.5, "text");
    expect(r).not.toBeNull();
    expect(await b.spentUsd()).toBeCloseTo(0.5);
    await r!.settle(0.1);
    expect(await b.spentUsd()).toBeCloseTo(0.1);
    await r!.settle(0.4); // una segunda liquidación no cuenta
    expect(await b.spentUsd()).toBeCloseTo(0.1);
    const r2 = await b.reserve(0.2, "voice");
    await r2!.release();
    expect(await b.spentUsd()).toBeCloseTo(0.1);
  });

  it("la voz se apaga al llegar al presupuesto; el texto sigue hasta el límite duro", async () => {
    const b = make(1, 2);
    await (await b.reserve(1, "text"))!.settle(1);
    expect(await b.voiceAvailable()).toBe(false);
    expect(await b.textAvailable()).toBe(true);
    expect(await b.reserve(0.01, "voice")).toBeNull();
    expect(await b.reserve(0.5, "text")).not.toBeNull();
    expect(await b.reserve(0.6, "text")).toBeNull();
    expect(await b.spentUsd()).toBeCloseTo(1.5);
  });

  it("varias reservas simultáneas no rebasan el tope", async () => {
    const b = make(1, 1);
    const results = await Promise.all(Array.from({ length: 10 }, () => b.reserve(0.3, "text")));
    expect(results.filter(Boolean)).toHaveLength(3);
    expect(await b.spentUsd()).toBeCloseTo(0.9);
  });
});

describe("límite por IP en memoria", () => {
  it("bloquea al pasar el máximo y se reinicia con la ventana", async () => {
    let now = 0;
    const rl = new MemoryRateLimiter([{ name: "minute", max: 2, windowSeconds: 60 }], new MemoryStore(() => now), () => now);
    expect((await rl.check("ip")).ok).toBe(true);
    expect((await rl.check("ip")).ok).toBe(true);
    const blocked = await rl.check("ip");
    expect(blocked).toMatchObject({ ok: false, rule: "minute" });
    expect((await rl.check("otra-ip")).ok).toBe(true);
    now = 61_000;
    expect((await rl.check("ip")).ok).toBe(true);
  });

  it("aplica todas las reglas (minuto y día)", async () => {
    const rl = new MemoryRateLimiter([
      { name: "minute", max: 100, windowSeconds: 60 },
      { name: "day", max: 1, windowSeconds: 86_400 },
    ]);
    await rl.check("ip");
    expect(await rl.check("ip")).toMatchObject({ ok: false, rule: "day" });
  });
});

describe("firma del historial", () => {
  it("verifica la respuesta firmada y rechaza cambios de texto, sesión o firma", () => {
    const sig = signAssistantMessage("secret", "sid-1", "Hola");
    expect(verifyAssistantMessage("secret", "sid-1", "Hola", sig)).toBe(true);
    expect(verifyAssistantMessage("secret", "sid-1", "Hola!", sig)).toBe(false);
    expect(verifyAssistantMessage("secret", "sid-2", "Hola", sig)).toBe(false);
    expect(verifyAssistantMessage("otro", "sid-1", "Hola", sig)).toBe(false);
    expect(verifyAssistantMessage("secret", "sid-1", "Hola", "x")).toBe(false);
  });
});

describe("sesión", () => {
  it("lee solo ids válidos de la cookie y crea una nueva si falta", () => {
    const { id, isNew } = getOrCreateSession(null);
    expect(isNew).toBe(true);
    expect(readSessionId(`a=b; chat_sid=${id}`)).toBe(id);
    expect(readSessionId("chat_sid=../../etc")).toBeNull();
    expect(getOrCreateSession(`chat_sid=${id}`)).toEqual({ id, isNew: false });
  });

  it("la cookie es HttpOnly, SameSite=Strict, limitada a /api/chat y Secure en https", () => {
    expect(sessionCookie("x", true)).toMatch(/HttpOnly; SameSite=Strict; Secure$/);
    expect(sessionCookie("x", true)).toContain("Path=/api/chat");
    expect(sessionCookie("x", false)).not.toContain("Secure");
  });
});

describe("SSE", () => {
  it("el parser reconstruye eventos partidos en varios trozos", () => {
    const text = encodeEvent({ event: "delta", data: { text: "Hola\nmundo" } }) + encodeEvent({ event: "error", data: { code: "REFUSED" } });
    const parse = createSseParser();
    const events = [...parse(text.slice(0, 7)), ...parse(text.slice(7, 30)), ...parse(text.slice(30))];
    expect(events).toEqual([
      { event: "delta", data: { text: "Hola\nmundo" } },
      { event: "error", data: { code: "REFUSED" } },
    ]);
  });
});

describe("system prompt", () => {
  it("incluye las reglas, la base de conocimiento del idioma y es estable", () => {
    const es = buildSystemPrompt("es");
    expect(es).toContain("<knowledge_base>");
    expect(es).toContain("Base de conocimiento de René Cano");
    expect(es).toContain(NOT_IN_KB.es);
    expect(es).toContain(NOT_IN_KB.en);
    expect(es).toContain("use Spanish");
    expect(buildSystemPrompt("en")).toContain("René Cano knowledge base");
    expect(buildSystemPrompt("es")).toBe(es);
    expect(KNOWLEDGE_VERSION).toMatch(/^[0-9a-f]{12}$/);
  });

  it("no lleva fechas ni ids que invaliden la caché", () => {
    expect(buildSystemPrompt("es")).not.toMatch(/\d{4}-\d{2}-\d{2}T\d{2}/);
  });
});

describe("proveedores mock", () => {
  it("el LLM mock se anuncia como prueba y nunca como René", async () => {
    const llm = new MockLLM(0);
    let text = "";
    for await (const ev of llm.streamChat({ system: "", messages: [{ role: "user", content: "hola" }], maxOutputTokens: 100, locale: "es", signal: new AbortController().signal })) {
      if (ev.type === "text") text += ev.text;
      else expect(ev.reason).toBe("complete");
    }
    expect(text).toMatch(/^\[Modo de prueba AI_MOCK\]/);
    expect(text).toContain("no la generó ningún modelo");
  });

  it("el mock largo sirve para probar el recorte", async () => {
    let n = 0;
    for await (const ev of new MockLLM(0).streamChat({ system: "", messages: [{ role: "user", content: MOCK_LONG_TRIGGER }], maxOutputTokens: 1, locale: "en", signal: new AbortController().signal })) {
      if (ev.type === "text") n += ev.text.length;
    }
    expect(n).toBeGreaterThan(4000);
  });

  it("TTS mock devuelve un WAV válido y STT mock una transcripción marcada", async () => {
    const wav = mockWav();
    expect(new TextDecoder().decode(wav.slice(0, 4))).toBe("RIFF");
    const audio = await new MockTTS().synthesize();
    expect(audio.contentType).toBe("audio/wav");
    const t = await new MockSTT().transcribe({ audio: new Blob(["x"]), locale: "en", signal: new AbortController().signal });
    expect(t.text).toContain("AI_MOCK");
  });
});
