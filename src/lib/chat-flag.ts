/**
 * Interruptor del chat «Habla con René». Apagado por defecto: solo se prende con
 * NEXT_PUBLIC_CHAT_ENABLED=true al compilar (las páginas son estáticas, así que el valor se fija en el build).
 * Apagado, el chat no se ve en ningún lado: sin sección, botón ni página, sin entrada en el sitemap y
 * con sus rutas /api/chat* en 404. El código, las pruebas y la documentación siguen en el repositorio.
 */
export const CHAT_ENABLED = process.env.NEXT_PUBLIC_CHAT_ENABLED === "true";

/** Respuesta de las rutas /api/chat* con el chat apagado: como si no existieran. */
export function chatOffResponse(): Response {
  return new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });
}
