# Portafolio de René Cano

Sitio bilingüe (español / inglés) con mis proyectos, certificaciones, logros y experiencia, y un chat con una versión IA de mí que responde por texto o con voz. Soy estudiante de Ingeniería en Tecnologías Computacionales en el Tec de Monterrey, Campus Toluca.

**Para quién es:**
- **Reclutadores** con 30 segundos: el inicio resume quién soy, mis 4 logros principales y una credencial con mi contacto; el CV se descarga con un clic.
- **Equipos técnicos** con 10 minutos: cada uno de los 13 proyectos tiene un caso con el problema, qué construí yo (y qué hizo el equipo), arquitectura, resultados y límites conocidos.

Todo el texto sale de archivos de contenido con respaldo verificable: cada dato publicado apunta a su fuente en [`CONTENT_SOURCES.md`](CONTENT_SOURCES.md), y las certificaciones están en [`CERTIFICACIONES.md`](CERTIFICACIONES.md).

## Verlo en vivo

- **Producción:** pendiente. Se publica en la Fase 6, junto con las llaves del chat y el dominio.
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
| `npm run quality:lighthouse` | Lighthouse en móvil y escritorio, ambos idiomas; falla si alguna categoría queda debajo de 95 |
| `npm run quality:secrets` | Busca llaves y archivos `.env` en todo lo que versiona git |
| `npm run quality:bundle` | Revisa que ninguna llave (nombre o valor) llegue al JavaScript, HTML o RSC del cliente |
| `npm run quality:bundle-size` · `npm run quality:report` | Mide el bundle y vuelca las mediciones (Lighthouse, tiempos, bundle) en este README |
| `npm run content:links` | Comprueba en red cada link externo publicado (repos, demos, certificaciones) |
| `npm run content:sources` · `npm run content:knowledge` | Regeneran `CONTENT_SOURCES.md`/`CERTIFICACIONES.md` y la base de conocimiento del chat |
| `npm run content:diagrams` | Renderiza los diagramas Mermaid a SVG |
| `npm run certs:build -- "<carpeta>"` · `npm run cv:build` · `npm run profile:photo` | Imágenes de certificados (redacta datos personales), CV en PDF y foto de la credencial (sin metadatos) |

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
    P[HTML + CSS inline + JS]
    API["/api/chat/*<br/>funciones serverless"]
  end
  C1 & C2 --> B1 & B2 & B3
  C3 -. tests .-> C1
  B1 & B3 --> P
  B2 --> API
  Navegador -->|páginas estáticas| P
  Navegador -->|chat| API
```

### Flujo del chat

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
  projects.{es,en}.json  Tarjetas de los 13 proyectos, en orden de ranking
  projects/{es,en}/*.mdx Casos de estudio
  ui.{es,en}.json        Textos de interfaz (menú, botones, chat, credencial)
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
e2e/                     Playwright: navegación, casos, certificaciones, CV, chat, credencial, a11y, SEO
tests/                   node:test: contenido, base de conocimiento, secretos, foto
scripts/                 Contenido, certificados, CV, foto, Lighthouse, bundle, links, secretos
public/                  Certificados WebP, diagramas SVG, capturas, CV, foto de perfil
.github/workflows/       CI y regeneración del lockfile en Linux
```

## Decisiones técnicas y por qué

