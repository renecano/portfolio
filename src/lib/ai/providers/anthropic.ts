import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import type { TokenUsage } from "../pricing";
import { ProviderError, type LLMProvider, type LLMStreamEvent, type LLMMessage } from "./types";

// Reintento del lado del servidor de Anthropic si el modelo declina por política: elige el
// modelo de respaldo según la categoría. Sin esto, una negativa de un clasificador corta la respuesta.
const FALLBACK_BETA = "server-side-fallback-2026-07-01";

export class AnthropicProvider implements LLMProvider {
  readonly id = "anthropic" as const;
  private client: Anthropic;

  constructor(
    apiKey: string,
    readonly model: string,
  ) {
    // Un reintento y 30 s: el visitante está esperando; mejor fallar rápido y mostrar el error.
    this.client = new Anthropic({ apiKey, maxRetries: 1, timeout: 30_000 });
  }

  async *streamChat({
    system,
    messages,
    maxOutputTokens,
    signal,
  }: {
    system: string;
    messages: LLMMessage[];
    maxOutputTokens: number;
    locale: "es" | "en";
    signal: AbortSignal;
  }): AsyncIterable<LLMStreamEvent> {
    try {
      const stream = this.client.beta.messages.stream(
        {
          model: this.model,
          max_tokens: maxOutputTokens,
          betas: [FALLBACK_BETA],
          fallbacks: "default",
          // Chat breve: poco razonamiento interno, respuesta rápida y barata.
          output_config: { effort: "low" },
          // Base de conocimiento estable en caché; los mensajes van después del punto de caché.
          system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
          messages: messages.map((m) => ({ role: m.role, content: m.content })),
        },
        { signal },
      );

      for await (const event of stream) {
        if (event.type === "content_block_delta" && event.delta.type === "text_delta" && event.delta.text) {
          yield { type: "text", text: event.delta.text };
        }
      }

      const final = await stream.finalMessage();
      const reason = final.stop_reason === "refusal" ? "refusal" : final.stop_reason === "max_tokens" ? "max_tokens" : "complete";
      yield { type: "end", reason, usage: usageOf(final) };
    } catch (err) {
      if (signal.aborted) throw err;
      throw toProviderError(err);
    }
  }
}

/** Uso por intento: con fallbacks, `usage.iterations` trae cada modelo que corrió. */
export function usageOf(message: Anthropic.Beta.BetaMessage): TokenUsage[] {
  const its = message.usage.iterations ?? [];
  const perAttempt = its.filter((i) => i.type === "message" || i.type === "fallback_message");
  if (perAttempt.length) {
    return perAttempt.map((i) => ({
      model: ("model" in i && i.model) || message.model,
      inputTokens: i.input_tokens,
      outputTokens: i.output_tokens,
      cacheWriteTokens: i.cache_creation_input_tokens ?? 0,
      cacheReadTokens: i.cache_read_input_tokens ?? 0,
    }));
  }
  return [
    {
      model: message.model,
      inputTokens: message.usage.input_tokens,
      outputTokens: message.usage.output_tokens,
      cacheWriteTokens: message.usage.cache_creation_input_tokens ?? 0,
      cacheReadTokens: message.usage.cache_read_input_tokens ?? 0,
    },
  ];
}

function toProviderError(err: unknown): ProviderError {
  if (err instanceof Anthropic.AuthenticationError || err instanceof Anthropic.PermissionDeniedError) {
    return new ProviderError("Anthropic rechazó la llave", "anthropic", err.status, false);
  }
  if (err instanceof Anthropic.BadRequestError || err instanceof Anthropic.NotFoundError) {
    return new ProviderError(`Petición inválida a Anthropic: ${err.message}`, "anthropic", err.status, false);
  }
  if (err instanceof Anthropic.RateLimitError) return new ProviderError("Anthropic: límite de peticiones", "anthropic", 429, true);
  if (err instanceof Anthropic.APIConnectionError) return new ProviderError("Anthropic: sin conexión", "anthropic", null, true);
  if (err instanceof Anthropic.APIError) return new ProviderError(`Anthropic: ${err.message}`, "anthropic", err.status ?? null, true);
  return new ProviderError(err instanceof Error ? err.message : String(err), "anthropic", null, true);
}
