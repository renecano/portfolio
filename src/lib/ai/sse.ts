// Formato Server-Sent Events del stream del chat. El cliente lo lee con fetch (POST), no
// con EventSource. Eventos: delta, done y error.

export type ChatDone = {
  /** Texto final de la respuesta (puede venir recortado al largo máximo). */
  text: string;
  /** Firma que el cliente debe reenviar con esta respuesta en el historial. */
  signature: string;
  /** Mensajes que le quedan a la sesión. */
  remaining: number;
  /** Por qué terminó: completa, recortada por largo o interrumpida por el proveedor. */
  finish: "complete" | "truncated";
  /** Voz para esta respuesta: URL del audio o el motivo por el que no hay. */
  voice: { url: string } | { unavailable: VoiceUnavailableReason };
};

export type VoiceUnavailableReason = "not_configured" | "budget" | "no_shared_store" | "error";

export type ChatErrorCode =
  | "AI_NOT_CONFIGURED"
  | "BAD_REQUEST"
  | "FORBIDDEN"
  | "RATE_LIMITED"
  | "SESSION_LIMIT"
  | "DAILY_LIMIT"
  | "REFUSED"
  | "UPSTREAM_ERROR"
  | "EMPTY_RESPONSE";

export type ChatEvent =
  | { event: "delta"; data: { text: string } }
  | { event: "done"; data: ChatDone }
  | { event: "error"; data: { code: ChatErrorCode } };

export function encodeEvent(e: ChatEvent): string {
  return `event: ${e.event}\ndata: ${JSON.stringify(e.data)}\n\n`;
}

/** Parser incremental para el cliente: recibe trozos de texto y devuelve los eventos completos. */
export function createSseParser() {
  let buffer = "";
  return (chunk: string): ChatEvent[] => {
    buffer += chunk.replace(/\r\n/g, "\n");
    const out: ChatEvent[] = [];
    let idx: number;
    while ((idx = buffer.indexOf("\n\n")) !== -1) {
      const block = buffer.slice(0, idx);
      buffer = buffer.slice(idx + 2);
      let event = "message";
      const data: string[] = [];
      for (const line of block.split("\n")) {
        if (line.startsWith("event:")) event = line.slice(6).trim();
        else if (line.startsWith("data:")) data.push(line.slice(5).trimStart());
      }
      if (!data.length) continue;
      try {
        out.push({ event, data: JSON.parse(data.join("\n")) } as ChatEvent);
      } catch {
        // Bloque malformado: se ignora.
      }
    }
    return out;
  };
}
