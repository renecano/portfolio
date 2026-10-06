import "server-only";
import { ProviderError, type STTProvider, type SpeechAudio, type TTSProvider, type Transcript } from "./types";

// API HTTP de ElevenLabs (docs: elevenlabs.io/docs/api-reference). Se llama desde el
// servidor con la llave en el encabezado xi-api-key; el navegador nunca la ve.
const BASE = "https://api.elevenlabs.io";
const TIMEOUT_MS = 20_000;

function withTimeout(signal: AbortSignal) {
  return AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]);
}

async function failure(res: Response, what: string): Promise<ProviderError> {
  let detail = "";
  try {
    const body = (await res.json()) as { detail?: { code?: string; message?: string } | unknown };
    const d = body.detail as { code?: string; message?: string } | undefined;
    detail = d?.code ?? d?.message ?? "";
  } catch {
    // Cuerpo vacío o no JSON.
  }
  // 401/402/403/404/422: llave, créditos, voz o parámetros; reintentar no sirve.
  const retryable = res.status === 429 || res.status >= 500;
  return new ProviderError(`ElevenLabs ${what}: ${res.status}${detail ? ` ${detail}` : ""}`, "elevenlabs", res.status, retryable);
}

export class ElevenLabsTTS implements TTSProvider {
  readonly id = "elevenlabs" as const;

  constructor(
    private apiKey: string,
    private voiceId: string,
    private model: string,
  ) {}

  async synthesize({ text, locale, signal }: { text: string; locale: "es" | "en"; signal: AbortSignal }): Promise<SpeechAudio> {
    const url = `${BASE}/v1/text-to-speech/${encodeURIComponent(this.voiceId)}/stream?output_format=mp3_44100_64`;
    let res: Response;
    try {
      res = await fetch(url, {
        method: "POST",
        headers: { "xi-api-key": this.apiKey, "content-type": "application/json", accept: "audio/mpeg" },
        body: JSON.stringify({ text, model_id: this.model, language_code: locale }),
        signal: withTimeout(signal),
      });
    } catch (err) {
      if (signal.aborted) throw err;
      throw new ProviderError(`ElevenLabs TTS: ${err instanceof Error ? err.message : err}`, "elevenlabs", null, true);
    }
    if (!res.ok || !res.body) throw await failure(res, "TTS");
    return { stream: res.body, contentType: res.headers.get("content-type")?.startsWith("audio/") ? res.headers.get("content-type")! : "audio/mpeg" };
  }
}

export class ElevenLabsSTT implements STTProvider {
  readonly id = "elevenlabs" as const;

  constructor(
    private apiKey: string,
    private model: string,
  ) {}

  async transcribe({ audio, locale, signal }: { audio: Blob; locale: "es" | "en"; signal: AbortSignal }): Promise<Transcript> {
    const form = new FormData();
    form.set("model_id", this.model);
    form.set("file", audio, "recording");
    // Sin language_code: el modelo detecta el idioma, porque el visitante puede hablar en cualquiera de los dos.
    form.set("timestamps_granularity", "word");
    let res: Response;
    try {
      res = await fetch(`${BASE}/v1/speech-to-text`, {
        method: "POST",
        headers: { "xi-api-key": this.apiKey },
        body: form,
        signal: withTimeout(signal),
      });
    } catch (err) {
      if (signal.aborted) throw err;
      throw new ProviderError(`ElevenLabs STT: ${err instanceof Error ? err.message : err}`, "elevenlabs", null, true);
    }
    if (!res.ok) throw await failure(res, "STT");
    const body = (await res.json()) as {
      text?: string;
      language_code?: string;
      audio_duration_secs?: number;
      words?: { end?: number }[];
    };
    const lastEnd = body.words?.reduce((m, w) => Math.max(m, typeof w.end === "number" ? w.end : 0), 0) || null;
    return {
      text: (body.text ?? "").trim(),
      language: body.language_code ?? locale,
      durationSeconds: body.audio_duration_secs ?? lastEnd,
    };
  }
}
