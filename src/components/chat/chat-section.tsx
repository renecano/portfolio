import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { readLimits } from "@/lib/ai/config";
import type { VoiceUnavailableReason } from "@/lib/ai/sse";
import { localizedPath } from "@/lib/site";
import { ChatIsland } from "./chat-island";
import type { ChatLabels } from "./chat-panel";

const VOICE_REASONS: VoiceUnavailableReason[] = ["not_configured", "budget", "no_shared_store", "error"];
const ERROR_CODES = ["AI_NOT_CONFIGURED", "BAD_REQUEST", "FORBIDDEN", "RATE_LIMITED", "SESSION_LIMIT", "DAILY_LIMIT", "REFUSED", "UPSTREAM_ERROR", "EMPTY_RESPONSE", "NETWORK"] as const;

/** Sección "Habla con René": encabezado y aviso de transparencia del servidor, panel interactivo del cliente. */
export async function ChatSection({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "chat" });
  const max = readLimits(process.env).maxMessagesPerSession;

  const labels: ChatLabels = {
    comingSoon: t("comingSoon"),
    comingSoonBody: t("comingSoonBody"),
    loading: t("loading"),
    statusError: t("statusError"),
    logLabel: t("logLabel"),
    you: t("you"),
    assistant: t("assistant"),
    empty: t("empty"),
    suggestionsLabel: t("suggestionsLabel"),
    suggestions: t.raw("suggestions") as string[],
    inputLabel: t("inputLabel"),
    placeholder: t("placeholder"),
    counter: t.raw("counter") as string,
    send: t("send"),
    stop: t("stop"),
    newChat: t("newChat"),
    thinking: t("thinking"),
    truncated: t("truncated"),
    remaining: Array.from({ length: max + 1 }, (_, count) => t("remaining", { count })),
    voiceToggle: t("voiceToggle"),
    play: t("play"),
    playLabel: t("playLabel"),
    stopAudio: t("stopAudio"),
    voiceUnavailable: Object.fromEntries(VOICE_REASONS.map((r) => [r, t(`voiceUnavailable.${r}`)])) as ChatLabels["voiceUnavailable"],
    mic: t("mic"),
    micLabel: t("micLabel"),
    micStop: t("micStop"),
    micStopLabel: t("micStopLabel"),
    recording: t.raw("recording") as string,
    listening: t("listening"),
    transcribing: t("transcribing"),
    browserStt: t("browserStt"),
    micDenied: t("micDenied"),
    micError: t("micError"),
    errors: Object.fromEntries(ERROR_CODES.map((c) => [c, t.raw(`errors.${c}`) as string])) as ChatLabels["errors"],
    mockNotice: t("mockNotice"),
  };

  return (
    <section aria-labelledby="chat" className="mx-auto max-w-[1200px] scroll-mt-24 px-5 py-10 sm:px-8">
      <div className="grid gap-8 rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-2.5 py-0.5 text-[13px] font-semibold text-accent-text">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
            {t("disclosure")}
          </p>
          <h2 id="chat" className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
            {t("title")}
          </h2>
          <p className="mt-2 max-w-[48ch] text-muted">{t("intro")}</p>
          <p className="mt-4 max-w-[48ch] border-l-2 border-accent pl-3 text-sm text-muted">{t("disclosureBody")}</p>
          <a
            href={localizedPath(locale, { pathname: "/how-the-chat-works", params: {} })}
            className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-accent-text"
          >
            {t("howItWorks")}
            <span aria-hidden="true">→</span>
          </a>
        </div>
        <div className="min-w-0">
          <ChatIsland locale={locale} labels={labels} />
        </div>
      </div>
    </section>
  );
}
