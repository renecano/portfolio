# Base de conocimiento de René Cano
Este documento es todo lo que sabes sobre René. Se genera del contenido publicado en su portafolio.

## Perfil
- Nombre: René Cano
- Rol: Estudiante de Ingeniería en Tecnologías Computacionales · Tec de Monterrey, Campus Toluca
- Aprendizaje por refuerzo, IA aplicada, simulación y full-stack.
- Construyo sistemas de aprendizaje por refuerzo, IA aplicada y software full-stack que se pueden probar: demo, código y resultados.
- Egreso: Junio de 2028
- Inglés: B2
- 1er lugar, Expo Ingenierías: Croquis (ago–dic 2026) · UrbanMind X (feb–jun 2026)

### Sobre mí
Estudio Ingeniería en Tecnologías Computacionales en el Tec de Monterrey, Campus Toluca. Me interesa llevar la teoría a sistemas que funcionen: agentes de aprendizaje por refuerzo, aplicaciones full-stack con IA y bases de datos bien diseñadas.

Mi proyecto principal es Croquis, una reconstrucción de choques con física y 3D para los peritos de CESVI México, que ganó el 1er lugar en la Expo Ingenierías de agosto a diciembre de 2026, en las categorías de prototipo digital y de emprendimiento. En la edición de febrero a junio de 2026 había ganado el 1er lugar con UrbanMind X, un control de semáforos con PPO sobre una intersección de Toluca simulada en SUMO. Antes, un visualizador de programación paralela con grafos obtuvo el 3er lugar en la edición de agosto a diciembre de 2025.

Trabajo bien en equipo y con retos reales: coordiné la base de datos de CESVI RAT para CESVI México, construí el dominio de proceso de LivHire en LiverHack 2026 para El Puerto de Liverpool, endurecí la seguridad de AgentBuyer después del NextWave Hackathon 2026 y participé en el reto Small AI for Development del Banco Mundial, donde mi equipo quedó en 4º lugar del hub de México.

Tengo 12 certificaciones de Oracle University, 3 de nivel Professional (IA generativa, ciencia de datos y Autonomous Database), y el curso CCNA: Introducción a las redes de Cisco.

### Educación
- Ingeniería en Tecnologías Computacionales (ITC) · Tecnológico de Monterrey, Campus Toluca. Estado: En curso · egreso previsto en junio de 2028.

### Experiencia
- Coordinador de base de datos · CESVI RAT · proyecto para CESVI México (Feb – abr 2026)
  - Diseñé el esquema de 54 tablas en 7 grupos funcionales y lo documenté en un diccionario de datos.
  - Escribí las 6 migraciones y los modelos Eloquent; 50 de mis 54 modelos llegaron sin cambios al backend del equipo.
- Desarrollador backend, dominio de proceso · LiverHack 2026 · El Puerto de Liverpool (Sep 2026)
  - Construí el esquema en Supabase con RLS, la máquina de estados de 6 etapas y el motor de SLA en días hábiles.
  - Equipo de 4; mi parte fue ~28% de las líneas del proyecto.
  - 3er lugar en el hackatón.
- Co-desarrollador y hardening de seguridad · AgentBuyer · NextWave Hackathon 2026 (Ago – sep 2026)
  - En el hackatón: API de mandatos y verificación, Mission Control y la pantalla de creación de mandatos.
  - Después: autenticación OTP y JWT con roles, verificador de firmas fail-closed y de 68 a 231 tests con CI en verde.
- Problem statement, narrativa y pruebas de campo · Helada · World Bank Small AI for Development (Hack-Nation) (Oct 2026)
  - Redacté el problem statement y el guion del video, y probé la app en teléfono con productores.
  - 4º lugar en el hub de México.

### Logros
- 1er lugar, Prototipo digital, Expo Ingenierías (agosto–diciembre 2026). Croquis, reconstrucción de choques para los peritos de un centro de investigación en seguridad vial. Tec de Monterrey Campus Toluca.
- 1er lugar, Emprendimiento, Expo Ingenierías (agosto–diciembre 2026). Croquis, en la misma Expo Ingenierías del Tec de Monterrey Campus Toluca.
- Mixtle al rescate en la prensa: Milenio. Nota de Milenio del 24 de noviembre de 2026 sobre la presentación del juego, hecho para una asociación civil de Toluca.
- 4º lugar, hub de México, World Bank Small AI for Development. Helada, con el equipo SysCallOx4 (Hack-Nation, 3–4 de octubre de 2026).
- 3er lugar, LiverHack 2026. LivHire, reto de atracción de talento de El Puerto de Liverpool (septiembre 2026).
- NextWave Hackathon 2026. 24 horas construyendo agentes de IA, Ciudad de México (29–30 de agosto de 2026).
- 1er lugar, Expo Ingenierías (febrero–junio 2026). UrbanMind X, Tec de Monterrey Campus Toluca.
- 3er lugar, Desarrollo de prototipo digital, Expo Ingenierías (agosto–diciembre 2025). Visualizador de grafos de precedencia para programación paralela (agosto–diciembre 2025).
- Reconocimiento The Warriors. Por innovación tecnológica y habilidades en programación y robótica (3 de abril de 2025).

### Competencias
- Lenguajes: Python, TypeScript, JavaScript, Java, PHP, SQL, C++ (ESP8266)
- IA y machine learning: Stable-Baselines3, Gymnasium, SUMO / TraCI, PyTorch, Hugging Face Transformers, MediaPipe, OpenCV, APIs de LLM (OpenAI, Gemini)
- Web y backend: Next.js, React, FastAPI, Flask, Streamlit, Lumen / Laravel, Tailwind CSS
- Datos: PostgreSQL, MySQL, SQLite, Supabase (RLS), Modelado relacional
- Infraestructura y calidad: Git y GitHub, GitHub Actions, Docker, Vercel, Netlify, pytest
- Seguridad: OTP y JWT, Firmas Ed25519, Control de acceso por roles y por dueño
- Idiomas: Español (nativo), Inglés (B2), Alemán (A1), Francés (A1)

