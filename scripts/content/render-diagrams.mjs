// Renderiza content/diagrams/*.mmd a public/diagrams/*.svg con mermaid-cli.
// Usa el Chrome/Edge instalado (PUPPETEER_EXECUTABLE_PATH o rutas conocidas) para no
// descargar Chromium.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..", "..");
const srcDir = join(root, "content", "diagrams");
const outDir = join(root, "public", "diagrams");

const candidates = [
  process.env.PUPPETEER_EXECUTABLE_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].filter(Boolean);
const executablePath = candidates.find((p) => existsSync(p));
if (!executablePath) {
  console.error("No encontré Chrome/Edge. Define PUPPETEER_EXECUTABLE_PATH.");
  process.exit(1);
}

const puppeteerConfig = join(tmpdir(), `mmdc-puppeteer-${process.pid}.json`);
writeFileSync(puppeteerConfig, JSON.stringify({ executablePath, args: ["--no-sandbox"] }));
const mermaidConfig = join(tmpdir(), `mmdc-config-${process.pid}.json`);
writeFileSync(
  mermaidConfig,
  JSON.stringify({
    theme: "base",
    themeVariables: {
      fontFamily: "Inter, system-ui, sans-serif",
      fontSize: "15px",
      primaryColor: "#eef0f3",
      primaryBorderColor: "#8a94a3",
      primaryTextColor: "#1d2430",
      lineColor: "#5b6575",
      clusterBkg: "#fafbfc",
      clusterBorder: "#c9cfd8",
    },
    flowchart: { htmlLabels: true, curve: "basis" },
  }),
);

const mmdc = join(root, "node_modules", "@mermaid-js", "mermaid-cli", "src", "cli.js");
mkdirSync(outDir, { recursive: true });
const sources = readdirSync(srcDir).filter((f) => f.endsWith(".mmd"));
const expected = new Set(sources.map((f) => basename(f, ".mmd") + ".svg"));

try {
  for (const file of sources) {
    const out = join(outDir, basename(file, ".mmd") + ".svg");
    execFileSync(
      process.execPath,
      [mmdc, "-i", join(srcDir, file), "-o", out, "-p", puppeteerConfig, "-c", mermaidConfig, "-b", "transparent", "-q"],
      { stdio: "inherit" },
    );
    console.log(`ok  ${file} -> public/diagrams/${basename(out)}`);
  }
  for (const f of readdirSync(outDir)) {
    if (f.endsWith(".svg") && !expected.has(f)) {
      rmSync(join(outDir, f));
      console.log(`eliminado obsoleto: ${f}`);
    }
  }
} finally {
  rmSync(puppeteerConfig, { force: true });
  rmSync(mermaidConfig, { force: true });
}
