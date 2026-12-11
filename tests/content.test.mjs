import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, test } from "node:test";
import {
  ALLOWED_EMAILS,
  CLAIM_TYPES,
  LOCALES,
  PRIVACY_PATTERNS,
  ROOT,
  allUrls,
  allowedValues,
  collectSrcIds,
  extractNumbers,
  loadContent,
  mdxStrings,
  mermaidLabels,
  shapeOf,
  textFiles,
  walkJsonNumbers,
} from "../scripts/content/lib.mjs";

const C = loadContent();
const claimIds = new Set(Object.keys(C.sources.claims));

describe("registro de fuentes", () => {
  test("cada respaldo tiene texto, tipo válido, referencia y valores numéricos", () => {
    for (const [id, c] of Object.entries(C.sources.claims)) {
      assert.ok(c.claim?.length > 10, `${id}: falta el texto del respaldo`);
      assert.ok(CLAIM_TYPES.has(c.type), `${id}: tipo '${c.type}' no permitido`);
      assert.ok(c.ref?.length > 5, `${id}: falta la referencia`);
      assert.ok(Array.isArray(c.values) && c.values.every((v) => typeof v === "number"), `${id}: values debe ser una lista de números`);
    }
  });

  test("los respaldos 'confirmed' llevan fecha de confirmación", () => {
    for (const [id, c] of Object.entries(C.sources.claims)) {
      if (c.type === "confirmed") assert.match(c.ref, /20\d\d-\d\d-\d\d/, `${id}: falta la fecha en que el autor lo declaró`);
    }
  });

  test("todo id citado existe y todo respaldo se usa", () => {
    const used = new Set();
    for (const l of LOCALES) {
      collectSrcIds(C.profile[l], used);
      collectSrcIds(C.projects[l], used);
      for (const p of Object.values(C.pages[l])) (p.data.claims ?? []).forEach((c) => used.add(c));
    }
    const missing = [...used].filter((id) => !claimIds.has(id));
    assert.deepEqual(missing, [], `ids citados sin respaldo: ${missing.join(", ")}`);
    const orphans = [...claimIds].filter((id) => !used.has(id));
    assert.deepEqual(orphans, [], `respaldos que ningún contenido usa: ${orphans.join(", ")}`);
  });
});

