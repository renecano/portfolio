import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { DiagramTrace, type DiagramTraceLabels } from "./diagram-trace";

/**
 * Diagrama de un caso: el SVG que genera `npm run content:diagrams` (public/diagrams) va dentro de la página
 * para poder recorrerlo (pasar el cursor, tocar o enfocar un paso resalta de dónde viene y a dónde va).
 * Sin JavaScript se ve igual; el recorrido es un añadido.
 */
export function DiagramFigure({ src, alt, openLabel, labels }: { src: string; alt: string; openLabel: string; labels: DiagramTraceLabels }) {
  const svg = readFileSync(join(process.cwd(), "public", src), "utf8").trim();
  const [, w, h] = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/) ?? [];
  const id = src.replace(/^\/diagrams\//, "").replace(/\.svg$/, "");
  // En pantallas angostas el diagrama no se encoge más allá de lo legible: se desplaza de lado.
  const minWidth = Math.min(Number(w) || 640, 720);
  return (
    <figure data-diagram={id} data-w={w} data-h={h} className="dg-wrap mt-6 overflow-hidden rounded-2xl border border-[#d5dce6] bg-white shadow-card">
      <div className="dg-scroll overflow-x-auto p-4 sm:p-6" tabIndex={0} role="region" aria-label={alt}>
        <div className="dg-canvas mx-auto" style={{ minWidth, maxWidth: Number(w) || undefined }} dangerouslySetInnerHTML={{ __html: svg }} />
      </div>
      <figcaption className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-[#e3e8ef] bg-[#f8fafc] px-4 py-2.5 text-[13px] sm:px-6" style={{ color: "#4b5767" }}>
        <DiagramTrace labels={labels} />
        <a href={src} target="_blank" rel="noopener" className="py-1 font-medium" style={{ color: "#1d4ed8" }}>
          {openLabel}
        </a>
      </figcaption>
    </figure>
  );
}
