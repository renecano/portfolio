import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { cpuMultiplierFor, median } from "../scripts/quality/cpu-calibration.mjs";
import { mergeShards, renderMarkdown } from "../scripts/quality/lighthouse-merge.mjs";
import { affectedGroups, groupsForFile, importedBy, pageGroups } from "../scripts/quality/lighthouse-pages.mjs";

describe("calibración del multiplicador de CPU (fórmula de la calculadora de Lighthouse)", () => {
  it("da los valores de la calculadora en cada tramo", () => {
    assert.deepEqual(cpuMultiplierFor(1300), { multiplier: 3, range: [2.3, 3.8] });
    // El runner de CI medido el 2026-10-08: BenchmarkIndex ~2340.
    assert.deepEqual(cpuMultiplierFor(2340), { multiplier: 7.5, range: [5.2, 9.7] });
    assert.deepEqual(cpuMultiplierFor(1000), { multiplier: 2.4, range: [1.7, 3.2] });
    assert.deepEqual(cpuMultiplierFor(800), { multiplier: 2, range: [1.3, 2.8] });
    assert.deepEqual(cpuMultiplierFor(475), { multiplier: 1.5, range: [1.3, 1.8] });
  });

  it("crece con el BenchmarkIndex: una máquina más rápida necesita más freno", () => {
    const ms = [200, 600, 900, 1299, 1300, 1800, 2500, 3200].map((bi) => cpuMultiplierFor(bi).multiplier);
    assert.deepEqual(ms, [...ms].sort((a, b) => a - b));
  });

  it("rechaza una máquina demasiado lenta o un valor inválido", () => {
    assert.throws(() => cpuMultiplierFor(149), /demasiado lenta/);
    assert.throws(() => cpuMultiplierFor(Number.NaN), /demasiado lenta/);
    assert.throws(() => cpuMultiplierFor(undefined), /demasiado lenta/);
  });

  it("median: impar, par y sin datos", () => {
    assert.equal(median([94, 98, 95]), 95);
    assert.equal(median([94, 98, 95, 97]), 96);
    assert.throws(() => median([]));
  });
});

describe("páginas afectadas por un cambio", () => {
  const groups = pageGroups();
  const reverse = importedBy();
  const ids = (files) => affectedGroups(files, { groups, reverse }).map((g) => g.id);
  const slugs = groups.map((g) => g.id).filter((id) => id !== "home" && id !== "chat");

  it("hay un grupo por proyecto más inicio y el chat, cada uno con sus dos idiomas", () => {
    assert.equal(groups.length, slugs.length + 2);
    for (const g of groups) assert.deepEqual(g.pages.map((p) => p.slice(0, 4)), ["/es", "/en"].map((l) => (g.id === "home" ? l : `${l}/`)));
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
    for (const f of ["src/app/globals.css", "src/components/site-header.tsx", "src/proxy.ts", "content/ui.es.json", "package.json", ".github/workflows/ci.yml", "scripts/quality/lighthouse.mjs", "algo/nuevo.txt"]) {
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
    shard("chat", "/es/como-funciona-el-chat", [94, 95, 96, 97, 98], { method: "benchmarkIndex", benchmarkIndex: 2340, multiplier: 7.5 }),
    shard("home", "/es", [96, 96, 96, 96, 96], { method: "benchmarkIndex", benchmarkIndex: 1500, multiplier: 3.9 }),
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
    assert.match(md, /BenchmarkIndex 1500–2340, multiplicador 3\.9–7\.5×/);
    assert.match(md, /2340 · 7\.5×/);
  });

  it("sin resultados, falla en vez de escribir un reporte vacío", () => {
    assert.throws(() => mergeShards([]), /No hay resultados/);
  });
});
