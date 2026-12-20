"use client";

import { useEffect, useMemo, useState } from "react";

export type ProjectFilterLabels = {
  group: string;
  all: string;
  empty: string;
  /** count[n] = texto para n proyectos visibles (plurales resueltos en el servidor). */
  count: string[];
};

/** Filtra por área las tarjetas y filas (renderizadas en el servidor) que tienen data-areas. */
export function ProjectFilter({
  areas,
  itemAreas,
  containerId,
  labels,
}: {
  areas: { id: string; label: string; dot: string }[];
  itemAreas: string[][];
  containerId: string;
  labels: ProjectFilterLabels;
}) {
  const [area, setArea] = useState<string | null>(null);
  const visible = useMemo(() => (area ? itemAreas.filter((a) => a.includes(area)).length : itemAreas.length), [area, itemAreas]);

  // Las tarjetas son HTML del servidor: el efecto solo sincroniza su atributo hidden.
  useEffect(() => {
    document.querySelectorAll<HTMLElement>(`#${containerId} [data-areas]`).forEach((el) => {
      el.hidden = !!area && !(el.dataset.areas ?? "").split(" ").includes(area);
    });
    // Con filtro, el mosaico pasa a rejilla pareja (globals.css): las tarjetas ocultas romperían sus tamaños.
    document.getElementById(containerId)?.toggleAttribute("data-filtered", !!area);
  }, [area, containerId]);

  const options = [{ id: null, label: labels.all, dot: null }, ...areas];

  return (
    <div className="flex flex-col items-start gap-2">
      <div role="group" aria-label={labels.group} aria-controls={containerId} className="flex flex-wrap gap-1 rounded-xl border border-line bg-surface p-1">
        {options.map((o) => {
          const active = o.id === area;
          return (
            <button
              key={o.id ?? "all"}
              type="button"
              aria-pressed={active}
              onClick={() => setArea(o.id)}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3.5 text-[13px] ${
                active ? "bg-accent font-semibold text-on-accent" : "font-medium text-muted hover:text-ink"
              }`}
            >
              {o.dot ? <span aria-hidden="true" className={`size-1.5 rounded-full ${o.dot}`} /> : null}
              {o.label}
            </button>
          );
        })}
      </div>
      {/* Sin filtro el total ya está bajo el título: el estado solo se ve al filtrar. */}
      <p role="status" className={area ? "text-[13px] text-muted" : "sr-only"}>
        {visible ? labels.count[visible] : labels.empty}
      </p>
    </div>
  );
}
