/* Panel de reseñas. La contraseña se comprueba en el servidor y no se guarda aquí. */
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  var ESTADOS = [["pendiente", "Pendientes"], ["publicada", "Publicadas"], ["rechazada", "Rechazadas"]];
  var actual = "pendiente", acceso = $("#acceso"), gestion = $("#gestion"), aviso = $("#aviso");

  function crear(tag, clase, texto) {
    var el = document.createElement(tag);
    if (clase) el.className = clase;
    if (texto) el.textContent = texto;
    return el;
  }
  function pedir(ruta, metodo, cuerpo) {
    var op = { method: metodo || "GET" };
    if (cuerpo) { op.headers = { "Content-Type": "application/json" }; op.body = JSON.stringify(cuerpo); }
    return fetch("/api/admin/" + ruta, op).then(function (r) {
      return r.json().catch(function () { throw new Error("El panel no está disponible en esta dirección."); }).then(function (d) {
        if (r.ok) return d;
        if (r.status === 401 && ruta !== "sesion") mostrarAcceso();
        throw new Error(d.error);
      });
    });
  }
  function fallo(e) { aviso.textContent = e.message; }
  function mostrarAcceso() { acceso.hidden = false; gestion.hidden = true; $("#salir").hidden = true; $("#lista").replaceChildren(); }

  function boton(texto, clase, accion) {
    var b = crear("button", "boton " + clase, texto);
    b.type = "button";
    b.addEventListener("click", function () {
      b.disabled = true;
      Promise.resolve(accion()).catch(fallo).then(function () { b.disabled = false; });
    });
    return b;
  }
  function mover(r, estado, mensaje) {
    return pedir("resenas/" + r.id, "PATCH", { estado: estado }).then(function () { return cargar(); }).then(function () { aviso.textContent = mensaje; });
  }
  function tarjeta(r) {
    var art = crear("article", "resena"), pie = crear("footer"), ac = crear("div", "acciones");
    var e = crear("span", "estrellas");
    e.style.setProperty("--n", r.estrellas);
    e.setAttribute("role", "img"); e.setAttribute("aria-label", r.estrellas + " de 5 estrellas");
    art.appendChild(e);
    art.appendChild(crear("p", "resena-texto", r.comentario));
    pie.appendChild(crear("strong", "", r.nombre));
    pie.appendChild(crear("span", "", r.servicio || "Servicio sin indicar"));
    pie.appendChild(crear("time", "", "Recibida: " + new Date(r.creada).toLocaleString("es", { dateStyle: "medium", timeStyle: "short" })));
    art.appendChild(pie);
    if (r.estado !== "publicada") ac.appendChild(boton("Aprobar", "boton-marino", function () { return mover(r, "publicada", "Reseña publicada."); }));
    if (r.estado !== "rechazada") ac.appendChild(boton(r.estado === "publicada" ? "Retirar de la web" : "Rechazar", "boton-linea", function () { return mover(r, "rechazada", "Reseña rechazada. Ya no se muestra en la web."); }));
    ac.appendChild(boton("Eliminar", "boton-linea boton-peligro", function () {
      if (!confirm("¿Eliminar para siempre la reseña de " + r.nombre + "?")) return;
      return pedir("resenas/" + r.id, "DELETE").then(function () { return cargar(); }).then(function () { aviso.textContent = "Reseña eliminada."; });
    }));
    art.appendChild(ac);
    return art;
  }
  function cargar() {
    return pedir("resenas?estado=" + actual).then(function (d) {
      acceso.hidden = true; gestion.hidden = false; $("#salir").hidden = false; aviso.textContent = "";
      $("#estados").replaceChildren.apply($("#estados"), ESTADOS.map(function (x) {
        var b = crear("button", "", x[1] + " (" + d.cuentas[x[0]] + ")");
        b.type = "button"; b.dataset.estado = x[0];
        b.setAttribute("aria-pressed", String(x[0] === actual));
        b.addEventListener("click", function () { actual = x[0]; cargar().catch(fallo); });
        return b;
      }));
      $("#lista").replaceChildren.apply($("#lista"), d.resenas.length ? d.resenas.map(tarjeta) : [crear("p", "", "No hay reseñas en este apartado.")]);
    });
  }

  acceso.addEventListener("submit", function (e) {
    e.preventDefault();
    var campo = $("#clave");
    pedir("sesion", "POST", { clave: campo.value }).then(function () { campo.value = ""; return cargar(); }).catch(fallo);
  });
  $("#salir").addEventListener("click", function () {
    pedir("sesion", "DELETE").then(function () { mostrarAcceso(); aviso.textContent = "Sesión cerrada."; }).catch(fallo);
  });
  pedir("sesion").then(function (d) { return d.activa ? cargar() : mostrarAcceso(); }).catch(fallo);
})();
