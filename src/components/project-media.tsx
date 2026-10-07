import Image from "next/image";
import type { Media } from "@/lib/types";
import { svgSize } from "@/lib/svg";

/** Captura del proyecto si existe; si no, su diagrama de arquitectura sobre papel claro. */
export function ProjectMedia({
  media,
  diagram,
  sizes,
  preload = false,
}: {
  media: Media[];
  diagram: { src: string; alt: string };
  sizes: string;
  preload?: boolean;
}) {
  const shot = media[0];
  if (shot) {
    return (
      <Image
        src={shot.src}
        alt={shot.alt}
        width={shot.width}
        height={shot.height}
        sizes={sizes}
        // Imagen principal del caso: calidad 60 para que llegue rápido en redes móviles lentas.
        quality={preload ? 60 : undefined}
        // Imagen LCP: descubrible en el HTML y con prioridad alta (recomendación de Next 16 sobre `preload`).
        {...(preload ? { loading: "eager" as const, fetchPriority: "high" as const } : {})}
        className="h-full w-full object-cover object-top"
      />
    );
  }
  const { width, height } = svgSize(diagram.src);
  return (
    <div className="flex h-full w-full items-center justify-center bg-paper p-5">
      <Image src={diagram.src} alt={diagram.alt} width={width} height={height} unoptimized className="max-h-full w-auto object-contain" />
    </div>
  );
}
