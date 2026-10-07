# Marca personal de René Cano

![Variantes y tamaños del logo](rene-cano-logo-sheet.png)

## La idea

Una **R trazada como el camino de un agente**: sale de un nodo de inicio (el anillo), recorre la letra y termina en la meta (el punto sólido). Resume en una sola forma el aprendizaje por refuerzo, el centro de mi trabajo, sin dibujar un robot ni un cerebro. Es una letra, así que funciona como favicon, avatar e ícono.

Se diseñó con el proceso del skill [logo-design](https://github.com/kaankiziltug/logo-design-skill) (MIT):
1. Brief.
2. Tres conceptos de tipos distintos:
   - A: R con la pierna escalonada.
   - B: monograma «rc» de un trazo.
   - C: R trazada por un agente.
3. Pruebas a 64/32/16 px, en un color e invertido.
4. Revisión de oficio: lectura de la letra, uniones y centrado óptico.
5. Auditoría con `svg_audit.py`: 99/100.

Se eligió C. B se descartó porque a 16 px la c se fundía con la r; A era legible, pero la unión del escalón con la panza quedaba tosca.

## Archivos

| Archivo | Uso |
|---|---|
| `public/brand/rene-cano-symbol.svg` | Símbolo en azul marino (fondos claros) |
| `public/brand/rene-cano-symbol-white.svg` | Símbolo en blanco (fondos oscuros o azul marino) |
| `public/brand/rene-cano-symbol-black.svg` | Una tinta (impresión, sellos) |
| `public/brand/rene-cano-icon.svg` · `rene-cano-icon-512.png` | Ícono de app y avatar: corte para tamaños pequeños sobre baldosa azul |
| `src/app/icon.svg` · `src/app/apple-icon.png` | Favicon y ícono de iOS (Next los publica solos) |
| `src/components/brand-mark.tsx` | El símbolo como componente (`BrandSymbol`, `BrandSymbolSmall`), con `currentColor` |

## Construcción

- **Lienzo:** 256 × 256, con trazo de 28 unidades y extremos y uniones redondos.
- **Panza:** radio 38.
- **Pierna:** exactamente a 45°.
- **Inicio:** anillo de radio 16 con trazo 12.
- **Meta:** círculo de radio 24.
- **Centrado:** óptico, 2 unidades arriba del centro geométrico.
- **Corte para tamaños pequeños** (de 16 a 32 px): trazo de 40, sin el anillo de inicio, para que nada se cierre.
- **Trazos:** el maestro usa trazos (`stroke`) dentro del `viewBox`, así que escalan en proporción. Para corte en vinilo o bordado hay que expandirlos a contornos en un editor vectorial.

## Color

| Nombre | HEX | RGB | Uso |
|---|---|---|---|
| Azul marino | `#1D4ED8` | 29, 78, 216 | Color principal; el acento del sitio |
| Tinta | `#0F172A` | 15, 23, 42 | Versión a una tinta |
| Azul claro | `#93B4FF` | 147, 180, 255 | Sobre fondo oscuro (modo oscuro del sitio) |
| Blanco | `#FFFFFF` | 255, 255, 255 | Sobre azul marino o fondos oscuros |

El azul marino sobre blanco tiene contraste 6.7:1 y el blanco sobre azul marino, también 6.7:1; ambos cumplen WCAG AA.

## Uso

- **Espacio libre:** alrededor del símbolo, como mínimo el diámetro del punto de meta.
- **Tamaño mínimo:** 32 px para el símbolo completo; debajo de eso, usar el corte pequeño (`rene-cano-icon.svg` o `BrandSymbolSmall`).
- **Con el nombre:** en el sitio, el símbolo va en una baldosa azul seguido de «René Cano» en Geist Semibold. No hay un archivo de lockup con el nombre en contornos; si hace falta para impresión, hay que convertir el texto a contornos en un editor.
- **No hacer:**
  - Rotar el símbolo, cambiar el ángulo de la pierna o separar el punto de meta.
  - Agregar sombras, degradados o contornos.
  - Usar colores fuera de la tabla.
  - Poner el símbolo azul sobre fondos que no den contraste AA.

## Límites

- No se hizo una búsqueda de marcas registradas. Antes de usarlo comercialmente conviene una búsqueda profesional (bases de marcas y búsqueda inversa de imágenes).
- La tipografía del nombre (Geist) está bajo SIL Open Font License, que permite usarla en logotipos.
