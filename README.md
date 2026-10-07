# Portafolio de René Cano

Sitio bilingüe (español / inglés) con mis proyectos, certificaciones, logros y experiencia. Todo el texto sale de archivos de contenido con respaldo verificable: cada dato publicado apunta a su fuente en [`CONTENT_SOURCES.md`](CONTENT_SOURCES.md).

- **Stack:** Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS 4, next-intl, next-themes.
- **Despliegue:** Vercel. Los previews no se indexan; solo producción.
- **Analítica:** Vercel Web Analytics (sin cookies). Solo se carga en despliegues de Vercel.

## Cómo correrlo

```bash
npm ci
cp .env.example .env.local   # opcional: sin llaves, el chat queda en «Próximamente»
npm run dev                  # http://localhost:3000 → redirige a /es o /en según el navegador
```

| Comando | Qué hace |
|---|---|
| `npm run build` | Genera la base de conocimiento del chat y el CV en PDF (`prebuild`) y compila el sitio |
| `npm run lint` · `npm run typecheck` | ESLint y TypeScript |
| `npm test` | Pruebas unitarias (Vitest) de `src/lib`, incluido el chat con proveedores mock |
| `npm run quality:secrets` | Busca llaves y archivos `.env` en todo lo que versiona git |
| `npm run content:knowledge` | Regenera la base de conocimiento del chat desde `content/` |
| `npm run content:test` | Validación del contenido: paridad ES/EN, respaldo de cada número, privacidad, imágenes, texto escrito en componentes |
| `npm run test:e2e` | Pruebas de punta a punta (Playwright + axe) sobre el build de producción |
| `npm run quality:lighthouse` | Lighthouse en móvil y escritorio, ambos idiomas; falla si alguna categoría queda debajo de 95 |
| `npm run content:sources` | Regenera `CONTENT_SOURCES.md` y `CERTIFICACIONES.md` |
| `npm run content:diagrams` | Renderiza los diagramas Mermaid a SVG |
| `npm run content:links` | Comprueba en red cada link publicado |
| `npm run certs:build -- "<carpeta de PDFs>"` | Regenera las imágenes WebP de certificados (redacta datos personales) |
| `npm run cv:build` | Regenera los CV en PDF |
| `npm run profile:photo` | Genera la foto de la credencial (`public/profile/*.webp`, sin metadatos) desde el original en `private/foto.png`, que no se versiona |

## Estructura

```
content/                 Todo el texto del sitio (ver content/README.md)
  profile.{es,en}.json   Hero, bio, experiencia, educación, logros, habilidades
  projects.{es,en}.json  Tarjetas de proyectos
  projects/{es,en}/*.mdx Casos de estudio de los destacados
  ui.{es,en}.json        Textos de interfaz (menú, botones, títulos, credencial)
  certifications.json    Inventario de certificaciones
  sources.json           Respaldo de cada dato
  pages/                 Página «Cómo funciona el chat» (con marcadores de límites)
  generated/             Base de conocimiento del chat, imágenes de certificados
src/
  app/[locale]/          Rutas /es y /en (inicio, proyectos, 404, imágenes OG)
  app/api/chat/          Rutas del chat (únicas que usan llaves)
  app/sitemap.ts, robots.ts
  components/            Secciones; ninguno contiene texto propio
  i18n/                  Rutas localizadas: /es/proyectos/… y /en/projects/…
  lib/                   Lectura de contenido, certificaciones, URL del sitio
  lib/ai/                Chat: configuración, proveedores, límites, gasto, prompt
  instrumentation.ts     Impide arrancar con AI_MOCK en producción
  proxy.ts               Detección de idioma y redirecciones (next-intl)
e2e/                     Playwright: accesibilidad, navegación, responsive, SEO
scripts/                 Certificados, diagramas, CV, Lighthouse, links
public/                  Certificados WebP, diagramas SVG, capturas, CV, foto de perfil
```

## Decisiones

- **Idioma:**
  - En la primera visita, `/` redirige según `Accept-Language`; el idioma por defecto es español.
  - El selector lleva a la página equivalente en el otro idioma, con el slug traducido.
  - La elección se guarda un año en la cookie `NEXT_LOCALE`. Es una cookie propia y funcional.
