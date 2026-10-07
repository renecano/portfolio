// Lógica de las rutas /api/chat/*. No depende de Next: recibe un Request y las dependencias
// (proveedores, almacén, límites), así los tests la ejercitan con mocks.
import { randomUUID } from "node:crypto";
import { errorResponse, clientIp, ipKey, isSameOrigin, NO_STORE, readLimitedText } from "./http";
import { llmCostUsd, llmWorstCaseUsd, estimateTokens, sttCostUsd, ttsCostUsd } from "./pricing";
import { buildSystemPrompt } from "./prompt";
import type { LLMStreamEvent } from "./providers/types";
import type { ChatDeps } from "./services";
import { getOrCreateSession, readSessionId, sessionCookie, SESSION_TTL_SECONDS, SPEECH_TTL_SECONDS } from "./session";
import { signAssistantMessage } from "./signing";
import { encodeEvent, type ChatDone, type ChatEvent, type VoiceUnavailableReason } from "./sse";
import { sanitizeText, validateChatRequest } from "./validate";

const MAX_BODY_BYTES = 64 * 1024;
const MAX_PLAYS = 2;

type SpeechRecord = { text: string; locale: "es" | "en"; sid: string; plays: number };

/**
 * Estado del chat para la interfaz. Responde 200 aunque no haya llaves (configured: false):
 * es una consulta de estado, no una llamada a un proveedor. Las rutas que sí usan llaves
 * responden 503 AI_NOT_CONFIGURED.
 */
export type StatusBody =
  | { configured: false; code: "AI_NOT_CONFIGURED" }
  | {
      configured: true;
      text: "available" | "daily_limit";
      voice: "available" | VoiceUnavailableReason;
      transcription: "server" | "browser";
      mock: boolean;
      limits: { maxInputChars: number; maxRecordingSeconds: number; maxMessagesPerSession: number; maxHistoryMessages: number };
    };

const isSecure = (req: Request) => new URL(req.url).protocol === "https:" || req.headers.get("x-forwarded-proto") === "https";

/** Por qué la voz (TTS y STT del servidor) no está disponible ahora, o null si sí lo está. */
export async function voiceBlocker(deps: ChatDeps, kind: "tts" | "stt"): Promise<VoiceUnavailableReason | null> {
  if (!(kind === "tts" ? deps.tts : deps.stt)) return "not_configured";
  // En producción el tope de gasto solo es confiable con un almacén compartido.
  if (deps.config.production && !deps.store.shared) return "no_shared_store";
  return (await deps.budget.voiceAvailable()) ? null : "budget";
}

function notConfigured(feature: "chat" | "voice" | "transcription") {
  return errorResponse(503, "AI_NOT_CONFIGURED", { feature });
}

// ---------------------------------------------------------------- GET /api/chat/status

export async function handleStatus(_req: Request, deps: ChatDeps): Promise<Response> {
  if (!deps.llm) return Response.json({ configured: false, code: "AI_NOT_CONFIGURED" } satisfies StatusBody, { headers: NO_STORE });
  const body: StatusBody = {
    configured: true,
    text: (await deps.budget.textAvailable()) ? "available" : "daily_limit",
    voice: (await voiceBlocker(deps, "tts")) ?? "available",
    transcription: (await voiceBlocker(deps, "stt")) ? "browser" : "server",
    mock: deps.config.mock,
    limits: {
      maxInputChars: deps.config.limits.maxInputChars,
      maxRecordingSeconds: deps.config.limits.maxRecordingSeconds,
      maxMessagesPerSession: deps.config.limits.maxMessagesPerSession,
      maxHistoryMessages: deps.config.limits.maxHistoryMessages,
    },
  };
  return Response.json(body, { headers: NO_STORE });
}

// ---------------------------------------------------------------- POST /api/chat

