// Genera CONTENT_SOURCES.md y CERTIFICACIONES.md a partir de content/*.json.
// No se editan a mano: los tests fallan si quedan desactualizados.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { LOCALES, ROOT, loadContent } from "./lib.mjs";

const TYPE_LABEL = {
  repo: "Archivo del repo",
  commit: "Commit",
  "git-analysis": "Análisis de git",
  profile: "Perfil de GitHub",
  pages: "Sitio GitHub Pages",
  certificate: "Certificado",
  confirmed: "Confirmado por René",
  live: "URL comprobada",
};

const esc = (s) => String(s ?? "").replaceAll("|", "\\|").replaceAll("\n", " ");

function usageIndex(C) {
  const usage = {};
  const add = (id, where) => (usage[id] ??= new Set()).add(where);
  const walk = (node, file, path) => {
    if (Array.isArray(node)) node.forEach((v, i) => walk(v, file, `${path}[${i}]`));
    else if (node && typeof node === "object") {
      const label = node.slug ?? node.title ?? node.group ?? node.institution ?? path;
      if (Array.isArray(node.src)) node.src.forEach((id) => add(id, `${file} → ${label}`));
      for (const [k, v] of Object.entries(node)) if (k !== "src") walk(v, file, k);
    }
  };
  for (const l of LOCALES) {
    walk(C.profile[l], `profile.${l}.json`, "$");
    walk(C.projects[l], `projects.${l}.json`, "$");
    for (const p of Object.values(C.pages[l])) (p.data.claims ?? []).forEach((id) => add(id, p.file.replace("content/", "")));
  }
  return usage;
}

export function renderContentSources(C) {
  const usage = usageIndex(C);
  const claims = Object.entries(C.sources.claims);
  const lines = [
    "# CONTENT_SOURCES.md",
    "",
    "> Archivo generado por `npm run content:sources` desde `content/sources.json`. No se edita a mano.",
    "",
    "Cada dato publicado en `content/` cita uno o más respaldos de esta lista (campo `src` en los JSON, `claims` en el frontmatter de las páginas MDX). Los tests (`npm run content:test`) fallan si:",
    "",
    "- un contenido cita un respaldo que no existe, o un respaldo no lo usa ningún contenido;",
    "- un número publicado no está en los `values` de los respaldos que cita ese contenido;",
    "- un texto en español no tiene su par en inglés con los mismos respaldos.",
    "",
    "## Repositorios citados",
    "",
    "| Alias | Repositorio |",
    "|---|---|",
    ...Object.entries(C.sources.repos).map(([k, v]) => `| \`${k}\` | ${esc(v)} |`),
    "",
    "## Resumen por tipo de respaldo",
    "",
    "| Tipo | Respaldos |",
    "|---|---|",
    ...Object.entries(TYPE_LABEL).map(([t, label]) => `| ${label} | ${claims.filter(([, c]) => c.type === t).length} |`),
    "",
    "## Datos confirmados por René (sin otro respaldo documental)",
    "",
    ...claims.filter(([, c]) => c.type === "confirmed").map(([id, c]) => `- **${id}**: ${c.claim}. *${c.ref}*`),
    "",
    "## Respaldo de cada dato",
    "",
    "| Id | Dato | Tipo | Fuente | Números que respalda | Dónde se usa |",
    "|---|---|---|---|---|---|",
    ...claims.map(([id, c]) =>
      `| \`${id}\` | ${esc(c.claim)} | ${TYPE_LABEL[c.type]} | ${esc(c.ref)} | ${c.values.join(", ") || "—"} | ${[...(usage[id] ?? [])].sort().map(esc).join("<br>")} |`,
    ),
    "",
  ];
  return lines.join("\n");
}

const STATUS = { ok: "✅ verificado", blocked: "⚠️ no verificable automáticamente", missing: "— sin link" };
const fmtDate = (d) => d ?? "—";

