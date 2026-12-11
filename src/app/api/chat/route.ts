import { CHAT_ENABLED, chatOffResponse } from "@/lib/chat-flag";
import { handleChat } from "@/lib/ai/handlers";
import { getChatDeps } from "@/lib/ai/services";

// Chat en streaming (SSE). Las llaves viven solo aquí, en el servidor.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export function POST(req: Request) {
  if (!CHAT_ENABLED) return chatOffResponse();
  return handleChat(req, getChatDeps());
}
