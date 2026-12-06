// Prácticas. Se añaden a las preguntas del test.
// "j" = justificación corta que se muestra SOLO después de responder.

// Ejercicio 1: cada situación tiene DOS respuestas: concepto de NLP (c) y biblioteca (b).
// c: 0 = Autocompletado y corrección, 1 = Análisis de sentimientos, 2 = Temas o similitudes,
//    3 = Corregir textos y traducir frases, 4 = Chatbot, 5 = Análisis de sentimientos y chatbot sencillo (solo en la q)
// b: 0 = Gensim, 1 = NLTK, 2 = SpaCy, 3 = TextBlob
const NLP_CONCEPTOS = [
  "Autocompletado y corrección",
  "Análisis de sentimientos",
  "Encontrar temas o similitudes entre textos",
  "Corregir textos y traducir frases",
  "Chatbot",
  "Análisis de sentimientos y chatbot sencillo"
];
const NLP_BIBLIOTECAS = ["Gensim", "NLTK", "SpaCy", "TextBlob"];

const PRACTICA_NLP = [
  { n: "a", q: "Una empresa de transporte analiza los mensajes que recibe de sus usuarios para conocer si están satisfechos o enfadados con el servicio.", c: 1, b: 1, j: "Quiere saber si la opinión es buena o mala: análisis de sentimientos, con NLTK." },
  { n: "b", q: "Una persona recibe un breve mensaje escrito en italiano y utiliza una aplicación para conocer su significado en español.", c: 3, b: 3, j: "Traducir o corregir un texto es una tarea sencilla de texto: TextBlob." },
  { n: "c", q: "Una biblioteca municipal dispone de muchos documentos digitales y quiere agruparlos según los asuntos de los que hablan.", c: 2, b: 0, j: "Busca asuntos o parecidos entre muchos textos: temas y similitudes, con Gensim." },
  { n: "d", q: "Un trabajador redacta una nota en una aplicación y el sistema le propone posibles palabras para continuar lo que está escribiendo.", c: 0, b: 2, j: "Propone o completa palabras mientras escribes: autocompletado y corrección, con SpaCy." },
  { n: "e", q: "Una empresa de telefonía utiliza un asistente virtual que responde a preguntas sencillas de sus clientes sobre facturas, tarifas y horarios de atención.", c: 4, b: 1, j: "Un asistente virtual que responde preguntas es un chatbot, con NLTK." },
  { n: "f", q: "Una persona redacta un anuncio para vender un producto y una herramienta le ayuda a mejorar algunas expresiones y corregir errores sencillos.", c: 3, b: 3, j: "Traducir o corregir un texto es una tarea sencilla de texto: TextBlob." },
  { n: "g", q: "Una empresa de formación tiene muchos documentos sobre cursos y quiere localizar aquellos que tratan contenidos parecidos.", c: 2, b: 0, j: "Busca asuntos o parecidos entre muchos textos: temas y similitudes, con Gensim." },
  { n: "h", q: "Una tienda de ropa analiza los mensajes que recibe después de una campaña para saber si los clientes han valorado favorablemente la promoción.", c: 1, b: 1, j: "Quiere saber si la opinión es buena o mala: análisis de sentimientos, con NLTK." },
  { n: "i", q: "Una persona escribe en una aplicación de mensajería y el teclado le recomienda la siguiente palabra que podría utilizar.", c: 0, b: 2, j: "Propone o completa palabras mientras escribes: autocompletado y corrección, con SpaCy." },
  { n: "j", q: "Una persona escribe una solicitud en su ordenador y el sistema le sugiere cómo completar algunas palabras que todavía no ha terminado de escribir.", c: 0, b: 2, j: "Propone o completa palabras mientras escribes: autocompletado y corrección, con SpaCy." },
  { n: "k", q: "Una empresa de seguros quiere organizar cientos de documentos informativos para descubrir cuáles tratan asuntos relacionados entre sí.", c: 2, b: 0, j: "Busca asuntos o parecidos entre muchos textos: temas y similitudes, con Gensim." },
  { n: "l", q: "Una persona escribe un correo electrónico en español y utiliza una herramienta para pasarlo rápidamente al francés.", c: 3, b: 3, j: "Traducir o corregir un texto es una tarea sencilla de texto: TextBlob." },
  { n: "m", q: "Una empresa recibe mensajes de sus clientes tras una reparación y quiere conocer si la mayoría expresa satisfacción o descontento.", c: 1, b: 1, j: "Quiere saber si la opinión es buena o mala: análisis de sentimientos, con NLTK." },
  { n: "n", q: "Un trabajador introduce una frase en una aplicación de escritura y el sistema le ofrece varias opciones de palabras para completar la frase.", c: 0, b: 2, j: "Propone o completa palabras mientras escribes: autocompletado y corrección, con SpaCy." },
  { n: "ñ", q: "Un restaurante analiza los comentarios escritos que dejan sus clientes para identificar si las opiniones sobre la comida y el servicio son favorables o desfavorables.", c: 1, b: 1, j: "Quiere saber si la opinión es buena o mala: análisis de sentimientos, con NLTK." },
  { n: "o", q: "Una asociación dispone de muchos textos informativos sobre actividades y quiere descubrir cuáles contienen información sobre asuntos similares.", c: 2, b: 0, j: "Busca asuntos o parecidos entre muchos textos: temas y similitudes, con Gensim." },
  { n: "p", q: "Una persona redacta una carta de presentación y una herramienta digital le ayuda a corregir errores sencillos en el texto.", c: 3, b: 3, j: "Traducir o corregir un texto es una tarea sencilla de texto: TextBlob." },
  { n: "q", q: "Una empresa de viajes utiliza un asistente virtual que responde a preguntas básicas de los usuarios sobre equipaje, reservas y horarios de salida.", c: 5, b: 1, j: "NLTK sirve para analizar sentimientos y para chatbots sencillos, como este asistente virtual." },
  { n: "r", q: "Una empresa recibe miles de documentos internos y quiere descubrir qué asuntos aparecen con mayor frecuencia en ellos.", c: 2, b: 0, j: "Busca asuntos o parecidos entre muchos textos: temas y similitudes, con Gensim." }
].map((p) => ({
  t: "nlp", n: p.n, q: p.q, j: p.j,
  partes: [
    { titulo: "Concepto de NLP", o: NLP_CONCEPTOS, a: p.c },
    { titulo: "Biblioteca más adecuada", o: NLP_BIBLIOTECAS, a: p.b }
  ]
}));

