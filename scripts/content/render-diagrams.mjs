// Genera public/diagrams/*.svg a partir de content/diagrams/*.mmd (la fuente de verdad, en sintaxis Mermaid).
// El motor propio (diagram-engine.mjs) coloca los pasos con ELK y dibuja el SVG: no necesita navegador.
// Los mismos SVG se insertan en la página para que se puedan recorrer (ver src/components/diagram-figure.tsx).
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { renderDiagram } from "./diagram-engine.mjs";

const root = resolve(import.meta.dirname, "..", "..");
const srcDir = join(root, "content", "diagrams");
const outDir = join(root, "public", "diagrams");

mkdirSync(outDir, { recursive: true });
const sources = readdirSync(srcDir).filter((f) => f.endsWith(".mmd"));
const expected = new Set(sources.map((f) => basename(f, ".mmd") + ".svg"));

for (const file of sources) {
  const name = basename(file, ".mmd");
  const { svg } = await renderDiagram(readFileSync(join(srcDir, file), "utf8"), { idPrefix: name.replace(/\./g, "-") });
  writeFileSync(join(outDir, name + ".svg"), svg + "\n");
  console.log(`ok  ${file} -> public/diagrams/${name}.svg`);
}
for (const f of readdirSync(outDir)) {
  if (f.endsWith(".svg") && !expected.has(f)) {
    rmSync(join(outDir, f));
    console.log(`eliminado obsoleto: ${f}`);
  }
}
