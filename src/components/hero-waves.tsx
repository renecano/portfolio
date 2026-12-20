"use client";

import { useEffect, useRef } from "react";

type Ripple = { x: number; y: number; t: number };

/**
 * Oleaje del pie del hero: una malla de puntos en perspectiva que ondula; el cursor la levanta y un clic
 * en el hero lanza una onda. Decorativo (aria-hidden). Arranca cuando la página ya cargó, se detiene fuera
 * de pantalla o con la pestaña oculta, y con prefers-reduced-motion se dibuja un solo cuadro quieto.
 */
export function HeroWaves({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const hero = canvas.closest("section") ?? document.body;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const root = document.documentElement;
    let colors = ["", ""];
    const readColors = () => {
      const s = getComputedStyle(root);
      colors = [s.getPropertyValue("--dot").trim(), s.getPropertyValue("--dot2").trim()];
    };
    readColors();

    let time = 0;
    let last = 0;
    let frame = 0;
    let visible = true;
    let started = false;
    let ripples: Ripple[] = [];
    const mouse = { x: -999, y: -999 };

    const draw = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const r = canvas.getBoundingClientRect();
      const mx = mouse.x - r.left;
      const my = mouse.y - r.top;
      ripples = ripples.filter((p) => p.t > time - 2.5);
      const cols = w < 600 ? 80 : 170;
      const rows = w < 600 ? 14 : 22;
      for (let j = 0; j < rows; j++) {
        const d = j / (rows - 1);
        const y0 = h * 0.22 + d ** 1.6 * h * 0.85;
        const spread = 0.62 + d * 0.9;
        ctx.globalAlpha = Math.min(1, 0.15 + d * 1.6) * (0.55 + d * 0.45);
        const s = 1.1 + d * 2;
        for (let i = 0; i < cols; i++) {
          const gx = i / (cols - 1) - 0.5;
          const x = w / 2 + gx * w * 1.65 * spread;
          if (x < 0 || x > w) continue;
          const wave = Math.sin(gx * 15 + time * 1.2 + d * 3) * 0.5 + Math.cos(d * 9 + time * 0.85 + gx * 5) * 0.5;
          let y = y0 - wave * (4 + d * 18) - Math.exp(-((x - mx) ** 2 + (y0 - my) ** 2) / 9800) * 30;
          for (const p of ripples) {
            const age = time - p.t;
            const off = Math.hypot(x - p.x, (y0 - p.y) * 2.4) - 320 * age;
            y -= Math.sin(off / 15) * 20 * Math.exp(-age * 1.5) * Math.exp(-(off * off) / 3600);
          }
          ctx.fillStyle = wave > 0.35 ? colors[0] : colors[1];
          ctx.fillRect(x, y, s, s);
        }
      }
      ctx.globalAlpha = 1;
    };

    const loop = (t: number) => {
      frame = 0;
      if (!visible || document.hidden || reduce.matches) return;
      time += Math.min(0.05, (t - (last || t)) / 1000);
      last = t;
      draw();
      frame = requestAnimationFrame(loop);
    };
    const start = () => {
      last = 0;
      if (reduce.matches) return draw();
      if (!frame && started) frame = requestAnimationFrame(loop);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
    });
    io.observe(canvas);
    const themeWatch = new MutationObserver(() => {
      readColors();
      if (reduce.matches || !started) draw();
    });
    themeWatch.observe(root, { attributes: true, attributeFilter: ["class"] });

    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const onDown = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      ripples.push({ x: e.clientX - r.left, y: Math.max(20, e.clientY - r.top), t: time });
    };
    const onVisibility = () => !document.hidden && start();
    const onResize = () => (reduce.matches || !started) && draw();
    window.addEventListener("pointermove", onMove, { passive: true });
    hero.addEventListener("pointerdown", onDown);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("resize", onResize);
    reduce.addEventListener("change", start);

    // Primer cuadro quieto de inmediato; el movimiento empieza cuando el navegador queda libre.
    draw();
    let idle = 0;
    const go = () => {
      started = true;
      start();
    };
    const schedule = () => {
      idle = typeof window.requestIdleCallback === "function" ? window.requestIdleCallback(go, { timeout: 2500 }) : window.setTimeout(go, 1200);
    };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });

    return () => {
      cancelAnimationFrame(frame);
      if (typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idle);
      clearTimeout(idle);
      io.disconnect();
      themeWatch.disconnect();
      window.removeEventListener("load", schedule);
      window.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerdown", onDown);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", onResize);
      reduce.removeEventListener("change", start);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={className} />;
}
