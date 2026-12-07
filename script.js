(function () {
  const $ = (id) => document.getElementById(id);
  const LETTERS = ["A", "B", "C", "D", "E", "F"];
  const MODES = {
    teoria: { name: "Test teórico", badge: "📘 Test teórico", unit: "preguntas", hint: "Atajos: A–D o 1–4 para responder · Enter para continuar" },
    nlp: { name: "Ejercicio 1: NLP y bibliotecas", badge: "💬 NLP y bibliotecas", unit: "situaciones", hint: "Elige el concepto y la biblioteca · Atajos: A–F o 1–6 · Enter para continuar" },
    regre: { name: "Ejercicio 2: tipo de regresión", badge: "📈 Tipo de regresión", unit: "casos", hint: "Atajos: A–D o 1–4 para responder · Enter para continuar" },
    examen: { name: "Simulación de examen", badge: "🎓 Examen", unit: "preguntas", hint: "Examen: 20 de teoría y 8 de práctica (4 de NLP y 4 de regresión) · Atajos: A–F o 1–6 · Enter para continuar" }
  };
  // Tests normales (el examen no tiene tarjeta propia ni cuenta para la probabilidad)
  const TESTS = Object.keys(MODES).filter((k) => k !== "examen");
  // Cuántas preguntas aleatorias de cada parte entran en el examen
  const EXAMEN = { teoria: 20, nlp: 4, regre: 4 };
  const PROB_EXAMEN = 80; // % de probabilidad a partir del cual se desbloquea el examen

  // Tipo por defecto, numeración y partes (cada pregunta tiene una o varias respuestas que elegir)
  let numTeoria = 0;
  QUESTIONS.forEach((item) => {
    item.t = item.t || "teoria";
    if (item.t === "teoria") item.n = ++numTeoria;
    item.partes = item.partes || [{ o: item.o, a: item.a }];
  });

  const screens = { start: $("start"), practica: $("practica"), quiz: $("quiz"), result: $("result") };
  let mode = "teoria";
  let retrying = false;   // true cuando se repasan solo los fallos
  let order = [];         // índices de preguntas en el orden actual
  let current = 0;
  let answered = false;
  let picks = [];         // opciones marcadas en la pregunta actual
  let givenAnswers = {};  // índice de pregunta -> opciones elegidas (una por parte)

  // ---------- Utilidades ----------
  function show(name) {
    Object.entries(screens).forEach(([k, el]) => el.classList.toggle("hidden", k !== name));
    window.scrollTo({ top: 0 });
    // Avisa al contador de personas en línea de dónde está esta persona
    const estado = name === "quiz" ? (mode === "examen" ? "teoria" : mode) : "menu";
    $("prob").classList.toggle("away", estado !== "menu");
    window.__estado = estado;
    window.dispatchEvent(new CustomEvent("estado-test", { detail: estado }));
  }

  function shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  const letterOf = (i) => LETTERS[i];
  // Solo cuenta como acierto si todas las partes están bien
  const isOk = (qi) => !!givenAnswers[qi] && QUESTIONS[qi].partes.every((p, n) => givenAnswers[qi][n] === p.a);
  const totalOk = () => order.filter(isOk).length;
  const indicesOf = (t) => QUESTIONS.map((_, i) => i).filter((i) => QUESTIONS[i].t === t);

  // Mejor nota guardada (si el navegador lo permite)
  const KEY = "test-ia2-mejor-";
  function getBest(t) {
    try { return JSON.parse(localStorage.getItem(KEY + t)); } catch (e) { return null; }
  }
  function saveBest(t, ok, total) {
    try {
      const prev = getBest(t);
      const pct = ok / total;
      if (!prev || pct > prev.ok / prev.total) {
        localStorage.setItem(KEY + t, JSON.stringify({ ok, total }));
        return true;
      }
    } catch (e) { /* sin almacenamiento */ }
    return false;
  }

  // ---------- Probabilidad de aprobar ----------
  // Se guardan los últimos intentos completos de cada test (no los repasos de fallos).
  // Estimación: media ponderada (los intentos recientes pesan más) y curva logística
  // centrada en el 50 % (nota mínima de aprobado). Es solo orientativa.
  const HIST_KEY = "test-ia2-hist-";
  const HIST_MAX = 5;
  const NOTA_APROBADO = 0.5;
  function getHist(t) {
    try {
      const h = JSON.parse(localStorage.getItem(HIST_KEY + t));
      return Array.isArray(h) ? h.filter((x) => typeof x === "number") : [];
    } catch (e) { return []; }
  }
  function saveHist(t, frac) {
    try {
      const h = getHist(t);
      h.push(frac);
      localStorage.setItem(HIST_KEY + t, JSON.stringify(h.slice(-HIST_MAX)));
    } catch (e) { /* sin almacenamiento */ }
  }
  function scoreOf(t) {
    const h = getHist(t);
    if (!h.length) return null;
    let sum = 0, w = 0;
    h.forEach((v, i) => { const p = i + 1; sum += v * p; w += p; });
    return sum / w;
  }
  function probabilidad() {
    const scores = TESTS.map(scoreOf).filter((s) => s !== null);
    if (!scores.length) return null;
    const media = scores.reduce((a, b) => a + b, 0) / scores.length;
    const p = 1 / (1 + Math.exp(-10 * (media - NOTA_APROBADO)));
    return Math.round(p * 100);
  }
  function paintProb() {
    const p = probabilidad();
    const box = $("prob");
    const ready = p !== null && p >= PROB_EXAMEN;
    box.classList.toggle("ready", ready);
    box.setAttribute("role", ready ? "button" : "status");
    if (ready) box.setAttribute("tabindex", "0"); else box.removeAttribute("tabindex");
    box.querySelector(".prob-label").textContent = ready ? "🎓 ¿Te crees preparado para el examen?" : "🎯 Aprobar";
    $("prob-val").textContent = p === null ? "Haz un test" : ready ? `${p}% · Hacer examen →` : `${p}%`;
    window.__prob = p;
    window.dispatchEvent(new CustomEvent("probabilidad", { detail: p }));
    box.style.setProperty("--prob-color", p === null ? "var(--muted)" : p >= 70 ? "var(--ok)" : p >= 40 ? "var(--primary)" : "var(--bad)");
    box.title = p === null
      ? "Haz algún test para calcular tu probabilidad de aprobar"
      : ready
        ? "Pulsa para hacer la simulación de examen"
        : "Probabilidad estimada de aprobar, según tus últimos intentos en los tests";
  }

  const esPractica = (t) => t === "nlp" || t === "regre";
  // Vuelve al menú que corresponde: las prácticas regresan al submenú de ejercicios
  function backToMenu() {
    refreshMenu();
    show(esPractica(mode) ? "practica" : "start");
  }

  function refreshMenu() {
    paintProb();
    $("count-practica").textContent = "2 ejercicios · " + (indicesOf("nlp").length + indicesOf("regre").length) + " preguntas";
    TESTS.forEach((t) => {
      const n = indicesOf(t).length;
      $("count-" + t).textContent = `${n} ${MODES[t].unit}`;
      const best = getBest(t);
      $("best-" + t).textContent = best ? `🏅 Mejor: ${best.ok}/${best.total}` : "";
    });
  }

  // ---------- Test ----------
  function startQuiz(t, indices, isRetry, keepOrder) {
    mode = t;
    retrying = !!isRetry;
    order = indices.slice();
    if ($("shuffle").checked && !keepOrder) shuffleArray(order);
    current = 0;
    givenAnswers = {};
    $("mode-name").textContent = retrying ? `${MODES[t].name} · Repaso de fallos` : MODES[t].name;
    $("hint").textContent = MODES[t].hint;
    show("quiz");
    renderQuestion();
  }

  // Simulación de examen: preguntas aleatorias de teoría y de cada práctica (teoría primero, luego práctica)
  function startExam() {
    const pick = (t, n) => shuffleArray(indicesOf(t)).slice(0, n);
    const indices = [...pick("teoria", EXAMEN.teoria), ...pick("nlp", EXAMEN.nlp), ...pick("regre", EXAMEN.regre)];
    startQuiz("examen", indices, false, true);
  }

  function renderQuestion() {
    answered = false;
    const item = QUESTIONS[order[current]];
    $("counter").textContent = `Pregunta ${current + 1} de ${order.length}`;
    $("score-live").textContent = `Aciertos: ${totalOk()}`;
    $("bar-fill").style.width = `${(current / order.length) * 100}%`;
    $("badge").textContent = MODES[item.t].badge;
    $("question").textContent = item.t === "teoria" ? item.q : `${item.n}) ${item.q}`;
    // En las preguntas con varias partes (concepto + biblioteca) la pregunta se queda fija arriba al bajar
    $("question").classList.toggle("sticky-q", item.partes.length > 1);
    $("feedback").textContent = "";
    $("feedback").className = "feedback";
    $("just").classList.add("hidden");
    $("just").textContent = "";
    $("btn-next").classList.add("hidden");
    $("btn-next").textContent = current === order.length - 1 ? "Ver resultado" : "Siguiente →";

    picks = item.partes.map(() => null);
    const box = $("options");
    box.innerHTML = "";
    item.partes.forEach((parte, n) => {
      const group = document.createElement("div");
      group.className = "options group";
      // Las partes con título (concepto y biblioteca) van en un desplegable
      let list = group;
      if (parte.titulo) {
        group.classList.add("drop");
        const head = document.createElement("button");
        head.type = "button";
        head.className = "drop-head";
        head.innerHTML = '<span class="drop-info"><span class="drop-title"></span><span class="drop-value">Pulsa para elegir</span></span><span class="drop-arrow" aria-hidden="true">▾</span>';
        head.querySelector(".drop-title").textContent = parte.titulo;
        head.setAttribute("aria-expanded", "false");
        head.addEventListener("click", () => setOpen(group, !group.classList.contains("open")));
        list = document.createElement("div");
        list.className = "options drop-list hidden";
        group.append(head, list);
      }
      parte.o.forEach((text, i) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "option";
        btn.innerHTML = '<span class="letter"></span><span class="txt"></span>';
        btn.querySelector(".letter").textContent = letterOf(i);
        btn.querySelector(".txt").textContent = text;
        btn.addEventListener("click", () => choose(n, i));
        list.appendChild(btn);
      });
      box.appendChild(group);
    });
  }

  // Abre o cierra un desplegable. Antes de responder solo queda uno abierto.
  function setOpen(group, open) {
    if (open && !answered) {
      $("options").querySelectorAll(".drop.open").forEach((g) => { if (g !== group) setOpen(g, false); });
    }
    group.classList.toggle("open", open);
    group.querySelector(".drop-list").classList.toggle("hidden", !open);
    group.querySelector(".drop-head").setAttribute("aria-expanded", String(open));
  }

  // Marca la opción i de la parte n. Se corrige cuando todas las partes tienen respuesta.
  function choose(n, i) {
    if (answered) return;
    picks[n] = i;
    const groups = $("options").querySelectorAll(".group");
    groups[n].querySelectorAll(".option").forEach((b, idx) => b.classList.toggle("selected", idx === i));
    if (groups[n].classList.contains("drop")) {
      groups[n].classList.add("chosen");
      groups[n].querySelector(".drop-value").textContent = QUESTIONS[order[current]].partes[n].o[i];
      setOpen(groups[n], false);
    }
    if (picks.every((p) => p !== null)) correct();
  }

  function correct() {
    answered = true;
    const qIndex = order[current];
    const item = QUESTIONS[qIndex];
    givenAnswers[qIndex] = picks.slice();

    $("options").querySelectorAll(".group").forEach((group, n) => {
      const a = item.partes[n].a;
      group.querySelectorAll(".option").forEach((b, idx) => {
        b.disabled = true;
        b.classList.remove("selected");
        if (idx === a) b.classList.add("correct");
        else if (idx === picks[n]) b.classList.add("wrong");
        else b.classList.add("dim");
      });
      // El desplegable se pone verde o rojo; si está mal, se abre para ver la correcta
      if (group.classList.contains("drop")) {
        const fine = picks[n] === a;
        group.classList.add(fine ? "correct" : "wrong");
        setOpen(group, !fine);
      }
    });

    const ok = isOk(qIndex);
    const fb = $("feedback");
    if (ok) {
      fb.textContent = "✅ ¡Correcto!";
      fb.classList.add("ok");
    } else {
      const buena = item.partes.map((p) => (p.titulo ? p.o[p.a] : letterOf(p.a))).join(" + ");
      fb.textContent = `❌ Incorrecto. La respuesta correcta es ${buena}.`;
      fb.classList.add("bad");
    }

    // La justificación solo aparece DESPUÉS de responder.
    // En las prácticas se muestra siempre; en el test teórico, solo si se falla.
    if (item.j && (item.t !== "teoria" || !ok)) {
      $("just").textContent = "💡 " + item.j;
      $("just").classList.remove("hidden");
    }

    $("score-live").textContent = `Aciertos: ${totalOk()}`;
    $("btn-next").classList.remove("hidden");
    $("btn-next").focus();
  }

  function next() {
    if (!answered) return;
    if (current < order.length - 1) {
      current++;
      renderQuestion();
    } else {
      showResult();
    }
  }

  // ---------- Resultados ----------
  function showResult() {
    $("bar-fill").style.width = "100%";
    const total = order.length;
    const ok = totalOk();
    const pct = Math.round((ok / total) * 100);

    $("result-mode").textContent = retrying ? `${MODES[mode].name} · Repaso de fallos` : MODES[mode].name;
    $("ring").style.setProperty("--pct", pct);
    $("ring").style.setProperty("--ring-color", pct >= 80 ? "var(--ok)" : pct >= 50 ? "var(--primary)" : "var(--bad)");
    $("ring-pct").textContent = `${pct}%`;
    $("ring-num").textContent = `${ok} / ${total}`;

    let msg;
    if (pct === 100) msg = "🏆 ¡Perfecto! Has acertado todas.";
    else if (pct >= 80) msg = "🎉 ¡Muy bien! Dominas el tema.";
    else if (pct >= 50) msg = "👍 Aprobado. Repasa los fallos para mejorar.";
    else msg = "📚 Toca repasar un poco. ¡Tú puedes!";
    $("final-msg").textContent = msg;

    // Solo se guarda la mejor nota en intentos completos (no en repasos de fallos)
    const bestMsg = $("best-msg");
    bestMsg.textContent = "";
    $("btn-restart").textContent = mode === "examen" ? "Nuevo examen" : "Repetir este test";
    if (mode === "examen" && !retrying) {
      bestMsg.textContent = `Nota: ${((ok / total) * 10).toFixed(1)} / 10 · ${pct >= 50 ? "Aprobado ✅" : "Suspenso ❌"}`;
    } else if (!retrying) {
      saveHist(mode, ok / total);
      const isNew = saveBest(mode, ok, total);
      if (isNew && pct > 0) bestMsg.textContent = "⭐ ¡Nuevo récord personal!";
      refreshMenu();
    }

    // Revisión de fallos
    const review = $("review");
    review.innerHTML = "";
    const wrongList = order.filter((qi) => !isOk(qi));
    $("btn-retry-wrong").classList.toggle("hidden", wrongList.length === 0);

    if (wrongList.length) {
      const h = document.createElement("h3");
      h.textContent = `Revisión de fallos (${wrongList.length})`;
      review.appendChild(h);

      wrongList.forEach((qi) => {
        const item = QUESTIONS[qi];
        const chosen = givenAnswers[qi];
        const div = document.createElement("div");
        div.className = "review-item";

        const q = document.createElement("p");
        const strong = document.createElement("strong");
        strong.textContent = `${item.n}${item.t === "nlp" ? ")" : "."} ${item.q}`;
        q.appendChild(strong);

        div.appendChild(q);
        item.partes.forEach((p, n) => {
          const titulo = p.titulo ? `${p.titulo} · ` : "";
          const fine = chosen[n] === p.a;
          if (!fine) {
            const mine = document.createElement("p");
            mine.className = "your";
            mine.textContent = `${titulo}Tu respuesta: ${letterOf(chosen[n])}) ${p.o[chosen[n]]}`;
            div.appendChild(mine);
          }
          const right = document.createElement("p");
          right.className = "right";
          right.textContent = `${titulo}Correcta: ${letterOf(p.a)}) ${p.o[p.a]}`;
          div.appendChild(right);
        });
        if (item.j) {
          const j = document.createElement("p");
          j.className = "muted";
          j.textContent = "💡 " + item.j;
          div.appendChild(j);
        }
        review.appendChild(div);
      });
    } else {
      const p = document.createElement("div");
      p.className = "perfect";
      p.textContent = "✨ Sin fallos. ¡Nada que repasar!";
      review.appendChild(p);
    }

    show("result");
  }

  // ---------- Eventos ----------
  document.querySelectorAll(".mode-card[data-mode]").forEach((card) => {
    card.addEventListener("click", () => {
      const t = card.dataset.mode;
      startQuiz(t, indicesOf(t), false);
    });
  });
  $("btn-next").addEventListener("click", next);
  // Con 80 % o más, el recuadro de la probabilidad lanza la simulación de examen
  const probBox = $("prob");
  const lanzaExamen = () => { if (probabilidad() >= PROB_EXAMEN) startExam(); };
  probBox.addEventListener("click", lanzaExamen);
  probBox.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); lanzaExamen(); }
  });
  $("btn-exit").addEventListener("click", backToMenu);
  $("btn-menu").addEventListener("click", backToMenu);
  document.querySelectorAll("[data-open]").forEach((card) => {
    card.addEventListener("click", () => show(card.dataset.open));
  });
  $("btn-back-practica").addEventListener("click", () => show("start"));
  // Las dos casillas de "mezclar" van sincronizadas
  $("shuffle").addEventListener("change", () => { $("shuffle2").checked = $("shuffle").checked; });
  $("shuffle2").addEventListener("change", () => { $("shuffle").checked = $("shuffle2").checked; });
  $("btn-restart").addEventListener("click", () => {
    if (mode === "examen") startExam();
    else startQuiz(mode, indicesOf(mode), false);
  });
  $("btn-retry-wrong").addEventListener("click", () => {
    startQuiz(mode, order.filter((qi) => !isOk(qi)), true);
  });

  // Atajos de teclado
  document.addEventListener("keydown", (e) => {
    if (screens.quiz.classList.contains("hidden")) return;
    const k = e.key.toLowerCase();
    if (k === "enter") {
      if (answered) { e.preventDefault(); next(); }
      return;
    }
    if (answered) return;
    const item = QUESTIONS[order[current]];
    const keys = ["a", "b", "c", "d", "e", "f"];
    let idx = keys.indexOf(k);
    if (idx === -1 && /^[1-6]$/.test(k)) idx = Number(k) - 1;
    const n = picks.indexOf(null); // primera parte sin responder
    if (n !== -1 && idx >= 0 && idx < item.partes[n].o.length) choose(n, idx);
  });

  // ---------- Tema claro / oscuro ----------
  const THEME_KEY = "test-ia-tema";
  const root = document.documentElement;
  const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
  const currentTheme = () => root.getAttribute("data-theme") || (darkQuery.matches ? "dark" : "light");

  function paintThemeButton() {
    // Muestra el icono del tema al que se cambiará al pulsar
    $("theme-toggle").textContent = currentTheme() === "dark" ? "☀️" : "🌙";
  }

  $("theme-toggle").addEventListener("click", () => {
    const next = currentTheme() === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* sin almacenamiento */ }
    paintThemeButton();
  });
  paintThemeButton();

  refreshMenu();
})();
