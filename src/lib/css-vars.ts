import type { CSSProperties } from "react";

/** Variables CSS en `style` (React no acepta propiedades "--x" en su tipo). */
export const cssVars = (vars: Record<`--${string}`, string | number>) => vars as CSSProperties;
