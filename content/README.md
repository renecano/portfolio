# Contenido del portafolio

Todo el texto del sitio vive aquí, separado de los componentes. La Fase 3 (sitio) lo renderiza y la Fase 4 (chat) lo usa como base de conocimiento.

| Archivo | Qué contiene |
|---|---|
| `profile.{es,en}.json` | Hero, bio larga, educación, experiencia, logros, habilidades y contacto |
| `projects.{es,en}.json` | Tarjetas de proyectos destacados y secundarios |
| `projects/{es,en}/<slug>.mdx` | Página de cada proyecto destacado: problema, qué construí, arquitectura, resultados, límites y links |
| `diagrams/<slug>.{es,en}.mmd` | Fuente Mermaid de los diagramas; se renderizan a `public/diagrams/*.svg` |
| `certifications.json` | Inventario de certificaciones, cursos y reconocimientos (bilingüe) |
| `sources.json` | Respaldo de cada dato publicado |
| `pages/how-the-chat-works.{es,en}.md` | Página «Cómo funciona el chat»; los límites van como `{marcadores}` que se llenan con la configuración |
| `generated/` | Archivos generados por scripts: `cert-images.json`, `knowledge.{es,en}.md` y `knowledge.json` (base de conocimiento del chat), `link-report.json` |

## Reglas

- Cada objeto con texto lleva `src` (JSON) o `claims` (frontmatter MDX) con ids de `sources.json`.
- Cada número publicado debe estar en los `values` de esos respaldos. Si agregas un número, agrega su respaldo.
- Español e inglés deben tener la misma estructura, los mismos respaldos y los mismos links.

## Comandos

```bash
npm run content:test       # valida todo (paridad, respaldos, números, privacidad, imágenes)
npm run content:sources    # regenera CONTENT_SOURCES.md y CERTIFICACIONES.md
npm run content:knowledge  # regenera la base de conocimiento del chat (también corre en el build)
npm run content:diagrams   # renderiza los .mmd a SVG con el Chrome/Edge local
npm run content:links      # comprueba en red cada link publicado
python scripts/certs/build_images.py "<carpeta de PDFs>"   # regenera las imágenes WebP de certificados
```

Las dependencias de Python del script de certificados están en `scripts/certs/requirements.txt`.
