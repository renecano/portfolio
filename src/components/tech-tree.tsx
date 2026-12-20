"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { cssVars } from "@/lib/css-vars";

export type TechTreeGroup = { label: string; items: { name: string; projects: number[]; status: string }[] };

const SVG = "http://www.w3.org/2000/svg";

/**
 * Árbol interactivo: al elegir una tecnología se resaltan los proyectos que la usan y, en pantallas
 * anchas, unas líneas los conectan (con pulsos que corren por ellas). Mientras nadie lo toca y está a la
 * vista avanza solo; con prefers-reduced-motion se queda en la primera tecnología.
 * El estado se anuncia (aria-live) solo cuando lo elige la persona, no en el avance automático.
 */
export function TechTree({ groups, projects, listLabel }: { groups: TechTreeGroup[]; projects: string[]; listLabel: string }) {
  const items = useMemo(() => groups.flatMap((g) => g.items), [groups]);
  const [active, setActive] = useState(0);
  const [touched, setTouched] = useState(false);
  const map = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const current = items[active];

  useEffect(() => {
    const drawLines = () => {
      const box = map.current;
      const lines = svg.current;
      if (!box || !lines) return;
      lines.replaceChildren();
      if (!window.matchMedia("(min-width: 1024px)").matches) return;
      // Posiciones de maquetación (offset*), no getBoundingClientRect: no cambian con las animaciones de entrada.
      const at = (el: HTMLElement) => {
        let x = 0;
        let y = 0;
        for (let n: HTMLElement | null = el; n && n !== box; n = n.offsetParent as HTMLElement | null) {
          x += n.offsetLeft;
          y += n.offsetTop;
        }
        return { x, y, w: el.offsetWidth, h: el.offsetHeight };
      };
      const chip = box.querySelector<HTMLElement>(`[data-tech="${active}"]`);
      if (!chip) return;
      const a = at(chip);
      for (const i of items[active].projects) {
        const li = box.querySelector<HTMLElement>(`[data-project="${i}"]`);
        if (!li) continue;
        const b = at(li);
        const x1 = a.x + a.w;
        const y1 = a.y + a.h / 2;
        const x2 = b.x;
        const y2 = b.y + b.h / 2;
        const d = `M${x1},${y1} C${x1 + (x2 - x1) * 0.55},${y1} ${x2 - (x2 - x1) * 0.35},${y2} ${x2},${y2}`;
        for (const flow of [false, true]) {
          const path = document.createElementNS(SVG, "path");
          path.setAttribute("d", d);
          if (flow) path.setAttribute("class", "flow");
          lines.append(path);
          if (!flow) path.style.setProperty("--len", String(path.getTotalLength()));
        }
      }
    };
    drawLines();
    window.addEventListener("resize", drawLines);
    return () => window.removeEventListener("resize", drawLines);
  }, [active, items]);

  // Avance automático mientras está a la vista y nadie lo ha tocado.
  useEffect(() => {
    if (touched || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const io = new IntersectionObserver(([e]) => {
      window.clearInterval(timer);
      if (e.isIntersecting) timer = window.setInterval(() => setActive((i) => (i + 1) % items.length), 2600);
    }, { threshold: 0.35 });
    if (map.current) io.observe(map.current);
    return () => {
      io.disconnect();
      window.clearInterval(timer);
    };
  }, [touched, items.length]);

  const pick = (i: number) => {
    setTouched(true);
    setActive(i);
  };

  let n = 0;
  return (
    <>
      <div ref={map} data-on="" className="relative grid gap-7 lg:grid-cols-[minmax(0,1fr)_270px] lg:gap-32">
        <svg ref={svg} aria-hidden="true" className="tt-lines pointer-events-none absolute inset-0 hidden size-full overflow-visible lg:block" />
        <div className="relative z-1 flex flex-col gap-5 self-center">
          {groups.map((g) => (
            <div key={g.label}>
              <h3 className="mb-2 text-[13px] font-medium text-muted">{g.label}</h3>
              <ul className="flex flex-wrap gap-2">
                {g.items.map((item) => {
                  const i = n++;
                  return (
                    <li key={item.name}>
                      <button
                        type="button"
                        data-tech={i}
                        aria-pressed={i === active}
                        onClick={() => pick(i)}
                        onPointerEnter={(e) => e.pointerType === "mouse" && pick(i)}
                        style={cssVars({ "--d": `${i * 0.035}s` })}
                        className="tt-chip min-h-11 rounded-lg border border-line bg-bg px-3.5 text-sm hover:border-accent-text"
                      >
                        {item.name}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
        <ul aria-label={listLabel} className="relative columns-2 gap-x-4 lg:columns-1">
          {projects.map((title, i) => {
            const hit = current.projects.includes(i);
            return (
              <li
                key={title}
                data-project={i}
                data-hit={hit || undefined}
                style={cssVars({ "--d": `${0.25 + i * 0.035}s` })}
                className="tt-item break-inside-avoid border-l-2 border-line py-1.5 pl-3.5 text-sm leading-snug text-muted"
              >
                {title}
              </li>
            );
          })}
        </ul>
      </div>
      <p aria-live={touched ? "polite" : "off"} className="mt-6 min-h-5 font-mono text-[13px] text-accent-text">
        {current.status}
      </p>
    </>
  );
}
