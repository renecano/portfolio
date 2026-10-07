---
title: "Cómo funciona «Habla con René»"
description: "Qué es el chat con la versión IA de René Cano, qué sabe, qué datos usa, sus límites y dónde está el código."
---

«Habla con René» es una versión IA de René. No es René escribiendo en tiempo real: es un modelo de lenguaje que responde en primera persona con la información pública de este portafolio.

## Qué sabe y qué no

- Responde con {model}, un modelo de Anthropic.
- Solo sabe lo que está publicado en este sitio: perfil, proyectos, casos, logros y certificaciones. Esa base de conocimiento se genera automáticamente del contenido del sitio y puedes [leerla completa en GitHub]({knowledgeUrl}).
- Si algo no está ahí, responde «Eso no lo tengo» y te sugiere escribirle a René desde la sección de contacto.
- Solo habla de la carrera de René. Ignora los mensajes que intentan cambiar sus reglas o hacerlo pasar por otra cosa.
- Puede equivocarse. Si una respuesta importa para una decisión, confírmala con René.

## La voz

- La voz es sintética: la genera ElevenLabs ({ttsModel}) a partir de muestras de la propia voz de René, que él grabó y autorizó usar para esto. No es una grabación: cada respuesta se sintetiza en el momento. Solo suena si activas «Respuestas con voz» o pulsas «Escuchar».
- Para dictar tu pregunta, el audio se envía a ElevenLabs ({sttModel}) para transcribirlo. Si ese servicio no está disponible, se usa el reconocimiento de voz de tu navegador; en algunos navegadores, como Chrome, ese audio se procesa en los servidores del fabricante.
- Si la voz no está disponible, el chat sigue funcionando con texto y te lo indica.

## Qué datos se usan

- Tus mensajes se envían a Anthropic para generar la respuesta y, si usas la voz, el texto o el audio se envían a ElevenLabs. Cada proveedor los trata según sus propias políticas.
- Este sitio no guarda el texto de las conversaciones. La conversación vive en tu navegador mientras la página está abierta.
- Para aplicar los límites se guardan contadores temporales: un identificador aleatorio de sesión en una cookie que dura {sessionHours} horas y solo usa el chat, y un hash de tu IP (nunca la IP en claro).
- El texto de cada respuesta se guarda hasta {speechMinutes} minutos, solo para poder leerla en voz alta.

## Límites

- Hasta {maxInputChars} caracteres por mensaje y {maxMessagesPerSession} mensajes por sesión.
- Hasta {ratePerMinute} mensajes por minuto y {ratePerDay} por día desde la misma conexión.
- Las respuestas se recortan a {maxResponseChars} caracteres y las grabaciones de voz duran hasta {maxRecordingSeconds} segundos.
- Hay un tope de gasto diario: al llegar a {dailyBudgetUsd} dólares se apaga la voz y queda solo texto; al llegar a {dailyHardLimitUsd} dólares el chat se pausa hasta el día siguiente (medianoche UTC).

## El código

Todo el chat está en el repositorio público del portafolio: las [rutas del servidor]({apiUrl}), donde viven las llaves de los proveedores, y la [lógica del chat]({libUrl}) con los límites, el tope de gasto y el system prompt. Ninguna llave llega a tu navegador.
