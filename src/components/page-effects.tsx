"use client";

import { useEffect, useRef } from "react";

/**
 * Efectos de la portada, todos en un solo listener por evento:
 *  - entradas de sección: html.fx esconde lo que lleva [data-reveal] hasta que entra en pantalla (.in);
 *    sin JavaScript nada se esconde.
 *  - luz que sigue al cursor, borde iluminado de las tarjetas .glow (--mx/--my) e inclinación de .tilt.
 *  - barra de avance de lectura (--p).
 * Con prefers-reduced-motion solo quedan las entradas (instantáneas por la regla global de CSS).
 */
export function PageEffects() {
  const light = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("fx");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      },
      // Umbral 0 con margen: una proporción (p. ej. 12 %) nunca se alcanzaría en secciones más altas que ~8 pantallas.
      { threshold: 0, rootMargin: "0px 0px -12% 0px" },
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));
    // Si se llega por un ancla (#projects), la sección ya está a la vista: se muestra sin esperar.
    const showHash = () => {
      const target = location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
      target?.closest("[data-reveal]")?.classList.add("in");
    };
    showHash();
    window.addEventListener("hashchange", showHash);

    const motion = window.matchMedia("(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)");
    let tilted: HTMLElement | null = null;
    let frame = 0;
    let px = -999;
    let py = -999;
    const paint = () => {
      frame = 0;
      light.current?.style.setProperty("--x", `${px}px`);
      light.current?.style.setProperty("--y", `${py}px`);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !motion.matches) return;
      px = e.clientX;
      py = e.clientY;
      if (!frame) frame = requestAnimationFrame(paint);
      const target = e.target instanceof Element ? e.target : null;
      const glow = target?.closest<HTMLElement>(".glow");
      if (glow) {
        const r = glow.getBoundingClientRect();
        glow.style.setProperty("--mx", `${e.clientX - r.left}px`);
        glow.style.setProperty("--my", `${e.clientY - r.top}px`);
      }
      const tilt = target?.closest<HTMLElement>(".tilt") ?? null;
      if (tilted && tilted !== tilt) tilted.style.transform = "";
      tilted = tilt;
      if (tilt) {
        const r = tilt.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        tilt.style.transform = `perspective(1000px) rotateY(${(x * 6).toFixed(2)}deg) rotateX(${(y * -5).toFixed(2)}deg)`;
      }
    };
    const onLeave = () => {
      px = py = -999;
      if (!frame) frame = requestAnimationFrame(paint);
      if (tilted) tilted.style.transform = "";
      tilted = null;
    };

    let scrollFrame = 0;
    const onScroll = () => {
      if (scrollFrame) return;
      scrollFrame = requestAnimationFrame(() => {
        scrollFrame = 0;
        const max = root.scrollHeight - window.innerHeight;
        bar.current?.style.setProperty("--p", String(max > 0 ? Math.min(1, window.scrollY / max) : 0));
      });
    };
    onScroll();
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      root.classList.remove("fx");
      window.removeEventListener("hashchange", showHash);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
      cancelAnimationFrame(scrollFrame);
    };
  }, []);

  return (
    <>
      <div ref={light} aria-hidden="true" className="fx-light" />
      <div ref={bar} aria-hidden="true" className="fx-progress" />
    </>
  );
}
