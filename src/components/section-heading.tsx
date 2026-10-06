import type { ReactNode } from "react";

export function SectionHeading({ id, title, aside }: { id: string; title: string; aside?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <h2 id={id} className="text-3xl font-semibold tracking-tight">
        {title}
      </h2>
      {aside ? <div className="font-mono text-[13px] text-muted">{aside}</div> : null}
    </div>
  );
}
