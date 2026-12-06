// Ranking (Firebase Realtime Database): lista de mejor a peor según la probabilidad de aprobar.
// Cada persona guarda en "ranking" solo su nombre de usuario, su porcentaje y la hora. Lo puede ver todo el mundo.
import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getDatabase, ref, set, onValue, query, orderByChild, limitToLast, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyAF1vUEsuYQzJ7GKepZMw12mAuzkFq2yhA",
  authDomain: "test-ia-3c85d.firebaseapp.com",
  databaseURL: "https://test-ia-3c85d-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "test-ia-3c85d",
  storageBucket: "test-ia-3c85d.firebasestorage.app",
  messagingSenderId: "736647472975",
  appId: "1:736647472975:web:669700a0399aa54b6ac73a"
};

const $ = (id) => document.getElementById(id);
const fab = $("rk-fab");
const panel = $("rk-panel");
const list = $("rk-list");
const MAX_RANKING = 20;
const MEDALLAS = ["🥇", "🥈", "🥉"];

function toggle(force) {
  const abrir = typeof force === "boolean" ? force : panel.classList.contains("hidden");
  panel.classList.toggle("hidden", !abrir);
  if (abrir) list.scrollTop = 0;
}
fab.addEventListener("click", () => toggle());
$("rk-close").addEventListener("click", () => toggle(false));

// Solo se muestra en el menú de inicio (script.js avisa al cambiar de pantalla)
function ajustarPantalla(estado) {
  const fuera = estado !== "menu";
  fab.classList.toggle("away", fuera);
  panel.classList.toggle("away", fuera);
  const online = $("online");
  if (online) online.classList.toggle("away", fuera);
}
window.addEventListener("estado-test", (e) => ajustarPantalla(e.detail));
ajustarPantalla(window.__estado || "menu");

function pintar(filas) {
  list.innerHTML = "";
  if (!filas.length) {
    const vacio = document.createElement("p");
    vacio.className = "muted";
    vacio.textContent = "Todavía no hay nadie. Haz un test para entrar en el ranking.";
    list.appendChild(vacio);
    return;
  }
  const ol = document.createElement("ol");
  ol.className = "rk-list";
  filas.forEach((f, i) => {
    const li = document.createElement("li");
    li.className = "rk-row" + (f.uid === window.__uid ? " mine" : "");
    const pos = document.createElement("span");
    pos.className = "rk-pos";
    pos.textContent = MEDALLAS[i] || `${i + 1}.`;
    const nombre = document.createElement("span");
    nombre.className = "rk-name";
    nombre.textContent = f.n + (f.uid === window.__uid ? " (tú)" : ""); // textContent: nunca se interpreta como HTML
    const pct = document.createElement("span");
    pct.className = "rk-pct";
    pct.textContent = `${f.p}%`;
    li.append(pos, nombre, pct);
    ol.appendChild(li);
  });
  list.appendChild(ol);
}

try {
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  const db = getDatabase(app);

  // Publica mi porcentaje cuando hay nombre y he hecho algún test
  let ultimo = "";
  const publicar = () => {
    const p = window.__prob;
    if (typeof p !== "number" || !window.__nombre || !window.__uid) return;
    const clave = window.__nombre + "|" + p;
    if (clave === ultimo) return;
    ultimo = clave;
    set(ref(db, "ranking/" + window.__uid), { n: window.__nombre, p, ts: serverTimestamp() }).catch(() => { ultimo = ""; });
  };
  window.addEventListener("probabilidad", publicar);
  window.addEventListener("nombre-usuario", publicar);
  publicar();

  onValue(
    query(ref(db, "ranking"), orderByChild("p"), limitToLast(MAX_RANKING)),
    (snap) => {
      const filas = [];
      snap.forEach((hijo) => {
        const r = hijo.val();
        if (r && typeof r.n === "string" && typeof r.p === "number") filas.push({ ...r, uid: hijo.key });
      });
      // De mejor a peor; a igualdad, quien llegó antes
      filas.sort((a, b) => b.p - a.p || (a.ts || 0) - (b.ts || 0));
      pintar(filas);
    },
    () => { list.textContent = "No se puede cargar el ranking ahora mismo."; }
  );
  fab.classList.remove("hidden");
} catch (e) {
  fab.classList.add("hidden");
}
