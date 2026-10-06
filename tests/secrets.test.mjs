// El detector de secretos reconoce llaves con forma real y no marca el .env.example vacío.
// Los ejemplos de aquí son inventados (este archivo se excluye del escaneo).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, test } from "node:test";
import { scanText } from "../scripts/quality/check-secrets.mjs";

const ROOT = resolve(import.meta.dirname, "..");

describe("detector de secretos", () => {
  test("detecta llaves con forma real", () => {
    const fake = {
      anthropic: "sk-ant-api03-" + "x".repeat(40),
      eleven: "sk_" + "a1".repeat(24),
      aws: "AKIA" + "ABCDEFGHIJKLMNOP",
      github: "ghp_" + "a".repeat(36),
      pem: "-----BEGIN RSA PRIVATE KEY-----",
      assigned: "ANTHROPIC_API_KEY=abc123",
    };
    for (const [k, v] of Object.entries(fake)) assert.ok(scanText(v).length > 0, `no detecta ${k}`);
  });

  test("no marca código ni el ejemplo de variables vacío", () => {
    assert.deepEqual(scanText(readFileSync(join(ROOT, ".env.example"), "utf8")), []);
    assert.deepEqual(scanText('const key = process.env.ANTHROPIC_API_KEY;\nheaders: { "xi-api-key": this.apiKey }'), []);
  });

  test(".env y .env.* (salvo el ejemplo) están en .gitignore", () => {
    const ignore = readFileSync(join(ROOT, ".gitignore"), "utf8");
    assert.match(ignore, /^\.env\*?$/m);
    assert.match(ignore, /^!\.env\.example$/m);
  });
});