- **Contenido separado del código.** Todo el texto vive en `content/` con un respaldo por dato (`sources.json`). Los tests fallan si un número no tiene respaldo, si los idiomas no tienen la misma estructura o si un componente escribe texto a mano. Así ningún dato llega al sitio sin fuente.
- **Páginas estáticas y next-intl solo en el servidor.** Los componentes de cliente reciben sus textos ya resueltos (incluidos los plurales), así que ni next-intl ni su formateador llegan al navegador. Las rutas localizadas salen de una tabla pura que comparten el router y el selector de idioma.
- **Idioma:** en la primera visita, `/` redirige según `Accept-Language` (por defecto, español). El selector lleva a la página equivalente con el slug traducido y la elección se guarda un año en la cookie funcional `NEXT_LOCALE`.
- **Tema:** respeta `prefers-color-scheme`; el selector (sistema, claro, oscuro) se guarda en `localStorage`.
- **Correo:** no aparece en el HTML ni en el payload de React; se arma en el navegador al pulsar «Mostrar correo». Así los bots que leen el HTML no lo encuentran. No hay formulario.
- **Rendimiento en móvil:**
  - CSS inline (`experimental.inlineCss`): quita una ida y vuelta del camino crítico. Tailwind genera poco CSS y casi todas las visitas a un portafolio son primeras visitas.
  - Solo se precarga la fuente principal (Geist); Geist Mono, usada en etiquetas, no compite con el texto.
  - El panel del chat (3.8 KB brotli) se carga cuando la sección se acerca a la pantalla.
  - Las secciones bajo el pliegue usan `content-visibility: auto`.
  - Las animaciones solo desplazan (sin opacidad 0), para no retrasar el LCP.
  - Las imágenes van en WebP, no en AVIF: en móviles lentos, decodificar AVIF sube el tiempo de bloqueo.
- **Credencial del hero:** HTML del servidor; el JavaScript solo maneja la inclinación con el mouse y el giro. La cara oculta queda `inert`. Con `prefers-reduced-motion` no hay balanceo, giro animado ni inclinación, y en pantallas táctiles tampoco hay inclinación. El QR a LinkedIn se genera en el servidor.
- **Chat con proveedores intercambiables:** `LLMProvider`, `TTSProvider` y `STTProvider` tienen implementación real y mock. El mock solo se activa con `AI_MOCK=true` y nunca en producción: el build (`next.config.ts`) y el arranque del servidor (`src/instrumentation.ts`) fallan si está activo.
- **Modelo:** Claude Opus 5.5 con razonamiento adaptativo en esfuerzo `low` (respuestas cortas y rápidas) y `fallbacks: "default"`, para que una negativa de los clasificadores se reintente en un modelo de respaldo. La base de conocimiento va en caché de prompts, así que no se paga completa en cada mensaje. Se puede cambiar con `ANTHROPIC_MODEL`.
- **Historial firmado, sin guardar conversaciones:** el navegador reenvía el historial y cada respuesta del asistente lleva una firma HMAC atada a la sesión. Nadie puede inventar turnos del asistente, y el servidor no necesita guardar conversaciones.

## Calidad y resultados medidos

### Lighthouse por página, idioma y dispositivo

<!-- LIGHTHOUSE:START -->
Pendiente de la próxima corrida de CI.
<!-- LIGHTHOUSE:END -->

### Tiempos de carga

<!-- LOADTIMES:START -->
Pendiente de la próxima corrida de CI.
<!-- LOADTIMES:END -->

### Tamaño del bundle

<!-- BUNDLE:START -->
Pendiente.
<!-- BUNDLE:END -->

### Accesibilidad (WCAG 2.2 AA)

- **axe-core** (reglas WCAG 2.0/2.1/2.2 A y AA): 0 violaciones de cualquier severidad en las 30 páginas (inicio, 13 casos y «Cómo funciona el chat», en los 2 idiomas), en tema claro y oscuro, escritorio y móvil. También se auditan el chat con una conversación activa y las dos caras de la credencial.
- **Teclado:** el primer Tab enfoca «Saltar al contenido», el foco es visible en todos los controles, el menú móvil se cierra con Escape y devuelve el foco, y la credencial se gira con Enter.
- **Estructura:** landmarks únicos, un solo `h1` por página y `alt` en todas las imágenes. Objetivos táctiles de al menos 44 × 44 px en móvil.
- **Responsive:** sin scroll horizontal a 360, 768, 1280 y 1920 px en todas las páginas. Capturas en [`docs/screenshots/`](docs/screenshots).

### Pruebas

