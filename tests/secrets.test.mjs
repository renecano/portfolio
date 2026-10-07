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

describe("escáner del bundle del cliente", async () => {
  const { scanClientText, SECRET_ENV } = await import("../scripts/quality/check-bundle.mjs");

  test("detecta el nombre de una variable secreta y su valor filtrados al cliente", () => {
    const env = { ANTHROPIC_API_KEY: "canary-value-1234567890" };
    assert.deepEqual(scanClientText('const k="canary-value-1234567890"', env), ["valor de ANTHROPIC_API_KEY"]);
    assert.ok(scanClientText("process.env.ELEVENLABS_API_KEY", {}).includes("nombre de variable ELEVENLABS_API_KEY"));
    assert.ok(scanClientText("x=sk-ant-api03-" + "y".repeat(30), {}).includes("llave de Anthropic"));
  });

  test("no marca código limpio ni valores demasiado cortos para ser una llave", () => {
    assert.deepEqual(scanClientText('fetch("/api/chat",{method:"POST"})', { ANTHROPIC_API_KEY: "short" }), []);
  });

  test("cubre todas las variables secretas documentadas en .env.example", () => {
    const example = readFileSync(join(ROOT, ".env.example"), "utf8");
    for (const name of SECRET_ENV) assert.match(example, new RegExp(`^${name}=`, "m"), `${name} no está en .env.example`);
  });
});
