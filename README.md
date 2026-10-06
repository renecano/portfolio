# Portafolio de René Cano

Sitio bilingüe (español / inglés) con mis proyectos, certificaciones, logros y experiencia. Todo el texto sale de archivos de contenido con respaldo verificable: cada dato publicado apunta a su fuente en [`CONTENT_SOURCES.md`](CONTENT_SOURCES.md).

- **Stack:** Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS 4, next-intl, next-themes.
- **Despliegue:** Vercel. Los previews no se indexan; solo producción.
- **Analítica:** Vercel Web Analytics (sin cookies). Solo se carga en despliegues de Vercel.

## Cómo correrlo

```bash
npm ci
cp .env.example .env.local   # opcional: todas las variables tienen valor por defecto
npm run dev                  # http://localhost:3000 → redirige a /es o /en según el navegador
```

| Comando | Qué hace |
|---|---|
| `npm run build` | Genera el CV en PDF (`prebuild`) y compila el sitio estático |
| `npm run lint` · `npm run typecheck` | ESLint y TypeScript |
| `npm test` | Pruebas unitarias (Vitest) de `src/lib` |
| `npm run content:test` | Validación del contenido: paridad ES/EN, respaldo de cada número, privacidad, imágenes, texto escrito en componentes |
| `npm run test:e2e` | Pruebas de punta a punta (Playwright + axe) sobre el build de producción |
| `npm run quality:lighthouse` | Lighthouse en móvil y escritorio, ambos idiomas; falla si alguna categoría queda debajo de 95 |
| `npm run content:sources` | Regenera `CONTENT_SOURCES.md` y `CERTIFICACIONES.md` |
| `npm run content:diagrams` | Renderiza los diagramas Mermaid a SVG |
| `npm run content:links` | Comprueba en red cada link publicado |
| `npm run certs:build -- "<carpeta de PDFs>"` | Regenera las imágenes WebP de certificados (redacta datos personales) |
| `npm run cv:build` | Regenera los CV en PDF |

## Estructura

```
content/                 Todo el texto del sitio (ver content/README.md)
  profile.{es,en}.json   Hero, bio, experiencia, educación, logros, habilidades
  projects.{es,en}.json  Tarjetas de proyectos
  projects/{es,en}/*.mdx Casos de estudio de los destacados
  ui.{es,en}.json        Textos de interfaz (menú, botones, títulos)
  certifications.json    Inventario de certificaciones
  sources.json           Respaldo de cada dato
src/
  app/[locale]/          Rutas /es y /en (inicio, proyectos, 404, imágenes OG)
  app/sitemap.ts, robots.ts
  components/            Secciones; ninguno contiene texto propio
  i18n/                  Rutas localizadas: /es/proyectos/… y /en/projects/…
  lib/                   Lectura de contenido, certificaciones, URL del sitio
  proxy.ts               Detección de idioma y redirecciones (next-intl)
e2e/                     Playwright: accesibilidad, navegación, responsive, SEO
scripts/                 Certificados, diagramas, CV, Lighthouse, links
public/                  Certificados WebP, diagramas SVG, capturas, CV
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
- **Movimiento:** con `prefers-reduced-motion` no hay animaciones. Un test e2e lo verifica.

## Calidad medida

### Lighthouse

<!-- LIGHTHOUSE:START -->
Pendiente: la tabla final se publica después del rediseño visual. El job `lighthouse` del CI mide en cada push y deja el reporte como artefacto.
<!-- LIGHTHOUSE:END -->

### Accesibilidad (WCAG 2.2 AA)

- **axe-core** (reglas WCAG 2.0/2.1/2.2 A y AA): 0 violaciones en las 10 páginas.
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
| Contenido (`node:test`) | 42 | Paridad ES/EN, números respaldados, privacidad, imágenes, documentación al día, texto en componentes |
| Unitarias (Vitest) | 31 | Agrupación de certificaciones, fechas, filtros, ofuscación del correo, rutas localizadas, cambio de idioma y URL del sitio |
| E2E (Playwright + axe) | 87 | Accesibilidad, idioma, tema, teclado, responsive, SEO, OG, CV, encabezados de seguridad |

## SEO

- Metadatos y Open Graph por idioma.
- Imagen OG generada para el inicio y para cada proyecto destacado, en los 2 idiomas.
- `hreflang` con `x-default`, `canonical`, `sitemap.xml` con alternates, `robots.txt` y JSON-LD `Person`, sin correo.

## Seguridad

- **Encabezados:** CSP, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy` y HSTS.
- **Límite conocido:** la CSP permite `'unsafe-inline'` en scripts. El sitio es estático, así que no hay nonce por petición, y Next y next-themes inyectan scripts inline.
- **Secretos:** no hay ninguno en el repo; un test busca patrones de llaves en `content/` y `public/`.

## Límites conocidos

- Los resultados de UrbanMind X vienen de una sola corrida y hay un error de índice de fase pendiente de corregir. La página lo dice explícitamente.
- Faltan capturas de AgentBuyer y CESVI RAT, que no tienen demo en vivo. Por ahora muestran su diagrama.
- El chat "Habla con René" está en estado "Próximamente" hasta la Fase 4.
- Hay datos pendientes (fechas de certificados, links de verificación, semestre) que René confirmará al final del proyecto.

## Licencias

El código es mío. Las fuentes IBM Plex están bajo la SIL Open Font License ([`assets/fonts/OFL.txt`](assets/fonts/OFL.txt)).
