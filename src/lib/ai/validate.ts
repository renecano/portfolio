// Validación del cuerpo de POST /api/chat. Todo lo que manda el navegador se trata como
// no confiable: largo, roles, alternancia y firmas de las respuestas previas del asistente.
import type { Limits } from "./config";
import { verifyAssistantMessage } from "./signing";

export type ChatLocale = "es" | "en";
export type HistoryItem = { role: "user" | "assistant"; text: string; signature?: string };
export type ChatRequest = { locale: ChatLocale; message: string; history: HistoryItem[] };

export type ValidationResult = { ok: true; value: ChatRequest } | { ok: false; reason: string };

/** Quita caracteres de control (salvo saltos de línea y tabuladores) y recorta espacios. */
export function sanitizeText(s: string): string {
  return s.normalize("NFC").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F​-‏‪-‮⁦-⁩]/g, "").trim();
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

export function validateChatRequest(
  body: unknown,
  limits: Pick<Limits, "maxInputChars" | "maxResponseChars" | "maxHistoryMessages">,
  verify: { secret: string; sessionId: string },
): ValidationResult {
  if (!isObj(body)) return { ok: false, reason: "body" };
  const locale = body.locale === "en" ? "en" : body.locale === "es" ? "es" : null;
  if (!locale) return { ok: false, reason: "locale" };
  if (typeof body.message !== "string") return { ok: false, reason: "message" };
  const message = sanitizeText(body.message);
  if (!message) return { ok: false, reason: "empty" };
  if ([...message].length > limits.maxInputChars) return { ok: false, reason: "too_long" };

  const rawHistory = body.history ?? [];
  if (!Array.isArray(rawHistory)) return { ok: false, reason: "history" };
  // El cliente manda como mucho el doble del contexto que se usa (el resto se ignora).
  if (rawHistory.length > Math.max(2, limits.maxHistoryMessages * 2)) return { ok: false, reason: "history_length" };

  const history: HistoryItem[] = [];
  for (const item of rawHistory) {
    if (!isObj(item) || typeof item.text !== "string") return { ok: false, reason: "history_item" };
    const text = sanitizeText(item.text);
    if (item.role === "user") {
      if (!text || [...text].length > limits.maxInputChars) return { ok: false, reason: "history_user" };
      history.push({ role: "user", text });
    } else if (item.role === "assistant") {
      if (typeof item.signature !== "string" || [...item.text].length > limits.maxResponseChars) return { ok: false, reason: "history_assistant" };
      // Se verifica el texto tal como lo firmó el servidor, sin normalizar.
      if (!verifyAssistantMessage(verify.secret, verify.sessionId, item.text, item.signature)) return { ok: false, reason: "signature" };
      history.push({ role: "assistant", text: item.text, signature: item.signature });
    } else {
      return { ok: false, reason: "history_role" };
    }
  }
  // Debe alternar empezando por el visitante, y el último turno previo debe ser del asistente.
  for (let i = 0; i < history.length; i++) {
    if (history[i].role !== (i % 2 === 0 ? "user" : "assistant")) return { ok: false, reason: "history_order" };
  }
  if (history.length % 2 !== 0) return { ok: false, reason: "history_order" };

  // Solo se reenvían los últimos turnos completos (pares visitante/asistente).
  const keep = limits.maxHistoryMessages - (limits.maxHistoryMessages % 2);
  return { ok: true, value: { locale, message, history: keep ? history.slice(-keep) : [] } };
}
