// Genera la base de conocimiento del chat desde content/:
//   content/generated/knowledge.{es,en}.md  (para revisarla a simple vista)
//   content/generated/knowledge.json        (la que importa el servidor)
// Los tests fallan si estos archivos no coinciden con el contenido actual.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, loadContent } from "./lib.mjs";
import { buildKnowledge, knowledgeVersion } from "./knowledge.mjs";

const kb = buildKnowledge(loadContent());
const version = knowledgeVersion(kb);
for (const locale of ["es", "en"]) {
  writeFileSync(join(ROOT, "content", "generated", `knowledge.${locale}.md`), kb[locale]);
}
writeFileSync(join(ROOT, "content", "generated", "knowledge.json"), `${JSON.stringify({ version, ...kb }, null, 2)}\n`);
console.log(`ok  content/generated/knowledge.{es,en}.md y knowledge.json (versión ${version}, ${kb.es.length} + ${kb.en.length} caracteres)`);
