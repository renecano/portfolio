// Firma HMAC de las respuestas del asistente. El servidor no guarda conversaciones: el
// cliente reenvía el historial, y cada respuesta previa del asistente debe traer la firma
// que le dio el servidor. Así nadie puede inventar turnos del asistente para manipularlo.
import { createHmac, timingSafeEqual } from "node:crypto";

const payload = (sessionId: string, text: string) => `chat-history-v1\n${sessionId}\n${text}`;

export function signAssistantMessage(secret: string, sessionId: string, text: string): string {
  return createHmac("sha256", secret).update(payload(sessionId, text)).digest("base64url");
}

export function verifyAssistantMessage(secret: string, sessionId: string, text: string, signature: string): boolean {
  const expected = Buffer.from(signAssistantMessage(secret, sessionId, text));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
}