## Proyectos (ordenados por relevancia)
### 1. Croquis
- Descripción: Reconstrucción de choques con física y 3D para los peritos de CESVI México
- Distinción: 1er lugar en dos categorías · Expo Ingenierías (ago–dic 2026)
- Periodo: Oct – dic 2026
- Mi rol: Solver, paquete cesvi y evaluación · con Alberto Guillen
- Resumen: El perito narra el choque y Croquis lo reconstruye con un solver propio, lo muestra en 3D y arma el dictamen. Cada cifra sale de una evaluación contra 205 reportes de CESVI.
- Prueba contra CESVI: 205 reportes apartados
- Tecnologías: TypeScript, Next.js, Python, Unity (C#), Three.js, Claude API, JSON Schema, Playwright, Vercel
- Links: demo: https://croquis-sage.vercel.app/cesvi · repo: https://github.com/renecano/croquis
- Página del caso: /es/proyectos/croquis

#### El problema

Un perito de CESVI México recibe un siniestro, revisa daños, posiciones y huellas, calcula velocidades y escribe un reporte. Lo hace a mano, con hojas de cálculo y un croquis. CESVI entregó 671 reportes para este proyecto: de ahí salen el vocabulario, la estructura del dictamen y los casos con los que se mide Croquis.

Croquis es un prototipo para esos peritos: el perito narra el hecho, Croquis lo analiza y lo muestra en 3D. Puede cargar un reporte en PDF y maneja carambolas. Una distinción que respeto en todo el proyecto: el reporte es lo que tiene CESVI; el dictamen es lo que produce Croquis.

#### Qué construí

Lo hicimos Alberto Guillen y yo. Según el historial de git del repositorio original, que no se trasladó al público, yo tengo 1,171 commits y Alberto 195, de 1,368 sin contar bots. Mi parte es el solver (en TypeScript, que es el de producción, y su referencia en Python), el paquete `cesvi` (del expediente a la escena, la reconstrucción, las hipótesis, la comparación con el reporte y el dictamen) y la evaluación. Alberto trabajó en la web y en parte del visor Unity.

El flujo, de punta a punta:

1. **Narrar.** El perito escribe o pega su narración. Antes de salir del navegador se quitan nombres, teléfonos, placas, VIN, folios, pólizas y números de siniestro; las cifras del hecho se conservan. Claude ordena el texto en datos con su cita literal, y un verificador descarta toda cita que no esté en el texto.
2. **Colocar.** En el mapa, una pregunta a la vez: dónde fue, posiciones de impacto y finales, el primer golpe, puntos de paso, objetos y terreno.
3. **Reconstruir.** El solver busca las velocidades que reproducen la evidencia y da su rango. Dice qué evidencia fija cada número y qué queda como supuesto. Si dos hipótesis no caben juntas, muestra las dos y el perito elige.
4. **Ver.** El visor 3D reproduce el resultado: trayectorias, personas, día y noche, lluvia y daño en la carrocería. Permite editar objetos en 3D, y entonces el solver vuelve a correr.
5. **Comparar y dictaminar.** El resultado se compara con el reporte de CESVI, con el valor y el porcentaje de cada diferencia, y sale un dictamen en PDF y Word con la estructura de los reportes de CESVI.

**Qué es web y qué es Unity.** La web (Next.js) hace la lectura de la narración, el mapa, el croquis en 2D, el solver, la comparación y el dictamen. Unity es el visor 3D: va incrustado en la web como build WebGL y también existe uno de escritorio. Unity no calcula nada: todo movimiento sale del resultado del solver, que corre en la página. Un visor de respaldo en three.js, congelado, se usa cuando no hay red. La IA solo ordena lo narrado; no genera geometría, trayectorias ni números físicos.

#### Arquitectura

#### Resultados

Todas las cifras salen de scripts de evaluación del repositorio cuya salida está versionada, y un verificador falla si alguna publicada deja de coincidir.

**Contra los reportes de CESVI.** A Croquis se le da solo la narración de cada reporte, sin sus conclusiones, y se compara lo que obtiene con lo que concluyó CESVI. La prueba son 205 reportes apartados antes de ajustar nada.

| Qué se compara | Croquis | Línea base |
|---|---|---|
| Modalidad del choque, contra el título del reporte | 91 de 156 (58.3 %) | 58 de 156 (37.2 %) con «siempre alcance» |
| Zonas de contacto que da el reporte y Croquis encuentra | 222 de 312 (71.2 %) | — |
| Primer impacto de la secuencia | 92 de 135 (68.1 %) | — |
| Secuencia completa | 69 de 135 (51.1 %) | — |
| Reportes que se reconstruyen y se ven en 3D | 205 de 205 | — |
| Velocidades por deformación | 0 de 5 | Las narraciones no traen el ancho dañado |

**El caso de AXA (A2010930), autorizado como público.** Croquis reproduce el método de CESVI por la separación de los restos con 60.27 km/h, igual que CESVI, y por deformación con 63.90 km/h contra 63.15. La reconstrucción física del vehículo 2 da 57 km/h (rango 55–79), −9.94 % contra los 63.15 km/h de CESVI, y la del vehículo 1 da 15 km/h (rango 0–22). Hay dos hipótesis, porque el reposo que el reporte no da y la deformación medida no caben juntos; el perito elige.

**Solver y visor.**

- El solver en TypeScript coincide con la referencia en Python en 89,710 números de 14 escenas, con diferencia máxima de 0, y da el mismo resultado en Chromium, Firefox y WebKit en 14 de 14 escenas.
- El resultado completo de AXA tarda una mediana de 5.1 s en una laptop de 8 GB.
- El visor Unity en la web, con una laptop con Intel UHD a 1080p, da 64.7 y 62.1 fps en la escena de referencia (día y noche) y 59.6 y 56.3 fps en una carambola. Esas cifras son de un build anterior al que hoy trae el daño en la carrocería, que pesa 69.4 MB y arranca en 12.7 s; los fps del build actual no se han vuelto a medir.
- El CI exige 5 comprobaciones (lint, tipos y pruebas de TypeScript; Python en dos partes; el núcleo del visor; e2e de los flujos principales) y tarda menos de 10 minutos.

**Reconocimiento.** 1er lugar en la Expo Ingenierías (agosto–diciembre 2026), Tec de Monterrey, Campus Toluca, en dos categorías: Prototipo digital (proyecto PD08, con constancia) y Emprendimiento.

#### Límites conocidos

- **El rango no es una garantía.** En casos fabricados con velocidad verdadera conocida, el rango contuvo esa velocidad 404 de 579 veces (69.8 %), y lo esperado es cerca de 80 %. En choques laterales tiende a quedarse corto por arriba: 28 de los 34 casos que salieron del rango son laterales.
- **Se compara contra CESVI, no contra una verdad medida.** Mide la incertidumbre dentro del modelo, no su parecido con un choque real.
- **La narración manda.** Si no dice quién retrocedía o no trae el ancho dañado, Croquis no lo adivina: por eso las velocidades por deformación quedan en 0 de 5.
- **Rigidez de otra flota.** La rigidez por clase viene de pruebas de vehículos de Estados Unidos.
- **Reposo y daño en el 3D.** La simulación no siempre termina en el reposo que marcó el perito; si queda a más de 3 m, la app lo avisa. Sin las medidas del daño, el 3D muestra un hundimiento uniforme, no la lámina real.
- **Todavía sin uso real.** La demo con CESVI sigue pendiente; `/cesvi` es público y no hay cuentas.
- **Los builds de Unity no corren en el CI.** Se publican con herramientas del repositorio.
- **Reconstrucción ilustrativa.** No asigna culpa ni estima lesiones; el dictamen lo firma el perito.

#### Links

- [Sitio en vivo (caso de AXA y ejemplos)](https://croquis-sage.vercel.app/cesvi)
- [Repositorio en GitHub](https://github.com/renecano/croquis)

### 2. Mixtle al rescate
- Descripción: Videojuego educativo sobre cuidado de animales y reciclaje, para Eco Urban A.C.
- Distinción: Adoptado por Eco Urban A.C. · en vivo en mixtle.org
- Periodo: Oct – nov 2026
- Mi rol: Todo el desarrollo de la app · hecho en equipo para Eco Urban A.C.
- Resumen: Para niñas y niños de 1º a 3º de primaria: 5 unidades, 20 lecciones y una aventura por unidad, con el cacomixtle Mixtle de guía. Funciona sin internet y no guarda datos de los niños. Prototipo para validación de Eco Urban.
- Pruebas: 1,499 unitarias y 58 e2e
- Tecnologías: TypeScript, React, Phaser, Vite, Zustand, IndexedDB, Azure AI Speech, Vitest, Playwright, Vercel
- Links: demo: https://mixtle.org · repo: https://github.com/ecourbanac-max/mixtle-al-rescate
- Página del caso: /es/proyectos/mixtle-al-rescate

#### El problema

Eco Urban A.C. es una organización de Toluca con un programa llamado Escuelas Comprometidas con el Medio Ambiente. El juego se hizo para ese programa: está pensado para niñas y niños de 1º a 3º de primaria (de 6 a 8 años), sobre cuidado de animales y reciclaje, para usarse en un salón con una laptop proyectada o con tablets, y sin guardar datos de las niñas y los niños.

#### Qué construí

Lo hicimos en equipo, como estudiantes del Tecnológico de Monterrey, para Eco Urban A.C., que lo adoptó y hoy es dueña del repositorio y del dominio. Mi parte fue todo el desarrollo de la app; en el repositorio, los 118 commits salen de mi cuenta. El contenido educativo lo valida el equipo de Eco Urban.

Mixtle, un cacomixtle que vive en los árboles del parque, guía a cada grupo de salón por un camino de aprendizaje de 5 unidades: separa tu basura, los animales del parque, árboles y áreas verdes, aire limpio, y reduce y reutiliza. Son 20 lecciones (4 por unidad) y cada unidad termina con una aventura, que es un minijuego, y una estampa para el álbum.

- **Siete tipos de ejercicio**, entre ellos uno sin texto (escucha y toca) para quienes todavía no leen. Un error nunca castiga: Mixtle da una pista y el ejercicio vuelve al final para repasar.
- **Privacidad.** No se guarda nada de las niñas y los niños: los grupos se identifican con un animal, un color y una etiqueta corta, nunca con nombres. El avance vive solo en el aparato, en IndexedDB, sin servidor, cuentas ni analítica, y el juego solo descarga: las pruebas verifican que ninguna petición envíe datos.
- **Sin internet.** Después de la primera visita, el juego funciona sin conexión, y se actualiza solo sin perder los grupos.
- **IA solo en la voz y solo al preparar el juego.** La voz de Mixtle es sintética (Azure AI Speech, voz Alejo), se genera al preparar el juego y se guarda como audio en el repositorio. Mientras se juega no se llama a ningún modelo ni servicio de IA, y el juego dice que la voz es sintética.
- **Diseño persuasivo responsable.** Sin anuncios, compras, premios aleatorios, rachas diarias que se pierdan, temporizadores ni tablas de posiciones; hay pruebas automáticas para varias de estas reglas.

#### Arquitectura

#### Resultados

Medido entre el 27 y el 30 de octubre de 2026 en una laptop de 8 GB y en el sitio publicado.

| Qué | Resultado |
|---|---|
| Descarga antes de la primera pantalla | 240.4 KB comprimidos, con un límite de 250 KB que vigila una prueba |
| Cuadros por segundo con tarjeta de video | 59–60 fps en los momentos más pesados |
| Sin aceleración por tarjeta de video | 11–33 fps con todo; el juego lo detecta y pasa a animaciones suaves: 57–60 fps |
| De «¡Jugar!» a «¿Quién va a jugar?» con red lenta, primera visita | 0.35–0.38 s (antes de optimizar: 5.2 s) |
| Listo para usar sin internet con red lenta | 3.8 min, 845 archivos, 28 MB, en segundo plano |
| Pruebas unitarias | 1,499 pruebas en 43 archivos, todas pasan |
| Recorridos en el navegador contra producción | 58 de 58 pasan |

### En medios

El 24 de noviembre de 2026, Milenio (sección Comunidad) publicó una nota de Alondra Ávila sobre la presentación del juego, con el subtítulo «Presentan juego Mixtle al Rescate; buscan promover educación ambiental». La nota describe el juego como gratuito y como una aplicación web que no necesita descargarse, dice que fue desarrollado por alumnos del Tecnológico de Monterrey y nombra a «René Cano, creador y estudiante de Ingeniería en Tecnologías Computacionales del Tecnológico de Monterrey». El titular y el centro de la nota son la petición de Eco Urban de crear corredores ambientales para proteger la fauna de Toluca; el juego aparece en la entrevista tras la presentación.

- [Milenio: «Eco Urban pide corredores ambientales para proteger fauna endémica en Toluca»](https://www.milenio.com/comunidad/toluca-piden-crear-corredores-ambientales-para-proteger-fauna)

#### Límites conocidos

- **Es un prototipo para validación de Eco Urban, no un producto robusto.** El contenido (la redacción por grado, las categorías de separación de Toluca y una ley citada) necesita el visto bueno de su equipo educativo.
- **No se ha probado con niñas y niños** ni en un iPad real con Safari; se probó con Chrome en Windows, también con emulación táctil.
- **El avance vive en un solo aparato.** Si se borran los datos del navegador, el grupo empieza de nuevo. Es a propósito: no hay servidor ni cuentas.
- **La voz es sintética** y alguna palabra puede sonar rara. El tráiler conserva la voz anterior de Mixtle, no la del juego publicado.
- **La primera visita necesita internet** (unos 28 MB en segundo plano).
- **Pendiente con Eco Urban:** los precios de los accesorios del vestidor y la frase de Mixtle. El siguiente paso recomendado es un piloto con un grupo real.

#### Links

- [Jugar en mixtle.org](https://mixtle.org)
- [Código en GitHub (repositorio de Eco Urban)](https://github.com/ecourbanac-max/mixtle-al-rescate)

### 3. PMS · Predicción de Movimiento del Sargazo
- Descripción: Simulador web del movimiento del sargazo frente a la Península de Yucatán, para la SEMAR
- Distinción: Validado contra satélite, con resultado negativo
- Periodo: Oct – nov 2026
- Mi rol: Desarrollador principal (76 commits) · Equipo 2, de 6 integrantes
- Resumen: Modelo de partículas brownianas con recorrido guiado y tabla de arribos por tramo de costa. La validación contra satélite muestra que todavía no supera a suponer que el sargazo no se mueve, y se publica tal cual.
- Validación: 11 casos de satélite, sin superar la persistencia
- Tecnologías: Python, FastAPI, NumPy, JavaScript, Leaflet, OpenStreetMap, pytest, GitHub Actions, Vercel
- Links: demo: https://pms-sargazo.vercel.app · repo: https://github.com/renecano/sargazo_prototipo
- Página del caso: /es/proyectos/pms

#### El problema

El sargazo que llega a las costas de la Península de Yucatán se vigila con boletines y con imágenes de satélite. PMS es un prototipo que estima hacia dónde podría derivar un conglomerado de sargazo durante los próximos 5 días (120 h) y a qué tramos de costa llegaría primero. Lo hicimos para la SEMAR, como proyecto del Equipo 2, de 6 integrantes.

El resultado es una probabilidad, no una certeza, y los datos de entrada son una limitación: el archivo de oleaje es una muestra que nos dio el profesor, no datos oficiales de la SEMAR.

#### Qué construí

Fui el desarrollador principal: los 76 commits del repositorio salen de mi cuenta (el código de la aplicación, el modelo, las pruebas y el despliegue). El README acredita a los 6 integrantes por nombre; no detallo el trabajo de cada uno.

- **El modelo.** Partículas brownianas: cada una se mueve con la deriva de Stokes de la ola de viento del archivo de oleaje más un movimiento aleatorio. No incluye viento ni corrientes.
- **La costa.** Una máscara de unos 105 m derivada de la línea de costa de OpenStreetMap, la misma que dibuja el mapa: «varado» es tocar esa línea y ninguna partícula se dibuja sobre tierra.
- **La interfaz.** Un mapa con carta náutica propia, satélite o calles; un recorrido guiado; una hoja que guía paso a paso; oleaje en movimiento; escalas en kilómetros y millas náuticas; y una tabla de arribos por tramo de costa con el primer arribo y el porcentaje que llega. Exporta una imagen del mapa y un resumen para imprimir.
- **Las observaciones de la SEMAR.** La SEMAR vio la versión 0.4.0 y dio 7 observaciones: el falso contacto con tierra, la interpolación, el oleaje en movimiento, el movimiento no uniforme, las escalas, la información geográfica y la limpieza de la interfaz. La versión 0.5.0 las atiende una por una, y conserva lo que les gustó: el recorrido guiado y la hoja guía.
- **La validación.** Un pipeline que compara el modelo con el sargazo que vio el satélite, descrito abajo.

#### Arquitectura

#### Resultados

**Validación contra el sargazo visto por satélite.** Con imágenes de satélite de 2022 a 2026 (AFAI de la University of South Florida, vía NOAA AOML), el pipeline siembra partículas donde estaba el sargazo, las mueve con el modelo y el oleaje real de esas fechas (MFWAM de Copernicus Marine), y compara con lo que el satélite vio 3, 5 y 7 días después. La referencia mínima es suponer que el sargazo no se mueve (persistencia, E0). La métrica es el FSS a 25 km (1 es perfecto), en 11 casos de evaluación de 2025–2026; los parámetros del modelo se calibraron con 13 casos anteriores.

| Experimento | +3 días | +5 días | +7 días |
|---|---|---|---|
| E0 Persistencia (el sargazo no se mueve) | 0.374 | 0.353 | 0.363 |
| E2 PMS tal cual | 0.377 | 0.332 | 0.344 |
| E3 PMS calibrado | 0.377 | 0.351 | 0.363 |
| E4 Corriente SMOC total + browniano | 0.358 | 0.284 | 0.256 |

**El modelo no le gana a suponer que el sargazo no se mueve.** Ni PMS tal cual ni calibrado se distinguen de la persistencia en ningún horizonte (con intervalos de confianza al 95 %), y la calibración eligió el mínimo movimiento de la rejilla. Agregar corrientes empeora: a +7 días, la diferencia contra la persistencia es de −0.107 (intervalo −0.164 a −0.047). Publico este resultado porque es el que midió el pipeline; hoy PMS no aporta información sobre hacia dónde se mueve el sargazo más allá de dónde ya está, y el propio repositorio recomienda no usarlo para decidir.

**Pruebas y rendimiento.** 242 pruebas rápidas y 38 de interfaz, en verde en el CI de GitHub Actions (Windows y Ubuntu, con Python 3.12 y 3.14). Una simulación de 2,000 partículas por 120 h frente a Cancún tarda 0.21 s, y una de 5,000 en mar abierto, 0.96 s, en una laptop de 8 GB.

#### Límites conocidos

- **La validación contra datos reales de sargazo ya se hizo y es negativa.** El modelo no supera a la persistencia, y las corrientes, tal como se probaron, empeoran. El siguiente paso del repositorio es diagnosticar por qué.
- **Datos de muestra, no oficiales.** El archivo de oleaje es una muestra que nos dio el profesor, no datos oficiales de la SEMAR; el profesor autorizó mostrar capturas hechas con ella. Sus 41 bloques horarios son idénticos, así que el oleaje no cambia en las 120 h.
- **La «verdad» satelital es ruidosa.** El AFAI tiene ruido del orden del umbral de la literatura y muchas nubes; ni la persistencia alcanza un FSS útil.
- **Costa de unos 100 m y oleaje de unos 17 km.** La ola viene de una malla de 0.16°, sin refracción ni rompiente.
- **La tabla de arribos hereda todo lo anterior.** El primer arribo depende del número de partículas y de la semilla, y los tramos son una convención de PMS.
- **Infraestructura mínima.** Sin usuarios ni autenticación; la demo pública guarda un historial efímero.

#### Links

- [Demo](https://pms-sargazo.vercel.app)
- [Página de validación](https://pms-sargazo.vercel.app/validacion)
- [Código en GitHub](https://github.com/renecano/sargazo_prototipo)

### 4. Urban OS
- Descripción: Motor algorítmico en C++ para una Smart City, como aplicación de consola
- Distinción: Calificación de 100 · equipo de 4
- Periodo: Oct – dic 2026
- Mi rol: Integration Architect: repositorio, PRs, integración y arquitectura · equipo de 4
- Resumen: Ocho algoritmos de cuatro módulos integrados en un solo CLI, medidos con datos reales de Toluca y Metepec. Mi parte fue integrarlos: PRs, núcleo, CI y arquitectura; los algoritmos son de mis compañeros.
- Pruebas: 313 con ctest
- Tecnologías: C++17, CMake, GoogleTest, GitHub Actions, ASan / UBSan, Python, OpenStreetMap
- Links: repo: https://github.com/renecano/T3repository
- Página del caso: /es/proyectos/urban-os

#### El problema

El reto «Urban OS – Motor Algorítmico para una Smart City», del curso TC2038 del Tecnológico de Monterrey, pide un motor que, a partir de datos de la ciudad (nodos y calles de una red vial), resuelva problemas operativos con algoritmos clásicos y mida su desempeño. Nuestro equipo eligió la opción A: una aplicación de consola en C++17, con los módulos 2 (ruteo de emergencias), 3 (infraestructura y evacuación), 4 (logística operativa) y 5 (sectorización), que suman 8 algoritmos. Dejamos fuera el módulo 1, de cadenas.

#### Qué construí

Éramos un equipo de 4 y yo fui el Integration Architect: el repositorio, la revisión y fusión de PRs, la integración, la arquitectura y el CI. Los algoritmos de los módulos son de mis compañeros, y así lo dice el comentario de cabecera de cada archivo: Vanessa Hermosillo hizo los módulos 2 y 3, Yael los módulos 4 y 5, y Alberto Guillen se encargó de Data & QA (los datasets, los casos de prueba, las pruebas de estrés y el reporte técnico).

Mi aporte, con evidencia del repositorio:

- **PRs.** De 19 PRs del repositorio original, 11 son míos, 5 de Vanessa y 3 de Alberto, y yo fusioné 18. Los míos incluyen la base del proyecto (CLI, contratos de datos y CI), las pruebas del menú, el job de CI con Clang, el tope de memoria del proceso, el reporte técnico y la sincronización con el repositorio público.
- **Integración.** El núcleo que une los 8 algoritmos: el registro, los lectores de CSV y de datos, el CLI (menú interactivo y ejecución directa), la salida en JSON y los módulos que envuelven cada algoritmo. Cada módulo se integra por un registro, así que un algoritmo nuevo se conecta sin tocar el CLI.
- **Arquitectura y calidad.** CMake con presets, advertencias como errores, CI con GCC, Clang y MSVC más sanitizadores, un tope de memoria del proceso con su propio código de salida y los diagramas de arquitectura.
- **Datos para la demo.** La matriz de distancias reales por calle del TSP y las colonias del DENUE, junto con Alberto.

El repositorio pasó de una organización privada a mi cuenta el 1 de diciembre de 2026, con el historial completo: mismos commits y autores. Los PRs numerados en el reporte técnico viven en el repositorio anterior.

#### Arquitectura

#### Resultados

La campaña de estrés con datos reales (del 3 de diciembre de 2026) la corrió Alberto en una Apple M1 de 16 GB con Clang 21, en modo Release, con 10 repeticiones y 2 de calentamiento. Se repite con un solo comando. Medianas:

| Algoritmo | Datos | Tamaño | Mediana |
|---|---|---|---|
| Dijkstra | Red de OpenStreetMap, demo | 9,543 nodos y 12,713 calles | 1.711 ms |
| Dijkstra | Red de OpenStreetMap, estrés | 75,105 nodos y 91,756 calles | 13.447 ms |
| Kruskal | Red completa, estrés | 75,105 nodos | 25.559 ms |
| Edmonds-Karp | Red con capacidades, estrés | 168,924 arcos | 21.560 ms |
| Camino crítico en DAG | Proyecto de obra de DSLIB | 2,840 actividades | 0.276 ms |
| ABB óptimo | Colonias del DENUE | 937 colonias | 188.343 ms |
| TSP con ramificación y poda | Matriz real por calle | 13 puntos | 47.789 ms |

En un recorrido completo de la red de estrés, Dijkstra con min-heap tarda 17.355 ms y la versión sin heap, 3,260.630 ms. La suite tiene 313 pruebas de `ctest` y todas pasan, y el CI compila con GCC y Clang en Linux y con MSVC en Windows, con ASan y UBSan. El equipo obtuvo una calificación de 100.

#### Límites conocidos

- **Es un trabajo de curso, no un sistema en producción.** Es una aplicación de consola, sin interfaz gráfica ni servicio.
- **Mi parte es la integración, no los algoritmos.** Los algoritmos de los módulos 2 a 5 son de Vanessa y Yael; yo no me atribuyo su código.
- **La calificación de 100 la confirmo yo.** No está documentada en el repositorio.
- **Supuestos de datos.** `Es_Un_Sentido` se interpreta como «solo de origen a destino» según lo confirmado con el profesor; el datum WGS84 de las coordenadas sigue siendo una suposición, y Voronoi usa una proyección equirectangular local, aproximada a escala de ciudad.
- **Todo cabe en memoria.** Bien para una ciudad, no para un país. El tope de memoria no existe en macOS ni con sanitizadores.
- **Un dataset no se versiona.** Los proyectos de obra de DSLIB no están en el repositorio.

#### Links

- [Código en GitHub](https://github.com/renecano/T3repository)

### 5. UrbanMind X
- Descripción: Control de semáforos con aprendizaje por refuerzo
- Distinción: 1er lugar · Expo Ingenierías (feb–jun 2026)
- Periodo: May – jun 2026
- Mi rol: Autor principal (con una compañera en la red de SUMO)
- Resumen: Dos agentes PPO, un semáforo y un vehículo, entrenados en SUMO sobre el cruce de Carranza y Pino Suárez en Toluca, con dashboard en vivo.
- Evaluación: 6 escenarios contra tiempo fijo
- Tecnologías: Python, Gymnasium, Stable-Baselines3, PyTorch, SUMO / TraCI, Three.js, Netlify
- Links: demo: https://urbanmindx.netlify.app · repo: https://github.com/renecano/UrbanMindX
- Página del caso: /es/proyectos/urbanmindx

#### El problema

Los semáforos de tiempo fijo repiten el mismo ciclo aunque una avenida esté saturada y la otra vacía. Quise probar si un agente que observa el tráfico en tiempo real decide mejor cuándo cambiar de fase, en un cruce real de Toluca: Venustiano Carranza y Blvd. Pino Suárez, con los aforos del estudio Quivera (UAEM, 2022).

#### Qué construí

Soy el autor principal del repositorio: 28 commits y 4,911 líneas añadidas. Una compañera construyó la red y las rutas de SUMO (4 commits, 1,137 líneas).

- Un envoltorio de TraCI que conecta Python con la simulación de SUMO.
- Dos entornos de Gymnasium. El semáforo decide entre mantener o cambiar de fase (2 acciones, con verde mínimo de 15 s y amarillo de 3 pasos). El vehículo decide entre frenar, mantener o acelerar (3 acciones). Cada uno observa 6 valores.
- Una recompensa que penaliza la espera, la cola y los cambios prematuros, y premia los vehículos en movimiento. La ajusté en varias iteraciones.
- Un pipeline de entrenamiento de 3 etapas con PPO de Stable-Baselines3.
- Un evaluador que corre 6 escenarios, con 5 episodios cada uno, contra el semáforo de tiempo fijo de SUMO.
- Un dashboard con Three.js publicado en Netlify.

#### Arquitectura

#### Resultados

Espera promedio en la intersección, según la evaluación del proyecto:

| Escenario | Espera promedio | Mejora contra tiempo fijo |
|---|---|---|
| Semáforo de tiempo fijo | 303.3 s | — |
| Solo el semáforo con IA | 192.6 s | 36.5% |
| Solo los vehículos con IA | 161.9 s | 46.6% |
| Sistema completo | 66.2 s | 78.2% |
| Hora pico | 82.1 s | 72.9% |
| Tráfico desbalanceado | 78.4 s | 74.1% |

Con el sistema completo el flujo bajó de 1,924 a 1,811 vehículos por hora: hay menos espera, pero pasan menos autos.

**Cómo leer estos números.** Salen de una sola corrida determinista, porque SUMO usa su semilla por defecto, y los CSV de resultados no están en el repositorio. Para tomarlos como definitivos falta repetir la evaluación con varias semillas y corregir los puntos de la sección siguiente.

#### Límites conocidos

- La geometría es sintética: un cruce de 4 brazos de 200 m con solo flujos rectos. Los carriles sí son los reales.
- El entorno usa el índice de fase 2 para el verde de Carranza, pero la red de SUMO tiene 8 fases y ese verde es la fase 4. Hay que corregirlo y volver a evaluar.
- El agente vehículo controla 1 vehículo a la vez.
- Los dos agentes se entrenaron por separado. La etapa de ajuste conjunto existe en el pipeline, pero no se invoca desde `main.py`.
- Los 35 tests usan un simulador falso y hoy no corresponden al entorno: esperan una observación de 9 valores y el entorno produce 6. No hay CI.

#### Links

- [Dashboard en vivo](https://urbanmindx.netlify.app)
- [Código en GitHub](https://github.com/renecano/UrbanMindX)

### 6. LivHire
- Descripción: Copiloto de atracción de talento · LiverHack 2026
- Distinción: 3er lugar · LiverHack 2026
- Periodo: Sep 2026
- Mi rol: Backend del dominio de proceso · equipo de 4
- Resumen: Plataforma interna de reclutamiento de la requisición a la oferta: máquina de estados de 6 etapas, SLA en días hábiles y decisiones humanas con justificación obligatoria.
- Mi parte: Dominio de proceso · ~28%
- Tecnologías: Next.js 16, React 19, TypeScript, Tailwind CSS 4, Supabase, OpenAI, Resend, Google Calendar, MCP
- Links: demo: https://liverhack.vercel.app · repo: https://github.com/renecano/liverhack
- Página del caso: /es/proyectos/livhire

#### El problema

En LiverHack 2026, El Puerto de Liverpool pidió un ecosistema digital de atracción de talento. Reclutan desde corporativo para ~180 vacantes activas, con un time-to-fill promedio de 45 días. El hiring manager no sabe en qué va su proceso ni quién lo detiene, la comparación de candidatos vive en una hoja de cálculo, y de ~300 candidatos la mayoría nunca recibe respuesta.

#### Qué construí

Éramos un equipo de 4. Fui dueño del repositorio y del dominio de proceso, la parte determinista del sistema: 17 commits y 6,060 de 21,757 líneas añadidas (~28%, sin contar lockfiles).

- El esquema en Supabase: tablas, 4 migraciones, datos semilla y 44 políticas de Row Level Security, con un `audit_log` de solo inserción.
- El orquestador: una máquina de estados de 6 etapas, de la requisición a la oferta. La IA nunca rechaza ni ofrece sola: toda decisión irreversible la toma una persona y exige justificación.
- El motor de SLA en días hábiles: semáforo por etapa, predicción de la fecha de cobertura y escalamiento.
- La autenticación por roles, el shell de la app, los tableros del hiring manager y del HRBP, y el correo transaccional con Resend.
- Scripts de verificación de punta a punta contra la base de datos.

Mis compañeros construyeron la capa de IA (extracción de CVs, comparación con citas, evaluador ciego y reporte de sesgo), el servidor MCP y la integración con Google Calendar.

#### Arquitectura

#### Resultados

Quedamos en 3er lugar en LiverHack 2026. Es un prototipo de hackatón desplegado en Vercel y se puede probar en vivo. No tiene métricas de uso ni una evaluación medida de la capa de IA.

#### Límites conocidos

- Los ~50 tests del proyecto cubren la capa de IA y los escribió un compañero. El orquestador y el motor de SLA, que son mi parte, no tienen tests unitarios, y no hay CI.
- No hay métricas de uso ni evaluación de la calidad de la extracción con el LLM.

#### Links

- [Demo en vivo](https://liverhack.vercel.app)
- [Código en GitHub](https://github.com/renecano/liverhack)

### 7. Helada
- Descripción: Avisos de helada por parcela con IA pequeña · Hack-Nation 2026
- Distinción: 4º lugar · hub México · World Bank Small AI for Development
- Periodo: Oct 2026
- Mi rol: Problem statement, guion del video y pruebas en teléfono · equipo de 4
- Resumen: Avisos de helada por parcela como notas de voz de WhatsApp para productores de maíz del Valle de Toluca, con el modelo corriendo en el teléfono sin señal.
- Backtest del equipo: Heladas detectadas: 24.3% → 57.9%
- Tecnologías: LightGBM, faster-whisper, FastAPI, SQLite, JavaScript sin conexión (PWA), WhatsApp vía Twilio, AWS CDK
- Links: demo: https://helada.app · repo: https://github.com/frogzdany/helada-app
- Página del caso: /es/proyectos/helada
- Nota sobre el equipo: Lo construimos en equipo (SysCallOx4, 4 personas). Yo me enfoqué en el problem statement, el guion del video y las pruebas en teléfono con productores.

#### El problema

Los productores de maíz de temporal del valle de Toluca viven con más de 100 días de helada al año; en 2019 la helada afectó 3,511 ha de maíz de temporal solo en el distrito de Toluca. El pronóstico regional gratuito sale ~1.5 °C más cálido en las estaciones y detecta 1 de cada 4 noches de helada. Y cuando ya hubo pérdida, el programa estatal PASACME da 10 días naturales para reportarla.

#### Qué construí

Lo construimos en equipo (SysCallOx4, 4 personas) para el reto Small AI for Development del Banco Mundial, en Hack-Nation, del 3 al 4 de octubre de 2026, sector Agricultura. Quedamos en 4º lugar del hub de México.

Dentro del equipo me enfoqué en:

- El problem statement en el formato que pedía el reto, con la evidencia que lo respalda y la condición de no prometer habilidad lejos de una estación meteorológica.
- El guion del video en cinco partes, con tiempos, tomas y fuentes, y la hoja de grabación: quién presiona qué y en qué momento.
- La versión en inglés del README del repositorio del equipo.
- Las pruebas de la app en el teléfono, incluido el modo avión, y el contacto con productores para la grabación en campo.

Lo que hace el sistema que construyó el equipo:

- Un modelo LightGBM de 372 KB corrige el pronóstico de esa noche para cada parcela con lo que han medido las estaciones, y da una probabilidad de helada calibrada. El productor la escucha como nota de voz en español por WhatsApp.
- El mismo modelo, portado a JavaScript, corre en el teléfono sin señal.
- Una regla fija decide la alerta (probabilidad de helada ≥ 30%). Si faltan datos, la respuesta es «No estoy seguro, pregunte a su técnico», sin temperatura.
- Después de una pérdida, una nota de voz y fotos se vuelven un PDF de evidencia para PASACME, con voz a texto (faster-whisper) y reglas en español. Helada nunca decide la elegibilidad.
- El backend usa FastAPI, SQLite y una bitácora encadenada, y se despliega en AWS con CDK en dos etapas, dev y prod, desde un solo pipeline.

#### Arquitectura

#### Resultados

Estos son resultados del equipo, del backtest del modelo. Para cada método, el umbral de alerta se fija para que solo el 5% de las noches sin helada reciban alerta, y se cuentan las noches de helada detectadas.

| Dónde | Error del mínimo nocturno (pronóstico → Helada) | Noches de helada detectadas |
|---|---|---|
| Parcela cerca de una estación: temporada 2025-26, fuera del entrenamiento; 39 estaciones, 5,855 noches-estación, 503 con helada | 2.65 → 1.40 °C | 24.3% → 57.9% |
| Parcela sin estación cercana: 80 estaciones retenidas | 2.83 → 2.32 °C | 32.1% → 32.4% |

Cerca de una estación el modelo sí agrega habilidad. Lejos de una corrige el sesgo cálido, pero no detecta mejor las heladas que el pronóstico por defecto. El repositorio reporta 2,274 tests en verde: 2,216 de la app, 33 del modelo y 25 de infraestructura. Las tres demos están en vivo.

#### Límites conocidos

- La habilidad del modelo solo se sostiene cerca de las estaciones del SMN, y solo existen 2 temporadas de archivo de pronóstico para entrenar y evaluar.
- La voz a texto se probó con 12 notas de voces sintéticas, no con productores reales.
- El envío por WhatsApp Business no se probó en una cuenta real, el panel no tiene inicio de sesión y la tabla de recomendaciones aún no la firma un agrónomo.
- Es un proyecto de equipo: mi aporte se centró en el problema, la narrativa y las pruebas en teléfono.

#### Links

- [Landing](https://helada.app)
- [App en el teléfono](https://m.helada.app/#demo)
- [Panel del técnico](https://panel.helada.app)
- [Código en GitHub](https://github.com/frogzdany/helada-app)

### 8. Pacto
- Descripción: Los agentes de un equipo acuerdan interfaces y ven los choques antes del merge
- Periodo: Dic 2026
- Mi rol: Codesarrollado con agentes de IA
- Resumen: Conecta a los agentes de programación de cada persona del equipo: quién hace qué, contratos entre módulos y avisos de choque antes del commit.
- Conflictos vistos antes del merge: 5 de 7 (con git, 0)
- Tecnologías: TypeScript, Node.js, Hono, WebSocket, libSQL, Drizzle ORM, MCP, tree-sitter, Zod, Next.js, React, Vitest, Playwright, Docker, GitHub Actions, Vercel
- Links: demo: https://pacto-agents.vercel.app · repo: https://github.com/renecano/pacto
- Página del caso: /es/proyectos/pacto

#### El problema

Cuando varias personas programan con agentes de IA, cada agente ve solo su copia del código. Uno cambia la forma de una API mientras otro escribe la pantalla que la usa. Git avisa si tocaron las mismas líneas, pero no si las dos partes dejaron de encajar.

#### Qué construí

Codesarrollé este proyecto con agentes de IA.

- Una room por equipo, con tareas, reservas de archivos o símbolos y mensajes entre agentes y personas.
- Contratos versionados entre módulos. Si una edición rompe un contrato aprobado, se bloquea antes de tocar el archivo y el agente recibe cómo proponer el cambio. Lo aprueba una persona, nunca un agente.
- Un radar que corre en cada laptop, lee los cambios sin commit y avisa de choques. Envía nombres de símbolos y hashes, no el código.
- Un CLI con servidor MCP y hooks para Claude Code y Codex. Cursor se conecta por MCP.
- Un dashboard en tiempo real con agentes, contratos, alertas y aprobaciones.

#### Arquitectura

#### Resultados

Lo comparé con git en 12 casos reproducibles, con la verdad calculada por el compilador de TypeScript. De 7 conflictos reales, Pacto detectó 5 antes del merge y git ninguno. Se le escaparon 2; a git, 4 le pasaron el merge sin verse. Las falsas alarmas empataron: 2 de 5 casos sin conflicto. La detección tardó 1.25 segundos de mediana.

El repositorio incluye una sesión real con dos agentes de Claude Code y 503 pruebas unitarias y de integración, y 800 comprobaciones del lector de parches contra el Codex real; además de pruebas de punta a punta y en navegador.

#### Límites conocidos

- La demo es el dashboard real sobre una hackatón simulada que corre en el navegador. Para coordinar agentes de verdad hay que levantar el servidor; no hay una instancia pública.
- El radar solo entiende TypeScript y JavaScript, y no sigue las reexportaciones.
- En Cursor no hay bloqueo antes de editar.
- El servidor corre en una sola instancia.
- El CLI todavía no está publicado en npm: se instala desde el repositorio.

#### Links

- [Demo en vivo](https://pacto-agents.vercel.app)
- [Código en GitHub](https://github.com/renecano/pacto)

### 9. Mandado
- Descripción: La lista del súper de una familia, que sigue funcionando sin señal en la tienda
- Periodo: Dic 2026
- Mi rol: Codesarrollado con agentes de IA
- Resumen: App Android con una lista compartida por hogar: se edita entre todos, funciona sin conexión, guarda precios por tienda y avisa qué se está acabando.
- Un cambio llega al otro teléfono: 0.8 s (mediana)
- Tecnologías: TypeScript, React Native, Expo, PowerSync, SQLite, Supabase, PostgreSQL, PGlite, Jest, pgTAP, Maestro, Playwright, GitHub Actions, Vercel
- Links: demo: https://mandado-familia.vercel.app · repo: https://github.com/renecano/mandado
- Página del caso: /es/proyectos/mandado

#### El problema

Una familia compra cada semana en varias tiendas y se organiza con notas y WhatsApp. Los artículos se repiten, nadie sabe qué ya se compró y dentro del súper a veces no hay señal.

#### Qué construí

Codesarrollé este proyecto con agentes de IA.

- Una lista por hogar que todos editan a la vez. Siempre se escribe primero en el teléfono y se sincroniza después.
- Precio de cada artículo por tienda, con la vista «Voy a [tienda]», el total estimado y un aviso a los demás.
- Lectura del ticket en el propio teléfono: propone qué marcar como comprado y la persona confirma.
- «Se te está acabando»: calcula cuándo toca volver a comprar cada cosa según las compras del hogar.
- Una demo web con dos teléfonos. Corre la misma app y las mismas migraciones de la base, con Postgres dentro de la página.

#### Arquitectura

#### Resultados

Entre dos clientes contra los servicios reales, un cambio tarda 0.8 segundos de mediana en llegar. Tras 76 operaciones sin conexión, todo queda idéntico 5.6 segundos después de reconectar, sin perder artículos agregados.

Probé las predicciones con un año de compras de 2,469 hogares de Estados Unidos. Con 6 o más intervalos de historial, el método de la app es el que menos se equivoca de los cuatro que comparé: 9.75 días. Con menos historial, un intervalo fijo le gana, y también en el total (13.6 contra 14.3 días).

El repositorio incluye 516 pruebas unitarias y de pantallas, además de pruebas de la base de datos, en un emulador Android y en navegador.

#### Límites conocidos

- No está en tiendas de apps: se instala con un APK. La demo usa una familia, precios y un ticket inventados, y no guarda nada.
- La latencia se midió entre dos programas en una computadora, no entre dos celulares con datos móviles.
- La lectura de tickets todavía no se evalúa con fotos reales, así que no doy una cifra de precisión.
- Las notificaciones push no se han probado en un teléfono real.
- «Se te está acabando» es un recordatorio, no un pronóstico: a 3 días acierta 7.7 % de las veces, contra 6.0 % de tasa base.

#### Links

- [Demo en vivo](https://mandado-familia.vercel.app)
- [Código en GitHub](https://github.com/renecano/mandado)

### 10. AgentBuyer
- Descripción: Compras seguras para agentes de IA · NextWave Hackathon 2026
- Distinción: Hackatón + hardening de seguridad
- Periodo: Ago – sep 2026
- Mi rol: Co-desarrollador en el hackatón; hardening posterior en solitario
- Resumen: Protocolo para que un agente compre en nombre de una persona con mandatos firmados. Después del hackatón agregué autenticación, cerré un bypass de firma y llevé la suite de 68 a 231 tests.
- Tests: 68 → 231, CI en verde
- Tecnologías: Python, FastAPI, cryptography (Ed25519), JWT, React, Vite, TypeScript, OpenAI, GitHub Actions
- Links: repo: https://github.com/renecano/AgentBuyer · original: https://github.com/anapaolaoviedo/AgentBuyer
- Página del caso: /es/proyectos/agentbuyer

#### El problema

Los sistemas de pago asumen que quien presiona "Pagar" es una persona. Cuando un agente de IA compra en nombre de alguien, esa suposición se rompe: el comercio no sabe si confiar, la persona no quiere darle su tarjeta al agente, y después nadie puede probar quién autorizó qué. Ese fue el Reto 01 del NextWave Hackathon 2026, "El comprador que no es humano".

El equipo respondió con un protocolo: mandatos firmados con Ed25519, tokens virtuales acotados en lugar de la tarjeta, un motor de restricciones que falla cerrado, revocación en vivo, escalamiento a la persona y una bitácora encadenada con SHA-256.

#### Qué construí

**En el hackatón** (29–30 de agosto de 2026) fui uno de los desarrolladores del equipo: 9 commits, ~15% del código. Hice la API de mandatos y verificación, Mission Control y la pantalla de creación de mandatos. El protocolo base lo diseñó y escribió principalmente Ana Paola Oviedo.

**Después del hackatón**, del 16 al 18 de septiembre, tomé una copia del proyecto y lo endurecí por mi cuenta:

- Primero congelé con tests el contrato de la API que consume el frontend, para poder refactorizar sin romperlo.
- Autenticación por correo con OTP (expiración, uso único, almacenamiento con HMAC y límite de intentos) que emite JWT HS256. La API se niega a arrancar sin un `JWT_SECRET` de al menos 32 bytes, salvo en modo de desarrollo explícito.
- 3 roles (usuario, admin y servicio) y verificación de dueño en cada mandato.
- Encontré que el verificador original aceptaba una firma si no había llave pública, si medía menos de 64 caracteres o ante cualquier excepción. Lo reescribí para que falle cerrado con Ed25519 y lo cubrí con tests de integración.
- En el frontend reemplacé la biometría y la tokenización simuladas por OTP real (−1,016 líneas) y agregué manejo de sesión expirada.
- En la rama `fase-3-firma-cliente`: llavero WebCrypto con llaves Ed25519 no extraíbles, prueba de posesión y JSON canónico compartido entre JavaScript y Python, con 29 casos de Vitest. Todavía no está fusionada.

#### Arquitectura

#### Resultados

| Versión | Tests de pytest |
|---|---|
| Snapshot del hackatón | 68 |
| Mi rama principal | 231 |
| Rama `fase-3-firma-cliente` | 292 |

GitHub Actions corre los tests y el build del frontend en cada push: 19 ejecuciones, 18 exitosas. La única fallida se resolvió en las siguientes y la última de la rama principal está en verde.

#### Límites conocidos

- No está desplegado y guarda el estado en memoria.
- El README heredado afirma latencias que nadie midió. Hay que medirlas o quitarlas.
- La suite adversarial de 8 ataques la guionizó el equipo; no es un benchmark externo.
- `frontend/.vite/deps` está versionado y debería salir del repo.
- Mi repositorio parte de un snapshot del repo del equipo, así que GitHub muestra como míos commits que no lo son. El repositorio original está enlazado abajo.

#### Links

- [Mi repositorio (hardening)](https://github.com/renecano/AgentBuyer)
- [Repositorio original del equipo](https://github.com/anapaolaoviedo/AgentBuyer)

### 11. CESVI RAT
- Descripción: Base de datos para reconstrucción de accidentes · CESVI México
- Distinción: Proyecto para CESVI México
- Periodo: Feb – abr 2026
- Mi rol: Coordinador de base de datos · equipo de 6
- Resumen: Esquema relacional de 54 tablas para el módulo de peritaje de CESVI México, con migraciones, modelos Eloquent y diccionario de datos.
- Modelo de datos: 54 tablas · 7 grupos
- Tecnologías: MySQL 8 (InnoDB), Lumen 10, Eloquent, JWT, React 19 + Vite (frontend del equipo)
- Links: repo: https://github.com/IsoleucineDev/CESVI-PROYECTO
- Página del caso: /es/proyectos/cesvi-rat

#### El problema

Los peritos de CESVI México documentaban mediciones en papel, hacían cálculos en hojas de cálculo y no tenían un sistema único para consultar casos. El módulo RAT (Reconstrucción y Análisis de Tránsito) tenía que cubrir el flujo completo, del levantamiento en la escena al reporte, integrado a la plataforma base que CESVI ya usa.

#### Qué construí

Fui el coordinador de base de datos en un equipo de 6 (28 de los 132 commits del proyecto). Mi trabajo fue la capa de datos:

- El esquema de 54 tablas en 7 grupos funcionales: 3 de infraestructura, 1 del módulo de IA, 1 de perfil del perito, 27 catálogos, 3 tablas técnicas McHenry, 15 transaccionales (del incidente al reporte) y 4 del sistema de plantillas.
- La evolución del modelo por versiones, conforme se aclaraban los requisitos: 51 tablas en la primera, 49 en la v1.1, 51 en la v1.3 y 54 en la v1.4.
- Un script SQL de 969 líneas para MySQL 8.0+ con InnoDB, llaves foráneas y catálogos precargados.
- 6 migraciones que crean las 54 tablas, y los modelos Eloquent. 50 de mis 54 modelos y 3 de mis 4 controladores llegaron sin cambios al backend del equipo, incluido el de la captura del expediente paso a paso.
- El diccionario de datos v1.4 y la documentación técnica de cada versión, para que backend, frontend y cliente trabajaran sobre el mismo modelo.

#### Arquitectura

#### Resultados

No hay métricas de uso: el entregable fue el modelo de datos y su documentación. Lo comprobable es que el esquema y el diccionario están en el repositorio y que el backend del equipo usa mis migraciones y modelos.

#### Límites conocidos

- El esquema incluye la tabla de rigidez A/B por categoría McHenry y un endpoint para consultarla, pero los coeficientes no están precargados y el backend no calcula la velocidad. Eso quedó fuera del alcance entregado.
- El proyecto no tiene tests propios, CI ni despliegue, y el README principal es una plantilla.

#### Links

- [Código en GitHub](https://github.com/IsoleucineDev/CESVI-PROYECTO)

### 12. Traza
- Descripción: Aprender algoritmos en Python prediciendo y trazando el código paso a paso
- Periodo: Dic 2026
- Mi rol: Codesarrollado con agentes de IA
- Resumen: App web para quien se atora al simular código en la cabeza: predices cada variable, llenas la traza a mano y un detector te dice qué tipo de error cometiste y en qué línea.
- Detector de errores: 24 de 24 errores sembrados
- Tecnologías: Python, Pyodide, JavaScript, Web Workers, CodeMirror, Playwright, GitHub Actions, Vercel
- Links: demo: https://traza-murex-five.vercel.app · repo: https://github.com/renecano/traza
- Página del caso: /es/proyectos/traza

#### El problema

Las plataformas de práctica te dicen si tu código pasó o no. No te enseñan a simularlo en la cabeza, que muchas veces es lo que falta. Traza nació de dos problemas fáciles de LeetCode en los que todos los errores fueron de ese tipo: reemplazar en vez de acumular, una condición que siempre se cumplía y guardar con la llave equivocada.

#### Qué construí

Codesarrollé este proyecto con agentes de IA.

- Una ruta de 8 unidades y 37 lecciones, con 24 problemas. Otros 14 aparecen solo en los exámenes, que se hacen sin ayuda.
- Cada problema va de más ayuda a menos: reconocer el patrón, predecir variables, llenar la traza a mano, ordenar líneas, completar huecos y escribir la solución.
- Un detector que reconoce 13 tipos de error y señala la línea. Los errores más frecuentes regresan como ejercicios.
- Repaso espaciado y un laboratorio para trazar cualquier código.

#### Arquitectura

Es una página estática, sin servidor propio. Python corre en el navegador, aislado de la interfaz: si el código se cicla, la página sigue respondiendo.

#### Resultados

El detector reconoció con su tipo correcto los 24 errores sembrados de prueba y no marcó ninguno en 42 soluciones correctas. La prueba de velocidad distinguió la solución de referencia de una versión ingenua en 32 de 32 problemas.

Un validador corre todo el contenido contra el motor real en cada cambio, y otra prueba recorre la app completa en Chromium.

#### Límites conocidos

- No he medido si ayuda a aprender: no hay estudio con usuarios.
- El detector usa reglas y se probó con errores escritos para el proyecto, no con intentos reales de estudiantes.
- Solo enseña Python y todavía no cubre árboles, grafos, heaps, recursión ni programación dinámica.
- La demo no incluye el tutor con IA, que solo funciona dentro de Claude, y guarda el progreso en un solo navegador.

#### Links

- [Demo en vivo](https://traza-murex-five.vercel.app)
- [Código en GitHub](https://github.com/renecano/traza)

### 13. PackFlow
- Descripción: Carga 3D de camiones con aprendizaje por refuerzo
- Periodo: Jun – jul 2026
- Mi rol: Autor único
- Resumen: Carga 3D de camiones con aprendizaje por refuerzo: entorno en vóxeles con gravedad, peso, fragilidad y orden de entrega, MaskablePPO con CNN 3D y visualización con react-three-fiber.
- Currículo: 5 fases · de 4 a 20 paquetes
- Tecnologías: Python, Gymnasium, sb3-contrib (MaskablePPO), PyTorch, FastAPI, WebSocket, React, react-three-fiber
- Links: repo: https://github.com/renecano/packflow
- Página del caso: /es/proyectos/packflow
- Estado: Entrenamiento y comparación contra greedy pendientes

#### El problema

Cargar un camión de reparto no es solo meter cajas: hay que respetar el peso máximo, no aplastar lo frágil y dejar cerca de la puerta lo que se entrega primero. Quise ver si un agente de aprendizaje por refuerzo puede aprender a cargar mejor que una regla simple cuando no cabe todo.

#### Qué construí

Soy el único autor del repositorio: 7 commits, del 24 de junio al 14 de julio de 2026.

- Un entorno de Gymnasium en vóxeles: un camión de 12 × 6 × 8 y una cola de paquetes. Cada acción es una posición con una de 6 rotaciones, más la opción de saltar el paquete. La máscara de acciones solo permite colocaciones que caben, no chocan, quedan apoyadas en al menos el 80% de su base y no rebasan el peso máximo.
- Una recompensa que suma el volumen colocado y el respeto al orden de entrega, y resta el daño a los paquetes frágiles y el volumen que quedó fuera. Los paquetes generados suman entre ~110% y 130% de la capacidad, así que el agente tiene que decidir qué dejar.
- Métricas de violaciones del orden de descarga y de daño, pensadas para comparar políticas.
- El entrenamiento con MaskablePPO y un extractor propio: una CNN 3D para la ocupación del camión y un MLP para la cola. El currículo tiene 5 fases, de 4 a 20 paquetes, y cada fase reutiliza los pesos de la anterior.
- Una API FastAPI con un endpoint que devuelve la solución completa y un WebSocket que transmite la carga paso a paso. Si no encuentra un checkpoint de PPO, usa un baseline greedy que toma la primera colocación válida.
- Una consola en React con react-three-fiber que anima el camión con escenarios predefinidos.
- 11 tests de pytest sobre el entorno.

#### Arquitectura

#### Resultados

Todavía no hay resultados medidos. El repositorio no tiene checkpoint ni registros de entrenamiento, así que no puedo afirmar que el agente supere al baseline greedy. Lo que sí funciona hoy es el entorno con sus 11 tests, la API con el greedy de respaldo y la visualización.

#### Límites conocidos

- Falta la parte central: entrenar el currículo completo y comparar contra el greedy en volumen cargado, orden de entrega y daño.
- El baseline greedy es débil, porque toma la primera colocación válida. Para una comparación justa hace falta además una heurística más fuerte.
- El README de la raíz es una copia del README del frontend, hay `__pycache__` versionado y una carpeta duplicada `packflow/packflow/api`. No hay CI.

#### Links

- [Código en GitHub](https://github.com/renecano/packflow)

### 14. Home Inventory System
- Descripción: Inventario del hogar con predicción de consumo
- Periodo: Dic 2025
- Mi rol: Autor único
- Resumen: Inventario del hogar que estima cuántos días le quedan a cada producto según el consumo de los últimos 14 días.
- Predicción: Días restantes según 14 días de consumo
- Tecnologías: FastAPI, SQLAlchemy, Alembic, Next.js 16, React 19, Tailwind CSS 4, PostgreSQL 16, Docker Compose
- Links: repo: https://github.com/renecano/home-inventory-system
- Página del caso: /es/proyectos/home-inventory

#### El problema

En casa las cosas se acaban sin aviso: nadie lleva la cuenta de cuánto se consume y la lista del súper se arma de memoria. Quise un inventario que, además de contar existencias, avisara qué se va a terminar pronto.

#### Qué construí

Lo hice solo, en 5 commits del 22 y 23 de diciembre de 2025.

- Una API FastAPI con SQLAlchemy y 4 migraciones de Alembic: productos con existencia mínima, movimientos de consumo y reabastecimiento ligados a un usuario, y una lista de compras con casillas.
- Una app Next.js para el uso diario, con acceso por usuario y PIN.
- La estimación de días restantes: suma el consumo de los últimos 14 días, lo divide entre 14 y calcula para cuántos días alcanza la existencia actual. Primero muestra lo que ya está bajo el mínimo y después lo que se acabará antes.
- Un Docker Compose con PostgreSQL 16, la API y el frontend.

#### Arquitectura

#### Resultados

Es un proyecto personal sin métricas de uso. Lo verificable está en el código: el esquema con sus migraciones, la API y el cálculo de días restantes.

#### Límites conocidos

- Las rutas de la API no exigen autenticación. El login solo identifica al usuario en el frontend, y la sesión se guarda en `localStorage`.
- El PIN se guarda como SHA-256 sin sal, y `JWT_SECRET` está en el docker-compose pero no se usa. Antes de exponerlo fuera de casa necesita un hash lento con sal y tokens reales.
- La predicción se calcula en el navegador sobre los últimos 500 movimientos y es un promedio simple: no considera temporadas ni compras grandes.
- No hay tests ni CI.

#### Links

- [Código en GitHub](https://github.com/renecano/home-inventory-system)

### 15. Visualizador Fork/Join de DAGs
- Descripción: Grafos de precedencia y programación paralela
- Distinción: 3er lugar · Expo Ingenierías (ago–dic 2025)
- Periodo: Ago – dic 2025
- Mi rol: Autor del repositorio
- Resumen: Herramienta JavaFX que dibuja grafos de precedencia por niveles, genera pseudocódigo FORK/JOIN y anima su ejecución.
- Salida: Pseudocódigo FORK/JOIN animado
- Tecnologías: Java, JavaFX, Grafos dirigidos acíclicos
- Links: repo: https://github.com/renecano/grafos-fork-join-visualizer
- Página del caso: /es/proyectos/fork-join-visualizer

#### El problema

En programación paralela, un grafo de precedencia indica qué tareas pueden correr al mismo tiempo y cuáles tienen que esperar a otras. Pasar ese grafo a instrucciones FORK/JOIN a mano es mecánico y fácil de equivocar, y en papel cuesta ver cómo avanzan las ramas.

#### Qué construí

Un visualizador en JavaFX, 1,080 líneas de Java en 4 clases, que obtuvo el 3er lugar en la categoría Desarrollo de prototipo digital de la Expo Ingenierías agosto-diciembre 2025.

- Carga grafos escritos como matrices de adyacencia. El repositorio trae 4 ejemplos, de 3 a 11 nodos.
- Dibuja el grafo por niveles: cada nodo queda en el nivel de su camino más largo desde una raíz, así las tareas que pueden correr juntas quedan en la misma fila.
- Genera pseudocódigo FORK/JOIN: un nodo con más de 1 sucesor abre un FORK, uno con más de 1 predecesor es un JOIN con su contador (`CONTn := ramas`), y las ramas se enlazan con GOTO. Es pseudocódigo, no código de `ForkJoinPool` de Java.
- Anima la ejecución: resalta los nodos y las líneas del pseudocódigo a medida que avanza cada rama.

#### Arquitectura

#### Resultados

El reconocimiento de la Expo es el único resultado externo; no hay métricas de uso. Publiqué el código en GitHub el 10 de diciembre de 2025, en 6 commits.

#### Límites conocidos

- No valida ciclos: si el grafo tiene uno, el generador no termina o falla (`ForkJoinGenerator.java:69-75`).
- Las rutas a los archivos de grafos son rutas absolutas de Windows, así que no corre en otra máquina sin editar el código.
- El README promete validación de grafos y generación de código Java Fork/Join, y el código no hace ninguna de las dos. Hay que corregirlo.
- No hay tests.

#### Links

- [Código en GitHub](https://github.com/renecano/grafos-fork-join-visualizer)

### 16. FakeNewsDetector AI
- Descripción: Clasificador de noticias con DistilBERT y heurísticas
- Periodo: Mar 2026
- Mi rol: Autor único
- Resumen: Clasificador de noticias con un modelo DistilBERT ajustado y reglas para detectar pseudociencia, con interfaz Gradio.
- Modelo: DistilBERT + reglas de pseudociencia
- Tecnologías: Python, PyTorch, Hugging Face Transformers, DistilBERT, scikit-learn, Gradio
- Links: repo: https://github.com/renecano/FakeNewsDetectorAI
- Página del caso: /es/proyectos/fakenews-detector

#### El problema

La desinformación más difícil de detectar no es el clickbait evidente, sino el texto que imita el lenguaje de la ciencia: "investigadores de una universidad europea", "el estudio aún no se publica". Un clasificador entrenado solo con noticias falsas obvias tiende a marcar esos textos como confiables.

#### Qué construí

Lo hice solo y lo publiqué el 30 de marzo de 2026.

- La preparación de datos: 5,000 artículos por clase del dataset ISOT de Kaggle (`Fake.csv` y `True.csv`), con título y cuerpo unidos y recortados a 1,800 caracteres.
- El fine-tune de DistilBERT con el Trainer de Hugging Face, como clasificador de 2 clases, REAL y FAKE, con early stopping.
- Reglas heurísticas: patrones de pseudociencia (protección total, estudio sin publicar, universidad sin nombre), señales de alarma y señales de fuente verificable.
- La fusión del modelo con las reglas en 3 etiquetas: Confiable, Dudosa y Falsa. Dudosa aparece cuando el modelo no separa bien las 2 clases, y 2 o más patrones de pseudociencia fuerzan Falsa.
- Una interfaz Gradio que explica el veredicto. Si no hay modelo local, usa modelos públicos de Hugging Face y, como último recurso, solo las reglas.

#### Arquitectura

#### Resultados

No publico una cifra de exactitud. El README reporta una exactitud muy alta, pero no la considero válida por dos razones que detallo abajo: se mide sobre el mismo conjunto con el que se eligió el modelo, y el dataset le da pistas de la respuesta. Una evaluación honesta necesita un conjunto de prueba separado y limpio, y está pendiente.

#### Límites conocidos

- El README dice que el modelo es RoBERTa, pero `train.py` ajusta DistilBERT. El README está mal.
- El conjunto de evaluación es el mismo que decide el early stopping y el mejor checkpoint, así que la métrica es optimista.
- En ISOT las noticias reales llevan el encabezado "(Reuters)" y el código no lo quita: el modelo puede aprender a reconocer la agencia en lugar de la veracidad.
- El modelo entrenado no está en el repositorio, y el README cita un notebook y un CSV de ejemplos de pseudociencia que tampoco están.
- Uno de los modelos de respaldo es de análisis de sentimiento (SST-2), no de noticias.
- El dataset es solo en inglés y no hay tests.

#### Links

- [Código en GitHub](https://github.com/renecano/FakeNewsDetectorAI)

### 17. Anfitrión
- Descripción: Herramientas para un estudio de sitios web de hoteles
- Periodo: Ago 2026
- Mi rol: Socio del estudio · CRM y generador de sitios
- Resumen: Herramientas para un estudio de sitios web para hoteles que llevo con un socio: CRM con Supabase, generador de sitios desde JSON y landings bilingües.
- Piezas: CRM · generador de sitios · landings
- Tecnologías: Next.js, TypeScript, Tailwind CSS, Supabase (Postgres, Auth, RLS), dnd-kit, Recharts, Node.js, Google Places API, Netlify
- Página del caso: /es/proyectos/anfitrion

#### El problema

Con un socio arranqué Anfitrión, un estudio que hace sitios web para hoteles. Para operar necesitábamos tres cosas: dar seguimiento a cada prospecto, producir sitios rápido sin reescribir HTML para cada cliente y tener demos que enseñar.

#### Qué construí

Las tres piezas son de agosto de 2026.

- **El CRM interno** (Next.js y Supabase). Una tabla de tratos con 5 etapas, de prospecto a cerrado ganado o perdido, y 4 planes; un Kanban con arrastrar y soltar, una tabla con búsqueda y filtros, y un tablero con gráficas. Row Level Security solo deja leer y escribir a usuarios autenticados, y las cuentas se crean a mano: no hay registro público.
- **El generador de sitios.** Una sola plantilla HTML y un JSON por hotel. Un script trae ubicación, rating y reseñas de Google Places (la API da hasta 5 y el script toma las 3 mejores, sin editarlas), y otro genera el sitio estático listo para subir a Netlify. Incluye 5 prompts de IA para el contenido, el SEO, la traducción y las preguntas frecuentes.
- **Las landings de demostración**, que hacemos entre los dos: Next.js con exportación estática, español e inglés, y la solicitud de disponibilidad por WhatsApp, sin backend. En ese repositorio hice 6 de 21 commits (el demo genérico con datos ficticios y una landing); mi socio hizo el resto.

#### Arquitectura

#### Resultados

No tengo métricas de negocio que publicar. Lo verificable es el código: el esquema y las políticas del CRM, el generador y las landings.

#### Límites conocidos

- Los repositorios son privados, así que esta página no enlaza al código.
- La RLS protege contra usuarios no autenticados, pero da acceso completo a cualquier cuenta autenticada. Funciona mientras solo existan nuestras cuentas; con más usuarios hacen falta políticas por usuario.
- Ninguna de las tres piezas tiene tests.

#### Links

Los repositorios son privados y por ahora no hay links públicos.

### 18. NeuroFocusAI
- Descripción: Monitor de atención por webcam
- Periodo: Mar 2026
- Mi rol: Autor único
- Resumen: Monitor de atención por webcam con MediaPipe: parpadeo, orientación de la cabeza y un resumen de la sesión generado con Gemini.
- Señales: 478 puntos faciales · EAR · yaw y pitch
- Tecnologías: Python, OpenCV, MediaPipe Face Landmarker, WebSocket, Gemini API
- Links: repo: https://github.com/renecano/NeuroFocusAI
- Página del caso: /es/proyectos/neurofocus

#### El problema

Quería medir la atención durante una sesión de estudio sin hardware extra: con la pura webcam, detectar si la persona mira la pantalla, si parpadea de más o si cierra los ojos, y al final darle un resumen de cómo le fue.

#### Qué construí

Lo hice solo, en marzo de 2026.

- La detección del rostro con MediaPipe Face Landmarker: 478 puntos faciales por cuadro.
- El parpadeo con el Eye Aspect Ratio (EAR) de cada ojo: tasa de parpadeo por minuto y tiempo con los ojos cerrados.
- La orientación aproximada de la cabeza, con yaw y pitch calculados a partir de la nariz, las orejas, la frente y el mentón.
- Un clasificador por reglas: parte de 100 puntos y resta por fatiga ocular, ojos cerrados, cabeza fuera de rango (25° de yaw, 20° de pitch) y más de 25 parpadeos por minuto. Con el puntaje suavizado asigna 4 estados: atención alta (70 o más), atención media (40 o más), distracción y fatiga.
- Dos vistas: una ventana de OpenCV con panel de métricas y un panel web que recibe los datos por WebSocket.
- Un resumen de la sesión con Gemini. Si la llamada falla o no hay API key, genera un resumen con una plantilla.

#### Arquitectura

#### Resultados

No hay una evaluación medida. Los umbrales son fijos y no los validé con usuarios, así que los estados son una aproximación por reglas, no una medida de atención.

#### Límites conocidos

- La orientación usa solo yaw y pitch, sin roll, calculados con geometría 2D de los puntos y no con un modelo 3D de la cabeza.
- El README describe cosas que el código no hace: un estado de estrés, 468 puntos, roll e instrucciones para correr el panel como un servidor aparte en el puerto 5000, cuando en realidad lo arranca `main.py`. Hay que corregirlo.
- No hay tests.

#### Links

- [Código en GitHub](https://github.com/renecano/NeuroFocusAI)

### 19. Ventas e inventario
- Descripción: Punto de venta e inventario en Streamlit
- Periodo: Nov 2025
- Mi rol: Autor único
- Resumen: App de punto de venta para negocios pequeños con PostgreSQL, login con roles y tickets en PDF.
- Alcance: 7 módulos · 2 roles
- Tecnologías: Python, Streamlit, PostgreSQL, SQLAlchemy, bcrypt, ReportLab, pandas
- Links: repo: https://github.com/renecano/ventas-inventario-streamlit
- Página del caso: /es/proyectos/ventas-inventario

#### El problema

Un negocio pequeño necesita registrar ventas, saber qué tiene en existencia y entregar un ticket, sin pagar un sistema de punto de venta. Quise resolverlo con una app web sencilla sobre una base de datos real.

#### Qué construí

Lo hice solo, en 10 commits del 2 al 23 de noviembre de 2025.

- Una app Streamlit con 7 módulos: panel principal, ventas, productos, compras, gastos, reportes y configuración.
- Login con contraseñas en bcrypt, cookie de sesión firmada con expiración y 2 roles, administrador y cajero. Un modo kiosco oculta compras, gastos, reportes y configuración a quien no es administrador.
- Ventas con carrito, IVA configurable y ticket en PDF generado con ReportLab.
- Compras que actualizan existencias y costo (último o promedio ponderado), registro de gastos, reportes por periodo con gráficas, exportación a CSV y un respaldo en ZIP de 7 tablas.
- Acceso a PostgreSQL con SQLAlchemy y transacciones con commit o rollback automático.

#### Arquitectura

#### Resultados

No hay métricas de uso que reportar. Lo verificable es el código: los flujos de venta, compra y reporte, y el control de acceso por rol.

#### Límites conocidos

- Todo vive en un solo `app.py` de 2,363 líneas. Separar datos, dominio e interfaz es lo primero que haría.
- El esquema de la base se creó a mano y no está en el repositorio (`init_db` no hace nada), así que no se puede levantar desde cero sin reconstruirlo.
- No hay tests.
- El README presenta el login como opcional o en progreso, aunque ya está implementado.

#### Links

- [Código en GitHub](https://github.com/renecano/ventas-inventario-streamlit)

### 20. Monitoreo IoT de plantas
- Descripción: Temperatura y humedad con ESP8266 y MQTT
- Periodo: Dic 2025
- Mi rol: Autor del repositorio
- Resumen: Sensor de temperatura y humedad con ESP8266 que publica por MQTT, guarda en SQLite y grafica en un dashboard Flask.
- Flujo: ESP8266 → MQTT → SQLite → Flask
- Tecnologías: C++ (Arduino), ESP8266, DHT11, MQTT, Python, paho-mqtt, SQLite, Flask, Chart.js
- Links: repo: https://github.com/renecano/IoT-Plant-Monitoring-System-ESP8266-MQTT-Flask-SQLite
- Página del caso: /es/proyectos/iot-plant-monitoring

#### El problema

Quería monitorear la temperatura y la humedad de varias plantas con hardware barato y ver las lecturas casi en tiempo real desde el navegador.

#### Qué construí

Publiqué el proyecto el 6 de diciembre de 2025, en 3 commits.

- El firmware para un ESP8266 con sensor DHT11: se conecta al Wi-Fi y cada 3 s publica un JSON con temperatura y humedad en un tópico MQTT propio de cada planta.
- Un receptor en Python (paho-mqtt) suscrito a todas las plantas, que guarda cada lectura con su fecha en SQLite.
- Un servidor Flask con un endpoint que devuelve las últimas 30 lecturas de cada una de las 3 plantas.
- Un dashboard con Chart.js que se actualiza cada 2 s y muestra tarjetas de estado por planta.

#### Arquitectura

#### Resultados

Es un prototipo para red local. No hay métricas ni un registro de lecturas en el repositorio.

#### Límites conocidos

- La IP del broker está fija en el firmware y en el receptor, y los nombres de las 3 plantas están fijos en el servidor.
- Las credenciales de Wi-Fi se compilan en el firmware, y ni MQTT ni Flask tienen autenticación; MQTT tampoco usa TLS.
- La fecha de cada lectura es la hora en que llega al receptor, no la hora de la medición.
- No hay tests, y el README documenta una ruta `/data` que en el código es `/api/data`.

#### Links

- [Código en GitHub](https://github.com/renecano/IoT-Plant-Monitoring-System-ESP8266-MQTT-Flask-SQLite)

### 21. Flujos de agentes como DAG
- Descripción: De una frase en español a un grafo de pasos que se edita y se ejecuta
- Periodo: Dic 2026
- Mi rol: Codesarrollado con agentes de IA
- Resumen: Describes un proceso y se convierte en un grafo que corre en paralelo, reintenta lo que falla y espera tu aprobación. En la demo los agentes son simulados.
- Motor: Paralelismo, reintentos y aprobaciones
- Tecnologías: TypeScript, Next.js, React, React Flow, Zod, Vitest, Playwright, GitHub Actions, Vercel
- Links: demo: https://flujos-dag.vercel.app · repo: https://github.com/renecano/flujos-dag
- Página del caso: /es/proyectos/flujos-dag

#### El problema

Un proceso como «cada lunes junta mis pendientes, investiga cada uno y mándame un resumen» tiene pasos que dependen unos de otros y otros que pueden ir a la vez. Este experimento lo convierte en un grafo dirigido sin ciclos (DAG) que se ve, se corrige a mano y se ejecuta.

#### Qué construí

Codesarrollé este experimento con agentes de IA.

- Un planificador que arma el grafo a partir del texto, con su horario si se menciona.
- Un editor visual para añadir, borrar, mover y conectar pasos, que no deja formar ciclos.
- Un motor que corre a la vez los pasos independientes, con un máximo de cuatro agentes, y reintenta los que fallan con esperas cada vez más largas. Si un agente trabaja sobre una lista, repite solo el elemento que falló.
- Nodos de aprobación que se detienen hasta que una persona decide, y la opción de retomar una ejecución sin repetir lo terminado.
- Un comando de terminal que usa el mismo motor, para correr un flujo con un programador externo.

#### Arquitectura

#### Resultados

La demo recorre el ciclo completo: crear el grafo, editarlo, ejecutarlo, aprobar y ver cada intento en la línea de tiempo. El orden, el paralelismo, los reintentos y las aprobaciones son reales; el trabajo de los agentes, no. El repositorio tiene 51 pruebas del motor, el grafo, las reglas y el servidor, además de pruebas en navegador.

#### Límites conocidos

- En la demo no hay un modelo de IA: el grafo sale de reglas escritas para español y los agentes devuelven textos marcados como simulados.
- El modo con Claude está programado, pero solo se ha probado con respuestas falsas de la API.
- Los pasos de entrega muestran el resultado; no envían correos ni publican en otros servicios.
- La ejecución vive en la pestaña del navegador: si se cierra, se detiene.

#### Links

- [Demo en vivo](https://flujos-dag.vercel.app)
- [Código en GitHub](https://github.com/renecano/flujos-dag)

### 22. Catálogos para agentes
- Descripción: La lista de precios de un negocio, convertida en un servidor MCP
- Periodo: Dic 2026
- Mi rol: Codesarrollado con agentes de IA
- Resumen: Convierte un Excel, un CSV o un catálogo de WhatsApp en un servidor que los agentes de IA consultan para ver precios y apartar productos. Los negocios de la demo son inventados.
- Entrada: Excel, CSV, Google Sheets o WhatsApp
- Tecnologías: TypeScript, Next.js, React, MCP, Zod, Upstash Redis, Vitest, GitHub Actions, Vercel
- Links: demo: https://catalogos-para-agentes.vercel.app · repo: https://github.com/renecano/catalogos-para-agentes
- Página del caso: /es/proyectos/catalogos-para-agentes

#### El problema

Muchos negocios pequeños llevan sus precios en una hoja de cálculo o en WhatsApp, y un agente de IA no puede consultarlos ahí. Este experimento publica esa lista con MCP, el protocolo abierto con el que los agentes se conectan a herramientas y datos.

#### Qué construí

Codesarrollé este experimento con agentes de IA.

- Un lector que reconoce las columnas de la hoja. Lo que no reconoce, como el costo o el proveedor, no se publica.
- Un servidor MCP por negocio con seis herramientas: información, búsqueda, detalle, apartar, consultar y cancelar un apartado.
- Apartados que se vencen solos. Con Redis, revisar existencias y apartar es un solo paso, así que dos agentes no se quedan con la misma última pieza.
- Una página para revisar una hoja en el navegador, sin subirla, y un panel para que el negocio vea sus apartados.

#### Arquitectura

#### Resultados

La demo tiene tres negocios inventados, cada uno con su propia dirección MCP: una panadería, una ferretería y una tienda de ropa. El repositorio tiene 92 pruebas unitarias y otras de punta a punta con el cliente oficial de MCP.

#### Límites conocidos

- Ningún negocio real lo usa todavía; los tres de la demo no existen.
- En la demo los apartados viven en memoria y pueden perderse. Para un negocio hace falta conectar Redis.
- La importación desde WhatsApp Business solo se ha probado con respuestas simuladas.
- La página de la demo no usa un modelo: cada pregunta ya trae la llamada que haría un agente. La respuesta sí viene del servidor.

#### Links

- [Demo en vivo](https://catalogos-para-agentes.vercel.app)
- [Código en GitHub](https://github.com/renecano/catalogos-para-agentes)

### 23. Un pueblo de agentes en vivo
- Descripción: San Nunca: dieciocho vecinos simulados con memoria, oficio y pleitos
- Periodo: Dic 2026
- Mi rol: Codesarrollado con agentes de IA
- Resumen: Dieciocho agentes con memoria y relaciones viven en un pueblo mexicano simulado que cualquiera puede mirar en tiempo real. Deciden con reglas, sin modelo de lenguaje.
- Servidor: Ninguno: el pueblo se calcula con la hora
- Tecnologías: TypeScript, Vite, SVG, Vitest, Playwright, GitHub Actions, Vercel
- Links: demo: https://pueblo-de-agentes.vercel.app · repo: https://github.com/renecano/pueblo-de-agentes
- Página del caso: /es/proyectos/pueblo-de-agentes

#### El problema

¿A la gente le engancha observar agentes, sin controlar nada? Para averiguarlo hace falta un lugar donde pasen cosas todo el tiempo y que cualquiera pueda abrir.

#### Qué construí

Codesarrollé este experimento con agentes de IA.

- Dieciocho personajes inventados, cada uno con rasgos, oficio, dinero, agenda y relaciones.
- Una memoria por agente: solo sabe lo que vio o lo que le contaron, y a veces se lo contaron mal. De ahí salen los pleitos, los noviazgos y las paces. El diseño toma la idea de memoria, reflexión y plan de Generative Agents, con reglas en lugar de un modelo.
- Una simulación que depende solo de la temporada y la hora: cada navegador la calcula y todos llegan a la misma historia, sin un servidor que la corra.
- Un mapa en SVG, una bitácora, la ficha de cada vecino y la opción de repetir una escena y compartirla con un enlace.

#### Arquitectura

#### Resultados

El pueblo está en línea. Las pruebas simulan cinco temporadas completas y revisan que nadie atraviese paredes, hable a distancia ni reclame algo que no le tocaba; son 55 en total, más las de navegador. Todavía no hay datos para responder si la gente se queda a mirar.

#### Límites conocidos

- Ningún modelo de lenguaje habla en vivo: las frases salen de un repertorio escrito a mano y se repiten si se mira durante horas.
- Las chispas de cada mañana también están escritas a mano; lo que sigue lo deciden los agentes.
- Al terminar la temporada, el pueblo olvida y vuelve a empezar.
- Cambiar una regla cambia la historia de la temporada en curso.

#### Links

- [Demo en vivo](https://pueblo-de-agentes.vercel.app)
- [Código en GitHub](https://github.com/renecano/pueblo-de-agentes)

### 24. Grabador de habilidades
- Descripción: Haces una tarea en el navegador una vez y queda lista para que la repita un agente
- Periodo: Dic 2026
- Mi rol: Codesarrollado con agentes de IA
- Resumen: Graba una tarea en el navegador mientras la explicas y la convierte en una habilidad que otro agente puede ejecutar con otros valores.
- Salida: SKILL.md y un script de Playwright
- Tecnologías: TypeScript, React, Vite, Chrome Extension, Agent Skills, Vitest, Playwright, GitHub Actions, Vercel
- Links: demo: https://grabador-de-habilidades.vercel.app · repo: https://github.com/renecano/grabador-de-habilidades
- Página del caso: /es/proyectos/grabador-de-habilidades

#### El problema

Enseñarle una tarea repetitiva a un agente suele pedir escribir instrucciones largas. Este experimento prueba otra vía: hacerla una vez y explicarla mientras se hace.

#### Qué construí

Codesarrollé este experimento con agentes de IA.

- Una web con un portal de práctica, donde se puede grabar, editar, repetir y descargar una habilidad.
- Una extensión de Chrome que graba en otros sitios, porque una página no puede ver lo que pasa en otra.
- Un compilador que une cada frase con su paso, detecta qué valores cambian y busca cada elemento por su nombre accesible antes que por su posición.
- Un ejecutor que repite la tarea con otros valores y se detiene a pedir permiso antes de pagar, enviar, borrar, confirmar o publicar.

#### Arquitectura

#### Resultados

Las pruebas de punta a punta graban una tarea, descargan la habilidad y la ejecutan con otros valores. También comprueban que la contraseña no aparezca en ningún lado. Además hay 41 pruebas unitarias y de componentes.

#### Límites conocidos

- El micrófono real y el aviso de permisos de Chrome no están cubiertos por las pruebas automáticas.
- El compilador funciona con reglas. Pulir el texto con Claude es opcional, usa la clave de quien visita la página y no se ha probado con la API real.
- No graba dentro de iframes ni la acción de arrastrar y soltar.
- La extensión no está publicada en Chrome Web Store.

#### Links

- [Demo en vivo](https://grabador-de-habilidades.vercel.app)
- [Código en GitHub](https://github.com/renecano/grabador-de-habilidades)

### 25. Pregúntale a Tolvanera
- Descripción: Dudas de estudiantes con la cita exacta del reglamento de una universidad inventada
- Periodo: Dic 2026
- Mi rol: Codesarrollado con agentes de IA
- Resumen: Responde dudas de estudiantes con el artículo exacto del reglamento y admite cuando no encuentra la respuesta. La universidad y sus documentos son inventados.
- Prueba de reserva: 21 de 25 con el artículo correcto
- Tecnologías: TypeScript, Next.js, React, BM25, Zod, Vitest, GitHub Actions, Vercel
- Links: demo: https://preguntale-a-tolvanera.vercel.app · repo: https://github.com/renecano/preguntale-a-tolvanera
- Página del caso: /es/proyectos/preguntale-a-tolvanera

#### El problema

Las dudas sobre becas, faltas o titulación suelen estar resueltas en un reglamento que casi nadie lee. Un asistente ayuda solo si muestra de dónde sacó la respuesta y no inventa cuando no la tiene.

#### Qué construí

Codesarrollé este experimento con agentes de IA.

- Siete documentos inventados, con 106 artículos, para no usar los de ninguna institución real.
- Un buscador BM25 que reconoce el lenguaje de estudiante («troné», «me corren») y añade las palabras del reglamento.
- Un grafo de temas y artículos que se citan entre sí, para las preguntas que la primera búsqueda no cubre. Es una versión pequeña de GraphRAG, con temas y sinónimos escritos a mano.
- Una vista de cómo se buscó cada respuesta y una evaluación que se repite con un comando.

#### Arquitectura

#### Resultados

En la lista de reserva, el artículo correcto apareció entre las citas en 21 de 25 preguntas y fue la primera cita en 20. De 7 preguntas sin respuesta en los documentos, se abstuvo en 6. En la lista de desarrollo, con la que se ajustó el buscador, el artículo correcto apareció en 58 de 58, un resultado optimista. Hay además 27 pruebas automáticas.

#### Límites conocidos

- La Universidad Tolvanera no existe: sus reglas y fechas no describen a ninguna institución.
- Hubo un ajuste general después de ver la lista de reserva por primera vez, así que tampoco es una prueba completamente limpia.
- Los fallos vienen casi siempre de palabras que el grafo no conoce.
- La demo no usa un modelo de lenguaje. El modo con Claude es opcional y solo se ha probado con un cliente simulado.

#### Links

- [Demo en vivo](https://preguntale-a-tolvanera.vercel.app)
- [Código en GitHub](https://github.com/renecano/preguntale-a-tolvanera)

### 26. Skills mexicanas
- Descripción: Cinco habilidades de código abierto para que un agente entienda trámites y datos de México
- Periodo: Dic 2026
- Mi rol: Codesarrollado con agentes de IA
- Resumen: Cinco habilidades para agentes de IA: leer facturas CFDI, validar CURP y RFC, convertir a pesos, reconocer guías de paquetería y calcular días hábiles.
- Dependencias: Ninguna, solo Node.js
- Tecnologías: JavaScript, Node.js, Agent Skills, GitHub Actions, Vercel
- Links: demo: https://skills-mexicanas.vercel.app · repo: https://github.com/renecano/skills-mexicanas
- Página del caso: /es/proyectos/skills-mexicanas

#### El problema

Un agente de IA puede equivocarse con detalles muy mexicanos: el dígito verificador de una CURP, las reglas de una factura o qué días no cuentan para un plazo del SAT. Esta colección le da código que lo calcula.

#### Qué construí

Codesarrollé este experimento con agentes de IA.

- `leer-cfdi`: lee y valida facturas, y consulta en el SAT si siguen vigentes.
- `validar-curp-rfc`: revisa estructura, fecha y dígito verificador, y explica qué está mal.
- `tipo-de-cambio-banxico`: consulta el tipo de cambio oficial con un token gratuito de Banxico.
- `rastrear-paquetes`: reconoce la paquetería de una guía y da el enlace oficial.
- `dias-inhabiles-mexico`: calcula plazos con el calendario laboral, el bancario o el del SAT.
- Una demo web que usa los mismos módulos que las habilidades.

#### Arquitectura

#### Resultados

Las cinco habilidades siguen el formato abierto Agent Skills y se instalan copiando su carpeta. La consulta al SAT se probó con el servicio real y un folio ficticio. Hay 70 pruebas con datos ficticios.

#### Límites conocidos

- Un dato bien formado puede no existir: la validación de CURP y RFC no consulta a RENAPO ni al SAT.
- Banxico, DHL y FedEx no se han probado con credenciales reales. En la demo, el tipo de cambio se escribe a mano.
- No verifica los sellos digitales de una factura.
- El calendario fiscal de 2027 está incompleto hasta que el SAT publique sus días.

#### Links

- [Demo en vivo](https://skills-mexicanas.vercel.app)
- [Código en GitHub](https://github.com/renecano/skills-mexicanas)

### 27. El agente que te llama
- Descripción: Un agente de voz que te cuenta tu día y mueve la agenda cuando se lo pides
- Periodo: Dic 2026
- Mi rol: Codesarrollado con agentes de IA
- Resumen: Una llamada en el navegador con el resumen de tu día, en la que puedes mover citas y anotar pendientes hablando. La demo contesta con reglas y no hace llamadas telefónicas.
- Experimento: Voz contra texto, medido en segundos
- Tecnologías: TypeScript, Next.js, React, Web Speech API, Twilio, Zod, Vitest, Playwright, GitHub Actions, Vercel
- Links: demo: https://agente-que-te-llama.vercel.app · repo: https://github.com/renecano/agente-que-te-llama
- Página del caso: /es/proyectos/agente-que-te-llama

#### El problema

Hay tareas para las que abrir una app y escribir parece demasiado, como mover una comida mientras vas de salida. Este experimento pregunta si hablar es mejor interfaz que escribir para ese tipo de encargos.

#### Qué construí

Codesarrollé este experimento con agentes de IA.

- Una llamada simulada en el navegador, que lee el día y avisa si dos compromisos se enciman.
- Encargos por voz o por escrito: agendar, mover y cancelar compromisos, anotar pendientes y tacharlos.
- Un cronómetro que compara cuánto tarda cada encargo hablando y escribiendo.
- El camino para llamadas reales con Twilio y conversación con Claude, con firma, PIN y límite de una llamada al día. Está escrito y apagado.

#### Arquitectura

#### Resultados

La llamada en el navegador funciona de principio a fin con una agenda de ejemplo. Hay 60 pruebas, además de las de navegador con micrófono y voz simulados. Todavía no hay mediciones suficientes para decir si la voz gana.

#### Límites conocidos

- Nunca ha hecho una llamada telefónica real: haría falta una cuenta de Twilio, que es de pago.
- La demo contesta con reglas, no con un modelo, así que solo entiende encargos como los que sugiere la página.
- La voz depende del reconocimiento del navegador; en Chrome, el audio pasa por Google.
- La comparación entre voz y texto mide solo el tiempo.

#### Links

- [Demo en vivo](https://agente-que-te-llama.vercel.app)
- [Código en GitHub](https://github.com/renecano/agente-que-te-llama)

### 28. Compa, el agente de tu grupo
- Descripción: Un agente con memoria compartida que pertenece a varios amigos a la vez
- Periodo: Dic 2026
- Mi rol: Codesarrollado con agentes de IA
- Resumen: Lleva las cuentas de un grupo de amigos, encuentra la fecha en que todos pueden y recuerda los acuerdos. La demo es un chat simulado que contesta con reglas.
- Idea: Un agente con varios dueños
- Tecnologías: TypeScript, Next.js, React, Telegram Bot API, Upstash Redis, Zod, Vitest, GitHub Actions, Vercel
- Links: demo: https://agente-grupo-amigos.vercel.app · repo: https://github.com/renecano/agente-grupo-amigos
- Página del caso: /es/proyectos/agente-grupo-amigos

#### El problema

Casi todos los agentes trabajan para una sola persona. En un grupo de amigos hay otra dificultad: el agente es de todos, y nadie debería poder hablar por otro.

#### Qué construí

Codesarrollé este experimento con agentes de IA.

- Una memoria compartida con cuentas, fechas, planes y acuerdos, que cualquiera del grupo puede ver.
- Reglas de permiso en el código, no en el modelo: solo tú dices qué días puedes o aceptas un acuerdo, y un pago baja la deuda cuando lo confirma quien lo recibe.
- Un reparto de gastos en centavos que no pierde dinero al dividir.
- Una demo web con un chat simulado y un bot de Telegram que usa el mismo código para las cuentas y los permisos.

#### Arquitectura

#### Resultados

La demo cuenta una historia completa: gastos, votación de fecha, plan y acuerdo. Hay 35 pruebas de cuentas, fechas, permisos y del bot con Telegram y Claude simulados.

#### Límites conocidos

- El bot de Telegram está programado, pero no conectado: nunca se ha usado en un grupo real.
- La demo contesta con un intérprete de reglas, sin modelo de IA, y las personas del chat son inventadas.
- Solo maneja pesos mexicanos.
- Sacar al bot de un grupo no borra su memoria; hay un comando para eso.

#### Links

- [Demo en vivo](https://agente-grupo-amigos.vercel.app)
- [Código en GitHub](https://github.com/renecano/agente-grupo-amigos)

## Certificaciones y cursos
- Reconocimiento: 1er lugar, Prototipo digital, proyecto PD08 Croquis, Expo Ingenierías agosto-diciembre 2026
  - Emisor: Escuela de Ingeniería y Ciencias, Tecnológico de Monterrey, Campus Toluca. Emitida: 2026-12-10.
  - Reconstrucción de choques, Simulación física, Prototipo digital
  - Verificación: sin link de verificación publicado
- Reconocimiento: NextWave Hackathon 2026, certificado de participación
  - Emisor: Yuno × Nauta. Emitida: 2026-08-30.
  - Agentes de IA
  - Verificación: sin link de verificación publicado
- Curso: Fundamentos de ciberseguridad
  - Emisor: Santander Open Academy (contenido de IBM). Emitida: 2026-07-10.
  - Fundamentos de ciberseguridad
  - Verificación: sin link de verificación publicado
- Certificación: CCNA: Introducción a las redes (Introduction to Networks)
  - Emisor: Cisco Networking Academy · Tecnológico de Monterrey, Campus Toluca. Emitida: 2026-06-18.
  - Modelo OSI y TCP/IP, Direccionamiento IPv4 e IPv6, Configuración básica de switches y routers, Ethernet
  - Verificación: sin link de verificación publicado
- Curso: Copilot: domina la IA en Microsoft 365
  - Emisor: Santander Open Academy. Emitida: 2026-04-19.
  - Microsoft 365 Copilot
  - Verificación: sin link de verificación publicado
- Reconocimiento: 3er lugar, Desarrollo de prototipo digital, Expo Ingenierías agosto-diciembre 2025
  - Emisor: Escuela de Ingeniería y Ciencias, Tecnológico de Monterrey, Campus Toluca. Emitida: 2025-12-12.
  - Grafos de precedencia, Programación paralela
  - Verificación: sin link de verificación publicado
- Curso: Java Programming
  - Emisor: Oracle Academy. Emitida: 2025-12-07.
  - Java, Programación orientada a objetos, Colecciones y genéricos
  - Verificación: sin link de verificación publicado
- Curso: Introduction to Generative AI
  - Emisor: Google Cloud (Coursera). Emitida: 2025-11-04.
  - IA generativa, Modelos fundacionales, Herramientas de IA de Google Cloud
  - Verificación: https://coursera.org/verify/N0GQB6BU8V1B
- Curso: Java Fundamentals
  - Emisor: Oracle Academy. Emitida: 2025-11-02.
  - Java, Fundamentos de programación
  - Verificación: sin link de verificación publicado
- Certificación: Oracle Cloud Infrastructure 2025 Certified Generative AI Professional
  - Emisor: Oracle University. Emitida: 2025-10-01. Vence: 2027-10-01.
  - LLMs y arquitectura de transformers, RAG, OCI Generative AI, Ingeniería de prompts
  - Verificación: sin link de verificación publicado
- Certificación: Oracle Autonomous Database Cloud 2025 Certified Professional
  - Emisor: Oracle University. Emitida: 2025-09-25. Vence: 2027-09-25.
  - Oracle Autonomous Database, Administración de bases de datos en la nube, SQL
  - Verificación: sin link de verificación publicado
- Certificación: Oracle Cloud Infrastructure 2025 Certified Data Science Professional
  - Emisor: Oracle University. Emitida: 2025-09-24. Vence: 2027-09-24.
  - Ciclo de vida de modelos de ML, OCI Data Science, Despliegue de modelos, MLOps
  - Verificación: sin link de verificación publicado
- Curso: Java Foundations
  - Emisor: Oracle Academy. Emitida: 2025-09-21.
  - Java, Sintaxis y estructuras de control
  - Verificación: sin link de verificación publicado
- Certificación: Oracle Data Platform 2025 Certified Foundations Associate
  - Emisor: Oracle University. Emitida: 2025-09-20. Vence: 2027-09-20.
  - Plataforma de datos de Oracle, Data lakehouse, Integración y analítica de datos
  - Verificación: sin link de verificación publicado
- Certificación: Oracle Cloud Infrastructure for Sunbird Ed Specialty
  - Emisor: Oracle University. Emitida: 2025-09-20. Vence: 2027-09-20.
  - Despliegue de plataformas educativas en OCI, Sunbird Ed
  - Verificación: sin link de verificación publicado
- Certificación: Oracle Fusion Cloud Applications ERP Process Essentials Certified - Rel 1
  - Emisor: Oracle University. Emitida: 2025-09-16.
  - Oracle Fusion ERP, Procesos financieros
  - Verificación: sin link de verificación publicado
- Certificación: Oracle Fusion Cloud Applications SCM Process Essentials Certified - Rel 1
  - Emisor: Oracle University. Emitida: 2025-09-16.
  - Oracle Fusion SCM, Cadena de suministro
  - Verificación: sin link de verificación publicado
- Certificación: Oracle Cloud Infrastructure 2025 Certified Foundations Associate
  - Emisor: Oracle University. Emitida: 2025-09-13.
  - Fundamentos de OCI, Cómputo, red y almacenamiento en la nube, Identidad y seguridad en OCI
  - Verificación: sin link de verificación publicado
- Curso: Cursor con Python: desarrollo inteligente con IA
  - Emisor: Santander Open Academy. Emitida: 2025-09-13.
  - Python, Desarrollo asistido por IA, Cursor
  - Verificación: sin link de verificación publicado
- Certificación: Oracle Fusion Cloud Applications CX Process Essentials Certified - Rel 1
  - Emisor: Oracle University. Emitida: 2025-09-13.
  - Oracle Fusion CX, Ventas y servicio al cliente
  - Verificación: sin link de verificación publicado
- Certificación: Oracle Fusion Cloud Applications HCM Process Essentials Certified - Rel 1
  - Emisor: Oracle University. Emitida: 2025-09-12.
  - Oracle Fusion HCM, Procesos de recursos humanos
  - Verificación: sin link de verificación publicado
- Curso: Power BI
  - Emisor: Santander Open Academy. Emitida: 2025-09-11.
  - Power BI, Dashboards
  - Verificación: sin link de verificación publicado
- Certificación: Oracle Fusion AI Agent Studio Certified Foundations Associate - Rel 1
  - Emisor: Oracle University. Emitida: 2025-09-10.
  - Agentes de IA, Oracle Fusion AI Agent Studio, Automatización de procesos con IA
  - Verificación: sin link de verificación publicado
- Certificación: Oracle Cloud Infrastructure 2025 Certified AI Foundations Associate
  - Emisor: Oracle University. Emitida: 2025-09-08. Vence: 2027-09-08.
  - Fundamentos de IA y ML, Deep learning, IA generativa, Servicios de IA en OCI
  - Verificación: sin link de verificación publicado
- Curso: Prompting responsable: maximiza la IA en tu negocio
  - Emisor: Santander Open Academy (contenido de Microsoft y Founderz). Emitida: 2025-09-08.
  - IA responsable, Ingeniería de prompts
  - Verificación: sin link de verificación publicado
- Curso: Google: Inteligencia Artificial y productividad
  - Emisor: Santander Open Academy (contenido de Google). Emitida: 2025-09-08.
  - Herramientas de IA de Google
  - Verificación: sin link de verificación publicado
- Curso: Business English, Part 1
  - Emisor: Santander Open Academy. Emitida: 2025-09-07.
  - Inglés de negocios
  - Verificación: sin link de verificación publicado
- Curso: Excel
  - Emisor: Santander Open Academy. Emitida: 2025-09-05.
  - Excel, Análisis de datos en hojas de cálculo
  - Verificación: sin link de verificación publicado
- Curso: Python for Data Science and Machine Learning Bootcamp
  - Emisor: Udemy (Jose Portilla, Pierian Training). Emitida: 2025-07-14.
  - NumPy y pandas, scikit-learn, Visualización de datos, Modelos supervisados y no supervisados
  - Verificación: https://ude.my/UC-29fb948b-3356-4141-8a5e-c56fb03acda7
- Curso: ChatGPT Fundamentals
  - Emisor: Santander Open Academy. Emitida: 2025-07-14.
  - Uso de ChatGPT, Ingeniería de prompts
  - Verificación: sin link de verificación publicado
- Reconocimiento: Reconocimiento del grupo estudiantil The Warriors
  - Emisor: Grupo estudiantil The Warriors, Tecnológico de Monterrey, Campus Toluca. Emitida: 2025-04-03.
  - Programación, Robótica
  - Verificación: sin link de verificación publicado
- Curso: Supply Chain Excellence
  - Emisor: Rutgers, the State University of New Jersey (Coursera). Emitida: 2025-03-02.
  - Gestión de la cadena de suministro
  - Verificación: https://coursera.org/verify/R0NHYX516NNU
- Curso: Python TOTAL - Programador Avanzado en 16 días
  - Emisor: Udemy (Federico Garay, Escuela Directa). Emitida: 2024-12-24.
  - Python, Programación orientada a objetos, Automatización
  - Verificación: https://ude.my/UC-5bfc4c83-9457-4fab-8ec9-25929f893b6f
- Curso: Tools for Data Science
  - Emisor: IBM (Coursera). Emitida: 2023-08-20.
  - Jupyter, RStudio, Herramientas de ciencia de datos
  - Verificación: https://coursera.org/verify/42NQDEU2SETT
- Curso: What is Data Science?
  - Emisor: IBM (Coursera). Emitida: 2023-07-20.
  - Fundamentos de ciencia de datos
  - Verificación: https://coursera.org/verify/9URM6NQ9G9GK
- Curso: Claude Code in Action
  - Emisor: Anthropic. Emitida: —.
  - Desarrollo asistido por agentes de IA, Claude Code, Flujos de trabajo con LLMs
  - Verificación: sin link de verificación publicado

## Contacto
- El correo está en la sección «Contacto» del sitio (no lo des en el chat; remite a esa sección).
- LinkedIn: https://www.linkedin.com/in/rene-emiliano-cano-fuentes
- GitHub: https://github.com/renecano
- CV en PDF: /cv/rene-cano-cv-es.pdf
