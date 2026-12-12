import Image from "next/image";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { svgSize } from "@/lib/svg";
import { DiagramFigure } from "./diagram-figure";
import type { DiagramTraceLabels } from "./diagram-trace";

/**
 * Renderiza el cuerpo de un caso (content/projects/<locale>/<slug>.mdx). El contenido es
 * Markdown con GFM (tablas); no ejecuta JSX, así que el texto nunca se interpreta como código.
 */
export function CaseMarkdown({
  body,
  diagramAlt,
  openDiagramLabel,
  diagramLabels,
}: {
  body: string;
  diagramAlt: string;
  openDiagramLabel: string;
  /** Con textos, el diagrama se inserta en la página y se puede recorrer; sin ellos, es una imagen. */
  diagramLabels?: DiagramTraceLabels;
}) {
  const components: Components = {
    h2: ({ children }) => <h2>{children}</h2>,
    table: ({ children }) => (
      <div className="mt-6 overflow-x-auto" tabIndex={0}>
        <table>{children}</table>
      </div>
    ),
    a: ({ href, children }) => {
      const external = href?.startsWith("http");
      return (
        <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          {children}
        </a>
      );
    },
    p: ({ node, children }) => {
      // Un párrafo que solo contiene la imagen del diagrama se convierte en <figure>.
      const only = node?.children.length === 1 && node.children[0].type === "element" && node.children[0].tagName === "img";
      return only ? <>{children}</> : <p>{children}</p>;
    },
    img: ({ src }) => {
      if (typeof src !== "string" || !src.startsWith("/diagrams/")) return null;
      if (diagramLabels) return <DiagramFigure src={src} alt={diagramAlt} openLabel={openDiagramLabel} labels={diagramLabels} />;
      const { width, height } = svgSize(src);
      return (
        <figure className="mt-6 overflow-hidden rounded-2xl border border-line bg-paper p-4 shadow-card sm:p-6">
          <a href={src} target="_blank" rel="noopener" aria-label={openDiagramLabel} className="block">
            <Image src={src} alt={diagramAlt} width={width} height={height} unoptimized className="mx-auto h-auto max-w-full" />
          </a>
        </figure>
      );
    },
  };
  return (
    <div className="prose-case min-w-0">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {body}
      </ReactMarkdown>
    </div>
  );
}
