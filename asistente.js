// Mini asistente "mini Google": responde preguntas cortas SOLO sobre el contenido de los tests.
// No usa internet ni IA externa: busca en un glosario y en las preguntas del test (questions.js).
(function () {
  const $ = (id) => document.getElementById(id);
  const fab = $("ay-fab");
  const panel = $("ay-panel");
  const list = $("ay-list");
  const form = $("ay-form");
  const input = $("ay-input");
  if (!fab || !panel) return;

  const norm = (s) =>
    String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();

  const NO_AYUDO = "Con eso no te puedo ayudar 😅 Solo respondo sobre los tests de IA: reconocimiento facial, NLP, chatbots, códigos QR, regresión…";

  // k = palabras clave (sin tildes, en minúsculas) · r = respuesta corta
  const GLOSARIO = [
    { k: ["hola", "buenas", "hey", "buenos dias", "buenas tardes", "que tal"], r: "¡Hola! 👋 Pregúntame algo de los tests. Por ejemplo: ¿Qué es DeepFace?" },
    { k: ["gracias", "vale gracias"], r: "¡De nada! 😊" },
    { k: ["face recognition", "facerecognition"], r: "Una biblioteca de programación para trabajar con rostros. Es más moderna y precisa que Haarcascade." },
    { k: ["deepface", "deep face"], r: "Biblioteca de Python que usa IA para analizar rostros: compara fotos y puede estimar edad y emociones." },
    { k: ["opencv", "open cv"], r: "Sirve para analizar imágenes y reconocer rostros." },
    { k: ["pil", "biblioteca pil"], r: "Sirve para trabajar con imágenes y modificarlas, por ejemplo dibujar un recuadro en un rostro." },
    { k: ["haar", "haarcascade", "cascada"], r: "El clasificador en cascada Haar sirve para detectar rostros rápidamente." },
    { k: ["deteccion de rostros", "detectar rostros", "detectar caras"], r: "Consiste en localizar caras en una fotografía o vídeo." },
    { k: ["reconocimiento facial"], r: "Compara un rostro con el registrado, por ejemplo para desbloquear el móvil." },
    { k: ["puntos faciales"], r: "Localizar puntos faciales es encontrar los ojos, la nariz y la boca." },
    { k: ["nltk"], r: "Se usa para analizar el sentimiento de un texto. En el ejercicio 1 también para el asistente virtual (chatbot)." },
    { k: ["spacy"], r: "Sirve para el autocompletado y la corrección de palabras." },
    { k: ["gensim"], r: "Sirve para encontrar temas o similitudes entre textos." },
    { k: ["textblob", "text blob"], r: "Sirve para tareas sencillas de texto: corregir textos y traducir frases." },
    { k: ["lema", "forma basica"], r: "El lema es la forma básica de una palabra." },
    { k: ["separar palabras"], r: "Es dividir el texto en frases y palabras." },
    { k: ["nlp", "lenguaje natural"], r: "NLP es el procesamiento del lenguaje natural: la IA trabaja con texto y lenguaje." },
    { k: ["chatbot", "chat bot", "asistente virtual"], r: "Un programa que conversa con las personas, con respuestas preparadas o con IA." },
    { k: ["codigo qr", "codigos qr", "qr"], r: "Un código cuadrado que guarda información. Admite más que un código de barras tradicional." },
    { k: ["estacionalidad"], r: "Un comportamiento que se repite en determinados momentos." },
    { k: ["residuo"], r: "Un cambio inesperado que no sigue los patrones habituales." },
    { k: ["multicolinealidad"], r: "Ocurre cuando dos o más variables aportan información muy parecida. Puede dar resultados inestables." },
    { k: ["anomalia", "anomalias"], r: "La detección de anomalías encuentra datos que se salen de lo normal." },
    { k: ["lineal simple", "regresion simple"], r: "Una sola cosa explica otra." },
    { k: ["lineal multiple", "regresion multiple"], r: "Varias cosas explican un mismo resultado." },
    { k: ["multivariante"], r: "Varias cosas explican varios resultados." },
    { k: ["logistica"], r: "Se usa cuando el resultado es sí o no." },
    { k: ["regresion", "tipos de regresion", "distingo", "diferenciar"], r: "1 cosa → 1 resultado: simple. Varias → 1: múltiple. Varias → varios: multivariante. Resultado sí/no: logística." }
  ];

  const STOP = new Set(["que", "como", "para", "cual", "cuales", "sobre", "esta", "este", "esto", "tipo", "datos", "modelo", "modelos", "inteligencia", "artificial", "test", "tests", "pregunta", "explica", "explicame", "dime", "significa", "quiere", "decir", "hace", "sirve", "puede", "tiene", "entre", "cuando", "donde", "porque"]);

  function respuestaGlosario(q) {
    const n = " " + norm(q) + " ";
    let mejor = null, mejorScore = 0;
    GLOSARIO.forEach((e) => {
      let s = 0;
      e.k.forEach((k) => {
        const ok = k.length <= 4 ? n.includes(" " + k + " ") : n.includes(k);
        if (ok && k.length > s) s = k.length;
      });
      if (s > mejorScore) { mejorScore = s; mejor = e; }
    });
    return mejor ? mejor.r : null;
  }

  // Plan B: busca la pregunta del test teórico que más se parezca y da su respuesta correcta
  function respuestaPreguntas(q) {
    if (typeof QUESTIONS === "undefined") return null;
    const tokens = norm(q).split(" ").filter((w) => w.length >= 4 && !STOP.has(w));
    if (tokens.length < 2) return null;
    let mejor = null, mejorScore = 0;
    QUESTIONS.forEach((item) => {
      if (item.t && item.t !== "teoria") return;
      const texto = norm(item.q + " " + item.o[item.a]);
      const s = tokens.filter((w) => texto.includes(w)).length;
      if (s > mejorScore) { mejorScore = s; mejor = item; }
    });
    if (mejor && mejorScore >= 2 && mejorScore >= Math.ceil(tokens.length / 2)) return mejor.o[mejor.a];
    return null;
  }

  function responder(q) {
    return respuestaGlosario(q) || respuestaPreguntas(q) || NO_AYUDO;
  }

  function burbuja(texto, mio) {
    const div = document.createElement("div");
    div.className = "chat-msg" + (mio ? " mine" : "");
    const t = document.createElement("div");
    t.className = "chat-text";
    t.textContent = texto;
    div.appendChild(t);
    list.appendChild(div);
    list.scrollTop = list.scrollHeight;
  }

  function preguntar(texto) {
    const q = texto.trim().slice(0, 120);
    if (!q) return;
    burbuja(q, true);
    setTimeout(() => burbuja(responder(q), false), 250);
  }

  // Mensaje de bienvenida con sugerencias
  burbuja("¡Hola! Soy tu mini buscador de los tests 🔍 Respondo corto y solo sobre los tests de IA.", false);
  const chips = document.createElement("div");
  chips.className = "ay-chips";
  ["¿Qué es DeepFace?", "¿Para qué sirve Gensim?", "¿Qué es un chatbot?", "¿Cómo distingo la regresión?"].forEach((t) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "ay-chip";
    b.textContent = t;
    b.addEventListener("click", () => preguntar(t));
    chips.appendChild(b);
  });
  list.appendChild(chips);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    preguntar(input.value);
    input.value = "";
  });

  function toggle(force) {
    const abrir = typeof force === "boolean" ? force : panel.classList.contains("hidden");
    panel.classList.toggle("hidden", !abrir);
    if (abrir) {
      // Si el chat de la derecha está abierto, se cierra para que no se solapen
      const chat = $("chat-panel");
      if (chat && !chat.classList.contains("hidden") && $("chat-close")) $("chat-close").click();
      list.scrollTop = list.scrollHeight;
      input.focus();
    }
  }
  fab.addEventListener("click", () => toggle());
  $("ay-close").addEventListener("click", () => toggle(false));
  const chatFab = $("chat-fab");
  if (chatFab) chatFab.addEventListener("click", () => toggle(false));

  // Solo se muestra en el menú de inicio
  function ajustar(estado) {
    const fuera = estado !== "menu";
    fab.classList.toggle("away", fuera);
    panel.classList.toggle("away", fuera);
  }
  window.addEventListener("estado-test", (e) => ajustar(e.detail));
  ajustar(window.__estado || "menu");
})();
