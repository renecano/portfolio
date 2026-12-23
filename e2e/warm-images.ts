import type { FullConfig } from "@playwright/test";
import { allPages } from "./helpers";

/**
 * Genera antes de las pruebas todas las variantes de imagen que piden las páginas.
 *
 * Con `next start`, si el navegador cancela una petición a /_next/image mientras la variante se genera
 * (una prueba que cierra la página), esa variante se queda colgada para todas las peticiones siguientes
 * hasta reiniciar el servidor. Con las variantes ya en caché no pasa. En producción las sirve Vercel.
 */
export default async function warmImages(config: FullConfig) {
  if (process.env.E2E_BASE_URL) return;
  const base = config.projects[0].use.baseURL!;
  const urls = new Set<string>();
  for (const path of allPages) {
    const html = await (await fetch(base + path)).text();
    for (const [url] of html.matchAll(/\/_next\/image\?url=[^\s"\\]+/g)) urls.add(url.replaceAll("&amp;", "&"));
  }
  const queue = [...urls];
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      for (let url = queue.pop(); url; url = queue.pop()) {
        const res = await fetch(base + url, { headers: { accept: "image/webp,*/*" }, signal: AbortSignal.timeout(30_000) });
        await res.arrayBuffer();
        if (!res.ok) throw new Error(`${res.status} al generar ${url}`);
      }
    }),
  );
}