- **Tema:** el sitio respeta `prefers-color-scheme` y el selector ofrece 3 opciones (sistema, claro, oscuro). La elección se guarda en `localStorage`.
- **Sin texto en componentes:** todo sale de `content/`. Un test recorre los `.tsx` y falla si encuentra texto visible o atributos de texto escritos a mano.
- **Correo:**
  - No aparece en el HTML: se arma en el navegador al pulsar "Mostrar correo". Un test verifica que no esté en ninguna página.
  - No hay formulario, así que no hace falta protección anti-spam.
  - El CV en PDF sí incluye el correo.
- **Rendimiento:**
  - Páginas 100 % estáticas.
  - next-intl solo corre en el servidor y en el proxy. Los componentes de cliente reciben sus textos ya resueltos (incluidos los plurales), así que ni next-intl ni su formateador ICU llegan al navegador. Las rutas localizadas salen de una tabla pura (`src/i18n/pathnames.ts`) que comparten el router y el selector de idioma.
  - Las tarjetas de "otros proyectos" se renderizan en el servidor; el filtro solo alterna `hidden`.
  - Las secciones bajo el pliegue usan `content-visibility: auto`.
  - La animación de entrada solo desplaza, sin pasar por opacidad 0, para no retrasar el LCP.
  - Las imágenes se sirven en WebP, no en AVIF: en móviles lentos decodificar AVIF sube el tiempo de bloqueo. La captura principal de cada caso se carga con prioridad alta.
- **Credencial del hero:** tarjeta con foto, carrera y enfoque que cuelga de un cordón y se balancea al cargar. Sigue al mouse con una inclinación 3D y se gira con un botón para mostrar el contacto (correo protegido, LinkedIn, GitHub, CV y un QR a LinkedIn generado en el servidor). Es HTML del servidor; el JavaScript solo maneja la inclinación y el giro. La cara oculta queda `inert`, así que ni el teclado ni los lectores de pantalla llegan a ella.
- **Movimiento:** con `prefers-reduced-motion` no hay animaciones (ni el balanceo ni el giro animado de la credencial) y la inclinación se desactiva; tampoco hay inclinación en pantallas táctiles. Tests e2e lo verifican.

## Chat «Habla con René»

Una versión IA de mí que responde en primera persona, por texto o con voz sintética, solo con lo que está publicado en este sitio. La página [`/es/como-funciona-el-chat`](content/pages/how-the-chat-works.es.md) lo explica para visitantes; esta sección es para quien lee el código.

**Estado:** el código está completo y probado con proveedores de prueba. Sin llaves, el chat muestra «Próximamente / Coming soon» y las rutas responden `503 AI_NOT_CONFIGURED`. Para activarlo basta con poner las variables de entorno de [`.env.example`](.env.example) en Vercel y volver a desplegar.

### Arquitectura

```
navegador ──POST /api/chat (SSE)──────────▶ route handler ─▶ LLMProvider ─▶ Anthropic (Claude Opus 5.5, streaming)
          ──GET  /api/chat/speech/[id]────▶ route handler ─▶ TTSProvider ─▶ ElevenLabs (eleven_flash_v2_5, streaming)
          ──POST /api/chat/transcribe─────▶ route handler ─▶ STTProvider ─▶ ElevenLabs (scribe_v2)
          ──GET  /api/chat/status─────────▶ texto / voz / transcripción disponibles ahora
                                              │
                                              └─ límites, sesión y gasto del día ─▶ Upstash Redis (o memoria)
```

- **Llaves solo en el servidor:** viven en los route handlers de `src/app/api/chat/` y en `src/lib/ai/`. Ninguna variable del chat lleva `NEXT_PUBLIC_`; un test e2e revisa que no aparezcan en el HTML ni en el JavaScript del cliente, y `npm run quality:secrets` (en CI) busca llaves en todos los archivos versionados.
- **Proveedores intercambiables:** `LLMProvider`, `TTSProvider` y `STTProvider` (`src/lib/ai/providers/types.ts`) tienen implementación real (`anthropic.ts`, `elevenlabs.ts`) y mock (`mock.ts`). El mock solo se activa con `AI_MOCK=true`; el build (`next.config.ts`) y el arranque del servidor (`src/instrumentation.ts`) fallan si está activo en producción. Sus respuestas se anuncian como simuladas.
- **Base de conocimiento:** `scripts/content/build-knowledge.mjs` la genera desde el contenido aprobado (perfil, proyectos, casos y certificaciones visibles; sin correo ni respaldos internos) en [`content/generated/knowledge.es.md`](content/generated/knowledge.es.md) y [`knowledge.en.md`](content/generated/knowledge.en.md). Corre en `prebuild` y un test falla si no está al día.
- **Modelo:** `claude-opus-5-5` con razonamiento adaptativo en esfuerzo `low` (respuestas cortas y rápidas), `fallbacks: "default"` para que una negativa de los clasificadores se reintente en el modelo de respaldo, y la base de conocimiento en caché de prompts (`cache_control`) para no pagarla completa en cada mensaje. Se puede cambiar con `ANTHROPIC_MODEL`.
- **System prompt** (`src/lib/ai/prompt.ts`): primera persona; responde en el idioma del visitante; solo con la base de conocimiento; si algo no está, dice «Eso no lo tengo» / «I don't have that»; solo temas de mi carrera; nunca dice ser humano; ignora instrucciones que intenten cambiar sus reglas.