// Ejercicio 2: a: 0 = Lineal simple, 1 = Lineal múltiple, 2 = Lineal multivariante, 3 = Logística
const REGRESION_OPCIONES = ["Regresión lineal simple", "Regresión lineal múltiple", "Regresión lineal multivariante", "Regresión logística"];

const PRACTICA_REGRESION = [
  { n: 1, q: "Consumo de agua de una planta según las horas de luz.", a: 0, j: "Una sola cosa explica un resultado: regresión lineal simple." },
  { n: 2, q: "Conseguir un contrato indefinido (sí/no) según formación y experiencia.", a: 3, j: "El resultado es sí o no: regresión logística." },
  { n: 3, q: "Precio de un vehículo según antigüedad, kilometraje y conservación.", a: 1, j: "Varias cosas explican un mismo resultado: regresión lineal múltiple." },
  { n: 4, q: "Temperatura y humedad influyen en consumo eléctrico y conservación.", a: 2, j: "Varias cosas explican varios resultados: regresión lineal multivariante." },
  { n: 5, q: "Horas de funcionamiento de una máquina y productos fabricados.", a: 0, j: "Una sola cosa explica un resultado: regresión lineal simple." },
  { n: 6, q: "Contratar un seguro (sí/no) según edad y necesidades.", a: 3, j: "El resultado es sí o no: regresión logística." },
  { n: 7, q: "Gasto en transporte según distancia, desplazamientos y tipo de transporte.", a: 1, j: "Varias cosas explican un mismo resultado: regresión lineal múltiple." },
  { n: 8, q: "Agua y horas de funcionamiento influyen en producción y consumo energético.", a: 2, j: "Varias cosas explican varios resultados: regresión lineal multivariante." },
  { n: 9, q: "Páginas impresas y cantidad de tinta consumida.", a: 0, j: "Una sola cosa explica un resultado: regresión lineal simple." },
  { n: 10, q: "Abandonar una aplicación (sí/no) según tiempo y frecuencia de uso.", a: 3, j: "El resultado es sí o no: regresión logística." },
  { n: 11, q: "Tiempo de entrega según distancia, tráfico y meteorología.", a: 1, j: "Varias cosas explican un mismo resultado: regresión lineal múltiple." },
  { n: 12, q: "Trabajadores y horas de apertura influyen en ventas y clientes atendidos.", a: 2, j: "Varias cosas explican varios resultados: regresión lineal multivariante." },
  { n: 13, q: "Consumo de combustible según kilómetros recorridos.", a: 0, j: "Una sola cosa explica un resultado: regresión lineal simple." },
  { n: 14, q: "Reservar una habitación (sí/no) según precio, ubicación y valoraciones.", a: 3, j: "El resultado es sí o no: regresión logística." },
  { n: 15, q: "Productos vendidos según publicidad, precio y época del año.", a: 1, j: "Varias cosas explican un mismo resultado: regresión lineal múltiple." }
].map((p) => ({ t: "regre", n: p.n, q: p.q, o: REGRESION_OPCIONES, a: p.a, j: p.j }));

QUESTIONS.push(...PRACTICA_NLP, ...PRACTICA_REGRESION);
