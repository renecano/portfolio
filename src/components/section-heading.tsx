import type { ReactNode } from "react";

export function SectionHeading({ id, title, aside }: { id: string; title: string; aside?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-line-strong pb-3.5">
      <h2 id={id} className="text-[28px] font-semibold tracking-[-0.01em]">
        {title}
      </h2>
      {aside ? <div className="font-mono text-[13px] text-muted">{aside}</div> : null}
    </div>
  );
}
