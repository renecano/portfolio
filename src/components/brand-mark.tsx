// Marca personal: una R trazada como el camino de un agente, del nodo de inicio (anillo) a la
// meta (punto). Geometría en un lienzo de 256; fuente única para el sitio, el favicon y las
// imágenes OG. Archivos maestros y guía de uso en public/brand y docs/brand.

/** Símbolo completo (tamaños de 32 px en adelante). Hereda el color con `currentColor`. */
export function BrandSymbol({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" aria-hidden="true" className={className}>
      <g transform="translate(-6 -10)">
        <path fill="none" stroke="currentColor" strokeWidth="28" strokeLinecap="round" strokeLinejoin="round" d="M68 156 V52 H156 A38 38 0 0 1 156 128 H68 M124 128 L188 192" />
        <circle cx="68" cy="200" r="16" fill="none" stroke="currentColor" strokeWidth="12" />
        <circle cx="192" cy="196" r="24" fill="currentColor" />
      </g>
    </svg>
  );
}

/** Corte para tamaños pequeños (16–32 px): trazo más grueso y sin el anillo de inicio. */
export function BrandSymbolSmall({ size = 20, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" aria-hidden="true" className={className}>
      <path fill="none" stroke="currentColor" strokeWidth="40" strokeLinecap="round" strokeLinejoin="round" d="M64 212 V48 H152 A44 44 0 0 1 152 136 H64 M120 136 L176 192" />
      <circle cx="192" cy="200" r="32" fill="currentColor" />
    </svg>
  );
}