describe("paridad español / inglés", () => {
  for (const kind of ["profile", "projects"]) {
    test(`${kind}: misma estructura, mismos respaldos y mismos links`, () => {
      const [es, en] = LOCALES.map((l) => {
        const rest = { ...C[kind][l] };
        delete rest.locale;
        return shapeOf(rest);
      });
      assert.deepEqual(en, es);
    });
  }

  test("cada proyecto tiene página en ambos idiomas con los mismos claims, links y stack", () => {
    for (const f of C.projects.es.projects) {
      for (const l of LOCALES) assert.ok(C.pages[l][f.slug], `falta content/projects/${l}/${f.slug}.mdx`);
      const [es, en] = LOCALES.map((l) => C.pages[l][f.slug].data);
      assert.deepEqual(en.claims, es.claims, `${f.slug}: claims distintos`);
      assert.deepEqual(en.links, es.links, `${f.slug}: links distintos`);
      assert.equal(en.stack.length, es.stack.length, `${f.slug}: stack distinto`);
    }
  });

  test("no hay páginas MDX huérfanas", () => {
    const slugs = new Set(C.projects.es.projects.map((f) => f.slug));
    for (const l of LOCALES) for (const slug of Object.keys(C.pages[l])) assert.ok(slugs.has(slug), `${l}/${slug}.mdx no está en projects.${l}.json`);
  });

  test("la lista de proyectos está completa y ordenada por ranking", () => {
    const areas = new Set(Object.keys(C.ui.es.projects.areas));
    for (const l of LOCALES) {
      const list = C.projects[l].projects;
      assert.deepEqual(list.map((p) => p.rank), list.map((_, i) => i + 1), `projects.${l}.json: ranking no consecutivo`);
      for (const p of list) {
        for (const k of ["title", "subtitle", "period", "role", "summary"]) assert.ok(p[k]?.trim(), `${l}/${p.slug}: falta ${k}`);
        assert.ok(p.fact?.label?.trim() && p.fact?.value?.trim(), `${l}/${p.slug}: falta el dato clave`);
        assert.ok(p.areas.length && p.areas.every((a) => areas.has(a)), `${l}/${p.slug}: áreas inválidas`);
        assert.ok(["large", "compact"].includes(p.size), `${l}/${p.slug}: size inválido`);
        assert.ok(p.tags.length >= 2, `${l}/${p.slug}: al menos 2 tecnologías`);
      }
    }
  });

  test("las páginas tienen las secciones requeridas en el mismo orden", () => {
    const required = {
      es: ["El problema", "Qué construí", "Arquitectura", "Resultados", "Límites conocidos", "Links"],
      en: ["The problem", "What I built", "Architecture", "Results", "Known limits", "Links"],
    };
    for (const l of LOCALES) {
      for (const [slug, p] of Object.entries(C.pages[l])) {
        const headings = [...p.body.matchAll(/^## (.+)$/gm)].map((m) => m[1].trim());
        assert.deepEqual(headings, required[l], `${l}/${slug}: secciones`);
      }
    }
  });
});

describe("cada número publicado tiene respaldo", () => {
  for (const l of LOCALES) {
    for (const kind of ["profile", "projects"]) {
      test(`${kind}.${l}.json`, () => {
        const bad = walkJsonNumbers(C[kind][l]).filter((n) => !allowedValues(C.sources, n.claims).has(n.value));
        assert.deepEqual(bad.map((b) => `${b.path}: "${b.raw}" en «${b.text}»`), []);
      });
    }
    test(`páginas MDX (${l})`, () => {
      const bad = [];
      for (const [slug, p] of Object.entries(C.pages[l])) {
        const allowed = allowedValues(C.sources, p.data.claims ?? []);
        for (const text of mdxStrings(p)) {
          for (const n of extractNumbers(text)) if (!allowed.has(n.value)) bad.push(`${slug}: "${n.raw}"`);
        }
      }
      assert.deepEqual(bad, []);
    });
  }

  test("diagramas: los números de las etiquetas están en los claims de su página", () => {
    const bad = [];
    for (const l of LOCALES) {
      for (const p of Object.values(C.pages[l])) {
        const src = C.diagrams[p.data.diagram.source];
        assert.ok(src, `${p.file}: no existe ${p.data.diagram.source}`);
        const allowed = allowedValues(C.sources, p.data.claims);
        for (const n of extractNumbers(mermaidLabels(src))) if (!allowed.has(n.value)) bad.push(`${p.data.diagram.source}: "${n.raw}"`);
      }
    }
    assert.deepEqual(bad, []);
  });

  test("el extractor ignora años, versiones pegadas a letras, URLs y código", () => {
    const got = extractNumbers("En 2026 usé ESP8266, Ed25519, HS256, SHA-256 y v1.4 en `main.py` (https://x.io/42); 1er lugar, 4º, 78.2% y 1,924 veh/h").map((n) => n.value);
    assert.deepEqual(got, [1, 4, 78.2, 1924]);
  });
});

describe("diagramas e imágenes", () => {
  test("cada página tiene diagrama SVG renderizado y texto alternativo", () => {
    for (const l of LOCALES) {
      for (const p of Object.values(C.pages[l])) {
        assert.ok(existsSync(join(ROOT, "public", p.data.diagram.src)), `${p.file}: falta ${p.data.diagram.src} (corre npm run content:diagrams)`);
        assert.ok(p.data.diagram.alt.length > 80, `${p.file}: alt del diagrama demasiado corto`);
        assert.ok(p.body.includes(`](${p.data.diagram.src})`), `${p.file}: el cuerpo no muestra el diagrama`);
      }
    }
  });

  test("cada .mmd tiene su versión en el otro idioma", () => {
    const names = Object.keys(C.diagrams);
    for (const n of names) {
      const other = n.endsWith(".es.mmd") ? n.replace(".es.mmd", ".en.mmd") : n.replace(".en.mmd", ".es.mmd");
      assert.ok(names.includes(other), `falta ${other}`);
    }
  });
});

describe("certificaciones", () => {
  const items = C.certs.items;
  const cats = new Set(C.certs.categories.map((c) => c.id));
  const today = new Date().toISOString().slice(0, 10);

  test("ids únicos y campos obligatorios", () => {
    const ids = items.map((i) => i.id);
    assert.equal(new Set(ids).size, ids.length, "ids repetidos");
    for (const it of items) {
      assert.ok(it.name && it.issuer && it.match, `${it.id}: faltan name/issuer/match`);
      assert.ok(["certification", "course", "recognition"].includes(it.tier), `${it.id}: tier inválido`);
      if (it.tier !== "recognition") assert.ok(cats.has(it.category), `${it.id}: categoría '${it.category}' inválida`);
      if (it.issued) assert.match(it.issued, /^\d{4}-\d{2}-\d{2}$/, `${it.id}: fecha de emisión`);
      if (it.expires) assert.ok(it.expires > it.issued, `${it.id}: vence antes de emitirse`);
    }
  });

  test("el nombre de archivo de coincidencia no contiene datos personales", () => {
    for (const it of items) for (const p of PRIVACY_PATTERNS) assert.ok(!p.re.test(it.match), `${it.id}: match contiene ${p.name}`);
  });

  test("relevancia única dentro de cada categoría", () => {
    for (const cat of cats) {
      const r = items.filter((i) => i.category === cat).map((i) => i.relevance);
      assert.equal(new Set(r).size, r.length, `relevancia repetida en ${cat}`);
    }
  });

  test("verificación: 'ok' y 'blocked' requieren URL; 'missing' no la inventa", () => {
    for (const it of items) {
      assert.ok(["ok", "blocked", "missing"].includes(it.verify.status), `${it.id}: estado de verificación inválido`);
      if (it.verify.status === "missing") assert.equal(it.verify.url, null, `${it.id}: URL sin verificar marcada como missing`);
      else assert.match(it.verify.url, /^https:\/\//, `${it.id}: URL de verificación`);
    }
  });

  test("las vencidas no se muestran", () => {
    for (const it of items) if (it.expires && it.expires < today) assert.equal(it.show, false, `${it.id} venció el ${it.expires}`);
  });

  test("texto alternativo y habilidades en ambos idiomas", () => {
    for (const it of items.filter((i) => i.show)) {
      for (const l of LOCALES) assert.ok(it.alt[l]?.length >= 40, `${it.id}: alt.${l} demasiado corto`);
      assert.equal(it.skills.es.length, it.skills.en.length, `${it.id}: habilidades distintas entre idiomas`);
    }
  });

  test("cada certificación visible tiene imagen y miniatura WebP, y solo esas", () => {
    const shown = items.filter((i) => i.show);
    for (const it of shown) {
      const m = C.certImages[it.id];
      assert.ok(m, `${it.id}: no está en content/generated/cert-images.json (corre npm run certs:build)`);
      for (const v of [m.full, m.thumb]) assert.ok(existsSync(join(ROOT, "public", v.src)), `${it.id}: falta ${v.src}`);
      assert.ok(m.thumb.width <= 480 && m.full.width <= 1400, `${it.id}: tamaños fuera de rango`);
    }
    const files = readdirSync(join(ROOT, "public", "certs"));
    assert.equal(files.length, shown.length * 2, "hay imágenes de más o de menos en public/certs");
    assert.ok(files.every((f) => f.endsWith(".webp")), "public/certs solo debe tener WebP");
  });

  test("las redacciones pedidas se aplicaron", () => {
    for (const it of items.filter((i) => i.show)) {
      const applied = new Set((C.certImages[it.id]?.redactions ?? []).map((r) => r.reason));
      for (const r of it.redact ?? []) assert.ok(applied.has(r), `${it.id}: falta redactar ${r}`);
    }
  });

  test("las evidencias de logros apuntan a certificados visibles", () => {
    const visible = new Set(items.filter((i) => i.show).map((i) => i.id));
    for (const l of LOCALES) for (const a of C.profile[l].achievements) if (a.evidence) assert.ok(visible.has(a.evidence), `${a.title}: evidencia ${a.evidence} no visible`);
  });
});

describe("privacidad y seguridad", () => {
  const files = textFiles(["content", "public"]);

  test("ningún archivo publicado contiene datos personales", () => {
    const hits = [];
    for (const f of files) for (const p of PRIVACY_PATTERNS) if (p.re.test(f.text)) hits.push(`${f.path}: ${p.name}`);
    assert.deepEqual(hits, []);
  });

  test("el único correo publicado es el de contacto", () => {
    const emails = new Set(files.flatMap((f) => [...f.text.matchAll(/[\w.+-]+@[\w-]+\.[\w.]+/g)].map((m) => m[0])));
    const extra = [...emails].filter((e) => !ALLOWED_EMAILS.has(e) && !/\.(svg|png|webp)$/.test(e));
    assert.deepEqual(extra, []);
  });

  test("no hay originales ni secretos en el árbol publicado", () => {
    // Los únicos PDF permitidos son los CV generados desde content/ (public/cv/).
    const all = textFiles(["content", "public"], [".pdf", ".env", ".key", ".pem"]).filter((f) => !/^public\/cv\/rene-cano-cv-(es|en)\.pdf$/.test(f.path));
    assert.deepEqual(all.map((f) => f.path), []);
    const secretRe = /(sk-ant-|sk-[A-Za-z0-9]{20}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{35}|-----BEGIN)/;
    assert.deepEqual(files.filter((f) => secretRe.test(f.text)).map((f) => f.path), []);
  });

  test("todos los links son https", () => {
    const bad = files.filter((f) => f.path.startsWith("content/")).flatMap((f) => allUrls(f.text).filter((u) => !u.startsWith("https://")).map((u) => `${f.path}: ${u}`));
    assert.deepEqual(bad, []);
  });
});

describe("el validador detecta errores (pruebas negativas)", () => {
  test("un número sin respaldo se reporta", () => {
    const fake = { src: ["umx.results"], text: "Precisión de 99.84% y espera de 66.2 s" };
    const bad = walkJsonNumbers(fake).filter((n) => !allowedValues(C.sources, n.claims).has(n.value));
    assert.deepEqual(bad.map((b) => b.value), [99.84]);
  });

  test("sin src heredado, cualquier número se reporta", () => {
    const bad = walkJsonNumbers({ items: [{ text: "54 tablas" }] });
    assert.equal(bad.length, 1);
    assert.deepEqual(allowedValues(C.sources, bad[0].claims), new Set());
  });

  test("los patrones de privacidad reconocen datos reales de ejemplo", () => {
    const samples = { CURP: "GODE561231HDFRRN09", "matrícula del Tec": "A01234567", "correo institucional": "alguien@tec.mx", "ID de candidato Oracle": "123456789OCI25GAIOCP", teléfono: "+52 722 123 4567" };
    for (const p of PRIVACY_PATTERNS) assert.ok(p.re.test(samples[p.name]), `no detecta ${p.name}`);
  });

  test("los patrones de privacidad no marcan seriales públicos", () => {
    for (const s of ["OA-2025-0911001702345", "dd640075-e9a7-49d3-ad9c-e75d19beb886", "UC-29fb948b-3356-4141-8a5e-c56fb03acda7", "N0GQB6BU8V1B"]) {
      for (const p of PRIVACY_PATTERNS) assert.ok(!p.re.test(s), `${p.name} marca ${s}`);
    }
  });

  test("un id de respaldo inexistente se detecta", () => {
    assert.ok(!claimIds.has("umx.inventado"));
    assert.ok(claimIds.has("umx.results"));
  });
});

describe("documentación generada", () => {
  test("CONTENT_SOURCES.md y CERTIFICACIONES.md están al día (npm run content:sources)", async () => {
    const { readFileSync } = await import("node:fs");
    const { renderContentSources, renderCertifications } = await import("../scripts/content/build-docs.mjs");
    assert.equal(readFileSync(join(ROOT, "CONTENT_SOURCES.md"), "utf8"), renderContentSources(C));
    assert.equal(readFileSync(join(ROOT, "CERTIFICACIONES.md"), "utf8"), renderCertifications(C));
  });
});

describe("textos de interfaz (ui.*.json)", () => {
  test("misma estructura en español e inglés", () => {
    const keys = (o) => Object.fromEntries(Object.keys(o).sort().map((k) => [k, typeof o[k] === "object" ? keys(o[k]) : typeof o[k]]));
    assert.deepEqual(keys(C.ui.en), keys(C.ui.es));
  });

  test("los placeholders ICU coinciden entre idiomas", () => {
    const placeholders = (o, out = {}, p = "") => {
      for (const [k, v] of Object.entries(o)) {
        if (typeof v === "string") out[p + k] = [...v.matchAll(/\{(\w+)/g)].map((m) => m[1]).sort();
        else placeholders(v, out, `${p}${k}.`);
      }
      return out;
    };
    assert.deepEqual(placeholders(C.ui.en), placeholders(C.ui.es));
  });

  test("no publican números sin respaldo", () => {
    for (const l of LOCALES) {
      const bad = walkJsonNumbers(C.ui[l]).map((n) => `${n.path}: ${n.raw}`);
      assert.deepEqual(bad, [], `ui.${l}.json`);
    }
  });
});

describe("ningún texto escrito directamente en componentes", () => {
  test("los .tsx de src/ solo muestran texto que viene de content/", async () => {
    const { readdirSync, readFileSync, statSync } = await import("node:fs");
    const { findHardcodedText } = await import("../scripts/content/lib.mjs");
    const walk = (d) => readdirSync(d).flatMap((f) => {
      const p = join(d, f);
      return statSync(p).isDirectory() ? walk(p) : p.endsWith(".tsx") ? [p] : [];
    });
    const hits = walk(join(ROOT, "src")).flatMap((f) => findHardcodedText(readFileSync(f, "utf8")).map((h) => `${f.replace(ROOT, "")}:${h.line} ${h.text}`));
    assert.deepEqual(hits, []);
  });

  test("el detector reconoce texto y atributos literales", async () => {
    const { findHardcodedText } = await import("../scripts/content/lib.mjs");
    const hits = findHardcodedText('<p>Hola mundo</p>\n<span>Hola</span>\n<a aria-label="Abrir">{t("x")}</a>\nconst m: Promise<Metadata> = x;');
    assert.deepEqual(hits.map((h) => h.text), ["Hola mundo", "Hola", 'aria-label="Abrir"']);
  });
});
