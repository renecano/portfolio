// Proveedores de prueba. Solo existen con AI_MOCK=true y nunca en producción (lo impide
// assertMockAllowed en el build y al arrancar). Sus respuestas se anuncian como prueba:
// nunca se hacen pasar por René.
import { ProviderError, type LLMProvider, type LLMStreamEvent, type LLMMessage, type STTProvider, type TTSProvider, type Transcript, type SpeechAudio } from "./types";

export const MOCK_REPLY = {
  es: "[Modo de prueba AI_MOCK] Esta respuesta no la generó ningún modelo ni la escribió René. Recibí tu mensaje: «{message}».",
  en: "[AI_MOCK test mode] No model generated this reply and René didn't write it. I received your message: “{message}”.",
} as const;

/** Si el mensaje incluye esta marca, el mock simula una negativa del modelo (para tests). */
export const MOCK_REFUSAL_TRIGGER = "__mock_refusal__";
/** Si el mensaje incluye esta marca, el mock responde con un texto largo (para probar el recorte). */
export const MOCK_LONG_TRIGGER = "__mock_long__";
/** Si el mensaje incluye esta marca, el mock falla como si la API estuviera caída. */
export const MOCK_DOWN_TRIGGER = "__mock_down__";
/** Si el mensaje incluye esta marca, el mock termina sin texto. */
export const MOCK_EMPTY_TRIGGER = "__mock_empty__";

const sleep = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => (clearTimeout(t), reject(signal.reason)), { once: true });
  });

export class MockLLM implements LLMProvider {
  readonly id = "mock" as const;
  readonly model = "mock";

  constructor(private delayMs = 15) {}

  async *streamChat({ messages, locale, signal }: { system: string; messages: LLMMessage[]; maxOutputTokens: number; locale: "es" | "en"; signal: AbortSignal }): AsyncIterable<LLMStreamEvent> {
    const last = messages.at(-1)?.content ?? "";
    const usage = [{ model: "mock", inputTokens: 0, outputTokens: 0, cacheWriteTokens: 0, cacheReadTokens: 0 }];
    if (last.includes(MOCK_DOWN_TRIGGER)) throw new ProviderError("mock: API caída", "mock", 503, true);
    if (last.includes(MOCK_EMPTY_TRIGGER)) {
      yield { type: "end", reason: "complete", usage };
      return;
    }
    if (last.includes(MOCK_REFUSAL_TRIGGER)) {
      yield { type: "text", text: "[AI_MOCK] " };
      yield { type: "end", reason: "refusal", usage };
      return;
    }
    const text = last.includes(MOCK_LONG_TRIGGER) ? `${MOCK_REPLY[locale].replace("{message}", "…")} ${"lorem ipsum ".repeat(400)}` : MOCK_REPLY[locale].replace("{message}", last.slice(0, 80));
    for (const chunk of text.match(/.{1,12}/gs) ?? []) {
      if (this.delayMs) await sleep(this.delayMs, signal);
      else signal.throwIfAborted();
      yield { type: "text", text: chunk };
    }
    yield { type: "end", reason: "complete", usage };
  }
}

/** WAV de 0.4 s con un tono suave: audio válido para probar la reproducción sin ElevenLabs. */
export function mockWav(seconds = 0.4, sampleRate = 8000): Uint8Array {
  const n = Math.floor(seconds * sampleRate);
  const buf = new ArrayBuffer(44 + n * 2);
  const v = new DataView(buf);
  const str = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, "RIFF");
  v.setUint32(4, 36 + n * 2, true);
  str(8, "WAVE");
  str(12, "fmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, sampleRate, true);
  v.setUint32(28, sampleRate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  str(36, "data");
  v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.round(Math.sin((2 * Math.PI * 440 * i) / sampleRate) * 2000), true);
  return new Uint8Array(buf);
}

export class MockTTS implements TTSProvider {
  readonly id = "mock" as const;
  async synthesize(): Promise<SpeechAudio> {
    const bytes = mockWav();
    return {
      contentType: "audio/wav",
      stream: new ReadableStream({
        start(c) {
          c.enqueue(bytes);
          c.close();
        },
      }),
    };
  }
}

export const MOCK_TRANSCRIPT = { es: "[AI_MOCK] Transcripción de prueba", en: "[AI_MOCK] Test transcript" } as const;

export class MockSTT implements STTProvider {
  readonly id = "mock" as const;
  async transcribe({ locale }: { audio: Blob; locale: "es" | "en"; signal: AbortSignal }): Promise<Transcript> {
    return { text: MOCK_TRANSCRIPT[locale], language: locale, durationSeconds: 1 };
  }
}
