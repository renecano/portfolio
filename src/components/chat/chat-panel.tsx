"use client";

import { useCallback, useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import type { StatusBody } from "@/lib/ai/handlers";
import { CHAT } from "./chat-styles";
import { createSseParser, type ChatDone, type ChatErrorCode, type VoiceUnavailableReason } from "@/lib/ai/sse";

export type ChatLabels = {
  comingSoon: string;
  comingSoonBody: string;
  loading: string;
  statusError: string;
  logLabel: string;
  you: string;
  assistant: string;
  empty: string;
  suggestionsLabel: string;
  suggestions: string[];
  inputLabel: string;
  placeholder: string;
  /** Plantilla con {count} y {max}. */
  counter: string;
  send: string;
  stop: string;
  newChat: string;
  thinking: string;
  truncated: string;
  /** remaining[n] = texto para n mensajes restantes (plurales resueltos en el servidor). */
  remaining: string[];
  voiceToggle: string;
  play: string;
  playLabel: string;
  stopAudio: string;
  voiceUnavailable: Record<VoiceUnavailableReason, string>;
  mic: string;
  micLabel: string;
  micStop: string;
  micStopLabel: string;
  /** Plantilla con {seconds} y {max}. */
  recording: string;
  listening: string;
  transcribing: string;
  browserStt: string;
  micDenied: string;
  micError: string;
  /** Mensajes por código de error; RATE_LIMITED lleva {seconds}. */
  errors: Record<ChatErrorCode | "NETWORK", string>;
  mockNotice: string;
};

type Msg = {
  id: string;
  role: "user" | "assistant";
  text: string;
  signature?: string;
  streaming?: boolean;
  truncated?: boolean;
  audioUrl?: string;
  error?: string;
};

type MsgPatch = { [K in keyof Msg]?: Msg[K] };

type ReadyStatus = Extract<StatusBody, { configured: true }>;
type Status = { kind: "loading" } | { kind: "coming_soon" } | { kind: "error" } | { kind: "ready"; data: ReadyStatus };
type Mic = { kind: "idle" } | { kind: "recording"; seconds: number; stop: () => void } | { kind: "listening"; stop: () => void } | { kind: "transcribing" };

const fill = (template: string, values: Record<string, string | number>) => template.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k] ?? ""));
const newId = () => Math.random().toString(36).slice(2);

