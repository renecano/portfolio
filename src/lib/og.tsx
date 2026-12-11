import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

// TTF estáticos de IBM Plex (OFL, assets/fonts/OFL.txt); Satori no lee woff2 ni fuentes variables.
const fontDir = join(process.cwd(), "assets", "fonts");
const [sans600, sans400, mono500] = await Promise.all([
  readFile(join(fontDir, "IBMPlexSans-SemiBold.ttf")),
  readFile(join(fontDir, "IBMPlexSans-Regular.ttf")),
  readFile(join(fontDir, "IBMPlexMono-Medium.ttf")),
]);

// Paleta del sitio (dirección "Ejecutivo"): fondo frío, tinta, acento azul marino.
const C = { bg: "#f8fafc", ink: "#0f172a", muted: "#475569", line: "#e2e8f0", accent: "#1d4ed8" };

export type OgTitleImage = { src: string; width: number; height: number };

/**
 * Tarjeta OG con la estética del sitio y la marca personal (misma geometría que components/brand-mark).
 * Si el título es una marca con logo (Croquis), `titleImage` lo reemplaza: el nombre va como logo, no escrito.
 */
export function ogCard({ eyebrow, title, subtitle, footer, brand, titleImage }: { eyebrow: string; title: string; subtitle: string; footer: string; brand: string; titleImage?: OgTitleImage }) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: C.bg, color: C.ink, padding: "60px 72px", fontFamily: "Plex Sans" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontFamily: "Plex Mono", fontSize: 24, color: C.accent, maxWidth: 900 }}>{eyebrow}</div>
          <div style={{ display: "flex", width: 72, height: 72, borderRadius: 16, background: C.accent, alignItems: "center", justifyContent: "center" }}>
            <svg width="48" height="48" viewBox="0 0 256 256">
              <path fill="none" stroke="#ffffff" strokeWidth="40" strokeLinecap="round" strokeLinejoin="round" d="M64 212 V48 H152 A44 44 0 0 1 152 136 H64 M120 136 L176 192" />
              <circle cx="192" cy="200" r="32" fill="#ffffff" />
            </svg>
          </div>
        </div>
        {titleImage ? (
          <div style={{ display: "flex", marginTop: 20 }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- Satori (next/og) no usa next/image */}
            <img src={titleImage.src} width={titleImage.width} height={titleImage.height} alt={title} />
          </div>
        ) : (
          <div style={{ display: "flex", marginTop: 20, fontSize: title.length > 18 ? 76 : 96, fontWeight: 600, letterSpacing: -3, lineHeight: 1.02 }}>{title}</div>
        )}
        <div style={{ display: "flex", marginTop: 24, fontSize: 34, lineHeight: 1.35, color: C.muted, maxWidth: 980 }}>{subtitle}</div>
        <div style={{ display: "flex", marginTop: "auto", paddingTop: 22, borderTop: `2px solid ${C.line}`, justifyContent: "space-between", fontFamily: "Plex Mono", fontSize: 24, color: C.muted }}>
          <span>{footer}</span>
          <span style={{ color: C.accent }}>{brand}</span>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Plex Sans", data: sans600, weight: 600, style: "normal" },
        { name: "Plex Sans", data: sans400, weight: 400, style: "normal" },
        { name: "Plex Mono", data: mono500, weight: 500, style: "normal" },
      ],
    },
  );
}