export function renderCertifications(C) {
  const { categories, items, checkedAt } = C.certs;
  const shown = items.filter((i) => i.show);
  const lines = [
    "# CERTIFICACIONES.md: inventario",
    "",
    "> Archivo generado por `npm run content:sources` desde `content/certifications.json`. No se edita a mano.",
    "",
    `Revisión de links: ${checkedAt}. Fuente: PDFs originales en la carpeta local de René (no se suben al repo). Imágenes web: \`public/certs/<id>.webp\` y \`<id>-thumb.webp\`, generadas con \`npm run certs:build\`.`,
    "",
    "## Resumen",
    "",
    `- ${items.length} documentos: ${items.filter((i) => i.tier === "certification").length} certificaciones, ${items.filter((i) => i.tier === "course").length} cursos y ${items.filter((i) => i.tier === "recognition").length} reconocimientos.`,
    `- ${shown.length} se muestran; ${items.length - shown.length} ocultos (motivo abajo).`,
    `- Verificación: ${items.filter((i) => i.verify.status === "ok").length} con link verificado, ${items.filter((i) => i.verify.status === "blocked").length} con link que bloquea la verificación automática y ${items.filter((i) => i.verify.status === "missing").length} sin link en el certificado.`,
    `- Vencidas: ${items.filter((i) => i.expires && i.expires < new Date().toISOString().slice(0, 10)).length}.`,
    "",
  ];
  for (const cat of [...categories].sort((a, b) => a.order - b.order)) {
    const rows = items.filter((i) => i.category === cat.id).sort((a, b) => a.relevance - b.relevance);
    lines.push(`## ${cat.label.es}`, "", "| # | Nombre | Emisor | Tipo | Emitida | Vence | ID / verificación | Habilidades | Se muestra |", "|---|---|---|---|---|---|---|---|---|");
    for (const i of rows) {
      const ver = i.verify.url ? `[${STATUS[i.verify.status]}](${i.verify.url})` : STATUS[i.verify.status];
      const id = i.credentialId ? `\`${i.credentialId}\`<br>${ver}` : ver;
      lines.push(`| ${i.relevance} | ${esc(i.name)} | ${esc(i.issuer)} | ${i.tier === "certification" ? "Certificación" : "Curso"}${i.hours ? ` (${i.hours} h)` : ""} | ${fmtDate(i.issued)} | ${fmtDate(i.expires)} | ${id} | ${esc(i.skills.es.join(", "))} | ${i.show ? "Sí" : "No"} |`);
    }
    lines.push("");
  }
  lines.push("## Reconocimientos", "", "| Nombre | Emisor | Fecha | Se muestra |", "|---|---|---|---|");
  for (const i of items.filter((i) => i.tier === "recognition").sort((a, b) => a.relevance - b.relevance)) {
    lines.push(`| ${esc(i.name)} | ${esc(i.issuer)} | ${fmtDate(i.issued)} | ${i.show ? "Sí" : `No: ${esc(i.hiddenReason)}`} |`);
  }
  lines.push("", "## Redacciones aplicadas a las imágenes web", "", "Los originales no se tocan. En las versiones web se cubrió con el color de fondo:", "");
  const reasons = {};
  for (const [id, m] of Object.entries(C.certImages)) for (const r of m.redactions) (reasons[r.reason] ??= []).push(id);
  const REASON_LABEL = { "oracle-candidate-id": "Número de candidato de Oracle impreso al pie (identificador personal de Oracle Testing)" };
  for (const [r, ids] of Object.entries(reasons)) lines.push(`- **${REASON_LABEL[r] ?? r}**: ${ids.length} certificados (${ids.join(", ")}).`);
  if (!Object.keys(reasons).length) lines.push("- Ninguna.");
  lines.push(
    "",
    "Revisados a mano y sin datos personales (CURP, dirección, teléfono, documentos): el resto de certificados. El nombre de archivo del certificado CCNA contiene la matrícula del Tec; no se publica (las imágenes usan el id).",
    "",
  );
  return lines.join("\n");
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const C = loadContent();
  writeFileSync(join(ROOT, "CONTENT_SOURCES.md"), renderContentSources(C));
  writeFileSync(join(ROOT, "CERTIFICACIONES.md"), renderCertifications(C));
  console.log("CONTENT_SOURCES.md y CERTIFICACIONES.md actualizados");
}
