// Carga y validación del contenido del portafolio. Lo usan los tests (tests/*.test.mjs)
// y los generadores de documentación (build-docs.mjs).
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, relative, resolve } from "node:path";
import { parse as parseYaml } from "yaml";

export const ROOT = resolve(import.meta.dirname, "..", "..");
export const LOCALES = ["es", "en"];
export const CLAIM_TYPES = new Set(["repo", "commit", "git-analysis", "profile", "pages", "certificate", "confirmed", "live"]);

const readJson = (p) => JSON.parse(readFileSync(join(ROOT, p), "utf8"));

export function splitFrontmatter(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) throw new Error("MDX sin frontmatter");
  return { data: parseYaml(m[1]), body: m[2] };
}

export function loadContent() {
  const sources = readJson("content/sources.json");
  const certs = readJson("content/certifications.json");
  const profile = Object.fromEntries(LOCALES.map((l) => [l, readJson(`content/profile.${l}.json`)]));
  const projects = Object.fromEntries(LOCALES.map((l) => [l, readJson(`content/projects.${l}.json`)]));
  const ui = Object.fromEntries(LOCALES.map((l) => [l, readJson(`content/ui.${l}.json`)]));
  const pages = {};
  for (const l of LOCALES) {
    pages[l] = {};
    const dir = join(ROOT, "content", "projects", l);
    for (const f of readdirSync(dir).filter((f) => f.endsWith(".mdx"))) {
      const raw = readFileSync(join(dir, f), "utf8");
      pages[l][f.replace(/\.mdx$/, "")] = { file: `content/projects/${l}/${f}`, raw, ...splitFrontmatter(raw) };
    }
  }
  const diagrams = {};
  for (const f of readdirSync(join(ROOT, "content", "diagrams")).filter((f) => f.endsWith(".mmd"))) {
    diagrams[`content/diagrams/${f}`] = readFileSync(join(ROOT, "content", "diagrams", f), "utf8");
  }
  const manifestPath = join(ROOT, "content", "generated", "cert-images.json");
  const certImages = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, "utf8")) : {};
  return { sources, certs, profile, projects, ui, pages, diagrams, certImages };
}

// ---------- números respaldados ----------

// Número aislado (no pegado a letras: ESP8266, Ed25519, v1.4, HS256 o SHA-256 quedan fuera),
// con sufijo ordinal o de porcentaje opcional.
const NUMBER_RE = /(?<![\p{L}\d._\-/#])(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?(?:\s?%|º|°|er|ro|do|to|st|nd|rd|th)?(?![\p{L}\d])/gu;

export function normalizeNumber(intPart, frac) {
  const n = Number(intPart.replace(/,/g, "") + (frac ? `.${frac}` : ""));
  return n;
}

export function stripNonProse(text) {
  return text
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\]\([^)]*\)/g, "] ")
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, " ");
}

export function extractNumbers(text) {
  const out = [];
  for (const m of stripNonProse(text).matchAll(NUMBER_RE)) {
    const value = normalizeNumber(m[1], m[2]);
    if (Number.isInteger(value) && value >= 1990 && value <= 2030) continue; // años
    out.push({ value, raw: m[0] });
  }
  return out;
}

export function allowedValues(sources, ids) {
  const set = new Set();
  for (const id of ids) for (const v of sources.claims[id]?.values ?? []) set.add(Number(v));
  return set;
}

const SKIP_KEYS = new Set(["src", "slug", "links", "date", "issued", "expires", "credentialId", "match", "id", "email", "linkedin", "github", "locale", "evidence", "projectSlug", "url", "source", "$comment", "start", "end"]);

/** Recorre un JSON y devuelve los números de cada string con los claims heredados de sus ancestros. */
export function walkJsonNumbers(node, inherited = [], path = "$", out = []) {
  if (Array.isArray(node)) {
    node.forEach((v, i) => walkJsonNumbers(v, inherited, `${path}[${i}]`, out));
  } else if (node && typeof node === "object") {
    const here = Array.isArray(node.src) ? [...inherited, ...node.src] : inherited;
    for (const [k, v] of Object.entries(node)) {
      if (SKIP_KEYS.has(k)) continue;
      walkJsonNumbers(v, here, `${path}.${k}`, out);
    }
  } else if (typeof node === "string") {
    for (const n of extractNumbers(node)) out.push({ path, text: node, claims: inherited, ...n });
  }
  return out;
}

export function mdxStrings(page) {
  const fm = { ...page.data };
  delete fm.links;
  delete fm.claims;
  delete fm.slug;
  if (fm.diagram) fm.diagram = { alt: fm.diagram.alt };
  return [JSON.stringify(fm), page.body];
}

