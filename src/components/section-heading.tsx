import type { ReactNode } from "react";

export function SectionHeading({ id, title, aside }: { id: string; title: string; aside?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <h2 id={id} className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
        {title}
      </h2>
      {aside ? <div className="font-mono text-[13px] text-muted">{aside}</div> : null}
    </div>
  );
}
