# Portafolio de René Cano

Sitio bilingüe (español / inglés) con mis proyectos, certificaciones, logros y experiencia, y un chat con una versión IA de mí que responde por texto o con voz. Soy estudiante de Ingeniería en Tecnologías Computacionales en el Tec de Monterrey, Campus Toluca.

**Para quién es:**
- **Reclutadores** con 30 segundos: el inicio dice quién soy y a qué me dedico, y enseña los concursos, las tecnologías y los proyectos; el CV se descarga con un clic y el contacto está al final.
- **Equipos técnicos** con 10 minutos: cada uno de los 17 proyectos tiene un caso con el problema, qué construí yo (y qué hizo el equipo), arquitectura, resultados y límites conocidos.

Todo el texto sale de archivos de contenido con respaldo verificable: cada dato publicado apunta a su fuente en [`CONTENT_SOURCES.md`](CONTENT_SOURCES.md), y las certificaciones están en [`CERTIFICACIONES.md`](CERTIFICACIONES.md).

## Verlo en vivo

- **Producción:** [renecano.com](https://www.renecano.com) (en Vercel; `/es` y `/en`).
- **Preview:** en Vercel, protegido con Vercel Authentication (hay que iniciar sesión en la cuenta del proyecto). Los previews llevan `noindex`.

## Correrlo en local

Requiere Node 22 o superior.

```bash
npm ci
npm run build && npx next start        # sin llaves: el chat muestra «Próximamente / Coming soon»
```

Con el chat simulado (sin llamadas a Anthropic ni ElevenLabs; las respuestas se anuncian como simuladas):

```bash
npm run build
AI_MOCK=true npx next start            # PowerShell: $env:AI_MOCK="true"; npx next start
```

Con el chat real, copia [`.env.example`](.env.example) a `.env.local` y llena las llaves (cada variable está documentada ahí). `npm run dev` también funciona en cualquiera de los tres modos.

| Comando | Qué hace |
|---|---|
| `npm run build` | Genera la base de conocimiento del chat y el CV en PDF (`prebuild`) y compila el sitio |
| `npm run lint` · `npm run typecheck` | ESLint y TypeScript |
| `npm test` | Unitarias e integración (Vitest): utilidades, contenido, i18n, proveedores, límites, gasto y rutas del chat con mocks |
| `npm run content:test` | Validación del contenido: paridad ES/EN, respaldo de cada número, privacidad, imágenes, documentos generados al día |
| `npm run test:e2e` | Playwright + axe en escritorio y móvil sobre el build de producción (levanta un servidor sin llaves y otro con `AI_MOCK`) |
| `npm run quality:lighthouse` | Lighthouse en móvil y escritorio, ambos idiomas: mediana de 5 corridas en móvil y 3 en escritorio, con el freno de CPU calibrado contra PageSpeed Insights; falla si la mediana de alguna categoría queda debajo de 95 |
| `npm run quality:psi` · `npm run quality:calibrate` | Corre PageSpeed Insights sobre un despliegue (necesita `PSI_API_KEY`) y calcula k a partir del estudio de calibración |
| `npm run quality:secrets` | Busca llaves y archivos `.env` en todo lo que versiona git |
| `npm run quality:bundle` | Revisa que ninguna llave (nombre o valor) llegue al JavaScript, HTML o RSC del cliente |
| `npm run quality:bundle-size` · `npm run quality:report` | Mide el bundle y vuelca las mediciones (Lighthouse, tiempos, bundle) en este README |
| `npm run content:links` | Comprueba en red cada link externo publicado (repos, demos, certificaciones) |
| `npm run content:sources` · `npm run content:knowledge` | Regeneran `CONTENT_SOURCES.md`/`CERTIFICACIONES.md` y la base de conocimiento del chat |
| `npm run content:diagrams` | Dibuja los diagramas de `content/diagrams/*.mmd` (sintaxis Mermaid) como SVG con el motor propio (`scripts/content/diagram-engine.mjs`, colocación con ELK; sin navegador). En cada caso se insertan en la página y se pueden recorrer con cursor, toque o teclado |
| `npm run certs:build -- "<carpeta>"` · `npm run cv:build` · `npm run profile:photo` · `npm run projects:media` | Imágenes de certificados (redacta datos personales), CV en PDF, foto del inicio (recorte con fondo transparente) y capturas de proyectos (WebP sin metadatos; los originales viven en `private/`, fuera de git) |

## Arquitectura

```mermaid
flowchart LR
  subgraph Contenido["content/ (fuente única)"]
    C1[profile · projects · casos MDX]
    C2[certifications · ui ES/EN]
    C3[sources.json<br/>respaldo de cada dato]
  end
  subgraph Build["Build (Next.js 16, estático)"]
    B1[Páginas /es y /en<br/>SSG]
    B2[Base de conocimiento<br/>knowledge.json]
    B3[CV PDF · imágenes OG<br/>diagramas SVG]
  end
  subgraph Vercel
    P[HTML + CSS + JS]
    API["/api/chat/*<br/>funciones serverless"]
  end
  C1 & C2 --> B1 & B2 & B3
  C3 -. tests .-> C1
  B1 & B3 --> P
  B2 --> API
  Navegador -->|páginas estáticas| P
  Navegador -->|chat| API
```

### Prender o apagar el chat

El chat «Habla con René» está **apagado por defecto**. Su código, sus pruebas y su documentación siguen en el repositorio, pero sin la variable de entorno `NEXT_PUBLIC_CHAT_ENABLED=true` el sitio no lo muestra en ningún lado:

- No hay sección, botón del hero, menú ni links del chat, en ES y EN.
- «Cómo funciona el chat» (`/es/como-funciona-el-chat`, `/en/how-the-chat-works`) y su imagen Open Graph responden 404 y salen del sitemap.
- `/api/chat`, `/api/chat/status`, `/api/chat/speech/[id]` y `/api/chat/transcribe` responden 404 sin cuerpo.
- El micrófono queda bloqueado en `Permissions-Policy` y Lighthouse no mide la página del chat.

Para prenderlo:

1. Define `NEXT_PUBLIC_CHAT_ENABLED=true` **antes de compilar** (las páginas son estáticas, así que el valor se fija en el build). En local, en `.env.local`; en Vercel, en Project → Settings → Environment Variables, y vuelve a desplegar.
2. Pon las llaves del chat (ver `.env.example`). Sin `ANTHROPIC_API_KEY`, el chat prendido muestra «Próximamente»; sin llaves de ElevenLabs, funciona solo con texto.

Las pruebas cubren los dos estados. `npm run build` compila el sitio con el chat apagado y lo usan casi todas las e2e; `npm run build:chat` compila otra copia en `.next-chat` con el chat prendido, y contra ella corren `e2e/chat.spec.ts` y `e2e/chat-voice.spec.ts` (el servidor principal prueba el estado apagado en `e2e/chat-off.spec.ts`). Las pruebas unitarias de las rutas y del sitemap están en `src/lib/__tests__/chat-flag.test.ts`.

### Flujo del chat

El flujo de esta sección describe el chat prendido.

```mermaid
sequenceDiagram
  autonumber
  participant N as Navegador
  participant S as Rutas serverless (/api/chat)
  participant U as Upstash Redis
  participant A as Anthropic (Claude Opus 5.5)
  participant E as ElevenLabs
  N->>S: POST /api/chat (mensaje + historial firmado)
  S->>S: mismo origen · validación · firmas HMAC
  S->>U: límite por IP · mensajes por sesión · reserva de gasto
  S->>A: streaming con system prompt + base de conocimiento en caché
  A-->>S: texto en deltas
  S-->>N: SSE (delta… done con firma y URL de voz)
  S->>U: gasto real del día
  opt Respuestas con voz
    N->>S: GET /api/chat/speech/[id] (solo textos de esta sesión)
    S->>E: TTS en streaming (voz de René, VOICE_ID)
    E-->>N: audio MP3 en streaming
  end
  opt Dictado
    N->>S: POST /api/chat/transcribe (audio)
    S->>E: Speech-to-Text (Scribe)
    S-->>N: texto (si falla: Web Speech API del navegador)
  end
```

Las llaves solo existen en las funciones serverless. El navegador nunca habla directo con Anthropic, ElevenLabs ni Upstash: la CSP limita `connect-src` y `media-src` a `'self'`.

## Mapa del repo

```
content/                 Todo el texto del sitio (ver content/README.md)
  profile.{es,en}.json   Hero, bio, experiencia, educación, logros, habilidades
  projects.{es,en}.json  Tarjetas de los 17 proyectos, en orden de ranking
  projects/{es,en}/*.mdx Casos de estudio
  ui.{es,en}.json        Textos de interfaz (menú, botones, chat, secciones del inicio)
  certifications.json    Inventario de certificaciones
  sources.json           Respaldo de cada dato
  pages/                 Página «Cómo funciona el chat» (con marcadores de límites)
  generated/             Base de conocimiento del chat, imágenes de certificados
src/
  app/[locale]/          Rutas /es y /en: inicio, casos, «Cómo funciona el chat», 404, imágenes OG
  app/api/chat/          Rutas del chat: las únicas que usan llaves
  components/            Secciones; ninguno contiene texto propio
  components/chat/       Panel del chat (cargado al acercarse), entrada por voz
  i18n/                  Rutas localizadas: /es/proyectos/… y /en/projects/…
  lib/                   Contenido, certificaciones, URL del sitio
  lib/ai/                Chat: configuración, proveedores (reales y mock), límites, gasto, prompt
  instrumentation.ts     Impide arrancar con AI_MOCK en producción
  proxy.ts               Detección de idioma y redirecciones (next-intl)
e2e/                     Playwright: navegación, inicio, casos, certificaciones, CV, chat, a11y, SEO
tests/                   node:test: contenido, base de conocimiento, secretos, foto, método de Lighthouse
scripts/                 Contenido, certificados, CV, foto, Lighthouse, bundle, links, secretos
public/                  Certificados WebP, diagramas SVG, capturas, CV, foto de perfil, marca (public/brand)
docs/brand/              Guía de uso de la marca personal
.github/workflows/       CI y regeneración del lockfile en Linux
```

## Decisiones técnicas y por qué

- **Contenido separado del código.** Todo el texto vive en `content/` con un respaldo por dato (`sources.json`). Los tests fallan si un número no tiene respaldo, si los idiomas no tienen la misma estructura o si un componente escribe texto a mano. Así ningún dato llega al sitio sin fuente.
- **Páginas estáticas y next-intl solo en el servidor.** Los componentes de cliente reciben sus textos ya resueltos (incluidos los plurales), así que ni next-intl ni su formateador llegan al navegador. Las rutas localizadas salen de una tabla pura que comparten el router y el selector de idioma.
- **Idioma:** en la primera visita, `/` redirige según `Accept-Language` (por defecto, español). El selector lleva a la página equivalente con el slug traducido y la elección se guarda un año en la cookie funcional `NEXT_LOCALE`.
- **Tema:** oscuro por defecto; el selector (sistema, claro, oscuro) se guarda en `localStorage` y el tema nuevo se abre en círculo desde el selector (View Transitions; sin soporte o con `prefers-reduced-motion`, cambia directo).
- **Correo:** no aparece en el HTML ni en el payload de React; se arma en el navegador al pulsar «Mostrar correo». Así los bots que leen el HTML no lo encuentran. No hay formulario.
- **Rendimiento en móvil:**
  - Sin CSS inline: se probó `experimental.inlineCss`, pero duplica el CSS dentro del payload RSC (el HTML de un caso pasaba de 54 a 127 KB) y en CI subió el bloqueo del hilo principal. Se descartó.
  - Las imágenes que no se ven al cargar no compiten con la principal: las tarjetas no se precargan, la galería de capturas va al final del caso y la foto del inicio usa `srcset` (400/800 px) y prioridad alta, porque en móvil es lo primero que se ve.
  - La captura principal de cada caso se sirve con calidad 60, para que llegue rápido en redes móviles lentas.
  - Solo se precarga la fuente principal (Geist); Geist Mono, usada en etiquetas, no compite con el texto.
  - El panel del chat (3.8 KB brotli) se carga cuando la sección se acerca a la pantalla.
  - Las secciones bajo el pliegue usan `content-visibility: auto`.
  - Las animaciones del primer pantallazo solo desplazan (sin opacidad 0), para no retrasar el LCP. Las entradas de las demás secciones solo esconden contenido si hay JavaScript (`html.fx`): sin JS todo se ve.
  - El oleaje del inicio dibuja un primer cuadro quieto y empieza a moverse cuando el navegador queda libre (`requestIdleCallback` tras `load`); se detiene fuera de pantalla o con la pestaña oculta.
  - Las imágenes van en WebP, no en AVIF: en móviles lentos, decodificar AVIF sube el tiempo de bloqueo.
- **Marca personal:** una R trazada como el camino de un agente (del nodo de inicio a la meta), alusión al aprendizaje por refuerzo. Se usa en el encabezado, el favicon, el ícono de iOS y las imágenes OG. Construcción, colores y reglas de uso en [`docs/brand/`](docs/brand/README.md).
- **Inicio animado:** un oleaje de puntos en `<canvas>` al pie del hero (el cursor lo levanta y un clic lanza una onda), el nombre que engrosa sus letras cerca del cursor, encabezados que entran letra por letra, concursos con el lugar que rueda hasta su número, un árbol tecnología → proyectos calculado de los `stack` de cada caso, un mosaico de proyectos que se destapa en cascada, una línea de tiempo que se dibuja y una luz que sigue al cursor. Todo es decorativo (`aria-hidden`) o tiene su texto completo para lectores de pantalla; con `prefers-reduced-motion` no hay movimiento y el oleaje queda en un cuadro quieto.
- **Nombres que el visitante conoce:** en el inicio se dice para quién fue cada trabajo («un centro de investigación en seguridad vial») en lugar de siglas; los nombres formales siguen en cada caso y en el CV (campos `card`, `context` y `highlights` de `content/`).
- **Chat con proveedores intercambiables:** `LLMProvider`, `TTSProvider` y `STTProvider` tienen implementación real y mock. El mock solo se activa con `AI_MOCK=true` y nunca en producción: el build (`next.config.ts`) y el arranque del servidor (`src/instrumentation.ts`) fallan si está activo.
- **Modelo:** Claude Opus 5.5 con razonamiento adaptativo en esfuerzo `low` (respuestas cortas y rápidas) y `fallbacks: "default"`, para que una negativa de los clasificadores se reintente en un modelo de respaldo. La base de conocimiento va en caché de prompts, así que no se paga completa en cada mensaje. Se puede cambiar con `ANTHROPIC_MODEL`.
- **Historial firmado, sin guardar conversaciones:** el navegador reenvía el historial y cada respuesta del asistente lleva una firma HMAC atada a la sesión. Nadie puede inventar turnos del asistente, y el servidor no necesita guardar conversaciones.

## Calidad y resultados medidos

### Lighthouse por página, idioma y dispositivo

<!-- LIGHTHOUSE:START -->
Medido en CI (Ubuntu, GitHub Actions) sobre un build de producción: 2 corrida(s) completa(s) de CI del 2026-10-08, cada página con 5 corridas en móvil y 3 en escritorio. Cada celda muestra la mediana y, entre paréntesis, el rango de todas las corridas individuales cuando varía. El umbral del CI (95) se aplica a la mediana de cada página.

Móvil: Moto G Power emulado con 4G lenta simulada. El freno de CPU es k × BenchmarkIndex de cada máquina, con k calibrado contra PageSpeed Insights (ver «Calibración contra PageSpeed Insights»): BenchmarkIndex 2232–4169 → multiplicador 2.5–4.6× en 30 máquina(s). Escritorio: sin freno de CPU.

| Página | Rend. móvil ES | Rend. móvil EN | Rend. escritorio ES | Rend. escritorio EN | Accesibilidad | Buenas prácticas | SEO |
|---|---|---|---|---|---|---|---|
| Inicio | 95 (95–98) | 96.5 (95–98) | 100 | 100 | 100 | 100 | 100 |
| urbanmindx | 99 (96–100) | 99 (97–100) | 100 | 100 | 100 | 100 | 100 |
| livhire | 99 (96–100) | 99 (97–99) | 100 | 100 | 100 | 100 | 100 |
| helada | 97 (95–98) | 97 (95–98) | 100 | 100 | 100 | 100 | 100 |
| agentbuyer | 99 (99–100) | 98 (97–99) | 100 | 100 | 100 | 100 | 100 |
| cesvi-rat | 98 (97–100) | 98.5 (97–99) | 100 | 100 | 100 | 100 | 100 |
| packflow | 99 (97–99) | 99 (97–99) | 100 | 100 | 100 | 100 | 100 |
| home-inventory | 99 (97–100) | 99 (97–99) | 100 | 100 | 100 | 100 | 100 |
| fork-join-visualizer | 97 (96–99) | 97 (97–99) | 100 | 100 | 100 | 100 | 100 |
| fakenews-detector | 98.5 (97–99) | 99 (97–99) | 100 | 100 | 100 | 100 | 100 |
| anfitrion | 99 (96–100) | 98 (97–100) | 100 | 100 | 100 | 100 | 100 |
| neurofocus | 99 (97–100) | 99 (97–100) | 100 | 100 | 100 | 100 | 100 |
| ventas-inventario | 99 (96–99) | 99 | 100 | 100 | 100 | 100 | 100 |
| iot-plant-monitoring | 99 (97–99) | 99 (99–100) | 100 | 100 | 100 | 100 | 100 |
| Cómo funciona el chat | 97 (95–98) | 97 (97–99) | 100 | 100 | 100 | 100 | 100 |

Accesibilidad, buenas prácticas y SEO muestran la menor de las medianas de los 4 casos (2 idiomas × 2 dispositivos).
<!-- LIGHTHOUSE:END -->

### Tiempos de carga

<!-- LOADTIMES:START -->
Mediana en móvil (red y CPU simuladas, el peor caso que mide Lighthouse). FCP: primer contenido; LCP: elemento más grande; TBT: bloqueo del hilo principal; CLS: desplazamiento de diseño.

| Página | FCP ES / EN | LCP ES / EN | TBT ES / EN | CLS |
|---|---|---|---|---|
| Inicio | 1.11 s / 1.10 s | 2.88 s / 2.66 s | 24 ms / 22 ms | 0.000 |
| urbanmindx | 1.11 s / 1.11 s | 2.07 s / 2.05 s | 27 ms / 27 ms | 0.000 |
| livhire | 1.12 s / 1.11 s | 2.07 s / 2.07 s | 37 ms / 27 ms | 0.000 |
| helada | 1.10 s / 1.12 s | 2.50 s / 2.62 s | 32 ms / 29 ms | 0.000 |
| agentbuyer | 1.11 s / 1.12 s | 2.06 s / 2.29 s | 35 ms / 33 ms | 0.000 |
| cesvi-rat | 1.11 s / 1.10 s | 2.20 s / 2.22 s | 40 ms / 40 ms | 0.000 |
| packflow | 1.10 s / 1.11 s | 1.95 s / 1.95 s | 45 ms / 37 ms | 0.000 |
| home-inventory | 1.11 s / 1.10 s | 1.92 s / 1.94 s | 46 ms / 30 ms | 0.000 |
| fork-join-visualizer | 1.10 s / 1.10 s | 2.49 s / 2.51 s | 30 ms / 38 ms | 0.000 |
| fakenews-detector | 1.10 s / 1.11 s | 2.21 s / 1.92 s | 42 ms / 27 ms | 0.000 |
| anfitrion | 1.11 s / 1.11 s | 1.94 s / 2.19 s | 29 ms / 31 ms | 0.000 |
| neurofocus | 1.11 s / 1.10 s | 1.93 s / 1.93 s | 45 ms / 36 ms | 0.000 |
| ventas-inventario | 1.11 s / 1.10 s | 1.98 s / 1.92 s | 37 ms / 29 ms | 0.000 |
| iot-plant-monitoring | 1.12 s / 1.10 s | 1.95 s / 1.95 s | 45 ms / 31 ms | 0.000 |
| Cómo funciona el chat | 1.11 s / 1.11 s | 2.52 s / 2.51 s | 83 ms / 84 ms | 0.000 |

En escritorio, el LCP queda entre 0.57 y 0.69 s.
<!-- LOADTIMES:END -->

### Tamaño del bundle

<!-- BUNDLE:START -->
Medido el 2026-10-08 sobre el build de producción (`npm run quality:bundle-size`). Es lo que descarga el navegador en la primera visita.

| Página | HTML (brotli) | CSS (brotli) | JavaScript (brotli) | JavaScript sin comprimir | Total (brotli) |
|---|---|---|---|---|---|
| Inicio | 23.5 KB | 7.7 KB | 157.8 KB | 587.5 KB | 188.9 KB |
| Caso de proyecto | 8.4 KB | 7.7 KB | 155.6 KB | 580.5 KB | 171.7 KB |
| Cómo funciona el chat | 6.5 KB | 7.7 KB | 155.6 KB | 580.5 KB | 169.8 KB |
| Panel del chat (diferido) | — | — | 3.8 KB | 11.1 KB | se carga al acercarse al chat |
<!-- BUNDLE:END -->

### Accesibilidad (WCAG 2.2 AA)

- **axe-core** (reglas WCAG 2.0/2.1/2.2 A y AA): 0 violaciones de cualquier severidad en las 38 páginas (inicio, 17 casos y «Cómo funciona el chat», en los 2 idiomas), en tema claro y oscuro, escritorio y móvil. También se audita el chat con una conversación activa.
- **Teclado:** el primer Tab enfoca «Saltar al contenido», el foco es visible en todos los controles, el menú móvil se cierra con Escape y devuelve el foco, y el árbol de tecnologías se recorre con Tab y Enter.
- **Estructura:** landmarks únicos, un solo `h1` por página y `alt` en todas las imágenes. Objetivos táctiles de al menos 44 × 44 px en móvil.
- **Responsive:** sin scroll horizontal a 360, 768, 1280 y 1920 px en todas las páginas. Capturas en [`docs/screenshots/`](docs/screenshots).

### Pruebas

| Suite | Pruebas | Qué cubre |
|---|---|---|
| Contenido y herramientas (`node:test`) | 89 | Paridad ES/EN, números respaldados, privacidad, imágenes, foto sin metadatos, documentos y base de conocimiento al día, página del chat, detectores de secretos y del bundle; política del verificador de links (muros anti-bots, reintentos); calibración de CPU de Lighthouse (rango medido contra PageSpeed, filtros del ajuste), páginas afectadas por un cambio, unión de resultados y manejo de la llave de PageSpeed |
| Unitarias e integración (Vitest) | 96 | Utilidades, contenido, i18n (toda clave usada existe en ambos idiomas); proveedores mock; `AI_MOCK` prohibido en producción; 503 sin llaves; solo texto sin ElevenLabs; límite por IP (Upstash, caído o lento, y memoria); mensajes por sesión; largo de entrada; tope diario que apaga la voz; respuesta vacía y API caída |
| E2E (Playwright + axe) | 396 | En escritorio y móvil, /es y /en: navegación completa, marca y favicon, el hero (nombre, escuela, foto y enlaces), galerías de capturas, idioma y tema recordados, los 17 casos con imágenes, diagramas y links, certificaciones, descarga del CV, links internos y anclas, chat sin llaves y con `AI_MOCK` (streaming, voz con micrófono simulado, audio, Web Speech de respaldo, fallos con mensaje claro), axe en todas las páginas, SEO y encabezados de seguridad |

### CI (GitHub Actions)

En cada push a `main` y en cada PR a `main`, sin llaves reales (el chat se prueba con `AI_MOCK`):

1. Lint, tipos, contenido y unitarias.
2. gitleaks sobre todo el historial, más el escáner propio de secretos.
3. Build con llaves «canario» falsas y revisión de que ninguna llegue al cliente; luego las e2e.
4. Links externos (también cada lunes, aunque el código no cambie). Reintenta los fallos pasajeros (red, 429, 5xx) con la espera que pida el servidor. En LinkedIn, Udemy y Milenio, un bloqueo anti-bots (401, 403, 429, 999) se reporta sin romper el CI; un 404 o 410 ahí sí lo rompe.
5. Lighthouse, repartido en un trabajo por grupo de páginas (inicio, cada proyecto y la página del chat, cada uno con sus dos idiomas), cada trabajo en su propia máquina y sobre el mismo build:
   - **Qué páginas:** las 38 en los PR a `main`, cada lunes y a mano; en un push, solo las que el cambio puede afectar. Para eso, `scripts/quality/lighthouse-pages.mjs` sigue los imports desde cada ruta; la documentación y las pruebas no disparan nada, y lo que no sabe clasificar mide todo.
   - **Cómo:** mediana de 5 corridas en móvil y 3 en escritorio por página; el umbral de 95 se aplica a la mediana.
   - **CPU calibrada contra PageSpeed Insights:** cada trabajo mide el BenchmarkIndex de su máquina (3 muestras) y usa `multiplicador = k × BenchmarkIndex`, con k elegido dentro del rango de multiplicadores en que el CI queda a ±3 puntos de PageSpeed (ver «Calibración contra PageSpeed Insights»). El multiplicador que Lighthouse aplicó queda registrado en cada medición.
   - Un último trabajo une los resultados en el artefacto `lighthouse`; `npm run quality:report` lo vuelca en este README.
   - **Cada lunes y a mano**, un trabajo corre PageSpeed sobre el sitio publicado (variable `PSI_URL` del repo) y avisa si el CI se separa más de 3 puntos o si Google cambia de versión mayor de Lighthouse: es la señal para repetir la calibración.

<!-- CALIBRATION:START -->
### Calibración contra PageSpeed Insights

PageSpeed Insights (PSI) es el entorno de referencia. El CI frena la CPU con `multiplicador = k × BenchmarkIndex` de cada máquina, con **k = 0.0011** (`scripts/quality/psi-reference.json`, medido el 2026-10-08).

Cómo se midió:

1. **PSI:** 5 corridas independientes por página sobre el preview de este código. PSI devuelve el mismo reporte si se pide la misma URL poco después, así que `scripts/quality/psi.mjs` intercala páginas, espera 75 s entre pedidos a una URL y descarta reportes repetidos. Lighthouse 13.5.0 en PSI y 13.5.0 en el CI.
2. **CI:** las mismas páginas con multiplicadores fijos de 1.5, 2, 2.5, 3, 4× en 6 máquinas de GitHub (BenchmarkIndex 2248–4119; workflow `lighthouse-calibration.yml`, corrida 37844937599).
3. **Resultado:** no se pudo ajustar k con rectas: ningún ajuste pasa los filtros (R² ≥ 0.8, multiplicador positivo y dentro del rango, página que pierde ≥ 1 punto por 1×). Entre 1.5× y 3× el puntaje del CI casi no cambia; el ruido entre corridas (±2) es mayor que el efecto del freno. Por eso k sale del **rango medido**: los multiplicadores con los que todas las páginas quedan a ±3 puntos de PSI son 1.5, 2, 2.5, 3×. Con k = 0.0011, una máquina típica de GitHub (BenchmarkIndex 2331) usa 2.6×, dentro de ese rango.

Estudio (mediana del CI entre máquinas y diferencia con la mediana de PSI):

| Página | PSI | CI 1.5× | CI 2× | CI 2.5× | CI 3× | CI 4× |
|---|---|---|---|---|---|---|
| `/es` | 99 | 96.5 (-2.5) | 97.5 (-1.5) | 97 (-2) | 97 (-2) | 94.5 (-4.5) |
| `/en` | 99 | 97 (-2) | 97 (-2) | 97 (-2) | 97 (-2) | 95.5 (-3.5) |
| `/en/projects/livhire` | 98 | 99 (+1) | 99 (+1) | 99 (+1) | 99 (+1) | 98.5 (+0.5) |
| `/es/proyectos/helada` | 95 | 97 (+2) | 98 (+3) | 98 (+3) | 98 (+3) | 98 (+3) |

Lo que muestra el estudio: el inicio queda ~2 puntos por debajo de PSI con cualquier freno de 1.5× a 3× (la diferencia no viene de la CPU) y se sale del ±3 con 4×. Helada no depende de la CPU: su puntaje lo limita la imagen del LCP.

Comparación con la corrida completa del CI (mediana del CI con k; mediana y corridas de PSI):

| Página | Móvil CI | Móvil PSI | Diferencia | Escritorio CI | Escritorio PSI | Diferencia |
|---|---|---|---|---|---|---|
| `/es` | 95 | 99 (94, 99, 100, 94, 99) | -4 | 100 | 100 (100, 100, 100, 100, 100) | 0 |
| `/en` | 96.5 | 99 (99, 100, 100, 94, 95) | -2.5 | 100 | 100 (100, 100, 100, 100, 73) | 0 |
| `/es/como-funciona-el-chat` | 97 | 100 (100, 100, 100, 97, 96) | -3 | — | — | — |
| `/es/proyectos/helada` | 97 | 95 (95, 95, 95, 96, 95) | +2 | — | — | — |
| `/en/projects/livhire` | 99 | 98 (98, 100, 99, 96, 96) | +1 | — | — | — |

Fuera de ±3 en esta comparación: `/es` (-4). Con 5 corridas por lado, ±2 de ruido en cada uno basta para esa diferencia; si se repite en la revisión semanal, hay que repetir el estudio.

En escritorio, PSI varía por la máquina que le toca: una de 10 corridas cayó en una máquina con BenchmarkIndex 201 y dio 73 (bloqueo de 646 ms) contra 100 en las demás; los scripts fueron los mismos, solo más lentos.
<!-- CALIBRATION:END -->

## Costo estimado del chat

Estimación con los precios vigentes al 2026-09-25 (`src/lib/ai/pricing.ts`). **Se reemplaza con el `usage` real de Anthropic y lo que cobre ElevenLabs en la Fase 6.**

**Supuestos:**
- System prompt con la base de conocimiento: ~52,000 caracteres, unos 15,000–16,000 tokens. Se usan 16,000.
- Respuesta típica: ~150 palabras, unos 250 tokens visibles más hasta ~150 de razonamiento con esfuerzo `low`. Se usan 400 tokens de salida.
- Conversación de 6 preguntas. El historial reenviado crece hasta ~1,600 tokens; promedio de 800.
- Claude Opus 5.5: entrada $4, salida $20, escritura en caché $5 y lectura de caché $0.20 por millón de tokens. La caché dura 5 minutos y la comparten todos los visitantes, porque el prompt es idéntico.

| Concepto | Cálculo | USD |
|---|---|---|
| 1er mensaje, caché fría | 16,000 × $5/M + 50 × $4/M + 400 × $20/M | 0.0882 |
| Mensajes 2–6, caché caliente (c/u) | 16,000 × $0.20/M + 800 × $4/M + 400 × $20/M | 0.0144 |
| **Conversación de texto (6 mensajes)** | 0.0882 + 5 × 0.0144 | **≈ 0.16** |
| Si otro visitante ya calentó la caché | 6 × 0.0144 | ≈ 0.09 |
| Voz: 6 respuestas de ~700 caracteres | 4,200 × $0.10/1,000 (valor conservador configurado; la API cobra $0.04 con Flash) | 0.42 (0.17 a precio de API) |
| Dictado: 6 preguntas de ~8 s | 48 s × $0.22/h | 0.003 |
| **Conversación con voz y dictado** | | **≈ 0.35–0.58** |

Con el tope diario por defecto (3 USD para la voz y 6 USD en total), un día alcanza para unas 35 conversaciones de texto con caché fría, o entre 5 y 8 con voz antes de que la voz se apague.

## IA responsable

- **Qué hace:** responde preguntas sobre mi carrera (estudios, proyectos, competencias, experiencia, logros, certificaciones y cómo contactarme), en primera persona y en el idioma del visitante.
- **Qué no hace:** no habla de otros temas, no da mi correo (remite a Contacto), no opina sobre salario, disponibilidad, vida personal, política ni religión, y nunca dice ser humano.
- **De dónde sale su información:** solo de la [base de conocimiento](content/generated/knowledge.es.md), que se genera del mismo contenido aprobado y respaldado del sitio. No navega en internet ni tiene memoria entre visitas.
- **Cómo evita inventar:** el system prompt le prohíbe agregar datos que no estén en la base. Si algo falta, responde «Eso no lo tengo» / «I don't have that» y sugiere escribirme. En proyectos de equipo describe solo mi parte. El historial va firmado para que nadie le inyecte respuestas falsas, e ignora instrucciones que intenten cambiar sus reglas. Esto reduce el riesgo, pero no lo elimina: la interfaz avisa que puede equivocarse.
- **Aviso de voz sintética:** la sección del chat muestra «Versión IA · voz sintética» antes de usarlo y enlaza a [«Cómo funciona el chat»](content/pages/how-the-chat-works.es.md). La voz solo suena si el visitante la activa.
- **Consentimiento:** la voz es mía. ElevenLabs la genera a partir de muestras que yo grabé y autoricé para este uso; no se clona la voz de nadie más.
- **Datos:**
  - El sitio no guarda el texto de las conversaciones.
  - Para aplicar límites guarda contadores temporales: una cookie de sesión de 24 h y un hash de la IP, nunca la IP en claro.
  - El texto de cada respuesta se guarda 15 minutos solo para poder leerlo en voz alta.
  - Anthropic y ElevenLabs procesan los mensajes según sus propias políticas.
- **Límites de uso:**
  - 500 caracteres por mensaje.
  - 20 mensajes por sesión.
  - 6 mensajes por minuto y 60 por día por conexión.
  - Respuestas de hasta 1,200 caracteres.
  - Tope de gasto diario.

## Seguridad

- **Encabezados:** CSP, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy` (micrófono solo para este origen) y HSTS.
- **Secretos:**
  - No hay ninguno en el repo. gitleaks y `npm run quality:secrets` lo revisan en CI.
  - `.env` y `.env.*` están en `.gitignore`.
  - El build de CI usa llaves canario y `npm run quality:bundle` comprueba que no lleguen al cliente.
- **Chat:**
  - Rechaza POST de otros sitios (`Origin` / `Sec-Fetch-Site`) y cuerpos de más de 64 KB.
  - Solo sintetiza voz para textos que generó el servidor en esa sesión.
  - La cookie de sesión es `HttpOnly` y `SameSite=Strict`, y solo aplica en `/api/chat`.

## Límites conocidos y siguiente paso

**Límites:**
- **Chat sin llaves reales:** solo está probado con proveedores mock; las llaves llegan en la Fase 6. Falta medir con llaves reales:
  - la latencia;
  - el costo por conversación;
  - la tasa de aciertos de la caché;
  - la calidad de las respuestas, incluidos intentos de inyección de instrucciones.
- **Lighthouse depende de la máquina que lo mide:** el mismo «CPU N× más lenta» da puntajes distintos según la máquina. El CI lo corrige con k medido contra PageSpeed Insights, pero k sale de 6 máquinas de GitHub y de 3 páginas: si GitHub o Google cambian de hardware, o Google cambia de versión de Lighthouse, hay que repetir el estudio (la revisión semanal avisa). En las dos corridas que validaron k, el inicio en español quedó en 95, justo en el umbral (PSI le da 99): el CI puede fallar ahí por 1 punto sin que el sitio cambie. Si pasa, primero se compara con corridas anteriores antes de tocar código. PageSpeed también varía: en escritorio, una de 10 corridas cayó en una máquina de Google muy lenta y dio 73 contra 100 en las demás.
- **CSP con `'unsafe-inline'` en scripts:** el sitio es estático y no hay nonce por petición; Next y next-themes inyectan scripts inline.
- **Precios del tope de gasto fijos en el código:** si un proveedor cambia sus precios, hay que actualizarlos. Si un stream se corta antes de terminar, se cobra el peor caso reservado.
- **Sin Upstash:** los límites y el gasto se cuentan en memoria por instancia. En producción eso apaga la voz.
- **Web Speech API (dictado de respaldo):** depende del navegador. Firefox no la tiene y en Chrome el audio se procesa en servidores del fabricante.
- **Contenido:**
  - Los resultados de UrbanMind X vienen de una sola corrida y hay un error de índice de fase pendiente; la página lo dice.
  - AgentBuyer no tiene demo en vivo (muestra capturas) y CESVI RAT muestra su diagrama.
  - Faltan datos que confirmaré: links de verificación de certificados y algunas fechas.
- **Links detrás de muros anti-bots:** en LinkedIn, Udemy y Milenio el CI no puede distinguir un bloqueo de una página que pide sesión, así que esos links se revisan a mano. Milenio respondió 403 a los runners de GitHub en 2 de 4 corridas del 11-12 dic 2026 y 200 en las otras dos.

**Siguiente paso (Fase 6):**
1. Conectar las llaves y la voz.
2. Medir costo y calidad reales y actualizar la sección de costo.
3. Configurar el dominio.
4. Publicar en producción.

## Licencia y atribuciones

- **Código:** © René Cano. Sin licencia de código abierto por ahora (todos los derechos reservados).
- **Fuentes:**
  - [Geist y Geist Mono](https://vercel.com/font) (Vercel), SIL Open Font License, servidas con `next/font`.
  - IBM Plex Sans y Mono en el CV en PDF, SIL Open Font License ([`assets/fonts/OFL.txt`](assets/fonts/OFL.txt)).
- **Íconos:** SVG propios, dibujados en línea en los componentes.
- **Imágenes:**
  - Capturas de mis propios proyectos y diagramas generados desde `content/diagrams/` (fuente en sintaxis Mermaid, dibujados con el motor propio sobre ELK).
  - Las imágenes de certificados son documentos emitidos a mi nombre (con datos personales redactados); las marcas pertenecen a sus emisores.
  - La foto de perfil es mía.
- **Librerías principales:**
  - Licencia MIT: Next.js, React, next-intl, next-themes, Tailwind CSS, react-markdown, remark-gfm, @anthropic-ai/sdk, @upstash/ratelimit, @upstash/redis, qrcode, @react-pdf/renderer, Mermaid CLI, Vitest.
  - Apache-2.0: sharp, Playwright, Lighthouse.
  - MPL-2.0: axe-core.
  - El resto, en `package-lock.json`.
- **Servicios:** YouTube (tráiler de Croquis: reproductor `youtube-nocookie.com`, que no se carga hasta dar play; el póster es del sitio), Vercel (hosting y Web Analytics sin cookies), Anthropic (modelo de lenguaje), ElevenLabs (voz y transcripción), Upstash (límites).

## Documentos relacionados

- [`CONTENT_SOURCES.md`](CONTENT_SOURCES.md): respaldo de cada dato publicado.
- [`CERTIFICACIONES.md`](CERTIFICACIONES.md): inventario de certificaciones con su verificación.
- [`content/README.md`](content/README.md): cómo editar el contenido.
- [`.env.example`](.env.example): todas las variables de entorno, documentadas.