| Suite | Pruebas | Qué cubre |
|---|---|---|
| Contenido (`node:test`) | 61 | Paridad ES/EN, números respaldados, privacidad, imágenes, foto sin metadatos, documentos y base de conocimiento al día, página del chat, detectores de secretos y del bundle |
| Unitarias e integración (Vitest) | 96 | Utilidades, contenido, i18n (toda clave usada existe en ambos idiomas); proveedores mock; `AI_MOCK` prohibido en producción; 503 sin llaves; solo texto sin ElevenLabs; límite por IP (Upstash, caído o lento, y memoria); mensajes por sesión; largo de entrada; tope diario que apaga la voz; respuesta vacía y API caída |
| E2E (Playwright + axe) | 312 | En escritorio y móvil, /es y /en: navegación completa, idioma y tema recordados, los 13 casos con imágenes, diagramas y links, certificaciones, descarga del CV, links internos y anclas, credencial, chat sin llaves y con `AI_MOCK` (streaming, voz con micrófono simulado, audio, Web Speech de respaldo, fallos con mensaje claro), axe en todas las páginas, SEO y encabezados de seguridad |

### CI (GitHub Actions)

En cada push y PR, sin llaves reales (el chat se prueba con `AI_MOCK`):

1. Lint, tipos, contenido y unitarias.
2. gitleaks sobre todo el historial, más el escáner propio de secretos.
3. Build con llaves «canario» falsas y revisión de que ninguna llegue al cliente; luego las e2e.
4. Links externos (también cada lunes, aunque el código no cambie).
5. Lighthouse en las 30 páginas: falla si alguna categoría baja de 95.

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
- **Rendimiento móvil:** queda entre 95 y 98 en CI y varía ±2–3 puntos entre corridas. El JavaScript del framework (~156 KB brotli) se descarga antes del primer pintado y cuenta en el LCP simulado, así que no hay mucho más margen sin cambiar de arquitectura.
- **CSP con `'unsafe-inline'` en scripts:** el sitio es estático y no hay nonce por petición; Next y next-themes inyectan scripts inline.
- **Precios del tope de gasto fijos en el código:** si un proveedor cambia sus precios, hay que actualizarlos. Si un stream se corta antes de terminar, se cobra el peor caso reservado.
- **Sin Upstash:** los límites y el gasto se cuentan en memoria por instancia. En producción eso apaga la voz.
- **Web Speech API (dictado de respaldo):** depende del navegador. Firefox no la tiene y en Chrome el audio se procesa en servidores del fabricante.
- **Contenido:**
  - Los resultados de UrbanMind X vienen de una sola corrida y hay un error de índice de fase pendiente; la página lo dice.
  - AgentBuyer y CESVI RAT no tienen demo en vivo y muestran su diagrama.
  - Faltan datos que confirmaré: links de verificación, fechas, semestre.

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
  - Capturas de mis propios proyectos y diagramas generados desde `content/diagrams/` con Mermaid.
  - Las imágenes de certificados son documentos emitidos a mi nombre (con datos personales redactados); las marcas pertenecen a sus emisores.
  - La foto de perfil es mía.
- **Librerías principales:**
  - Licencia MIT: Next.js, React, next-intl, next-themes, Tailwind CSS, react-markdown, remark-gfm, @anthropic-ai/sdk, @upstash/ratelimit, @upstash/redis, qrcode, @react-pdf/renderer, Mermaid CLI, Vitest.
  - Apache-2.0: sharp, Playwright, Lighthouse.
  - MPL-2.0: axe-core.
  - El resto, en `package-lock.json`.
- **Servicios:** Vercel (hosting y Web Analytics sin cookies), Anthropic (modelo de lenguaje), ElevenLabs (voz y transcripción), Upstash (límites).

## Documentos relacionados

- [`CONTENT_SOURCES.md`](CONTENT_SOURCES.md): respaldo de cada dato publicado.
- [`CERTIFICACIONES.md`](CERTIFICACIONES.md): inventario de certificaciones con su verificación.
- [`content/README.md`](content/README.md): cómo editar el contenido.
- [`.env.example`](.env.example): todas las variables de entorno, documentadas.
