import { handleStatus } from "@/lib/ai/handlers";
import { getChatDeps } from "@/lib/ai/services";

// Estado del chat para la interfaz: texto, voz y transcripción disponibles en este momento.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(req: Request) {
  return handleStatus(req, getChatDeps());
}
