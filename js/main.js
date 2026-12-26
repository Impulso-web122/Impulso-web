(function () {
  "use strict";
  var config = window.CREA_CONFIG || {};
  var marca = config.nombre || "CREA DIGITAL";
  var numero = String(config.whatsapp || "").replace(/\D/g, "");
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function crear(tag, clase, texto) {
    var el = document.createElement(tag);
    if (clase) el.className = clase;
    if (texto) el.textContent = texto;
    return el;
  }
  function enlaceWhatsApp(texto) {
    return "https://wa.me/" + numero + "?text=" + encodeURIComponent(texto);
  }

  /* ---------- Menú móvil ---------- */
  var botonMenu = $("#boton-menu"), menu = $("#menu");
  function alternarMenu(abierto) {
    menu.classList.toggle("abierto", abierto);
    botonMenu.setAttribute("aria-expanded", String(abierto));
    botonMenu.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
  }
  botonMenu.addEventListener("click", function () {
    alternarMenu(botonMenu.getAttribute("aria-expanded") !== "true");
  });
  menu.addEventListener("click", function (e) { if (e.target.closest("a")) alternarMenu(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && menu.classList.contains("abierto")) { alternarMenu(false); botonMenu.focus(); }
  });

  /* ---------- Identidad: textos marcados con data-marca ---------- */
  $$("[data-marca]").forEach(function (el) {
    if (config[el.dataset.marca]) el.textContent = config[el.dataset.marca];
  });
  if (config.dominio && !$("link[rel=canonical]")) {
    var canonica = crear("link");
    canonica.rel = "canonical";
    canonica.href = "https://" + config.dominio.replace(/^https?:\/\/|\/+$/g, "") + "/";
    document.head.appendChild(canonica);
  }

  /* ---------- Datos de contacto ---------- */
  var botonWa = $("#boton-whatsapp");
  if (numero) {
    botonWa.href = enlaceWhatsApp("Hola, " + marca + ". Quiero información sobre sus servicios.");
    botonWa.target = "_blank";
    botonWa.rel = "noopener";
    botonWa.hidden = false;
  } else {
    $("#whatsapp-pendiente").hidden = false;
  }
  if (config.correo) {
    var correo = $("#enlace-correo");
    correo.href = "mailto:" + config.correo;
    correo.textContent = config.correo;
    correo.hidden = false;
  }
  (config.redes || []).forEach(function (red) {
    var a = crear("a", "", red.nombre);
    a.href = red.url; a.target = "_blank"; a.rel = "noopener";
    $("#redes").appendChild(a);
  });

  /* ---------- Botones "Solicitar": eligen el servicio en el formulario ---------- */
  var formulario = $("#formulario");
  document.addEventListener("click", function (e) {
    var boton = e.target.closest("[data-servicio]");
    if (!boton) return;
    formulario.hidden = false;
    $("#confirmacion").hidden = true;
    formulario.elements.servicio.value = boton.dataset.servicio;
    mostrarError(formulario.elements.servicio, "");
  });

  /* ---------- Portafolio (tipo "real") y demostraciones (tipo "demo") ---------- */
  var nombres = { web: "Páginas web", herramientas: "Herramientas", aplicaciones: "Aplicaciones", chatbots: "Chatbots" };
  var todos = window.CREA_PROYECTOS || [];
  var proyectos = todos.filter(function (p) { return p.tipo === "real"; });
  var galeria = $("#galeria"), filtros = $("#filtros");

  function tarjetaProyecto(p) {
    var art = crear("article", "proyecto");
    var media = crear("div", "proyecto-media");
    if (p.video) {
      var v = crear("video");
      v.src = p.video; v.controls = true; v.preload = "none"; v.playsInline = true;
      if (p.imagen) v.poster = p.imagen;
      v.setAttribute("aria-label", p.alt || p.titulo);
      media.appendChild(v);
    } else {
      var img = crear("img");
      img.src = p.imagen; img.alt = p.alt || p.titulo;
      img.width = 1200; img.height = 750; img.loading = "lazy";
      media.appendChild(img);
    }
    art.appendChild(media);
    var datos = crear("p", "proyecto-datos");
    datos.appendChild(crear("span", "sello sello-" + (p.tipo === "real" ? "real" : "demo"), p.tipo === "real" ? "Proyecto real" : "Demostración"));
    datos.appendChild(crear("span", "", nombres[p.categoria] || p.categoria));
    art.appendChild(datos);
    art.appendChild(crear("h3", "", p.titulo));
    art.appendChild(crear("p", "", p.descripcion));
    if (p.enlace) {
      var a = crear("a", p.tipo === "real" ? "enlace" : "boton boton-marino", p.tipo === "real" ? "Visitar proyecto" : "Probar ejemplo");
      a.href = p.enlace;
      a.setAttribute("aria-label", a.textContent + ": " + p.titulo);
      if (/^https?:/.test(p.enlace)) { a.target = "_blank"; a.rel = "noopener"; }
      art.appendChild(a);
    }
    return art;
  }
  function pintar(categoria) {
    galeria.replaceChildren.apply(galeria, proyectos.filter(function (p) {
      return categoria === "todos" || p.categoria === categoria;
    }).map(tarjetaProyecto));
    $$("button", filtros).forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.categoria === categoria)); });
  }
  ["todos"].concat(Object.keys(nombres).filter(function (c) {
    return proyectos.some(function (p) { return p.categoria === c; });
  })).forEach(function (c) {
    var b = crear("button", "", c === "todos" ? "Todos" : nombres[c]);
    b.type = "button"; b.dataset.categoria = c;
    b.addEventListener("click", function () { pintar(c); });
    filtros.appendChild(b);
  });
  filtros.hidden = proyectos.length < 4;   // con pocos proyectos, filtrar no aporta nada
  pintar("todos");
  $("#galeria-demos").replaceChildren.apply($("#galeria-demos"), todos.filter(function (p) { return p.tipo === "demo"; }).map(tarjetaProyecto));

  /* ---------- Marca en el menú la sección que se está viendo ---------- */
  var enlaces = $$("a", menu);
  var secciones = enlaces.map(function (a) { return $(a.getAttribute("href")); });
  function marcarSeccion() {
    var y = innerHeight * .35, actual = 0;
    secciones.forEach(function (s, i) { if (s.getBoundingClientRect().top <= y) actual = i; });
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) actual = enlaces.length - 1;
    enlaces.forEach(function (a, i) { if (i === actual) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
  }
  var pendiente = false;
  addEventListener("scroll", function () {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(function () { pendiente = false; marcarSeccion(); });
  }, { passive: true });
  marcarSeccion();

  /* ---------- Formulario ---------- */
  function mostrarError(campo, mensaje) {
    var aviso = $("#error-" + campo.name);
    aviso.textContent = mensaje;
    campo.setAttribute("aria-invalid", String(!!mensaje));
  }
  var reglas = {
    nombre: "Escribe tu nombre.",
    servicio: "Elige un servicio o la opción «No estoy seguro».",
    descripcion: "Cuéntanos brevemente qué necesitas."
  };
  Object.keys(reglas).forEach(function (n) {
    formulario.elements[n].addEventListener("input", function () { mostrarError(this, ""); });
  });

  formulario.addEventListener("submit", function (e) {
    e.preventDefault();
    var c = formulario.elements, primero = null;
    Object.keys(reglas).forEach(function (n) {
      var falta = !c[n].value.trim();
      mostrarError(c[n], falta ? reglas[n] : "");
      if (falta && !primero) primero = c[n];
    });
    if (primero) { primero.focus(); return; }

    var presupuesto = c.presupuesto.value.trim();
    var mensaje = [
      "Hola, " + marca + ". Quiero solicitar un presupuesto.",
      "",
      "Nombre: " + c.nombre.value.trim(),
      "Servicio: " + c.servicio.value,
      "Proyecto: " + c.descripcion.value.trim(),
      "Presupuesto aproximado: " + (presupuesto ? presupuesto + " USDT" : "por definir")
    ].join("\n");

    var abrir = $("#abrir-whatsapp");
    $("#mensaje-listo").textContent = mensaje;
    abrir.hidden = !numero;
    if (numero) {
      abrir.href = enlaceWhatsApp(mensaje);
      window.open(abrir.href, "_blank", "noopener");
      $("#confirmacion-texto").textContent = "Abrimos WhatsApp con tu mensaje preparado. Pulsa enviar allí para que nos llegue.";
    } else {
      $("#confirmacion-texto").textContent = "Tu solicitud está redactada, pero todavía no se ha enviado: nuestro WhatsApp aún no está activo en esta página. Puedes copiar el mensaje.";
    }
    formulario.hidden = true;
    var conf = $("#confirmacion");
    conf.hidden = false;
    conf.focus();
  });

  $("#copiar").addEventListener("click", function () {
    var b = this, texto = $("#mensaje-listo");
    function listo() { b.textContent = "Mensaje copiado"; setTimeout(function () { b.textContent = "Copiar mensaje"; }, 2500); }
    function seleccionar() {
      getSelection().selectAllChildren(texto);
      b.textContent = "Texto seleccionado: cópialo";
    }
    if (navigator.clipboard) navigator.clipboard.writeText(texto.textContent).then(listo, seleccionar);
    else seleccionar();
  });
  $("#editar").addEventListener("click", function () {
    $("#confirmacion").hidden = true;
    formulario.hidden = false;
    formulario.elements.nombre.focus();
  });

  $("#anio").textContent = new Date().getFullYear();
})();