/** Convierte en links las rutas del sitio (/es/…, /en/…) y las URLs https; el resto es texto. */
function linkify(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(https:\/\/[^\s)]+|\/(?:es|en)(?:\/[\w\-#]+)+)/g;
  let last = 0;
  for (const m of text.matchAll(re)) {
    const raw = m[0].replace(/[.,;:!?]+$/, "");
    const start = m.index ?? 0;
    out.push(text.slice(last, start));
    const external = raw.startsWith("https://");
    out.push(
      <a key={start} href={raw} {...(external ? { target: "_blank", rel: "noopener noreferrer nofollow" } : {})} className="break-words text-accent-text">
        {raw}
      </a>,
    );
    last = start + raw.length;
  }
  out.push(text.slice(last));
  return out;
}

export function ChatPanel({ locale, labels }: { locale: "es" | "en"; labels: ChatLabels }) {
  const [status, setStatus] = useState<Status>({ kind: "loading" });
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [voiceOn, setVoiceOn] = useState(false);
  const [voiceBlocked, setVoiceBlocked] = useState<VoiceUnavailableReason | null>(null);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [sessionOver, setSessionOver] = useState(false);
  const [mic, setMic] = useState<Mic>({ kind: "idle" });
  const [playing, setPlaying] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const logRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const ids = { input: useId(), counter: useId(), notice: useId() };

  // El panel se carga cuando la sección se acerca a la pantalla; ahí se consulta el estado.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/chat/status", { cache: "no-store" });
        if (!res.ok) throw new Error(String(res.status));
        const data = (await res.json()) as StatusBody;
        if (cancelled) return;
        if (!data.configured) return setStatus({ kind: "coming_soon" });
        setStatus({ kind: "ready", data });
        if (data.voice !== "available") setVoiceBlocked(data.voice);
      } catch {
        if (!cancelled) setStatus({ kind: "error" });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const update = (id: string, patch: MsgPatch | ((m: Msg) => MsgPatch)) =>
    setMessages((ms) => ms.map((m) => (m.id === id ? { ...m, ...(typeof patch === "function" ? patch(m) : patch) } : m)));

  const stopAudio = useCallback(() => {
    audioRef.current?.pause();
    audioRef.current = null;
    setPlaying(null);
  }, []);

  const play = useCallback(
    (msg: Pick<Msg, "id" | "audioUrl">) => {
      if (!msg.audioUrl) return;
      stopAudio();
      const audio = new Audio(msg.audioUrl);
      audioRef.current = audio;
      setPlaying(msg.id);
      audio.onended = () => setPlaying((p) => (p === msg.id ? null : p));
      audio.onerror = () => {
        setPlaying(null);
        setNotice(labels.voiceUnavailable.error);
      };
      audio.play().catch(() => setPlaying(null));
    },
    [labels.voiceUnavailable.error, stopAudio],
  );

  const ready = status.kind === "ready" ? status.data : null;
  const textBlocked = ready?.text === "daily_limit";
  const maxChars = ready?.limits.maxInputChars ?? 500;
  const disabled = !ready || textBlocked || sessionOver;

  async function send(raw: string) {
    const text = raw.trim();
    if (!text || busy || disabled) return;
    setNotice(null);
    stopAudio();

    // Historial: solo pares completos (pregunta + respuesta firmada por el servidor).
    const pairs: { role: "user" | "assistant"; text: string; signature?: string }[] = [];
    for (let i = 0; i < messages.length - 1; i++) {
      const q = messages[i];
      const a = messages[i + 1];
      if (q.role === "user" && a.role === "assistant" && a.signature && !a.error) {
        pairs.push({ role: "user", text: q.text }, { role: "assistant", text: a.text, signature: a.signature });
        i++;
      }
    }
    const keep = ready?.limits.maxHistoryMessages ?? 10;
    const history = keep ? pairs.slice(-(keep - (keep % 2))) : [];

    const userMsg: Msg = { id: newId(), role: "user", text };
    const reply: Msg = { id: newId(), role: "assistant", text: "", streaming: true };
    setMessages((ms) => [...ms, userMsg, reply]);
    setInput("");
    setBusy(true);
    const controller = new AbortController();
    abortRef.current = controller;

    const fail = (code: ChatErrorCode | "NETWORK", seconds?: number) => {
      update(reply.id, { streaming: false, text: "", error: fill(labels.errors[code], { seconds: seconds ?? "" }) });
      if (code === "SESSION_LIMIT") setSessionOver(true);
      if (code === "DAILY_LIMIT") setStatus((s) => (s.kind === "ready" ? { kind: "ready", data: { ...s.data, text: "daily_limit" } } : s));
    };

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ locale, message: text, history }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) {
        const body = (await res.json().catch(() => null)) as { error?: { code?: ChatErrorCode; retryAfterSeconds?: number } } | null;
        const code = body?.error?.code && body.error.code in labels.errors ? body.error.code : "UPSTREAM_ERROR";
        if (code === "AI_NOT_CONFIGURED") setStatus({ kind: "coming_soon" });
        fail(code, body?.error?.retryAfterSeconds);
        return;
      }
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      const parse = createSseParser();
      let done: ChatDone | null = null;
      for (;;) {
        const { value, done: end } = await reader.read();
        if (end) break;
        for (const ev of parse(value)) {
          if (ev.event === "delta") update(reply.id, (m) => ({ text: m.text + ev.data.text }));
          else if (ev.event === "done") done = ev.data;
          else if (ev.event === "error") {
            fail(ev.data.code);
            return;
          }
        }
      }
      if (!done) return fail("NETWORK");
      const final = done;
      const audioUrl = "url" in final.voice ? final.voice.url : undefined;
      update(reply.id, { text: final.text, signature: final.signature, streaming: false, truncated: final.finish === "truncated", audioUrl });
      setRemaining(final.remaining);
      if (final.remaining <= 0) setSessionOver(true);
      if ("unavailable" in final.voice) setVoiceBlocked(final.voice.unavailable);
      else if (voiceOn) play({ id: reply.id, audioUrl });
    } catch {
      if (controller.signal.aborted) update(reply.id, (m) => ({ streaming: false, error: m.text ? undefined : labels.errors.NETWORK }));
      else fail("NETWORK");
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void send(input);
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void send(input);
    }
  }

  async function onMic() {
    if (mic.kind === "recording" || mic.kind === "listening") return mic.stop();
    if (!ready || disabled) return;
    setNotice(null);
    const voice = await import("./voice-input");
    const max = ready.limits.maxRecordingSeconds;

    const browserFallback = async (announce: boolean) => {
      if (!voice.canRecognize()) {
        setMic({ kind: "idle" });
        setNotice(labels.micError);
        return;
      }
      if (announce) setNotice(labels.browserStt);
      try {
        const rec = voice.startRecognition(locale, max);
        setMic({ kind: "listening", stop: rec.stop });
        const text = await rec.result;
        if (text) setInput((v) => (v ? `${v} ${text}` : text).slice(0, maxChars));
      } catch (err) {
        setNotice(err instanceof Error && err.message === "not-allowed" ? labels.micDenied : labels.micError);
      } finally {
        setMic({ kind: "idle" });
        inputRef.current?.focus();
      }
    };

    if (ready.transcription !== "server" || !voice.canRecord()) return browserFallback(ready.transcription !== "server");

    let recorder;
    try {
      recorder = await voice.startRecording(max, (seconds) => setMic((m) => (m.kind === "recording" ? { ...m, seconds } : m)));
    } catch {
      setNotice(labels.micDenied);
      return;
    }
    setMic({ kind: "recording", seconds: 0, stop: recorder.stop });
    let blob: Blob;
    try {
      blob = await recorder.result;
    } catch {
      setMic({ kind: "idle" });
      setNotice(labels.micError);
      return;
    }
    setMic({ kind: "transcribing" });
    try {
      const form = new FormData();
      form.set("audio", blob, "recording");
      form.set("locale", locale);
      const res = await fetch("/api/chat/transcribe", { method: "POST", body: form });
      if (!res.ok) {
        // Sin STT del servidor (límite, presupuesto o falla): se usa el del navegador.
        setMic({ kind: "idle" });
        return browserFallback(true);
      }
      const { text } = (await res.json()) as { text: string };
      if (text) setInput((v) => (v ? `${v} ${text}` : text).slice(0, maxChars));
      setMic({ kind: "idle" });
      inputRef.current?.focus();
    } catch {
      setMic({ kind: "idle" });
      setNotice(labels.micError);
    }
  }

  function reset() {
    abortRef.current?.abort();
    stopAudio();
    setMessages([]);
    setNotice(null);
    inputRef.current?.focus();
  }

  // ---------------------------------------------------------------- vista

  const micAvailable = !!ready;
  const voiceToggleDisabled = !!voiceBlocked || !ready;

  return (
    <div className={CHAT.root}>
      {ready?.mock ? <p className="rounded-lg border border-line bg-subtle px-3 py-2 text-[13px] text-muted">{labels.mockNotice}</p> : null}

      <div
        ref={logRef}
        role="log"
        aria-label={labels.logLabel}
        aria-live="polite"
        tabIndex={0}
        className={CHAT.log}
      >
        {status.kind === "loading" ? <p className={CHAT.centered}>{labels.loading}</p> : null}
        {status.kind === "coming_soon" ? (
          <div className="m-auto flex max-w-[46ch] flex-col items-center gap-3 text-center">
            <p className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[13px] font-semibold text-accent-text">{labels.comingSoon}</p>
            <p className="text-sm text-muted">{labels.comingSoonBody}</p>
          </div>
        ) : null}
        {status.kind === "error" ? <p className="m-auto max-w-[44ch] text-center text-sm text-muted">{labels.statusError}</p> : null}
        {ready && !messages.length ? (
          <div className="m-auto flex max-w-[52ch] flex-col items-center gap-3 text-center">
            <p className="text-sm text-muted">{labels.empty}</p>
            <ul aria-label={labels.suggestionsLabel} className="flex flex-wrap justify-center gap-2">
              {labels.suggestions.map((s) => (
                <li key={s}>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => void send(s)}
                    className="min-h-11 rounded-lg border border-line bg-surface px-3.5 text-left text-sm font-medium hover:border-ink/40 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {s}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {messages.map((m) => (
          <div key={m.id} className={`flex max-w-[88%] flex-col gap-1 ${m.role === "user" ? "self-end items-end" : "self-start items-start"}`} aria-busy={m.streaming || undefined}>
            <span className="text-xs font-medium text-muted">{m.role === "user" ? labels.you : labels.assistant}</span>
            <div
              className={`rounded-xl px-3.5 py-2.5 text-[15px] leading-relaxed whitespace-pre-wrap break-words ${
                m.role === "user" ? "bg-accent text-on-accent" : m.error ? "border border-line bg-subtle text-muted" : "border border-line bg-surface"
              }`}
            >
              {m.error ? m.error : m.text ? linkify(m.text) : m.streaming ? <span className="text-muted">{labels.thinking}</span> : null}
            </div>
            {m.role === "assistant" && (m.truncated || m.audioUrl) && !m.streaming ? (
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                {m.truncated ? <span>{labels.truncated}</span> : null}
                {m.audioUrl ? (
                  <button
                    type="button"
                    onClick={() => (playing === m.id ? stopAudio() : play(m))}
                    aria-label={playing === m.id ? labels.stopAudio : labels.playLabel}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 font-medium text-accent-text hover:bg-accent-soft"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      {playing === m.id ? <rect x="6" y="6" width="12" height="12" rx="1" /> : <path d="M11 5 6 9H2v6h4l5 4V5zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" />}
                    </svg>
                    {playing === m.id ? labels.stopAudio : labels.play}
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        ))}
      </div>

      <form onSubmit={onSubmit} className={CHAT.form}>
        <label htmlFor={ids.input} className="sr-only">
          {labels.inputLabel}
        </label>
        <div className={CHAT.box}>
          <textarea
            ref={inputRef}
            id={ids.input}
            value={input}
            onChange={(e) => setInput(e.target.value.slice(0, maxChars))}
            onKeyDown={onKeyDown}
            rows={2}
            maxLength={maxChars}
            disabled={disabled}
            placeholder={labels.placeholder}
            aria-describedby={`${ids.counter} ${ids.notice}`}
            className={CHAT.textarea}
          />
          <div className={CHAT.actions}>
            {micAvailable ? (
              <button
                type="button"
                onClick={() => void onMic()}
                disabled={disabled || busy || mic.kind === "transcribing"}
                aria-label={mic.kind === "recording" || mic.kind === "listening" ? labels.micStopLabel : labels.micLabel}
                aria-pressed={mic.kind === "recording" || mic.kind === "listening"}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-line bg-surface px-3.5 text-sm font-semibold hover:border-ink/40 disabled:cursor-not-allowed disabled:opacity-60 aria-pressed:border-accent aria-pressed:text-accent-text"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="9" y="2" width="6" height="12" rx="3" />
                  <path d="M5 10a7 7 0 0 0 14 0M12 17v5" />
                </svg>
                {mic.kind === "recording" || mic.kind === "listening" ? labels.micStop : labels.mic}
              </button>
            ) : null}
            {busy ? (
              <button
                type="button"
                onClick={() => abortRef.current?.abort()}
                className="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface px-4 text-sm font-semibold hover:border-ink/40"
              >
                {labels.stop}
              </button>
            ) : (
              <button
                type="submit"
                disabled={disabled || !input.trim()}
                className={CHAT.send}
              >
                {labels.send}
              </button>
            )}
          </div>
        </div>

        <div className={CHAT.footer}>
          <label className={`${CHAT.toggle} ${voiceToggleDisabled ? "cursor-not-allowed opacity-70" : "cursor-pointer"}`}>
            <input
              type="checkbox"
              role="switch"
              checked={voiceOn && !voiceBlocked}
              disabled={voiceToggleDisabled}
              onChange={(e) => {
                setVoiceOn(e.target.checked);
                if (!e.target.checked) stopAudio();
              }}
              className={CHAT.checkbox}
            />
            {labels.voiceToggle}
          </label>
          <div className="flex items-center gap-3">
            <span id={ids.counter}>{fill(labels.counter, { count: [...input].length, max: maxChars })}</span>
            {messages.length ? (
              <button type="button" onClick={reset} className="min-h-11 rounded-md px-2 font-medium text-accent-text hover:bg-accent-soft">
                {labels.newChat}
              </button>
            ) : null}
          </div>
        </div>

        <p id={ids.notice} role="status" className={CHAT.notice}>
          {mic.kind === "recording"
            ? fill(labels.recording, { seconds: mic.seconds, max: ready?.limits.maxRecordingSeconds ?? "" })
            : mic.kind === "listening"
              ? labels.listening
              : mic.kind === "transcribing"
                ? labels.transcribing
                : (notice ??
                  (sessionOver
                    ? labels.errors.SESSION_LIMIT
                    : textBlocked
                      ? labels.errors.DAILY_LIMIT
                      : voiceBlocked && ready
                        ? labels.voiceUnavailable[voiceBlocked]
                        : remaining !== null && remaining <= 5
                          ? labels.remaining[remaining]
                          : ""))}
        </p>
      </form>
    </div>
  );
}
