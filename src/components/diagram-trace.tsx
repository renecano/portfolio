"use client";

import { useEffect, useRef, useState } from "react";

export type DiagramTraceLabels = { hint: string; from: string; to: string; none: string };

type Info = { name: string; from: string[]; to: string[] } | null;

/**
 * Recorrido del diagrama: al pasar el cursor, enfocar con el teclado o tocar un paso, se resaltan todos los
 * pasos y flechas que lo alimentan y los que alimenta; lo demás se atenúa. Un clic o toque lo fija; Escape o
 * tocar fuera lo suelta. Solo usa lo que ya dibujan las flechas del diagrama (data-from / data-to).
 */
export function DiagramTrace({ labels }: { labels: DiagramTraceLabels }) {
  const anchor = useRef<HTMLSpanElement>(null);
  const [info, setInfo] = useState<Info>(null);

  useEffect(() => {
    const wrap = anchor.current?.closest<HTMLElement>("[data-diagram]");
    const svg = wrap?.querySelector<SVGSVGElement>("svg.dg");
    if (!wrap || !svg) return;
    const prefix = svg.dataset.prefix ?? "dg";
    const nodes = new Map<string, SVGGElement>();
    svg.querySelectorAll<SVGGElement>("[data-node]").forEach((n) => nodes.set(n.dataset.node!, n));
    const edges = [...svg.querySelectorAll<SVGGElement>(".dg-edge")];
    const labelsEls = [...svg.querySelectorAll<SVGGElement>(".dg-edge-label")];
    const nameOf = (id: string) => nodes.get(id)?.getAttribute("aria-label")?.split(". ")[0] ?? id;
    const out = new Map<string, string[]>();
    const inn = new Map<string, string[]>();
    for (const e of edges) {
      const f = e.dataset.from!, t = e.dataset.to!;
      out.set(f, [...(out.get(f) ?? []), t]);
      inn.set(t, [...(inn.get(t) ?? []), f]);
    }
    const reach = (start: string, next: Map<string, string[]>) => {
      const seen = new Set<string>();
      const q = [start];
      while (q.length) {
        for (const n of next.get(q.shift()!) ?? []) {
          if (seen.has(n)) continue;
          seen.add(n);
          q.push(n);
        }
      }
      return seen;
    };

    let pinned: string | null = null;
    const clear = () => {
      wrap.removeAttribute("data-trace");
      svg.querySelectorAll("[data-on],[data-active]").forEach((el) => {
        el.removeAttribute("data-on");
        el.removeAttribute("data-active");
      });
      for (const e of edges) e.querySelector("path")?.setAttribute("marker-end", `url(#${prefix}-arrow)`);
      setInfo(null);
    };
    const show = (id: string) => {
      const up = reach(id, inn), down = reach(id, out);
      const on = new Set([id, ...up, ...down]);
      wrap.setAttribute("data-trace", "");
      nodes.get(id)?.setAttribute("data-active", "");
      // Una flecha está en el recorrido si lleva al paso (desde algo que lo alimenta) o sale de él (hacia algo que alimenta).
      const inPath = (e: SVGGElement) => {
        const f = e.dataset.from!, t = e.dataset.to!;
        return ((t === id || up.has(t)) && up.has(f)) || ((f === id || down.has(f)) && down.has(t));
      };
      const toggle = (el: Element, on: boolean) => (on ? el.setAttribute("data-on", "") : el.removeAttribute("data-on"));
      nodes.forEach((n, nid) => toggle(n, on.has(nid)));
      for (const e of edges) {
        const hot = inPath(e);
        toggle(e, hot);
        e.querySelector("path")?.setAttribute("marker-end", hot ? `url(#${prefix}-arrow-hot)` : `url(#${prefix}-arrow)`);
      }
      for (const l of labelsEls) toggle(l, edges.some((e) => e.dataset.from === l.dataset.from && e.dataset.to === l.dataset.to && e.hasAttribute("data-on")));
      setInfo({ name: nameOf(id), from: (inn.get(id) ?? []).map(nameOf), to: (out.get(id) ?? []).map(nameOf) });
    };
    const idOf = (t: EventTarget | null) => (t instanceof Element ? t.closest<SVGGElement>("[data-node]")?.dataset.node ?? null : null);

    const over = (e: Event) => {
      const id = idOf(e.target);
      if (id && !pinned) show(id);
    };
    const leave = (e: Event) => {
      if (pinned) return;
      const to = (e as FocusEvent | PointerEvent).relatedTarget;
      if (!idOf(to)) clear();
    };
    const click = (e: Event) => {
      const id = idOf(e.target);
      if (!id) {
        pinned = null;
        clear();
        return;
      }
      pinned = pinned === id ? null : id;
      if (pinned) show(id);
      else clear();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        pinned = null;
        clear();
      } else if ((e.key === "Enter" || e.key === " ") && idOf(e.target)) {
        e.preventDefault();
        click(e);
      }
    };
    svg.addEventListener("pointerover", over);
    svg.addEventListener("focusin", over);
    svg.addEventListener("pointerout", leave);
    svg.addEventListener("focusout", leave);
    svg.addEventListener("click", click);
    wrap.addEventListener("keydown", key);
    return () => {
      svg.removeEventListener("pointerover", over);
      svg.removeEventListener("focusin", over);
      svg.removeEventListener("pointerout", leave);
      svg.removeEventListener("focusout", leave);
      svg.removeEventListener("click", click);
      wrap.removeEventListener("keydown", key);
    };
  }, []);

  return (
    <span ref={anchor} className="min-w-0 flex-1" aria-live="polite">
      {info ? (
        <span>
          <strong className="font-semibold" style={{ color: "#1d2735" }}>{info.name}</strong>
          <span aria-hidden="true"> · </span>
          <span className="sr-only">. </span>
          {labels.from}: {info.from.length ? info.from.join(", ") : labels.none}
          <span aria-hidden="true"> · </span>
          <span className="sr-only">. </span>
          {labels.to}: {info.to.length ? info.to.join(", ") : labels.none}
        </span>
      ) : (
        labels.hint
      )}
    </span>
  );
}
