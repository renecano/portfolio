import { handleTranscribe } from "@/lib/ai/handlers";
import { getChatDeps } from "@/lib/ai/services";

// Voz a texto con ElevenLabs. Si no está disponible, el navegador usa la Web Speech API.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

export function POST(req: Request) {
  return handleTranscribe(req, getChatDeps());
}
