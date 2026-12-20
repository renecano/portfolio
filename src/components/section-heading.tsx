import { Fragment, type ReactNode } from "react";
import { cssVars } from "@/lib/css-vars";

/**
 * Encabezado de sección: las letras suben una por una al llegar (si la sección lleva data-reveal),
 * un dato al lado y una línea que se dibuja debajo. El lector de pantalla oye el título completo.
 */
export function SectionHeading({ id, title, aside }: { id: string; title: string; aside?: ReactNode }) {
  return (
    <div className="relative mb-9 flex flex-wrap items-end justify-between gap-x-6 gap-y-2 pb-5">
      <h2 id={id} className="text-[clamp(2.5rem,5.4vw,4.5rem)] leading-none font-semibold tracking-[-0.05em]">
        <span className="sr-only">{title}</span>
        <span aria-hidden="true">
          {/* Letras agrupadas por palabra: el título solo puede partirse entre palabras. */}
          {title.split(" ").map((word, w, words) => {
            const start = words.slice(0, w).join(" ").length + (w ? 1 : 0);
            return (
              <Fragment key={w}>
                {w ? " " : null}
                <span className="inline-block whitespace-nowrap">
                  {[...word].map((ch, i) => (
                    <span key={i} className="sh-c">
                      <span style={cssVars({ "--i": start + i })}>{ch}</span>
                    </span>
                  ))}
                </span>
              </Fragment>
            );
          })}
        </span>
      </h2>
      {aside ? <p className="sh-aside font-mono text-sm text-muted">{aside}</p> : null}
      <span aria-hidden="true" className="sh-line absolute inset-x-0 bottom-0 h-px bg-line" />
    </div>
  );
}
