import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { DEFAULT_MODEL, DEFAULT_STT_MODEL, DEFAULT_TTS_MODEL, readAiConfig } from "./config";
import { SESSION_TTL_SECONDS, SPEECH_TTL_SECONDS } from "./session";

// Datos públicos del chat para la página "Cómo funciona": modelos y límites tal como están
// configurados en el despliegue (se leen en el build; no incluyen ninguna llave).

const REPO = "https://github.com/renecano/portfolio";

const MODEL_NAMES: Record<string, string> = {
  "claude-fable-5-1": "Claude Fable 5.1",
  "claude-opus-5-5": "Claude Opus 5.5",
  "claude-opus-5": "Claude Opus 5",
  "claude-opus-4-8": "Claude Opus 4.8",
  "claude-sonnet-5-5": "Claude Sonnet 5.5",
  "claude-sonnet-5": "Claude Sonnet 5",
  "claude-haiku-4-5": "Claude Haiku 4.5",
};

export function chatPageValues(locale: "es" | "en"): Record<string, string> {
  const c = readAiConfig(process.env);
  const model = c.llm?.provider === "anthropic" ? c.llm.model : DEFAULT_MODEL;
  const ttsModel = c.tts?.provider === "elevenlabs" ? c.tts.model : DEFAULT_TTS_MODEL;
  const sttModel = c.stt?.provider === "elevenlabs" ? c.stt.model : DEFAULT_STT_MODEL;
  const nf = new Intl.NumberFormat(locale === "es" ? "es-MX" : "en-US", { maximumFractionDigits: 2 });
  const l = c.limits;
  return {
    model: MODEL_NAMES[model] ?? model,
    ttsModel,
    sttModel,
    knowledgeUrl: `${REPO}/blob/main/content/generated/knowledge.${locale}.md`,
    apiUrl: `${REPO}/tree/main/src/app/api/chat`,
    libUrl: `${REPO}/tree/main/src/lib/ai`,
    sessionHours: nf.format(SESSION_TTL_SECONDS / 3600),
    speechMinutes: nf.format(SPEECH_TTL_SECONDS / 60),
    maxInputChars: nf.format(l.maxInputChars),
    maxMessagesPerSession: nf.format(l.maxMessagesPerSession),
    ratePerMinute: nf.format(l.ratePerMinute),
    ratePerDay: nf.format(l.ratePerDay),
    maxResponseChars: nf.format(l.maxResponseChars),
    maxRecordingSeconds: nf.format(l.maxRecordingSeconds),
    dailyBudgetUsd: nf.format(l.dailyBudgetUsd),
    dailyHardLimitUsd: nf.format(l.dailyHardLimitUsd),
  };
}

/** Lee content/pages/<name>.<locale>.md y sustituye los {marcadores}. Falla si alguno no existe. */
export function loadChatPage(locale: "es" | "en") {
  const raw = readFileSync(join(process.cwd(), "content", "pages", `how-the-chat-works.${locale}.md`), "utf8").replace(/\r\n/g, "\n");
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error("how-the-chat-works sin frontmatter");
  const meta = Object.fromEntries(
    m[1].split("\n").map((line) => {
      const i = line.indexOf(":");
      return [line.slice(0, i).trim(), JSON.parse(line.slice(i + 1).trim()) as string];
    }),
  ) as { title: string; description: string };
  const values = chatPageValues(locale);
  const body = m[2].replace(/\{(\w+)\}/g, (_, k: string) => {
    if (!(k in values)) throw new Error(`Marcador desconocido en how-the-chat-works.${locale}.md: {${k}}`);
    return values[k];
  });
  return { ...meta, body };
}
