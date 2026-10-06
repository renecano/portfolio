import { handleSpeech } from "@/lib/ai/handlers";
import { getChatDeps } from "@/lib/ai/services";

// Audio en streaming (ElevenLabs) de una respuesta que generó este servidor.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return handleSpeech(req, id, getChatDeps());
}
