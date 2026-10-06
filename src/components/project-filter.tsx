"use client";

import { useEffect, useMemo, useState } from "react";

export type ProjectFilterLabels = {
  group: string;
  all: string;
  empty: string;
  /** count[n] = texto para n proyectos visibles (plurales resueltos en el servidor). */
  count: string[];
  areas: Record<string, string>;
};

/** Filtra por área las tarjetas (renderizadas en el servidor) que tienen data-areas. */
export function ProjectFilter({
  areas,
  itemAreas,
  containerId,
  labels,
}: {
  areas: string[];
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
  }, [area, containerId]);

  return (
    <div className="flex flex-col items-start gap-3 lg:items-end">
      <div role="group" aria-label={labels.group} aria-controls={containerId} className="flex flex-wrap gap-2">
        {[null, ...areas].map((value) => {
          const active = value === area;
          return (
            <button
              key={value ?? "all"}
              type="button"
              aria-pressed={active}
              onClick={() => setArea(value)}
              className={`min-h-11 rounded-full px-4 text-sm font-bold transition-colors ${
                active ? "bg-brand text-white shadow-glow" : "border border-line bg-surface text-ink shadow-soft hover:border-accent"
              }`}
            >
              {value ? labels.areas[value] : labels.all}
            </button>
          );
        })}
      </div>
      <p role="status" className="font-mono text-[13px] text-muted">
        {visible ? labels.count[visible] : labels.empty}
      </p>
    </div>
  );
}
