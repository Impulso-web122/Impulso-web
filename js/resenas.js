/* ============================================================
   RESEÑAS — muestra las opiniones publicadas y envía las nuevas.
   Los datos vienen de /api/resenas (functions/api/[[ruta]].js).
   Las reseñas nuevas no aparecen hasta aprobarlas en /admin/.
   ============================================================ */
(function () {
  "use strict";
  var API = "/api/resenas";
  var $ = function (s) { return document.querySelector(s); };
  var lista = $("#lista-resenas"), resumen = $("#resumen-resenas"), estado = $("#estado-resenas");
  var orden = $("#orden-resenas"), mas = $("#mas-resenas"), dejar = $("#dejar-resena");
  var ventana = $("#ventana-resena"), form = $("#form-resena"), gracias = $("#gracias-resena");
  var ordenActual = "recientes", cargadas = 0, turno = 0;

  function crear(tag, clase, texto) {
    var el = document.createElement(tag);
    if (clase) el.className = clase;
    if (texto) el.textContent = texto;
    return el;
  }
  function estrellas(n) {
    var e = crear("span", "estrellas");
    e.style.setProperty("--n", n);
    e.setAttribute("role", "img");
    e.setAttribute("aria-label", n.toLocaleString("es") + " de 5 estrellas");
    return e;
  }
  function avisar(texto) { estado.textContent = texto; estado.hidden = !texto; }

  function tarjeta(r) {
    var art = crear("article", "resena"), pie = crear("footer");
    art.appendChild(estrellas(r.estrellas));
    art.appendChild(crear("p", "resena-texto", r.comentario));
    pie.appendChild(crear("strong", "", r.nombre));
    if (r.servicio) pie.appendChild(crear("span", "", r.servicio));
    var f = new Date(r.fecha), t = crear("time", "", f.toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric" }));
    t.dateTime = f.toISOString().slice(0, 10);
    pie.appendChild(t);
    art.appendChild(pie);
    return art;
  }

  function cargar(desde) {
    var este = ++turno;
    mas.disabled = true;
    return fetch(API + "?orden=" + ordenActual + "&desde=" + desde).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (d) {
      if (este !== turno) return;
      if (!desde) { lista.replaceChildren(); cargadas = 0; }
      d.resenas.forEach(function (r) { lista.appendChild(tarjeta(r)); });
      cargadas += d.resenas.length;
      dejar.hidden = false;
      resumen.hidden = !d.total;
      orden.hidden = d.total < 4;
      mas.hidden = !d.hayMas;
      if (d.total) {
        $("#promedio").textContent = d.promedio.toLocaleString("es", { minimumFractionDigits: 1 });
        $("#promedio-estrellas").replaceChildren(estrellas(d.promedio));
        $("#total-resenas").textContent = d.total === 1 ? "1 reseña" : d.total + " reseñas";
      }
      avisar(d.total ? "" : "Sé uno de los primeros en compartir tu experiencia con CREA DIGITAL.");
    }).catch(function () {
      if (este === turno) avisar(cargadas ? "No pudimos cargar más opiniones. Inténtalo de nuevo." : "Las opiniones no están disponibles en este momento.");
    }).then(function () { mas.disabled = false; });
  }

  orden.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    ordenActual = b.dataset.orden;
    Array.prototype.forEach.call(orden.querySelectorAll("button"), function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    cargar(0);
  });
  mas.addEventListener("click", function () { cargar(cargadas); });

  /* ---------- Formulario ---------- */
  function error(campo, mensaje) {
    $("#error-resena-" + campo).textContent = mensaje || "";
    var c = form.elements[campo];
    if (c && c.setAttribute) c.setAttribute("aria-invalid", String(!!mensaje));
  }
  function errores(campos) {
    ["estrellas", "nombre", "comentario", "servicio"].forEach(function (c) { error(c, campos[c]); });
    var primero = ["estrellas", "nombre", "comentario", "servicio"].filter(function (c) { return campos[c]; })[0];
    if (primero) (primero === "estrellas" ? form.querySelector("[name=estrellas]") : form.elements[primero]).focus();
    return !!primero;
  }
  function contar() { $("#cuenta-comentario").textContent = form.elements.comentario.value.length + " de 600"; }

  dejar.addEventListener("click", function () {
    form.hidden = false; gracias.hidden = true;
    ventana.showModal();
  });
  ventana.addEventListener("click", function (e) {
    if (e.target.closest("[data-cerrar]")) ventana.close();
  });
  form.addEventListener("input", function (e) {
    if (e.target.name !== "web") error(e.target.name, "");
    if (e.target.name === "estrellas") $("#valor-estrellas").textContent = e.target.value + " de 5";
    contar();
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var c = form.elements, enviar = $("#enviar-resena"), general = $("#error-resena-general");
    var datos = {
      nombre: c.nombre.value.trim(), estrellas: Number(c.estrellas.value) || 0,
      comentario: c.comentario.value.trim(), servicio: c.servicio.value, web: c.web.value
    };
    general.textContent = "";
    if (errores({
      estrellas: datos.estrellas ? "" : "Elige de 1 a 5 estrellas.",
      nombre: datos.nombre ? "" : "Escribe el nombre que quieres mostrar.",
      comentario: datos.comentario ? "" : "Cuéntanos cómo fue tu experiencia."
    })) return;

    enviar.disabled = true; enviar.textContent = "Enviando…";
    fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(datos) })
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (r) {
        if (!r.ok) {
          if (!errores(r.d.campos || {})) general.textContent = r.d.error;
          return;
        }
        form.reset(); contar(); $("#valor-estrellas").textContent = "";
        form.hidden = true; gracias.hidden = false; gracias.focus();
      })
      .catch(function () { general.textContent = "No pudimos enviar tu reseña. Comprueba tu conexión e inténtalo de nuevo."; })
      .then(function () { enviar.disabled = false; enviar.textContent = "Enviar reseña"; });
  });

  cargar(0);
})();
