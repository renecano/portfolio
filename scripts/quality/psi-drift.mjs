// Revisión semanal: ¿el CI sigue dando lo mismo que PageSpeed Insights?
// Corre PSI en móvil sobre el sitio publicado (variable PSI_URL) y compara sus medianas con las
// del CI de la misma corrida. Avisa (no falla) si se separan más de MAX_DIFF puntos o si Google
// cambió de versión mayor de Lighthouse: en ese caso hay que repetir el estudio de calibración.
//
// Uso: PSI_URL=https://… node scripts/quality/psi-drift.mjs <results.json del CI>
import { appendFileSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { readReference } from "./cpu-calibration.mjs";
import { measure, readKey } from "./psi.mjs";

const PAGES = ["/es", "/en"];
const MAX_DIFF = 3;

const base = process.env.PSI_URL?.replace(/\/$/, "");
const summary = (text) => process.env.GITHUB_STEP_SUMMARY && appendFileSync(process.env.GITHUB_STEP_SUMMARY, text + "\n");
if (!base) {
  console.log("::notice::PSI_URL no está definida: se omite la comparación con PageSpeed Insights.");
  process.exit(0);
}

const ci = JSON.parse(readFileSync(resolve(process.argv[2]), "utf8"));
const reference = readReference();
const psi = await measure({ base, pages: PAGES, strategy: "mobile", runs: 3, key: readKey() });

const rows = [];
let drift = false;
for (const p of psi) {
  const ciRow = ci.results.find((r) => r.formFactor === "mobile" && r.path === p.path);
  if (!ciRow) continue;
  const diff = ciRow.scores.performance - p.median.performance;
  if (Math.abs(diff) > MAX_DIFF) {
    drift = true;
    console.log(`::warning::${p.path}: CI ${ciRow.scores.performance} y PageSpeed ${p.median.performance} (${diff > 0 ? "+" : ""}${diff}). Repite el estudio de calibración.`);
  }
  rows.push(`| \`${p.path}\` | ${ciRow.scores.performance} | ${p.median.performance} (${p.runs.map((r) => r.scores.performance).join(", ")}) | ${diff > 0 ? "+" : ""}${diff} |`);
}
const psiVersion = psi[0].runs[0].lighthouseVersion;
if (psiVersion.split(".")[0] !== reference.lighthouse.psi.split(".")[0]) {
  drift = true;
  console.log(`::warning::PageSpeed usa Lighthouse ${psiVersion} y k se midió con ${reference.lighthouse.psi}. Repite el estudio de calibración.`);
}
summary(["### CI frente a PageSpeed Insights (móvil)", "", `Sitio: ${base} · Lighthouse en PSI ${psiVersion} · k = ${reference.k} (medido el ${reference.measuredAt})`, "", "| Página | CI (mediana) | PSI (mediana y corridas) | Diferencia |", "|---|---|---|---|", ...rows, "", drift ? `⚠️ Diferencia mayor a ${MAX_DIFF} puntos o cambio de versión: repetir la calibración.` : `Dentro de ±${MAX_DIFF} puntos.`].join("\n"));
console.log(drift ? "Hay diferencias: ver avisos." : `CI y PageSpeed dentro de ±${MAX_DIFF} puntos.`);
