"use client";

import { useEffect, useId, useRef, useState, type PointerEvent, type ReactNode } from "react";

export type BadgeLabels = { label: string; showBack: string; showFront: string };

const MAX_TILT = 9;

/**
 * Credencial con dos caras: el frente y el reverso llegan ya renderizados desde el servidor.
 * Aquí solo vive la interacción: inclinación con el mouse, brillo y el botón para girarla.
 * La cara oculta queda `inert` (ni foco ni lector de pantalla).
 */
export function BadgeCard({ front, back, labels }: { front: ReactNode; back: ReactNode; labels: BadgeLabels }) {
  const [flipped, setFlipped] = useState(false);
  const [glare, setGlare] = useState(false);
  const tiltRef = useRef<HTMLDivElement | null>(null);
  const motionOk = useRef(false);
  const cardId = useId();

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)");
    const sync = () => (motionOk.current = mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // El reflejo ligado al scroll se enciende cuando la página ya cargó y el navegador está libre.
  useEffect(() => {
    let idle = 0;
    const start = () => {
      // Safari no tiene requestIdleCallback: ahí basta un retraso corto.
      idle = typeof window.requestIdleCallback === "function" ? window.requestIdleCallback(() => setGlare(true), { timeout: 3000 }) : window.setTimeout(() => setGlare(true), 1500);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      if (typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idle);
      clearTimeout(idle);
    };
  }, []);

  function onMove(e: PointerEvent<HTMLDivElement>) {
    const el = tiltRef.current;
    if (!el || !motionOk.current || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.dataset.tracking = "true";
    el.style.setProperty("--ry", `${((x - 0.5) * 2 * MAX_TILT).toFixed(2)}deg`);
    el.style.setProperty("--rx", `${((0.5 - y) * 2 * MAX_TILT).toFixed(2)}deg`);
    el.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
    el.style.setProperty("--sheen", "1");
  }

  function onLeave() {
    const el = tiltRef.current;
    if (!el) return;
    el.dataset.tracking = "false";
    for (const p of ["--rx", "--ry", "--sheen"]) el.style.removeProperty(p);
  }

  return (
    <div className="flex flex-col items-center gap-4" data-glare={glare ? "on" : "off"}>
      <div ref={tiltRef} className="badge-tilt w-full" onPointerMove={onMove} onPointerLeave={onLeave}>
        <div id={cardId} role="group" aria-label={labels.label} className="badge-card" data-flipped={flipped}>
          <div className="badge-face h-full" inert={flipped} aria-hidden={flipped || undefined}>
            {front}
          </div>
          <div className="badge-face badge-face-back h-full" inert={!flipped} aria-hidden={!flipped || undefined}>
            {back}
          </div>
        </div>
      </div>
      <button
        type="button"
        aria-controls={cardId}
        onClick={() => setFlipped((f) => !f)}
        className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-surface px-4 text-sm font-semibold shadow-card hover:border-ink/40"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 12a9 9 0 0 1 15.5-6.2L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.5 6.2L3 16M3 21v-5h5" />
        </svg>
        {flipped ? labels.showFront : labels.showBack}
      </button>
    </div>
  );
}
