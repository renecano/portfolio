// Sesión del chat: un id aleatorio en una cookie HttpOnly de 24 h. Solo sirve para contar
// mensajes por sesión y firmar el historial; no guarda datos del visitante.
import { randomUUID } from "node:crypto";

export const SESSION_COOKIE = "chat_sid";
export const SESSION_TTL_SECONDS = 24 * 60 * 60;
/** Tiempo que se guarda el texto de una respuesta para leerla en voz alta. */
export const SPEECH_TTL_SECONDS = 15 * 60;
const SID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

export function readSessionId(cookieHeader: string | null): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === SESSION_COOKIE) {
      const value = v.join("=");
      return SID_RE.test(value) ? value : null;
    }
  }
  return null;
}

export function getOrCreateSession(cookieHeader: string | null): { id: string; isNew: boolean } {
  const id = readSessionId(cookieHeader);
  return id ? { id, isNew: false } : { id: randomUUID(), isNew: true };
}

export function sessionCookie(id: string, secure: boolean): string {
  return [
    `${SESSION_COOKIE}=${id}`,
    "Path=/api/chat",
    `Max-Age=${SESSION_TTL_SECONDS}`,
    "HttpOnly",
    "SameSite=Strict",
    ...(secure ? ["Secure"] : []),
  ].join("; ");
}
