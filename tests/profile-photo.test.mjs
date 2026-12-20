// Foto de perfil publicada: existe en los dos tamaños, pesa poco y no lleva metadatos
// (EXIF/XMP/ICC pueden incluir ubicación, dispositivo o fecha).
import assert from "node:assert/strict";
import { statSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, test } from "node:test";
import sharp from "sharp";

const ROOT = resolve(import.meta.dirname, "..");

describe("foto de perfil", () => {
  for (const size of [320, 640]) {
    test(`rene-cano-${size}.webp: cuadrada, WebP, ligera y sin metadatos`, async () => {
      const file = join(ROOT, "public", "profile", `rene-cano-${size}.webp`);
      const m = await sharp(file).metadata();
      assert.equal(m.format, "webp");
      assert.equal(m.width, size);
      assert.equal(m.height, size);
      assert.ok(statSync(file).size < 40_000, `${statSync(file).size} bytes`);
      for (const k of ["exif", "xmp", "iptc", "icc"]) assert.equal(m[k], undefined, `tiene ${k}`);
    });
  }
  for (const size of [400, 800]) {
    test(`rene-cano-cutout-${size}.webp: recorte con transparencia, ligero y sin metadatos`, async () => {
      const file = join(ROOT, "public", "profile", `rene-cano-cutout-${size}.webp`);
      const m = await sharp(file).metadata();
      assert.equal(m.format, "webp");
      assert.equal(m.width, size);
      assert.equal(m.height, size);
      assert.ok(m.hasAlpha, "sin canal alfa");
      // las esquinas superiores son fondo: deben quedar transparentes
      const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      assert.equal(data[3], 0);
      assert.equal(data[(info.width - 1) * 4 + 3], 0);
      assert.ok(statSync(file).size < 60_000, `${statSync(file).size} bytes`);
      for (const k of ["exif", "xmp", "iptc", "icc"]) assert.equal(m[k], undefined, `tiene ${k}`);
    });
  }
});
