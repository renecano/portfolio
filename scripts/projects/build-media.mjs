// Genera las capturas de los proyectos para la web desde los originales (fuera de git, en
// private/media/): WebP de hasta 1600 px de ancho, sin metadatos (sharp no copia EXIF/XMP/ICC).
// Las dimensiones que imprime van en content/projects.{es,en}.json.
// Uso: node scripts/projects/build-media.mjs [carpeta de originales]
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import sharp from "sharp";

const ROOT = resolve(import.meta.dirname, "..", "..");
const SRC = resolve(process.argv[2] ?? join(ROOT, "private", "media"));
const MAX_WIDTH = 1600;

// original → destino; `crop` quita bordes que no son parte de la captura.
export const MEDIA = [
  // La captura original trae una franja negra de 116 px arriba (barra del navegador).
  { src: "Urbanmindx.png", slug: "urbanmindx", name: "dashboard", crop: { top: 116 } },
  { src: "AgentBuyer1.jpg", slug: "agentbuyer", name: "authorize" },
  { src: "AgentBuyer2.jpg", slug: "agentbuyer", name: "limits" },
  { src: "AgentBuyer3.jpg", slug: "agentbuyer", name: "mission-control" },
  { src: "helada_landing.jpg", slug: "helada", name: "landing" },
  { src: "Helada.jpg", slug: "helada", name: "demo" },
  { src: "Helada_movil.jpg", slug: "helada", name: "phone" },
  // Terminal de Urban OS: salida sin editar de dos corridas de la campaña con datos reales (2026-12-03).
  { src: "urbanos-dijkstra.png", slug: "urban-os", name: "dijkstra", crop: { bottom: 270 } },
  { src: "urbanos-tsp.png", slug: "urban-os", name: "tsp" },
  // Mixtle al rescate: capturas del propio juego (arte original, sin personas).
  { src: "mixtle-v3-1-inicio.png", slug: "mixtle-al-rescate", name: "inicio" },
  { src: "mixtle-v3-3-camino.png", slug: "mixtle-al-rescate", name: "camino" },
  { src: "mixtle-aventura-u2-rescate.png", slug: "mixtle-al-rescate", name: "aventura" },
  // Foto de la presentación (la persona es René; sin niñas ni niños). Los originales no se commitean.
  { src: "mixtle-presentacion.jpeg", slug: "mixtle-al-rescate", name: "presentacion" },
  // Croquis: portada con el logo y el lema (imagen que René aportó); la franja oscura de 4 px del borde inferior no es parte de la imagen.
  { src: "croquis/portada.png", slug: "croquis", name: "portada", crop: { bottom: 4 } },
  // Tráiler de Croquis: póster tomado de la miniatura del video en YouTube (cuenta del autor).
  { src: "croquis/trailer-poster.jpg", slug: "croquis", name: "trailer-poster", width: 1280 },
  // PMS: capturas de la app (con la muestra de oleaje que dio el profesor, quien autorizó mostrarlas) y la figura de validación del repo.
  { src: "pms/pms-resultado.png", slug: "pms", name: "resultado" },
  { src: "pms/pms-arribos.png", slug: "pms", name: "arribos" },
  { src: "pms/pms-fss.png", slug: "pms", name: "validacion" },
  // Póster del tráiler (un cuadro del juego, no un cuadro del video).
  { src: "mixtle-v3-1-inicio.png", slug: "mixtle-al-rescate", name: "trailer-poster", width: 1280 },
  // Experimentos con agentes (dic 2026): capturas de cada app corriendo en local, con datos de ejemplo.
  { src: "experimentos/flujos-dag.png", slug: "flujos-dag", name: "ejecucion" },
  { src: "experimentos/catalogos-para-agentes.png", slug: "catalogos-para-agentes", name: "portada" },
  { src: "experimentos/pueblo-de-agentes.png", slug: "pueblo-de-agentes", name: "pueblo" },
  { src: "experimentos/grabador-de-habilidades.png", slug: "grabador-de-habilidades", name: "grabacion", crop: { top: 26 } },
  { src: "experimentos/preguntale-a-tolvanera.png", slug: "preguntale-a-tolvanera", name: "respuesta" },
  { src: "experimentos/skills-mexicanas.png", slug: "skills-mexicanas", name: "factura" },
  { src: "experimentos/agente-que-te-llama.png", slug: "agente-que-te-llama", name: "llamada" },
  { src: "experimentos/agente-grupo-amigos.png", slug: "agente-grupo-amigos", name: "chat" },
  { src: "experimentos/pacto.png", slug: "pacto", name: "aprobaciones" },
  { src: "experimentos/mandado.png", slug: "mandado", name: "dos-telefonos" },
  { src: "experimentos/traza.png", slug: "traza", name: "detector" },
];

if (import.meta.main) {
  for (const m of MEDIA) {
    const input = sharp(join(SRC, m.src));
    const meta = await input.metadata();
    let img = sharp(join(SRC, m.src));
    if (m.crop) { const top = m.crop.top ?? 0; const bottom = m.crop.bottom ?? 0; img = img.extract({ left: 0, top, width: meta.width, height: meta.height - top - bottom }); }
    const outDir = join(ROOT, "public", "projects", m.slug);
    mkdirSync(outDir, { recursive: true });
    const info = await img
      .resize({ width: m.width ?? MAX_WIDTH, withoutEnlargement: true })
      .webp({ quality: 80, effort: 6 })
      .toFile(join(outDir, `${m.name}.webp`));
    console.log(`ok  public/projects/${m.slug}/${m.name}.webp  ${info.width}×${info.height}  ${Math.round(info.size / 1024)} KB`);
  }
}
