// Nombre de usuario: se pide solo la primera vez y se queda guardado en el navegador.
(function () {
  const NAME_KEY = "test-ia-nombre";
  const UID_KEY = "test-ia-uid"; // identificador aleatorio para reconocer a la misma persona
  const read = (k) => { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } };
  const save = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } };
  const clean = (s) => String(s).replace(/\s+/g, " ").trim().slice(0, 20);

  let uid = read(UID_KEY);
  if (!/^[a-z0-9]{8,40}$/.test(uid)) {
    uid = Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
    save(UID_KEY, uid);
  }
  window.__uid = uid;
  window.__nombre = clean(read(NAME_KEY));
  if (window.__nombre) return; // ya lo puso otro día: no se vuelve a pedir

  const dialog = document.getElementById("nombre-dialog");
  const input = document.getElementById("nombre-input");
  const error = document.getElementById("nombre-error");
  input.value = clean(read("test-ia-chat-nombre")); // si ya usaba un nombre en el chat, se propone

  document.getElementById("nombre-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const n = clean(input.value);
    if (n.length < 2) {
      error.textContent = "Escribe al menos 2 letras.";
      input.focus();
      return;
    }
    window.__nombre = n;
    save(NAME_KEY, n);
    dialog.close();
    window.dispatchEvent(new CustomEvent("nombre-usuario", { detail: n }));
  });

  // No se puede cerrar sin poner un nombre (ni con la tecla Escape)
  dialog.addEventListener("cancel", (e) => e.preventDefault());
  dialog.addEventListener("close", () => { if (!window.__nombre) dialog.showModal(); });
  dialog.showModal();
})();
