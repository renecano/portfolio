import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { parseMmd, renderDiagram, textWidth } from "../scripts/content/diagram-engine.mjs";

const DIR = join(import.meta.dirname, "..", "content", "diagrams");

describe("lectura de Mermaid", () => {
  it("lee formas, cadenas, etiquetas, flechas punteadas, grupos y clases", () => {
    const g = parseMmd(`flowchart LR
  subgraph s["Grupo uno"]
    A["Uno<br/>detalle"]:::mine --> B(["Dos"]) -- "etiqueta" --> C{"¿Tres?"}
  end
  C -->|"sí"| D["Cuatro"]:::team
  C -.-> E[Cinco]
  A & D --> F
  classDef mine fill:#fff
  subgraph legend["Leyenda"]
    L1["Mío"]:::mine
  end`);
    assert.equal(g.dir, "LR");
    assert.deepEqual([...g.nodes.keys()], ["A", "B", "C", "D", "E", "F"]);
    assert.deepEqual(g.nodes.get("A").lines, ["Uno", "detalle"]);
    assert.equal(g.nodes.get("A").cls, "mine");
    assert.equal(g.nodes.get("B").shape, "terminal");
    assert.equal(g.nodes.get("C").shape, "decision");
    assert.equal(g.nodes.get("A").group, "s");
    assert.equal(g.nodes.get("D").group, null);
    assert.deepEqual(g.edges.map((e) => `${e.from}>${e.to}${e.label ? `:${e.label}` : ""}${e.dashed ? "~" : ""}`), ["A>B", "B>C:etiqueta", "C>D:sí", "C>E~", "A>F", "D>F"]);
    assert.deepEqual(g.legend, [{ cls: "mine", lines: ["Mío"] }]);
    assert.equal(g.groups.has("legend"), false);
  });

  it("lee la forma de base de datos y las flechas que salen de un grupo", () => {
    const g = parseMmd(`flowchart LR
  subgraph datos["Datos"]
    A["Uno"]
    B["Dos"]
  end
  datos --> C["Tres"]
  C --> DB[("Postgres<br/>RLS")]`);
    assert.equal(g.nodes.get("DB").shape, "db");
    assert.deepEqual(g.nodes.get("DB").lines, ["Postgres", "RLS"]);
    assert.equal(g.nodes.has("datos"), false);
    assert.deepEqual(g.edges.map((e) => `${e.from}>${e.to}`), ["A>C", "B>C", "C>DB"]);
  });

  it("falla con un mensaje claro si no entiende una línea", () => {
    assert.throws(() => parseMmd("flowchart LR\n  A ==>> B"), /Flecha no reconocida|No entiendo/);
  });

  it("mide más ancho el texto largo y el que va en negritas", () => {
    assert.ok(textWidth("Modelo de partículas", 14) > textWidth("Modelo", 14));
    assert.ok(textWidth("Modelo", 14, 600) > textWidth("Modelo", 14));
  });
});

describe("dibujo de los diagramas del sitio", () => {
  const files = readdirSync(DIR).filter((f) => f.endsWith(".mmd"));
  it("hay diagramas en los dos idiomas", () => assert.ok(files.length >= 34));

  for (const f of files) {
    it(`${f}: todos los pasos y flechas tienen posición dentro del lienzo`, async () => {
      const src = readFileSync(join(DIR, f), "utf8");
      const { svg, width, height, graph } = await renderDiagram(src, { idPrefix: "t" });
      assert.ok(!/NaN|undefined|Infinity/.test(svg), "coordenadas inválidas");
      assert.equal((svg.match(/class="dg-node"/g) ?? []).length, graph.nodes.size);
      assert.equal((svg.match(/class="dg-edge"/g) ?? []).length, graph.edges.length);
      for (const m of svg.matchAll(/<rect class="dg-box" x="([-\d.]+)" y="([-\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)) {
        const [x, y, w, h] = m.slice(1).map(Number);
        assert.ok(x >= 0 && y >= 0 && x + w <= width + 1 && y + h <= height + 1, `caja fuera del lienzo: ${m[0]}`);
      }
      assert.ok(width / height < 3.2 && height / width < 3.4, `proporción poco legible ${width}x${height}`);
    });
  }
});