/** Recorta al largo máximo en el último espacio y agrega "…". */
export function truncateReply(text: string, max: number): string {
  const chars = [...text];
  if (chars.length <= max) return text;
  const cut = chars.slice(0, max - 1).join("");
  const space = cut.lastIndexOf(" ");
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).trimEnd()}…`;
}

export async function handleChat(req: Request, deps: ChatDeps): Promise<Response> {
  const { config, llm } = deps;
  if (!llm || !config.signingSecret) return notConfigured("chat");
  if (!isSameOrigin(req)) return errorResponse(403, "FORBIDDEN");
  if (!(req.headers.get("content-type") ?? "").includes("application/json")) return errorResponse(400, "BAD_REQUEST", { reason: "content_type" });

  const session = getOrCreateSession(req.headers.get("cookie"));
  const setCookie: HeadersInit = session.isNew ? { "set-cookie": sessionCookie(session.id, isSecure(req)) } : {};

  const limited = await deps.chatLimiter.check(ipKey(clientIp(req.headers), config.signingSecret));
  if (!limited.ok) return errorResponse(429, "RATE_LIMITED", { retryAfterSeconds: limited.retryAfterSeconds }, setCookie);

  const raw = await readLimitedText(req, MAX_BODY_BYTES);
  if (raw === null) return errorResponse(413, "PAYLOAD_TOO_LARGE", {}, setCookie);
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return errorResponse(400, "BAD_REQUEST", { reason: "json" }, setCookie);
  }
  const parsed = validateChatRequest(body, config.limits, { secret: config.signingSecret, sessionId: session.id });
  if (!parsed.ok) return errorResponse(400, "BAD_REQUEST", { reason: parsed.reason }, setCookie);
  const { locale, message, history } = parsed.value;

  const used = await deps.store.incrBy(`chat:session:${session.id}`, 1, SESSION_TTL_SECONDS);
  if (used > config.limits.maxMessagesPerSession) return errorResponse(429, "SESSION_LIMIT", {}, setCookie);
  const remaining = config.limits.maxMessagesPerSession - used;

  const system = buildSystemPrompt(locale);
  const messages = [...history.map((h) => ({ role: h.role, content: h.text })), { role: "user" as const, content: message }];
  const promptChars = system.length + messages.reduce((n, m) => n + m.content.length, 0);
  const reservation = await deps.budget.reserve(llmWorstCaseUsd(llm.model, estimateTokens(promptChars), config.limits.maxOutputTokens), "text");
  if (!reservation) return errorResponse(503, "DAILY_LIMIT", {}, setCookie);

  const upstream = new AbortController();
  req.signal.addEventListener("abort", () => upstream.abort(), { once: true });
  const iterator = llm.streamChat({ system, messages, maxOutputTokens: config.limits.maxOutputTokens, locale, signal: upstream.signal })[Symbol.asyncIterator]();

  // Se espera el primer evento antes de responder: si la llave es inválida o el proveedor
  // está caído, el visitante recibe un error HTTP claro en vez de un stream vacío.
  let first: IteratorResult<LLMStreamEvent>;
  try {
    first = await iterator.next();
  } catch (err) {
    await reservation.release();
    console.error("[chat] Falló el proveedor de texto:", err instanceof Error ? err.message : err);
    return errorResponse(502, "UPSTREAM_ERROR", {}, setCookie);
  }

  const max = config.limits.maxResponseChars;
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (e: ChatEvent) => controller.enqueue(encoder.encode(encodeEvent(e)));
      let text = "";
      let sentChars = 0;
      let truncated = false;
      let ended: Extract<LLMStreamEvent, { type: "end" }> | null = null;

      const onText = (chunk: string) => {
        text += chunk;
        if ([...text].length > max) {
          truncated = true;
          return false;
        }
        send({ event: "delta", data: { text: chunk } });
        sentChars += chunk.length;
        return true;
      };

      try {
        let step = first;
        while (!step.done) {
          const ev = step.value;
          if (ev.type === "text") {
            if (!onText(ev.text)) {
              upstream.abort();
              await iterator.return?.(undefined).catch(() => undefined);
              break;
            }
          } else {
            ended = ev;
          }
          step = await iterator.next();
        }
      } catch (err) {
        if (!upstream.signal.aborted) {
          console.error("[chat] El stream del proveedor se cortó:", err instanceof Error ? err.message : err);
          // Sin uso medido: se queda la reserva del peor caso (nunca se subestima el gasto).
          if (!sentChars) await reservation.release();
          send({ event: "error", data: { code: "UPSTREAM_ERROR" } });
          controller.close();
          return;
        }
      }

      if (ended) await reservation.settle(ended.usage.reduce((s, u) => s + llmCostUsd(u), 0));
      // Si se cortó por largo, el uso real no llega: se queda la reserva del peor caso.

      if (ended?.reason === "refusal") {
        send({ event: "error", data: { code: "REFUSED" } });
        controller.close();
        return;
      }

      const finalText = truncated || ended?.reason === "max_tokens" ? truncateReply(text.trim(), max) : text.trim();
      if (!finalText) {
        // El modelo terminó sin texto (el uso ya se cobró arriba): se avisa con un código propio.
        send({ event: "error", data: { code: "EMPTY_RESPONSE" } });
        controller.close();
        return;
      }

      let voice: ChatDone["voice"];
      const blocker = await voiceBlocker(deps, "tts");
      if (blocker) {
        voice = { unavailable: blocker };
      } else {
        const id = randomUUID();
        const record: SpeechRecord = { text: finalText, locale, sid: session.id, plays: 0 };
        await deps.store.setJson(`chat:tts:${id}`, record, SPEECH_TTL_SECONDS);
        voice = { url: `/api/chat/speech/${id}` };
      }

      send({
        event: "done",
        data: {
          text: finalText,
          signature: signAssistantMessage(config.signingSecret!, session.id, finalText),
          remaining,
          finish: truncated || ended?.reason === "max_tokens" ? "truncated" : "complete",
          voice,
        },
      });
      controller.close();
    },
    cancel() {
      upstream.abort();
    },
  });

  return new Response(stream, {
    headers: { ...NO_STORE, "content-type": "text/event-stream; charset=utf-8", "x-accel-buffering": "no", ...setCookie },
  });
}

// ---------------------------------------------------------------- GET /api/chat/speech/[id]

const SPEECH_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

export async function handleSpeech(req: Request, id: string, deps: ChatDeps): Promise<Response> {
  const { config, tts } = deps;
  if (!tts || !config.signingSecret) return notConfigured("voice");
  if (!SPEECH_ID.test(id)) return errorResponse(404, "NOT_FOUND");
  const sid = readSessionId(req.headers.get("cookie"));
  if (!sid) return errorResponse(403, "FORBIDDEN");

  const limited = await deps.voiceLimiter.check(ipKey(clientIp(req.headers), config.signingSecret));
  if (!limited.ok) return errorResponse(429, "RATE_LIMITED", { retryAfterSeconds: limited.retryAfterSeconds });

  const key = `chat:tts:${id}`;
  const record = await deps.store.getJson<SpeechRecord>(key);
  // Solo se lee en voz alta un texto que generó este servidor para esta misma sesión.
  if (!record || record.sid !== sid) return errorResponse(404, "NOT_FOUND");
  if (record.plays >= MAX_PLAYS) return errorResponse(429, "RATE_LIMITED", { reason: "plays" });

  const blocker = await voiceBlocker(deps, "tts");
  if (blocker) return errorResponse(503, "VOICE_UNAVAILABLE", { reason: blocker });
  const ttsConfig = config.tts;
  const cost = ttsConfig?.provider === "elevenlabs" ? ttsCostUsd([...record.text].length, ttsConfig.usdPer1kChars) : 0;
  const reservation = await deps.budget.reserve(cost, "voice");
  if (!reservation) return errorResponse(503, "VOICE_UNAVAILABLE", { reason: "budget" });

  await deps.store.setJson(key, { ...record, plays: record.plays + 1 }, SPEECH_TTL_SECONDS);
  try {
    const audio = await tts.synthesize({ text: record.text, locale: record.locale, signal: req.signal });
    // El costo por caracter ya es exacto: la reserva queda como gasto.
    await reservation.settle(cost);
    return new Response(audio.stream, { headers: { ...NO_STORE, "content-type": audio.contentType } });
  } catch (err) {
    await reservation.release();
    console.error("[chat] Falló la voz:", err instanceof Error ? err.message : err);
    return errorResponse(502, "UPSTREAM_ERROR");
  }
}

// ---------------------------------------------------------------- POST /api/chat/transcribe

export async function handleTranscribe(req: Request, deps: ChatDeps): Promise<Response> {
  const { config, stt } = deps;
  if (!stt || !config.signingSecret) return notConfigured("transcription");
  if (!isSameOrigin(req)) return errorResponse(403, "FORBIDDEN");
  // Dictar puede ser lo primero que hace el visitante: si aún no tiene sesión, se crea aquí.
  const session = getOrCreateSession(req.headers.get("cookie"));
  const setCookie: HeadersInit = session.isNew ? { "set-cookie": sessionCookie(session.id, isSecure(req)) } : {};

  const limited = await deps.voiceLimiter.check(ipKey(clientIp(req.headers), config.signingSecret));
  if (!limited.ok) return errorResponse(429, "RATE_LIMITED", { retryAfterSeconds: limited.retryAfterSeconds }, setCookie);

  const blocker = await voiceBlocker(deps, "stt");
  if (blocker) return errorResponse(503, "VOICE_UNAVAILABLE", { reason: blocker }, setCookie);

  const maxBytes = config.limits.maxAudioBytes;
  if (Number(req.headers.get("content-length") ?? "0") > maxBytes + 16_384) return errorResponse(413, "PAYLOAD_TOO_LARGE", {}, setCookie);
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return errorResponse(400, "BAD_REQUEST", { reason: "form" }, setCookie);
  }
  const audio = form.get("audio");
  const locale = form.get("locale") === "en" ? "en" : "es";
  if (!(audio instanceof Blob) || audio.size === 0) return errorResponse(400, "BAD_REQUEST", { reason: "audio" }, setCookie);
  if (audio.size > maxBytes) return errorResponse(413, "PAYLOAD_TOO_LARGE", {}, setCookie);
  if (audio.type && !/^(audio|video)\//.test(audio.type)) return errorResponse(400, "BAD_REQUEST", { reason: "audio_type" }, setCookie);

  const sttConfig = config.stt;
  const rate = sttConfig?.provider === "elevenlabs" ? sttConfig.usdPerHour : 0;
  const reservation = await deps.budget.reserve(sttCostUsd(config.limits.maxRecordingSeconds, rate), "voice");
  if (!reservation) return errorResponse(503, "VOICE_UNAVAILABLE", { reason: "budget" }, setCookie);

  try {
    const result = await stt.transcribe({ audio, locale, signal: req.signal });
    await reservation.settle(sttCostUsd(result.durationSeconds ?? config.limits.maxRecordingSeconds, rate));
    const text = [...sanitizeText(result.text)].slice(0, config.limits.maxInputChars).join("");
    return Response.json({ text, language: result.language }, { headers: { ...NO_STORE, ...setCookie } });
  } catch (err) {
    await reservation.release();
    console.error("[chat] Falló la transcripción:", err instanceof Error ? err.message : err);
    return errorResponse(502, "UPSTREAM_ERROR", {}, setCookie);
  }
}
