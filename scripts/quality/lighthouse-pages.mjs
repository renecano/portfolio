// Qué páginas mide Lighthouse en CI y cómo se reparten entre trabajos paralelos.
//
// Las páginas se agrupan por par de idiomas (inicio, cada proyecto, la página del chat): cada grupo
// es un trabajo de la matriz, en su propia máquina. En un PR a main (y en la corrida semanal o
// manual) se miden todos los grupos; en un push intermedio, solo los que el cambio puede afectar.
//
// Para saber qué afecta un archivo de src/ se recorren los imports desde cada ruta medida: así la
// regla no se desactualiza cuando un componente pasa a usarse en otra página. Ante la duda, todo.
//
// Uso en CI: node scripts/quality/lighthouse-pages.mjs --mode full|affected [--base <sha>]
// Escribe en $GITHUB_OUTPUT: matrix (JSON con los grupos) y count.
import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = resolve(import.meta.dirname, "..", "..");
const ALL = "all";

/**
 * Grupos de páginas a partir del contenido: cada uno con sus dos idiomas. La página del chat solo existe con el chat
 * prendido (NEXT_PUBLIC_CHAT_ENABLED=true): apagado responde 404 y no se mide.
 */
export function pageGroups(root = ROOT, { chat = process.env.NEXT_PUBLIC_CHAT_ENABLED === "true" } = {}) {
  const slugs = JSON.parse(readFileSync(join(root, "content", "projects.es.json"), "utf8")).projects.map((p) => p.slug);
  return [
    { id: "home", pages: ["/es", "/en"] },
    ...slugs.map((s) => ({ id: s, pages: [`/es/proyectos/${s}`, `/en/projects/${s}`] })),
    ...(chat ? [{ id: "chat", pages: ["/es/como-funciona-el-chat", "/en/how-the-chat-works"] }] : []),
  ];
}

// Rutas medidas → grupos que cubren. El layout envuelve todas.
const ENTRIES = {
  "src/app/[locale]/layout.tsx": ALL,
  "src/app/globals.css": ALL,
  "src/app/[locale]/page.tsx": ["home"],
  "src/app/[locale]/projects/[slug]/page.tsx": ["@projects"],
  "src/app/[locale]/how-the-chat-works/page.tsx": ["chat"],
};

// Archivos que no cambian lo que se pinta en las páginas medidas.
const IGNORED = [
  /^[^/]+\.md$/, // README, RANKING, AGENTS…
  /^docs\//,
  /^private\//,
  /^e2e\//,
  /^tests\//,
  /\/__tests__\//,
  /\.test\.(ts|tsx|mjs)$/,
  /^content\/README\.md$/,
  /^content\/sources\.json$/,
  /^public\/cv\//,
  /^scripts\/(?!quality\/((lighthouse|lighthouse-pages|cpu-calibration)\.mjs|psi-reference\.json)$)/,
  /^\.github\/(?!workflows\/ci\.yml$)/,
  /^(playwright|vitest)\.config\.ts$/,
  /^eslint\.config\.mjs$/,
  /^\.(gitignore|gitattributes|env\.example)$/,
  /^src\/app\/\[locale\]\/(.+\/)?opengraph-image\.tsx$/,
  /^src\/app\/\[locale\]\/(not-found\.tsx|\[\.\.\.rest\]\/)/,
  /^src\/app\/(robots|sitemap)\.ts$/,
  /^src\/instrumentation\.ts$/,
];

const SOURCE_EXT = [".ts", ".tsx", ".js", ".mjs", ".json", ".css"];

function listFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? listFiles(p) : [p];
  });
}

function resolveImport(root, fromFile, spec) {
  let base;
  if (spec.startsWith("@/")) base = join(root, "src", spec.slice(2));
  else if (spec.startsWith("@content/")) base = join(root, "content", spec.slice(9));
  else if (spec.startsWith(".")) base = resolve(dirname(fromFile), spec);
  else return null; // paquete de node_modules
  for (const candidate of [base, ...SOURCE_EXT.map((e) => base + e), ...SOURCE_EXT.map((e) => join(base, "index" + e))]) {
    if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
  }
  return null;
}

const toRepo = (root, p) => relative(root, p).split("\\").join("/");

