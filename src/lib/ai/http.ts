// Utilidades HTTP de las rutas del chat: respuestas de error con código estable,
// IP del visitante (solo su hash) y verificación de origen.
import { createHash } from "node:crypto";
import type { ChatErrorCode } from "./sse";

export type ApiErrorCode = ChatErrorCode | "VOICE_UNAVAILABLE" | "NOT_FOUND" | "PAYLOAD_TOO_LARGE";

export const NO_STORE = { "cache-control": "no-store", "x-robots-tag": "noindex" } as const;

export function errorResponse(status: number, code: ApiErrorCode, extra: Record<string, unknown> = {}, headers: HeadersInit = {}) {
  const h = new Headers({ ...NO_STORE, "content-type": "application/json; charset=utf-8" });
  for (const [k, v] of new Headers(headers)) h.set(k, v);
  if (typeof extra.retryAfterSeconds === "number") h.set("retry-after", String(extra.retryAfterSeconds));
  return new Response(JSON.stringify({ error: { code, ...extra } }), { status, headers: h });
}

/** IP del visitante según los encabezados del proxy (Vercel pone x-real-ip y x-forwarded-for). */
export function clientIp(headers: Headers): string {
  return headers.get("x-real-ip")?.trim() || headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

/** Hash de la IP: los contadores nunca guardan la IP en claro. */
export function ipKey(ip: string, secret: string): string {
  return createHash("sha256").update(`chat-ip-v1\n${secret}\n${ip}`).digest("base64url").slice(0, 32);
}

/**
 * Solo se aceptan peticiones del mismo sitio. Los navegadores mandan Sec-Fetch-Site y Origin
 * en los POST; si vienen de otro sitio se rechazan (evita que otra página gaste el presupuesto).
 */
export function isSameOrigin(req: Request): boolean {
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") return false;
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? new URL(req.url).host;
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Lee el cuerpo como texto sin pasar de `maxBytes` (null si se pasa). */
export async function readLimitedText(req: Request, maxBytes: number): Promise<string | null> {
  const declared = Number(req.headers.get("content-length") ?? "0");
  if (declared > maxBytes) return null;
  if (!req.body) return "";
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  return new TextDecoder().decode(Buffer.concat(chunks));
}
