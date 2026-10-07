import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import en from "@content/ui.en.json";
import es from "@content/ui.es.json";

type Tree = { [k: string]: string | string[] | Tree };
const ui = { es: es as unknown as Tree, en: en as unknown as Tree };

function flatKeys(node: Tree, prefix = ""): string[] {
  return Object.entries(node).flatMap(([k, v]) => (v && typeof v === "object" && !Array.isArray(v) ? flatKeys(v as Tree, `${prefix}${k}.`) : [`${prefix}${k}`]));
}

function lookup(node: Tree, key: string): unknown {
  return key.split(".").reduce<unknown>((n, part) => (n && typeof n === "object" ? (n as Tree)[part] : undefined), node);
}

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return name === "__tests__" ? [] : sourceFiles(p);
    return /\.tsx?$/.test(name) ? [p] : [];
  });
}

/** Claves estáticas que el código pide a next-intl: `const t = await getTranslations({ …, namespace: "x" })` y luego `t("clave")`. */
function usedKeys() {
  const out: { file: string; key: string }[] = [];
  for (const file of sourceFiles(resolve(import.meta.dirname, "..", ".."))) {
    const src = readFileSync(file, "utf8");
    for (const m of src.matchAll(/const (\w+) = await getTranslations\(\{[^}]*namespace: "([\w.]+)"[^}]*\}\)/g)) {
      const [, fn, ns] = m;
      for (const call of src.matchAll(new RegExp(`\\b${fn}(?:\\.raw)?\\("([\\w.]+)"`, "g"))) out.push({ file, key: `${ns}.${call[1]}` });
    }
  }
  return out;
}

describe("traducciones", () => {
  it("español e inglés tienen exactamente las mismas claves", () => {
    const esKeys = flatKeys(ui.es).sort();
    const enKeys = flatKeys(ui.en).sort();
    expect(enKeys.filter((k) => !esKeys.includes(k)), "claves que solo existen en inglés").toEqual([]);
    expect(esKeys.filter((k) => !enKeys.includes(k)), "claves que solo existen en español").toEqual([]);
  });

  it("ningún texto está vacío en ningún idioma", () => {
    for (const locale of ["es", "en"] as const) {
      const empty = flatKeys(ui[locale]).filter((k) => {
        const v = lookup(ui[locale], k);
        return typeof v === "string" ? !v.trim() : Array.isArray(v) ? !v.length || v.some((x) => !String(x).trim()) : false;
      });
      expect(empty, locale).toEqual([]);
    }
  });

  it("toda clave que usa el código existe en ambos idiomas", () => {
    const used = usedKeys();
    expect(used.length).toBeGreaterThan(50);
    const missing = used.flatMap(({ file, key }) => (["es", "en"] as const).filter((l) => lookup(ui[l], key) === undefined).map((l) => `${l}: ${key} (${file.split(/[\\/]src[\\/]/)[1]})`));
    expect(missing).toEqual([]);
  });

  it("el detector encuentra claves faltantes (prueba negativa)", () => {
    expect(lookup(ui.es, "chat.noExiste")).toBeUndefined();
    expect(lookup(ui.es, "chat.title")).toBe("Habla con René");
  });
});
