// Genera la foto de perfil para la web desde el original (que vive fuera de git, en private/):
//   public/profile/rene-cano-{320,640}.webp  (sin metadatos; sharp no copia EXIF/XMP/ICC por defecto)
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