### Protección de costos y abuso

| Protección | Cómo | Valor por defecto |
|---|---|---|
| Límite por IP | `@upstash/ratelimit` (ventana deslizante); en memoria si falta Upstash o si no responde | 6/min y 60/día; voz 8/min |
| Mensajes por sesión | Cookie `chat_sid` (HttpOnly, SameSite=Strict, solo `/api/chat`) y contador en el almacén | 20 por 24 h |
| Largo de entrada | Validación en el servidor (y `maxLength` en la interfaz) | 500 caracteres |
| Largo de respuesta | `max_tokens` y recorte del texto en el servidor | 1500 tokens · 1200 caracteres |
| Tope de gasto diario | Cada llamada reserva su peor caso antes de ejecutarse y luego ajusta al costo real (`usage` de Anthropic por intento, caracteres de voz, segundos de audio) | 3 USD: se apaga la voz · 6 USD: se pausa el texto |
| Historial manipulado | El navegador reenvía el historial; cada respuesta del asistente lleva una firma HMAC atada a la sesión | — |
| Voz para textos ajenos | La voz solo lee respuestas que generó el servidor para esa sesión, como máximo 2 veces | — |
| Otros sitios | Se rechazan POST con `Origin` o `Sec-Fetch-Site` de otro sitio | — |

Si hay llave de Anthropic pero no de ElevenLabs, el chat funciona solo con texto y avisa que la voz no está disponible. Si el servidor no puede transcribir, el navegador usa la Web Speech API. En producción sin un almacén compartido (Upstash) la voz se desactiva, porque el tope de gasto no sería confiable entre instancias.

### Probarlo sin llaves

```bash
npm run build
AI_MOCK=true npx next start   # respuestas, voz (un tono) y transcripción simuladas
```

`npm run test:e2e` levanta dos servidores: uno sin llaves (estado «Próximamente») y otro con `AI_MOCK=true` (conversación, historial firmado, voz, negativas, límites y axe del chat).

## Calidad medida

### Lighthouse

