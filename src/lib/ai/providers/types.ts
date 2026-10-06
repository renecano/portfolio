// Interfaces de los proveedores del chat. Cada una tiene una implementación real
// (Anthropic, ElevenLabs) y un mock que solo se activa con AI_MOCK=true fuera de producción.
import type { TokenUsage } from "../pricing";

export type LLMMessage = { role: "user" | "assistant"; content: string };

export type LLMStreamEvent =
  | { type: "text"; text: string }
  | {
      type: "end";
      /** complete: terminó solo; max_tokens: llegó al tope de salida; refusal: el modelo declinó. */
      reason: "complete" | "max_tokens" | "refusal";
      /** Una entrada por intento del proveedor (incluye los reintentos en otro modelo). */
      usage: TokenUsage[];
    };

export interface LLMProvider {
  readonly id: "anthropic" | "mock";
  readonly model: string;
  streamChat(input: { system: string; messages: LLMMessage[]; maxOutputTokens: number; locale: "es" | "en"; signal: AbortSignal }): AsyncIterable<LLMStreamEvent>;
}

export type SpeechAudio = {
  /** Audio en streaming, listo para mandarse tal cual al navegador. */
  stream: ReadableStream<Uint8Array>;
  contentType: string;
};

export interface TTSProvider {
  readonly id: "elevenlabs" | "mock";
  synthesize(input: { text: string; locale: "es" | "en"; signal: AbortSignal }): Promise<SpeechAudio>;
}

export type Transcript = { text: string; language: string | null; durationSeconds: number | null };

export interface STTProvider {
  readonly id: "elevenlabs" | "mock";
  transcribe(input: { audio: Blob; locale: "es" | "en"; signal: AbortSignal }): Promise<Transcript>;
}

/** Error de un proveedor externo. `retryable` distingue fallas temporales (429, 5xx, red). */
export class ProviderError extends Error {
  constructor(
    message: string,
    readonly provider: string,
    readonly status: number | null,
    readonly retryable: boolean,
  ) {
    super(message);
  }
}
