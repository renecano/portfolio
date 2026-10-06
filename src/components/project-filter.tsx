"use client";

import { useEffect, useMemo, useState } from "react";

export type ProjectFilterLabels = {
  group: string;
  all: string;
  empty: string;
  less: string;
  /** count[n] = texto para n proyectos visibles (plurales resueltos en el servidor). */
  count: string[];
  /** more[n] = texto del botón cuando hay n tecnologías ocultas. */
  more: string[];
};

/** Filtra por tecnología las tarjetas (renderizadas en el servidor) de la lista `listId`. */
export function ProjectFilter({
  tags,
  shared,
  itemTags,
  listId,
  labels,
}: {
  tags: string[];
  shared: string[];
  itemTags: string[][];
  listId: string;
  labels: ProjectFilterLabels;
}) {
  const [tag, setTag] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const visible = useMemo(() => (tag ? itemTags.filter((ts) => ts.includes(tag)).length : itemTags.length), [tag, itemTags]);

  // Las tarjetas son HTML del servidor: el efecto solo sincroniza su atributo hidden.
  useEffect(() => {
    document.querySelectorAll<HTMLLIElement>(`#${listId} > li[data-tags]`).forEach((li) => {
      li.hidden = !!tag && !(JSON.parse(li.dataset.tags ?? "[]") as string[]).includes(tag);
    });
  }, [tag, listId]);

  // Por defecto solo las tecnologías que comparten varios proyectos; el resto, a un clic.
  const chips = showAll ? tags : tags.filter((x) => shared.includes(x) || x === tag);
  const hidden = tags.length - chips.length;

  return (
    <>
      <div role="group" aria-label={labels.group} aria-controls={listId} className="mt-6 flex flex-wrap gap-2">
        {[null, ...chips].map((value) => {
          const active = value === tag;
          return (
            <button
              key={value ?? "all"}
              type="button"
              aria-pressed={active}
              onClick={() => setTag(value)}
              className={`min-h-11 border px-3.5 font-mono text-[13px] ${active ? "border-ink bg-ink text-bg" : "border-line hover:border-ink"}`}
            >
              {value ?? labels.all}
            </button>
          );
        })}
        {hidden > 0 || showAll ? (
          <button
            type="button"
            aria-expanded={showAll}
            onClick={() => setShowAll((v) => !v)}
            className="min-h-11 px-3.5 font-mono text-[13px] text-accent underline underline-offset-4"
          >
            {showAll ? labels.less : labels.more[hidden]}
          </button>
        ) : null}
      </div>
      <p role="status" className="mt-4 font-mono text-[13px] text-muted">
        {visible ? labels.count[visible] : labels.empty}
      </p>
    </>
  );
}
