import { CHAT_ENABLED, chatOffResponse } from "@/lib/chat-flag";
import { handleStatus } from "@/lib/ai/handlers";
import { getChatDeps } from "@/lib/ai/services";

// Estado del chat para la interfaz: texto, voz y transcripción disponibles en este momento.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(req: Request) {
  if (!CHAT_ENABLED) return chatOffResponse();
  return handleStatus(req, getChatDeps());
}
