// Contenido del chat "Habla con René": base de conocimiento generada y página "Cómo funciona".
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, test } from "node:test";
import { LOCALES, PRIVACY_PATTERNS, ROOT, loadContent, splitFrontmatter } from "../scripts/content/lib.mjs";
import { buildKnowledge, knowledgeVersion } from "../scripts/content/knowledge.mjs";

const C = loadContent();
const kb = buildKnowledge(C);
const read = (p) => readFileSync(join(ROOT, p), "utf8");

describe("base de conocimiento del chat", () => {
  test("los archivos generados están al día (npm run content:knowledge)", () => {
    const json = JSON.parse(read("content/generated/knowledge.json"));
    assert.equal(json.version, knowledgeVersion(kb));
    for (const l of LOCALES) {
      assert.equal(json[l], kb[l], `knowledge.json (${l}) no coincide con content/`);
      assert.equal(read(`content/generated/knowledge.${l}.md`), kb[l], `knowledge.${l}.md no coincide con content/`);
    }
  });

  test("da el mismo resultado con saltos de línea CRLF (Windows) que con LF (CI)", () => {
    const crlf = structuredClone(C);
    for (const l of LOCALES) for (const p of Object.values(crlf.pages[l])) p.body = p.body.replace(/\n/g, "\r\n");
    assert.deepEqual(buildKnowledge(crlf), kb);
  });

  test("incluye todos los proyectos en orden de ranking, con su caso completo", () => {
    for (const l of LOCALES) {
      const projects = [...C.projects[l].projects].sort((a, b) => a.rank - b.rank);
      let last = -1;
      for (const p of projects) {
        const at = kb[l].indexOf(`### ${p.rank}. ${p.title}\n`);
        assert.ok(at > last, `${l}: ${p.slug} falta o está fuera de orden`);
        last = at;
        const firstSection = splitFrontmatter(C.pages[l][p.slug].raw).body.match(/^## (.+)$/m)[1];
        assert.ok(kb[l].includes(`#### ${firstSection}`), `${l}: falta el cuerpo del caso de ${p.slug}`);
      }
    }
  });

  test("incluye perfil, logros, competencias y solo las certificaciones visibles", () => {
    for (const l of LOCALES) {
      const p = C.profile[l];
      for (const a of p.achievements) assert.ok(kb[l].includes(a.title), `${l}: falta el logro ${a.title}`);
      for (const s of p.skills) assert.ok(kb[l].includes(s.group), `${l}: falta el grupo ${s.group}`);
      for (const c of C.certs.items) {
        const listed = kb[l].includes(`: ${c.name}\n`);
        assert.equal(listed, !!c.show, `${l}: ${c.id} ${c.show ? "falta" : "no debería estar"}`);
      }
    }
  });

  test("no incluye el correo, datos privados ni respaldos internos", () => {
    for (const l of LOCALES) {
      assert.ok(!/@[\w-]+\.[\w.]+/.test(kb[l]), `${l}: contiene un correo`);
      for (const p of PRIVACY_PATTERNS) assert.ok(!p.re.test(kb[l]), `${l}: contiene ${p.name}`);
      assert.ok(!kb[l].includes('"src"') && !/\bsrc:/.test(kb[l]), `${l}: contiene respaldos internos`);
      assert.ok(!kb[l].includes("<!--"), `${l}: contiene comentarios`);
    }
  });

  test("cabe con holgura en el contexto (menos de 150,000 caracteres por idioma)", () => {
    for (const l of LOCALES) assert.ok(kb[l].length < 150_000, `${l}: ${kb[l].length} caracteres`);
  });
});

describe("página «Cómo funciona el chat»", () => {
  const KNOWN = new Set([
    "model",
    "ttsModel",
    "sttModel",
    "knowledgeUrl",
    "apiUrl",
    "libUrl",
    "sessionHours",
    "speechMinutes",
    "maxInputChars",
    "maxMessagesPerSession",
    "ratePerMinute",
    "ratePerDay",
    "maxResponseChars",
    "maxRecordingSeconds",
    "dailyBudgetUsd",
    "dailyHardLimitUsd",
  ]);
  const pages = Object.fromEntries(LOCALES.map((l) => [l, read(`content/pages/how-the-chat-works.${l}.md`).replace(/\r\n/g, "\n")]));
  const marks = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);

  test("los dos idiomas usan los mismos marcadores y todos existen", () => {
    assert.deepEqual(marks(pages.en).sort(), marks(pages.es).sort());
    for (const m of marks(pages.es)) assert.ok(KNOWN.has(m), `marcador desconocido {${m}}`);
  });

  test("no escribe cifras a mano: los límites salen de la configuración", () => {
    for (const l of LOCALES) {
      const body = pages[l].replace(/^---[\s\S]*?---/, "");
      assert.deepEqual(body.match(/\d+/g) ?? [], [], `how-the-chat-works.${l}.md tiene números escritos a mano`);
    }
  });

  test("tiene frontmatter con título y descripción y las mismas secciones", () => {
    const sections = (s) => (s.match(/^## /gm) ?? []).length;
    for (const l of LOCALES) {
      assert.match(pages[l], /^---\ntitle: ".+"\ndescription: ".+"\n---\n/);
    }
    assert.equal(sections(pages.en), sections(pages.es));
  });

  test("las frases de «no lo tengo» coinciden con el system prompt", () => {
    const prompt = read("src/lib/ai/prompt.ts");
    assert.ok(pages.es.includes("«Eso no lo tengo»") && prompt.includes('es: "Eso no lo tengo"'));
    assert.ok(pages.en.includes("“I don't have that”") && prompt.includes(`en: "I don't have that"`));
  });
});
