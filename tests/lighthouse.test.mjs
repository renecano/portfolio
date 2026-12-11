import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { fitK, linearFit, measuredRange } from "../scripts/quality/calibration-fit.mjs";
import { cpuMultiplierFor, median, readReference } from "../scripts/quality/cpu-calibration.mjs";
import { mergeShards, renderMarkdown } from "../scripts/quality/lighthouse-merge.mjs";
import { affectedGroups, groupsForFile, importedBy, pageGroups } from "../scripts/quality/lighthouse-pages.mjs";
import { readKey, redact } from "../scripts/quality/psi.mjs";

describe("calibración del multiplicador de CPU contra PageSpeed Insights", () => {
  it("multiplicador = k × BenchmarkIndex, redondeado a 0.1", () => {
    assert.equal(cpuMultiplierFor(2340, 0.0017), 4);
    assert.equal(cpuMultiplierFor(4283, 0.0017), 7.3);
    assert.equal(cpuMultiplierFor(1300, 0.002), 2.6);
  });

  it("crece con el BenchmarkIndex: una máquina más rápida necesita más freno", () => {
    const ms = [700, 1300, 2300, 3600, 4300].map((bi) => cpuMultiplierFor(bi, 0.0017));
    assert.deepEqual(ms, [...ms].sort((a, b) => a - b));
  });

  it("rechaza una máquina más lenta que el móvil emulado o valores inválidos", () => {
    assert.throws(() => cpuMultiplierFor(400, 0.0017), /demasiado lenta/);
    assert.throws(() => cpuMultiplierFor(Number.NaN, 0.0017), /inválido/);
    assert.throws(() => cpuMultiplierFor(2000, 0), /k inválido/);
  });

  it("el k del repo existe, es positivo y viene con su evidencia", () => {
    const ref = readReference();
    assert.ok(ref.k > 0);
    assert.match(ref.measuredAt, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(Object.keys(ref.psi.pages).length >= 3, "medianas de PSI de al menos 3 páginas");
    assert.ok(ref.study.replicas.length >= 3, "al menos 3 máquinas en el estudio");
    for (const p of Object.values(ref.psi.pages)) assert.ok(p.runs.length >= 3);
  });

  it("median: impar, par y sin datos", () => {
    assert.equal(median([94, 98, 95]), 95);
    assert.equal(median([94, 98, 95, 97]), 96);
    assert.throws(() => median([]));
  });
});

describe("ajuste de k", () => {
  it("recta exacta: despeja el multiplicador con el que el CI da lo mismo que PSI", () => {
    // puntaje = 110 − 4 × m → para 94, m = 4.
    const line = [3, 4, 5, 6].map((m) => [m, 110 - 4 * m]);
    const { k, fits, maxAbsError } = fitK([{ replica: "a", benchmarkIndex: 2000, pages: { "/es": line } }], { "/es": 94 });
    assert.equal(fits[0].mStar, 4);
    assert.equal(k, 4 / 2000);
    assert.ok(maxAbsError < 1e-9);
  });

  it("dos máquinas con distinto BenchmarkIndex: k es la mediana y se reporta el error", () => {
    const pages = (shift) => ({ "/en": [3, 4, 5, 6, 7, 8, 9].map((m) => [m, 110 - 4 * (m - shift)]) });
    const out = fitK(
      [
        { replica: "lenta", benchmarkIndex: 2000, pages: pages(0) },
        { replica: "rápida", benchmarkIndex: 4000, pages: pages(4) },
      ],
      { "/en": 94 },
    );
    assert.deepEqual(out.fits.map((f) => f.mStar), [4, 8]);
    assert.equal(out.k, 0.002);
  });

  it("deja fuera una página que no depende de la CPU (como Helada), en todas las máquinas", () => {
    const flat = [[1.5, 98], [2, 97], [3, 98], [4, 97]];
    const line = [1.5, 2, 3, 4].map((m) => [m, 104 - 4 * m]);
    const out = fitK(
      [
        { replica: "a", benchmarkIndex: 2000, pages: { "/helada": flat, "/en": line } },
        { replica: "b", benchmarkIndex: 2000, pages: { "/helada": flat, "/en": line } },
      ],
      { "/helada": 95, "/en": 94 },
    );
    assert.deepEqual(out.cpuInsensitive, ["/helada"]);
    assert.ok(out.fits.filter((f) => f.path === "/helada").every((f) => !f.usable && /no depende de la CPU/.test(f.reason)));
    assert.equal(out.k, 2.5 / 2000);
  });

  it("descarta multiplicadores no positivos, R² bajo y extrapolaciones", () => {
    const pages = {
      "/neg": [1.5, 2, 3, 4].map((m) => [m, 90 - 4 * m]), // PSI 99 → m* negativo
      "/ruido": [[1.5, 99], [2, 92], [3, 98], [4, 90]], // R² bajo
      "/fuera": [1.5, 2, 3, 4].map((m) => [m, 110 - 4 * m]), // PSI 92 → m* = 4.5, fuera de 1.5–4
      "/ok": [1.5, 2, 3, 4].map((m) => [m, 104 - 4 * m]),
    };
    const out = fitK([{ replica: "a", benchmarkIndex: 2000, pages }], { "/neg": 99, "/ruido": 95, "/fuera": 92, "/ok": 94 });
    const reason = (p) => out.fits.find((f) => f.path === p).reason;
    assert.match(reason("/neg"), /no es positivo/);
    assert.match(reason("/ruido"), /poco confiable/);
    assert.match(reason("/fuera"), /fuera del rango/);
    assert.equal(out.k, 2.5 / 2000);
  });

  it("una página con PSI en 100 no entra al ajuste (saturada)", () => {
    const line = [3, 4, 5, 6].map((m) => [m, 110 - 4 * m]);
    const out = fitK([{ replica: "a", benchmarkIndex: 2000, pages: { "/es": line, "/en": line } }], { "/es": 100, "/en": 94 });
    assert.equal(out.fits.find((f) => f.path === "/es").reason, "PSI en 100: saturado");
    assert.equal(out.k, 0.002);
  });

  it("rango medido: tabla por multiplicador y los que quedan a ±3 de PSI en todas las páginas", () => {
    const rep = (bi, es, en) => ({ replica: bi, benchmarkIndex: bi, pages: { "/es": es, "/en": en } });
    const out = measuredRange(
      [
        rep(2300, [[1.5, 97], [3, 97], [4, 94]], [[1.5, 98], [3, 97], [4, 96]]),
        rep(2350, [[1.5, 96], [3, 97], [4, 95]], [[1.5, 97], [3, 97], [4, 95]]),
      ],
      { "/es": 99, "/en": 99 },
    );
    assert.deepEqual(out.multipliers, [1.5, 3, 4]);
    assert.deepEqual(out.table["/es"].byMultiplier.map((x) => x.diff), [-2.5, -2, -4.5]);
    assert.deepEqual(out.within, [1.5, 3]);
  });

  it("linearFit da R² 1 en una recta", () => {
    assert.equal(linearFit([[1, 2], [2, 4], [3, 6]]).r2, 1);
  });
});

describe("PageSpeed Insights", () => {
  it("la llave nunca sale en un mensaje", () => {
    assert.equal(redact("fallo en https://x/?key=ABC123&url=y", "ABC123"), "fallo en https://x/?key=***&url=y");
  });

  it("lee la llave del entorno o de .env.local, y falla claro si no hay", () => {
    assert.equal(readKey({ PSI_API_KEY: " abc " }), "abc");
    assert.throws(() => readKey({}, "/no/existe"), /Falta PSI_API_KEY/);
  });
});

describe("páginas afectadas por un cambio", () => {
  const groups = pageGroups(undefined, { chat: true });
  const reverse = importedBy();
  const ids = (files) => affectedGroups(files, { groups, reverse }).map((g) => g.id);
  const slugs = groups.map((g) => g.id).filter((id) => id !== "home" && id !== "chat");

  it("hay un grupo por proyecto más inicio y el chat, cada uno con sus dos idiomas", () => {
    assert.equal(groups.length, slugs.length + 2);
    for (const g of groups) assert.deepEqual(g.pages.map((p) => p.slice(0, 4)), ["/es", "/en"].map((l) => (g.id === "home" ? l : `${l}/`)));
  });

  it("con el chat apagado (por defecto) la página del chat no se mide", () => {
    const off = pageGroups(undefined, { chat: false });
    assert.equal(off.some((g) => g.id === "chat"), false);
    assert.equal(off.length, slugs.length + 1);
    const offIds = (files) => affectedGroups(files, { groups: off, reverse }).map((g) => g.id);
    assert.equal(offIds(["src/lib/ai/public-info.ts"]).includes("chat"), false);
    assert.equal(pageGroups().some((g) => g.id === "chat"), process.env.NEXT_PUBLIC_CHAT_ENABLED === "true");
  });

  it("documentación y pruebas no disparan Lighthouse", () => {
    assert.deepEqual(ids(["README.md", "docs/brand/README.md", "e2e/pages.spec.ts", "tests/content.test.mjs", "src/lib/ai/__tests__/core.test.ts", "scripts/quality/report.mjs"]), []);
  });

  it("un componente solo de inicio mide solo inicio; uno compartido, todas las páginas que lo usan", () => {
    assert.deepEqual(ids(["src/components/hero.tsx"]), ["home"]);
    assert.deepEqual(ids(["src/components/project-media.tsx"]), slugs);
    assert.deepEqual(ids(["src/components/case-markdown.tsx"]), [...slugs, "chat"]);
    assert.deepEqual(ids(["src/lib/ai/public-info.ts"]), ["chat"]);
  });

  it("el contenido de un proyecto mide ese proyecto (y sus imágenes también inicio)", () => {
    assert.deepEqual(ids(["content/projects/es/helada.mdx", "content/diagrams/helada.en.mmd"]), ["helada"]);
    assert.deepEqual(ids(["public/projects/helada/demo.webp"]), ["home", "helada"]);
  });

  it("lo global o desconocido mide todo", () => {
    for (const f of ["src/app/globals.css", "src/components/site-header.tsx", "src/proxy.ts", "content/ui.es.json", "package.json", ".github/workflows/ci.yml", "scripts/quality/lighthouse.mjs", "scripts/quality/psi-reference.json", "algo/nuevo.txt"]) {
      assert.equal(groupsForFile(f, { groups, reverse }), "all", f);
    }
    assert.equal(ids(["README.md", "src/app/globals.css"]).length, groups.length);
  });
});

describe("unión de los resultados de los trabajos paralelos", () => {
  const shard = (group, path, perf, calibration) => ({
    measuredAt: "2026-10-08T10:00:00.000Z",
    lighthouseVersion: "13.5.0",
    group,
    runsPerPage: { mobile: 5, desktop: 3 },
    threshold: 95,
    calibration,
    results: ["mobile", "desktop"].map((formFactor) => ({
      formFactor,
      path,
      scores: { performance: formFactor === "mobile" ? perf[2] : 100, accessibility: 100, "best-practices": 100, seo: 100 },
      runs: { performance: formFactor === "mobile" ? perf : [100, 100, 100], accessibility: [100], "best-practices": [100], seo: [100] },
      metrics: { lcp: 1800, cls: 0, tbt: 120, fcp: 900, si: 1000 },
      diagnostics: { benchmarkIndex: calibration.benchmarkIndex },
    })),
  });
  const shards = [
    shard("chat", "/es/como-funciona-el-chat", [94, 95, 96, 97, 98], { method: "psi-k", k: 0.0017, benchmarkIndex: 2340, multiplier: 4 }),
    shard("home", "/es", [96, 96, 96, 96, 96], { method: "psi-k", k: 0.0017, benchmarkIndex: 1500, multiplier: 2.6 }),
  ];

  it("ordena por grupo y deja primero móvil, luego escritorio", () => {
    const merged = mergeShards(shards, ["home", "chat"]);
    assert.deepEqual(merged.results.map((r) => `${r.formFactor} ${r.group}`), ["mobile home", "mobile chat", "desktop home", "desktop chat"]);
    assert.equal(merged.shards.length, 2);
  });

  it("la tabla muestra mediana, rango cuando varía y la calibración de cada máquina", () => {
    const md = renderMarkdown(mergeShards(shards, ["home", "chat"]));
    assert.match(md, /\| Móvil \| `\/es\/como-funciona-el-chat` \| 96 \(94–98\) \|/);
    assert.match(md, /\| Móvil \| `\/es` \| 96 \|/);
    assert.match(md, /k = 0\.0017\): BenchmarkIndex 1500–2340, multiplicador 2\.6–4×/);
    assert.match(md, /2340 · 4×/);
  });

  it("sin resultados, falla en vez de escribir un reporte vacío", () => {
    assert.throws(() => mergeShards([]), /No hay resultados/);
  });
});
