import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/** Ancho y alto intrínsecos de un SVG en public/, a partir de su viewBox. */
export function svgSize(publicSrc: string): { width: number; height: number } {
  const svg = readFileSync(join(process.cwd(), "public", publicSrc), "utf8");
  const vb = svg.match(/viewBox="([\d.\s-]+)"/);
  if (vb) {
    const [, , w, h] = vb[1].trim().split(/\s+/).map(Number);
    if (w > 0 && h > 0) return { width: Math.round(w), height: Math.round(h) };
  }
  return { width: 1200, height: 700 };
}