/** Grafo inverso de imports de src/: archivo → archivos que lo importan. */
export function importedBy(root = ROOT) {
  const reverse = new Map();
  const files = listFiles(join(root, "src")).filter((f) => /\.(ts|tsx|css)$/.test(f) && !f.includes("__tests__"));
  const re = /(?:from\s+|import\s*\(\s*|import\s+|@import\s+)["']([^"']+)["']/g;
  for (const file of files) {
    const text = readFileSync(file, "utf8");
    for (const [, spec] of text.matchAll(re)) {
      const target = resolveImport(root, file, spec);
      if (!target) continue;
      const key = toRepo(root, target);
      if (!reverse.has(key)) reverse.set(key, new Set());
      reverse.get(key).add(toRepo(root, file));
    }
  }
  return reverse;
}

/** Rutas medidas que llegan a `file` siguiendo los imports (incluido el propio archivo). */
function reachingEntries(file, reverse) {
  const seen = new Set([file]);
  const queue = [file];
  while (queue.length) {
    for (const parent of reverse.get(queue.shift()) ?? []) {
      if (seen.has(parent)) continue;
      seen.add(parent);
      queue.push(parent);
    }
  }
  return [...seen].filter((f) => f in ENTRIES);
}

/** Grupos que un archivo cambiado puede afectar: ALL, una lista de ids o [] si ninguno. */
export function groupsForFile(file, { groups, reverse }) {
  const f = file.split("\\").join("/");
  if (IGNORED.some((re) => re.test(f))) return [];
  const slugs = groups.filter((g) => g.id !== "home" && g.id !== "chat").map((g) => g.id);
  let m;
  if ((m = f.match(/^content\/projects\/(?:es|en)\/([^/]+)\.mdx$/)) || (m = f.match(/^(?:content|public)\/diagrams\/([^./]+)[./]/))) {
    return slugs.includes(m[1]) ? [m[1]] : ALL;
  }
  // Las miniaturas de las tarjetas de inicio salen de la misma carpeta.
  if ((m = f.match(/^public\/projects\/([^/]+)\//))) return slugs.includes(m[1]) ? [m[1], "home"] : ALL;
  if (/^content\/pages\/how-the-chat-works\.(es|en)\.md$/.test(f) || /^content\/generated\/knowledge\./.test(f)) return ["chat"];
  if (/^public\/(profile|certs)\//.test(f)) return ["home"];
  if (f.startsWith("src/") || /^content\/[^/]+\.json$/.test(f) || /^content\/generated\/[^/]+\.json$/.test(f)) {
    if (f.startsWith("src/app/api/")) return ["home"]; // el panel del chat solo vive en inicio
    const entries = reachingEntries(f, reverse);
    if (!entries.length) return ALL; // no lo importa ninguna ruta (proxy, i18n…): lo carga Next por fuera
    const out = new Set();
    for (const e of entries) {
      if (ENTRIES[e] === ALL) return ALL;
      for (const id of ENTRIES[e]) (id === "@projects" ? slugs : [id]).forEach((s) => out.add(s));
    }
    return [...out];
  }
  return ALL;
}

/** Grupos a medir para una lista de archivos cambiados (en el orden de `groups`). */
export function affectedGroups(changed, { groups, reverse }) {
  const ids = new Set();
  for (const file of changed) {
    const g = groupsForFile(file, { groups, reverse });
    if (g === ALL) return groups;
    g.forEach((id) => ids.add(id));
  }
  return groups.filter((g) => ids.has(g.id));
}

function changedFiles(base) {
  if (!base || /^0+$/.test(base)) return null;
  try {
    execFileSync("git", ["fetch", "--no-tags", "--depth=1", "origin", base], { cwd: ROOT, stdio: "ignore" });
    return execFileSync("git", ["diff", "--name-only", base, "HEAD"], { cwd: ROOT, encoding: "utf8" }).split("\n").filter(Boolean);
  } catch {
    return null; // sin historial para comparar: se mide todo
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arg = (name) => process.argv[process.argv.indexOf(name) + 1];
  const mode = process.argv.includes("--mode") ? arg("--mode") : "full";
  const groups = pageGroups();
  let selected = groups;
  let reason = "suite completa";
  if (mode === "affected") {
    const changed = changedFiles(process.argv.includes("--base") ? arg("--base") : undefined);
    if (changed) {
      selected = affectedGroups(changed, { groups, reverse: importedBy() });
      reason = `${changed.length} archivo(s) cambiado(s)`;
    } else reason = "sin commit base para comparar: suite completa";
  }
  console.log(`Lighthouse (${reason}): ${selected.length} de ${groups.length} grupos → ${selected.map((g) => g.id).join(", ") || "ninguno"}`);
  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(process.env.GITHUB_OUTPUT, `matrix=${JSON.stringify(selected)}\ncount=${selected.length}\n`);
  }
}
