// Genera la foto de perfil para la web desde el original (que vive fuera de git, en private/):
//   public/profile/rene-cano-{320,640}.webp  (sin metadatos; sharp no copia EXIF/XMP/ICC por defecto)
//   public/profile/rene-cano-cutout-{400,800}.webp  (recorte sin fondo para la portada)
// Uso: node scripts/profile/build-photo.mjs [ruta del original]   (por defecto private/foto.png)
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import sharp from "sharp";

const ROOT = resolve(import.meta.dirname, "..", "..");
const src = resolve(process.argv[2] ?? join(ROOT, "private", "foto.png"));
const out = join(ROOT, "public", "profile");
mkdirSync(out, { recursive: true });

for (const size of [320, 640]) {
  const file = join(out, `rene-cano-${size}.webp`);
  const info = await sharp(src)
    .resize(size, size, { fit: "cover", position: "top" })
    .flatten({ background: "#ffffff" })
    .webp({ quality: 82, effort: 6 })
    .toFile(file);
  console.log(`ok  public/profile/rene-cano-${size}.webp (${info.width}×${info.height}, ${Math.round(info.size / 1024)} KB)`);
}

// Recorte para la portada: el fondo blanco que toca el borde se vuelve transparente (la camisa, que no lo
// toca, se conserva). El pelo venía mezclado con el blanco y deja un halo sobre fondo oscuro: en la orilla
// (5 px) cada punto toma el color más oscuro de su vecindad, se recorta 1 px y el canto se suaviza.
//   public/profile/rene-cano-cutout-{400,800}.webp
const { data, info } = await sharp(src).resize(800, 800, { fit: "cover", position: "top" }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
const seen = new Uint8Array(W * H);
const stack = [];
for (let x = 0; x < W; x++) stack.push(x);
for (let y = 0; y < H; y++) stack.push(y * W, y * W + W - 1);
while (stack.length) {
  const i = stack.pop();
  if (seen[i]) continue;
  seen[i] = 1;
  const o = i * 4;
  if (Math.min(data[o], data[o + 1], data[o + 2]) < 243) continue;
  data[o + 3] = 0;
  const x = i % W, y = (i / W) | 0;
  if (x > 0) stack.push(i - 1);
  if (x < W - 1) stack.push(i + 1);
  if (y > 0) stack.push(i - W);
  if (y < H - 1) stack.push(i + W);
}
const lum = (buf, i) => buf[i * 4] * 0.3 + buf[i * 4 + 1] * 0.59 + buf[i * 4 + 2] * 0.11;
const solid = (buf, x, y) => x >= 0 && x < W && y >= 0 && y < H && buf[(y * W + x) * 4 + 3] > 0;
const nearEdge = (buf, x, y, r) => {
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (y + dy < H && !solid(buf, x + dx, y + dy)) return true;
  return false;
};
const orig = Buffer.from(data);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  if (!solid(orig, x, y) || !nearEdge(orig, x, y, 5)) continue;
  let best = y * W + x;
  for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++)
    if (solid(orig, x + dx, y + dy) && lum(orig, (y + dy) * W + x + dx) < lum(orig, best)) best = (y + dy) * W + x + dx;
  for (let c = 0; c < 3; c++) data[(y * W + x) * 4 + c] = Math.round(orig[best * 4 + c] * 0.8 + orig[(y * W + x) * 4 + c] * 0.2);
}
const eroded = Buffer.from(data);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (solid(eroded, x, y) && nearEdge(eroded, x, y, 1)) data[(y * W + x) * 4 + 3] = 0;
const hard = Buffer.from(data);
for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
  let sum = 0;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) sum += hard[((y + dy) * W + x + dx) * 4 + 3];
  if (hard[(y * W + x) * 4 + 3]) data[(y * W + x) * 4 + 3] = Math.round(sum / 9);
}
const cutout = await sharp(data, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer();
for (const size of [400, 800]) {
  const file = join(out, `rene-cano-cutout-${size}.webp`);
  const info = await sharp(cutout).resize(size, size).webp({ quality: 80, alphaQuality: 90, effort: 6 }).toFile(file);
  console.log(`ok  public/profile/rene-cano-cutout-${size}.webp (${info.width}×${info.height}, ${Math.round(info.size / 1024)} KB)`);
}
