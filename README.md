# 🤖 Test de Inteligencia Artificial

Web con tres pruebas independientes que funciona en PC, móvil y tablet sin instalar nada. Al entrar, cada persona elige cuál hacer:

- **📘 Test teórico** (40 preguntas): reconocimiento facial, DeepFace, OpenCV, PIL, NLP, chatbots, códigos QR, regresión…
- **💬 Ejercicio 1: NLP** (19 situaciones, de la a a la r): elegir el concepto de NLP y la biblioteca de Python. Cuenta como acierto si las dos están bien.
- **📈 Ejercicio 2: regresión** (15 casos): lineal simple, múltiple, multivariante o logística.

## Características

- Menú inicial para elegir el test (las preguntas de cada prueba no se mezclan con las de la otra)
- Opción de mezclar el orden de las preguntas dentro de cada test
- Corrección inmediata de cada pregunta
- En la práctica, justificación corta que aparece solo después de responder
- Resultado con porcentaje, mensaje y mejor nota guardada en el navegador
- Revisión de fallos con tu respuesta, la correcta y la justificación
- Botón **Repetir solo los fallos** (se puede repetir tantas veces como haga falta)
- Atajos de teclado en PC (A–E o 1–5 según las opciones; Enter para continuar)
- Diseño moderno, adaptado a móvil, con modo claro y oscuro automático según tu sistema
- Botón ☀️/🌙 (arriba a la derecha) para cambiar de tema a mano; se recuerda tu elección
- Icono propio en la pestaña del navegador (`favicon.svg`)
- Nombre de usuario: se pide solo la primera vez y se guarda en el navegador (`nombre.js`). El ranking usa ese mismo nombre
- Ranking 🏆 (abajo a la derecha, `ranking.js`): lista de mejor a peor según la probabilidad de aprobar de cada persona. Guarda solo nombre de usuario y porcentaje
- Lista de personas en línea (nombre y en qué test están) y última conexión del resto (`presencia.js`, con Firebase Realtime Database). Los nombres son públicos y la última conexión se borra a las 24 horas. Requiere publicar en Firebase las reglas de `reglas-firebase.json`

## Publicar en GitHub Pages

1. Sube estos archivos a un repositorio: `index.html`, `style.css`, `favicon.svg`, `questions.js`, `practica.js`, `nombre.js`, `script.js`, `asistente.js`, `presencia.js`, `ranking.js`.
2. En GitHub: **Settings → Pages → Build and deployment**.
3. En *Source* elige **Deploy from a branch**, rama `main` y carpeta `/ (root)`.
4. Guarda y, en un minuto, tendrás la web en `https://TU-USUARIO.github.io/NOMBRE-REPO/`.

## Editar preguntas

- Test teórico: `questions.js`. Cada pregunta tiene el enunciado (`q`), las opciones (`o`) y el índice de la correcta (`a`: 0 = A, 1 = B, 2 = C, 3 = D). La justificación (`j`) es opcional y solo se muestra si se falla.
- Prácticas: `practica.js`. Al principio de cada ejercicio se explica qué número corresponde a cada respuesta.

Los contadores del menú se actualizan solos según las preguntas que haya en cada archivo.
