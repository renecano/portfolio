// Política del verificador de links externos: un muro anti-bots no rompe el CI, un link que ya no
// existe sí, y solo se reintentan los fallos pasajeros. No hace peticiones de red.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { classify, retryDelayMs, RETRY_STATUSES } from "../scripts/content/check-links.mjs";

const MILENIO = "https://www.milenio.com/comunidad/toluca-piden-crear-corredores-ambientales-para-proteger-fauna";

describe("verificador de links externos", () => {
  test("una respuesta 2xx o 3xx es ok", () => {
    assert.deepEqual(classify("https://github.com/renecano", 200), { ok: true, blocked: false, broken: false });
    assert.equal(classify("https://helada.app", 301).ok, true);
  });

  test("un muro anti-bots (403, 999, 429) se reporta como bloqueo, no como roto", () => {
    assert.equal(classify(MILENIO, 403).blocked, true);
    assert.equal(classify("https://www.linkedin.com/in/alguien", 999).blocked, true);
    assert.equal(classify("https://ude.my/UC-x", 403).blocked, true);
    assert.equal(classify(MILENIO, 429).broken, false);
  });

  test("en un sitio con muro, una página que ya no existe sigue contando como rota", () => {
    assert.equal(classify(MILENIO, 404).broken, true);
    assert.equal(classify("https://www.linkedin.com/in/alguien", 410).broken, true);
    assert.equal(classify(MILENIO, 0).broken, true);
  });

  test("fuera de los sitios con muro, un 403 sí rompe", () => {
    assert.equal(classify("https://github.com/renecano/croquis", 403).broken, true);
    assert.equal(classify("https://croquis-sage.vercel.app/cesvi", 404).broken, true);
  });

  test("se reintentan red caída, 429 y 5xx, pero no 403 ni 404", () => {
    for (const s of [0, 429, 500, 502, 503, 504]) assert.ok(RETRY_STATUSES.has(s), `no reintenta ${s}`);
    for (const s of [200, 403, 404, 999]) assert.ok(!RETRY_STATUSES.has(s), `reintenta ${s}`);
  });

  test("la espera respeta Retry-After con tope de 30 s", () => {
    assert.equal(retryDelayMs(0, null), 1500);
    assert.equal(retryDelayMs(1, null), 3000);
    assert.equal(retryDelayMs(0, "5"), 5000);
    assert.equal(retryDelayMs(0, "600"), 30000);
    assert.equal(retryDelayMs(0, "Wed, 21 Oct 2026 07:28:00 GMT"), 1500);
  });
});