export function mermaidLabels(src) {
  return src
    .split(/\r?\n/)
    .filter((l) => !/^\s*(classDef|flowchart|direction|%%)/.test(l))
    .flatMap((l) => [...l.matchAll(/"([^"]*)"/g)].map((m) => m[1].replace(/<br\/?>/g, " ")))
    .join("\n");
}

// ---------- referencias ----------

export function collectSrcIds(node, out = new Set()) {
  if (Array.isArray(node)) node.forEach((v) => collectSrcIds(v, out));
  else if (node && typeof node === "object") {
    if (Array.isArray(node.src)) node.src.forEach((s) => out.add(s));
    Object.values(node).forEach((v) => collectSrcIds(v, out));
  }
  return out;
}

export function shapeOf(node) {
  if (Array.isArray(node)) return node.map(shapeOf);
  if (node && typeof node === "object") {
    return Object.fromEntries(
      Object.keys(node)
        .sort()
        .map((k) => [k, ["src", "slug", "links", "evidence", "date", "projectSlug", "email", "linkedin", "github", "start", "end", "highlight"].includes(k) ? node[k] : shapeOf(node[k])]),
    );
  }
  return node === null ? null : typeof node;
}

// ---------- privacidad ----------

export const PRIVACY_PATTERNS = [
  { name: "CURP", re: /\b[A-Z]{4}\d{6}[HM][A-Z]{5}[A-Z0-9]\d\b/ },
  { name: "matrícula del Tec", re: /\b[Aa]0\d{7}\b/ },
  { name: "correo institucional", re: /@tec\.mx\b/i },
  // Número de candidato de Oracle (9 dígitos) seguido del código de la certificación.
  { name: "ID de candidato Oracle", re: /\b\d{9}(?:OCI|OADB|OMBP|OFAAS|OCIS)[A-Z0-9]*\b/ },
  { name: "teléfono", re: /(?:\+52[\s-]?)\d{2,3}[\s-]?\d{3,4}[\s-]?\d{4}\b|\b\d{10}\b/ },
];
export const ALLOWED_EMAILS = new Set(["renecano.f@gmail.com"]);

export function textFiles(dirs, exts = [".json", ".mdx", ".mmd", ".svg", ".md"]) {
  const out = [];
  const walk = (d) => {
    for (const f of readdirSync(d)) {
      const p = join(d, f);
      if (statSync(p).isDirectory()) walk(p);
      else if (exts.includes(extname(f))) out.push(p);
    }
  };
  dirs.map((d) => join(ROOT, d)).filter(existsSync).forEach(walk);
  return out.map((p) => {
    const raw = readFileSync(p, "utf8");
    // En SVG solo cuenta el texto visible: coordenadas y estilos generan falsos positivos.
    const text = extname(p) === ".svg" ? visibleSvgText(raw) : raw;
    return { path: relative(ROOT, p).replaceAll("\\", "/"), text };
  });
}

export function visibleSvgText(svg) {
  return svg
    .replace(/<style[\s\S]*?<\/style>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ");
}

export function allUrls(text) {
  return [...text.matchAll(/https?:\/\/[^\s"'<>)\]]+/g)].map((m) => m[0].replace(/[.,;]+$/, ""));
}

// ---------- texto en componentes ----------

const LETTER = /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/;
const TEXT_ATTRS = ["aria-label", "title", "alt", "placeholder", "aria-description", "label"];

/** Quita comentarios conservando los saltos de línea (para reportar la línea correcta). */
function stripComments(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "))
    .replace(/(^|[^:"'])\/\/.*$/gm, (m, p1) => p1);
}

/**
 * Busca texto visible escrito directamente en un componente .tsx: nodos de texto JSX con
 * letras (entre `>` y `<`, sin llaves) y atributos de texto con valor literal.
 */
export function findHardcodedText(source) {
  const hits = [];
  stripComments(source)
    .split("\n")
    .forEach((line, i) => {
      for (const m of line.matchAll(/>([^<>{}`=]*)</g)) {
        const text = m[1].replace(/&[a-z]+;/g, " ").trim();
        // Entre genéricos de TypeScript (`PageProps<"/x">): Promise<Metadata>`) siempre hay
        // signos de código; el texto de interfaz no los lleva.
        if (!text || !LETTER.test(text) || /[();|&]/.test(text)) continue;
        hits.push({ line: i + 1, text });
      }
      for (const attr of TEXT_ATTRS) {
        for (const m of line.matchAll(new RegExp(`(?<![\\w-])${attr}="([^"]*)"`, "g"))) {
          if (LETTER.test(m[1])) hits.push({ line: i + 1, text: `${attr}="${m[1]}"` });
        }
      }
    });
  return hits;
}

