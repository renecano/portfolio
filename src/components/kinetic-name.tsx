"use client";

import { useEffect, useRef } from "react";

/**
 * El nombre del hero: cada letra engrosa y se pinta de azul cuando el cursor se acerca.
 * Solo con mouse y sin prefers-reduced-motion; el lector de pantalla oye el nombre completo.
 */
export function KineticName({ id, name, className }: { id: string; name: string; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)");
    const letters = [...(ref.current?.querySelectorAll<HTMLElement>(".kinetic i") ?? [])];
    let frame = 0;
    let x = -999;
    let y = -999;
    const paint = () => {
      frame = 0;
      for (const ch of letters) {
        const r = ch.getBoundingClientRect();
        const k = Math.max(0, 1 - Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2)) / 210);
        ch.style.fontWeight = k > 0 ? String(Math.round(480 + 420 * k)) : "";
        ch.style.color = k > 0.6 ? "var(--accent-text)" : "";
      }
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !motion.matches) return;
      const box = ref.current?.getBoundingClientRect();
      // Fuera de un margen alrededor del nombre no hay nada que recalcular (salvo soltar las letras).
      const near = box && e.clientY > box.top - 260 && e.clientY < box.bottom + 260;
      if (!near && x === -999) return;
      x = near ? e.clientX : -999;
      y = near ? e.clientY : -999;
      if (!frame) frame = requestAnimationFrame(paint);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <h1 ref={ref} id={id} className={className}>
      <span className="sr-only">{name}</span>
      <span aria-hidden="true" className="kinetic">
        {name.split(" ").map((word, w) => (
          <span key={w} className="mr-[0.22em] inline-block last:mr-0">
            {[...word].map((ch, i) => (
              <i key={i}>{ch}</i>
            ))}
          </span>
        ))}
      </span>
    </h1>
  );
}
