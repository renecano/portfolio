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

/** Tarjeta OG con la estética del sitio: papel claro, tinta, acento verde y líneas finas. */
export function ogCard({ eyebrow, title, subtitle, footer, brand }: { eyebrow: string; title: string; subtitle: string; footer: string; brand: string }) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#f4f6f5", color: "#111417", padding: "64px 72px", fontFamily: "Plex Sans" }}>
        <div style={{ display: "flex", fontFamily: "Plex Mono", fontSize: 26, color: "#0b6e4c" }}>{eyebrow}</div>
        <div style={{ display: "flex", marginTop: 28, fontSize: title.length > 18 ? 76 : 96, fontWeight: 600, letterSpacing: -3, lineHeight: 1.02 }}>{title}</div>
        <div style={{ display: "flex", marginTop: 24, fontSize: 34, lineHeight: 1.35, color: "#4a5560", maxWidth: 980 }}>{subtitle}</div>
        <div style={{ display: "flex", marginTop: "auto", paddingTop: 22, borderTop: "2px solid #111417", justifyContent: "space-between", fontFamily: "Plex Mono", fontSize: 24 }}>
          <span>{footer}</span>
          <span style={{ color: "#0b6e4c" }}>{brand}</span>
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
