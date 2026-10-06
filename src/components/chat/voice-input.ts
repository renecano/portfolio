// Entrada por voz del chat (solo navegador). Se carga bajo demanda al pulsar el micrófono:
// grabación con MediaRecorder para transcribir en el servidor (ElevenLabs) y, como respaldo,
// la Web Speech API del navegador.

export type Recorder = { stop(): void; result: Promise<Blob> };

export function canRecord(): boolean {
  return typeof window !== "undefined" && typeof window.MediaRecorder !== "undefined" && !!navigator.mediaDevices?.getUserMedia;
}

const PREFERRED_TYPES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];

/** Graba hasta `maxSeconds`. `onTick` recibe los segundos transcurridos. Lanza si se niega el permiso. */
export async function startRecording(maxSeconds: number, onTick: (seconds: number) => void): Promise<Recorder> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  const mimeType = PREFERRED_TYPES.find((t) => MediaRecorder.isTypeSupported(t));
  const rec = new MediaRecorder(stream, { ...(mimeType ? { mimeType } : {}), audioBitsPerSecond: 32_000 });
  const chunks: Blob[] = [];
  const started = Date.now();
  let timer: ReturnType<typeof setInterval> | null = null;

  const result = new Promise<Blob>((resolve, reject) => {
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    rec.onstop = () => {
      if (timer) clearInterval(timer);
      stream.getTracks().forEach((t) => t.stop());
      resolve(new Blob(chunks, { type: rec.mimeType || mimeType || "audio/webm" }));
    };
    rec.onerror = () => {
      if (timer) clearInterval(timer);
      stream.getTracks().forEach((t) => t.stop());
      reject(new Error("recorder"));
    };
  });

  const stop = () => {
    if (rec.state !== "inactive") rec.stop();
  };
  timer = setInterval(() => {
    const s = Math.floor((Date.now() - started) / 1000);
    onTick(s);
    if (s >= maxSeconds) stop();
  }, 250);
  rec.start(1000);
  return { stop, result };
}

type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function recognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: SpeechRecognitionCtor; webkitSpeechRecognition?: SpeechRecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export const canRecognize = () => recognitionCtor() !== null;

export type Recognition = { stop(): void; result: Promise<string> };

/** Reconocimiento de voz del navegador. Resuelve con el texto final (vacío si no se oyó nada). */
export function startRecognition(locale: "es" | "en", maxSeconds: number): Recognition {
  const Ctor = recognitionCtor();
  if (!Ctor) throw new Error("unsupported");
  const r = new Ctor();
  r.lang = locale === "es" ? "es-MX" : "en-US";
  r.interimResults = false;
  r.continuous = false;
  r.maxAlternatives = 1;
  let text = "";
  const result = new Promise<string>((resolve, reject) => {
    r.onresult = (e) => {
      text = Array.from(e.results)
        .map((res) => res[0]?.transcript ?? "")
        .join(" ")
        .trim();
    };
    r.onerror = (e) => (e.error === "no-speech" || e.error === "aborted" ? resolve(text) : reject(new Error(e.error)));
    r.onend = () => resolve(text);
  });
  const timeout = setTimeout(() => r.stop(), maxSeconds * 1000);
  void result.finally(() => clearTimeout(timeout)).catch(() => undefined);
  r.start();
  return { stop: () => r.stop(), result };
}
