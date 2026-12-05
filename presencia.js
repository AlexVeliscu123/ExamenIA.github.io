// Personas en línea y última conexión (Firebase Realtime Database).
// "presencia": una entrada por pestaña abierta (estado, nombre e identificador); se borra sola al cerrarla.
// "usuarios": nombre y hora de la última conexión de cada persona. Lo puede ver todo el mundo.
// Las claves de Firebase para web son públicas por diseño; lo que protege los datos son las reglas.
import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getDatabase, ref, push, set, get, remove, onValue, onDisconnect, query, orderByChild, limitToLast, endAt, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyAF1vUEsuYQzJ7GKepZMw12mAuzkFq2yhA",
  authDomain: "test-ia-3c85d.firebaseapp.com",
  databaseURL: "https://test-ia-3c85d-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "test-ia-3c85d",
  storageBucket: "test-ia-3c85d.firebasestorage.app",
  messagingSenderId: "736647472975",
  appId: "1:736647472975:web:669700a0399aa54b6ac73a"
};

const box = document.getElementById("online");
const totalEl = document.getElementById("online-total");
const panel = document.getElementById("online-detail");

const SITIOS = { menu: "en el menú", teoria: "en el test teórico", nlp: "en el ejercicio 1", regre: "en el ejercicio 2" };
const MAX_USUARIOS = 50;
const VIDA_MS = 24 * 60 * 60 * 1000; // la última conexión se borra a las 24 horas

let conexiones = []; // pestañas abiertas ahora mismo
let usuarios = [];   // personas que han entrado alguna vez
let desfase = 0;     // diferencia entre el reloj del servidor y el de este dispositivo

function ultimaVez(ts) {
  const ahora = new Date(Date.now() + desfase);
  const d = new Date(ts);
  const min = Math.floor((ahora - d) / 60000);
  if (min < 1) return "hace un momento";
  if (min < 60) return `hace ${min} min`;
  const hora = d.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
  const ayer = new Date(ahora);
  ayer.setDate(ayer.getDate() - 1);
  if (d.toDateString() === ahora.toDateString()) return `hoy a las ${hora}`;
  if (d.toDateString() === ayer.toDateString()) return `ayer a las ${hora}`;
  return `el ${d.toLocaleDateString("es-ES", { day: "numeric", month: "short" })} a las ${hora}`;
}

function fila(nombre, detalle, enLinea) {
  const li = document.createElement("li");
  li.className = enLinea ? "user on" : "user";
  const punto = document.createElement("span");
  punto.className = "user-dot";
  const n = document.createElement("span");
  n.className = "user-name";
  n.textContent = nombre; // textContent: nunca se interpreta como HTML
  const d = document.createElement("span");
  d.className = "user-info";
  d.textContent = detalle;
  li.append(punto, n, d);
  return li;
}

function seccion(titulo, filas) {
  if (!filas.length) return;
  const h = document.createElement("p");
  h.className = "user-title";
  h.textContent = titulo;
  const ul = document.createElement("ul");
  ul.className = "user-list";
  ul.append(...filas);
  panel.append(h, ul);
}

function pintar() {
  // Una persona con varias pestañas cuenta una sola vez
  const activos = new Map();
  conexiones.forEach((c) => {
    const id = c.uid || c.key;
    const previo = activos.get(id);
    // Si una pestaña está en un test y otra en el menú, se muestra el test
    if (!previo || previo.estado === "menu") activos.set(id, c);
  });

  totalEl.textContent = `${activos.size} en línea`;
  const scroll = panel.scrollTop;
  panel.innerHTML = "";
  seccion("En línea", [...activos].map(([id, c]) =>
    fila((c.n || "Sin nombre") + (id === window.__uid ? " (tú)" : ""), SITIOS[c.estado] || "", true)));
  seccion("Última vez en línea", usuarios
    .filter((u) => !activos.has(u.uid) && u.ts > Date.now() + desfase - VIDA_MS)
    .sort((a, b) => b.ts - a.ts)
    .map((u) => fila(u.n, ultimaVez(u.ts), false)));
  panel.scrollTop = scroll;
  box.classList.remove("hidden");
}

// En móvil la lista se abre y se cierra pulsando sobre el contador; pulsar fuera la cierra
box.addEventListener("click", (e) => { if (!panel.contains(e.target)) box.classList.toggle("open"); });
document.addEventListener("click", (e) => { if (!box.contains(e.target)) box.classList.remove("open"); });

try {
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  const db = getDatabase(app);
  const miRef = push(ref(db, "presencia"));
  let estado = window.__estado || "menu";
  let conectado = false;

  const publicar = () => {
    const datos = { estado };
    if (window.__nombre) Object.assign(datos, { n: window.__nombre, uid: window.__uid });
    set(miRef, datos).catch(() => {});
  };

  // Guarda la persona y deja programado que, al salir, se apunte la hora
  const registrar = () => {
    if (!conectado || !window.__nombre) return;
    const yo = ref(db, "usuarios/" + window.__uid);
    const datos = () => ({ n: window.__nombre, ts: serverTimestamp() });
    onDisconnect(yo).set(datos()).then(() => set(yo, datos())).catch(() => {});
  };

  // Cada vez que (re)conecta
  onValue(ref(db, ".info/connected"), (snap) => {
    conectado = snap.val() === true;
    if (!conectado) return;
    onDisconnect(miRef).remove().then(publicar).catch(() => {});
    registrar();
  });

  // script.js avisa cuando cambias de pantalla y nombre.js cuando se escribe el nombre
  window.addEventListener("estado-test", (e) => { estado = e.detail; publicar(); });
  window.addEventListener("nombre-usuario", () => { publicar(); registrar(); });

  // Limpieza: borra de Firebase a quien lleva más de 24 horas sin conectarse
  const limpiar = async () => {
    try {
      const limite = Date.now() + desfase - VIDA_MS;
      const viejos = await get(query(ref(db, "usuarios"), orderByChild("ts"), endAt(limite)));
      viejos.forEach((hijo) => { remove(hijo.ref).catch(() => {}); });
    } catch (e) { /* sin permisos o sin conexión: se ignora */ }
  };
  onValue(ref(db, ".info/serverTimeOffset"), (s) => { desfase = s.val() || 0; limpiar(); });
  setInterval(limpiar, 30 * 60 * 1000); // se repite cada 30 min mientras la web está abierta

  onValue(
    ref(db, "presencia"),
    (snap) => {
      conexiones = [];
      snap.forEach((hijo) => { conexiones.push({ ...hijo.val(), key: hijo.key }); });
      pintar();
    },
    () => box.classList.add("hidden")
  );

  onValue(
    query(ref(db, "usuarios"), orderByChild("ts"), limitToLast(MAX_USUARIOS)),
    (snap) => {
      usuarios = [];
      snap.forEach((hijo) => {
        const u = hijo.val();
        if (u && typeof u.n === "string" && typeof u.ts === "number") usuarios.push({ ...u, uid: hijo.key });
      });
      if (conexiones.length) pintar();
    },
    () => { /* faltan las reglas nuevas: solo se ve quién está en línea */ }
  );

  // Actualiza los "hace X min" aunque nadie entre ni salga
  setInterval(() => { if (conexiones.length) pintar(); }, 30000);
} catch (e) {
  box.classList.add("hidden");
}