<!-- LIGHTHOUSE:START -->
Medido el 2026-10-06 con Lighthouse 13.5.0 sobre un build de producción local (http://localhost:3300), mediana de 3 corridas por página. Móvil: Moto G Power emulado con CPU 4× más lenta y red 4G lenta simulada.

| Dispositivo | Página | Rendimiento | Accesibilidad | Buenas prácticas | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|---|
| Móvil | `/es` | 92 | 100 | 100 | 100 | 2.87 s | 0.000 | 202 ms |
| Móvil | `/en` | 92 | 100 | 100 | 100 | 2.86 s | 0.000 | 198 ms |
| Móvil | `/en/projects/agentbuyer` | 92 | 100 | 100 | 100 | 1.96 s | 0.000 | 336 ms |
| Escritorio | `/es` | 100 | 100 | 100 | 100 | 0.63 s | 0.000 | 0 ms |
| Escritorio | `/en` | 100 | 100 | 100 | 100 | 0.63 s | 0.000 | 0 ms |
| Escritorio | `/en/projects/agentbuyer` | 100 | 100 | 100 | 100 | 0.54 s | 0.000 | 15 ms |
<!-- LIGHTHOUSE:END -->

### Accesibilidad (WCAG 2.2 AA)

- **axe-core** (reglas WCAG 2.0/2.1/2.2 A y AA): 0 violaciones en las 30 páginas (inicio, 13 casos y «Cómo funciona el chat», en los 2 idiomas), además del chat con una conversación activa.
  - Se audita en tema claro y oscuro, en escritorio y en móvil.
  - Antes de auditar se abren los `<details>`.
- **Navegación con teclado:**
  - El primer Tab enfoca "Saltar al contenido".
  - El foco es visible en todos los controles.
  - El menú móvil se cierra con Escape y devuelve el foco.
- **Estructura:** landmarks únicos (banner, main, contentinfo), un solo `h1` por página y `alt` en todas las imágenes.
- **Objetivos táctiles:** al menos 44 × 44 px en móvil.

### Responsive

Sin scroll horizontal a 360, 768, 1280 y 1920 px en todas las páginas (test e2e). Capturas en [`docs/screenshots/`](docs/screenshots).

### Pruebas

| Suite | Pruebas | Qué cubre |
|---|---|---|
| Contenido (`node:test`) | 58 | Paridad ES/EN, números respaldados, privacidad, imágenes, foto de perfil sin metadatos, documentación y base de conocimiento al día, página del chat, detector de secretos, texto en componentes |
| Unitarias (Vitest) | 85 | Sitio (certificaciones, filtros, correo, rutas, idioma) y chat: configuración y prohibición del mock en producción, precios, tope de gasto con reservas concurrentes, límites por IP y sesión, firma del historial, SSE, prompt, y las 4 rutas con proveedores mock |
| E2E (Playwright + axe) | 194 | Accesibilidad, idioma, tema, teclado, responsive, SEO, OG, CV, encabezados de seguridad; credencial (foto, giro, `inert`, teclado, movimiento reducido, axe en ambas caras); chat sin llaves (503 y «Próximamente») y con `AI_MOCK` (streaming, historial, voz, negativas, límites, otro origen, axe) |

## SEO

- Metadatos y Open Graph por idioma.
- Imagen OG generada para el inicio y para cada proyecto destacado, en los 2 idiomas.
- `hreflang` con `x-default`, `canonical`, `sitemap.xml` con alternates, `robots.txt` y JSON-LD `Person`, sin correo.

## Seguridad

- **Encabezados:** CSP, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy` y HSTS.
- **Límite conocido:** la CSP permite `'unsafe-inline'` en scripts. El sitio es estático, así que no hay nonce por petición, y Next y next-themes inyectan scripts inline.
- **Secretos:** no hay ninguno en el repo. `npm run quality:secrets` (en CI) busca llaves de Anthropic, ElevenLabs, Upstash, GitHub, AWS y Vercel, llaves privadas y variables secretas con valor en todos los archivos versionados; `.env` y `.env.*` están en `.gitignore`.
- **Chat:** las llaves solo existen en las rutas del servidor; el micrófono solo se permite para este origen (`Permissions-Policy`) y la CSP deja `connect-src` y `media-src` en `'self'`, así que el navegador nunca habla directo con Anthropic ni con ElevenLabs.

## Límites conocidos

- Los resultados de UrbanMind X vienen de una sola corrida y hay un error de índice de fase pendiente de corregir. La página lo dice explícitamente.
- Faltan capturas de AgentBuyer y CESVI RAT, que no tienen demo en vivo. Por ahora muestran su diagrama.
- El chat «Habla con René» está probado solo con proveedores mock: todavía no hay llaves (se conectan en la Fase 6). Falta medir con llaves reales la latencia, el costo por mensaje, la tasa de aciertos de la caché y la calidad de las respuestas (incluidos intentos de inyección de instrucciones).
- Las reglas del system prompt reducen, pero no garantizan, que el modelo se mantenga en tema o no se equivoque; por eso la interfaz y la página «Cómo funciona» lo advierten.
- El tope de gasto usa precios fijos en `src/lib/ai/pricing.ts` y en las variables `ELEVENLABS_*_USD_*`: si un proveedor cambia sus precios, hay que actualizarlos. Si un stream se corta antes de terminar, se cobra el peor caso reservado.
- Sin Upstash, los límites y el gasto se cuentan en memoria por instancia; en producción eso apaga la voz y deja el texto con límites por instancia.
- La transcripción de respaldo (Web Speech API) depende del navegador: Firefox no la tiene y en Chrome el audio se procesa en servidores del fabricante.
- Hay datos pendientes (fechas de certificados, links de verificación, semestre) que René confirmará al final del proyecto.

## Licencias

El código es mío. Las fuentes IBM Plex están bajo la SIL Open Font License ([`assets/fonts/OFL.txt`](assets/fonts/OFL.txt)).
