"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";
import type { ChatLabels } from "./chat-panel";
import { CHAT } from "./chat-styles";

type PanelProps = { locale: "es" | "en"; labels: ChatLabels };

/**
 * Carga el panel del chat solo cuando la sección se acerca a la pantalla: su JavaScript no
 * compite con la carga inicial de la página. Mientras tanto muestra un esqueleto con la
 * misma estructura y tamaño, desactivado.
 */
export function ChatIsland(props: PanelProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [Panel, setPanel] = useState<ComponentType<PanelProps> | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const load = () => import("./chat-panel").then((m) => setPanel(() => m.ChatPanel));
    // Si se llega con #chat, o el navegador no tiene IntersectionObserver, se carga de una vez.
    if (!("IntersectionObserver" in window) || window.location.hash === "#chat") {
      void load();
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          void load();
        }
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (Panel) return <Panel {...props} />;
  const { labels } = props;
  return (
    <div ref={ref} className={CHAT.root} aria-busy="true">
      <div className={CHAT.log}>
        <p className={CHAT.centered}>{labels.loading}</p>
      </div>
      <div className={CHAT.form}>
        <div className={CHAT.box}>
          <textarea rows={2} disabled aria-label={labels.inputLabel} placeholder={labels.placeholder} className={CHAT.textarea} />
          <div className={CHAT.actions}>
            <button type="button" disabled className={CHAT.send}>
              {labels.send}
            </button>
          </div>
        </div>
        <div className={CHAT.footer}>
          <label className={`${CHAT.toggle} cursor-not-allowed opacity-70`}>
            <input type="checkbox" role="switch" disabled className={CHAT.checkbox} />
            {labels.voiceToggle}
          </label>
        </div>
        <p className={CHAT.notice} />
      </div>
    </div>
  );
}
