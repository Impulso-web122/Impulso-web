/* ============================================================
   RESEÑAS DE CREA DIGITAL — parte del servidor (Cloudflare Pages Functions)
   Atiende las direcciones /api/... Nada de este archivo llega al navegador.

   Necesita dos cosas en Cloudflare (ver documentos/README.md):
     DB            enlace a la base de datos D1
     CLAVE_ADMIN   contraseña del panel, guardada como secreto (mínimo 12 caracteres)

   Público
     GET    /api/resenas?orden=recientes|mejor&desde=0
     POST   /api/resenas
   Administración (requiere sesión)
     GET | POST | DELETE   /api/admin/sesion
     GET                   /api/admin/resenas?estado=pendiente|publicada|rechazada
     PATCH | DELETE        /api/admin/resenas/ID
   ============================================================ */

const POR_PAGINA = 9;
const MAX_NOMBRE = 60, MAX_COMENTARIO = 600, MAX_SERVICIO = 60, MAX_CUERPO = 8192;
const MAX_PENDIENTES = 300;          // Si se llena, no se aceptan más hasta moderar
const HORA = 3600e3;
const LIMITE_RESENAS = 5;            // envíos por conexión cada 24 horas
const LIMITE_ACCESO = 5;             // contraseñas fallidas por conexión cada 15 minutos
const SESION_HORAS = 8;
const COOKIE = "__Host-crea_admin";
const ESTADOS = ["pendiente", "publicada", "rechazada"];

const TABLAS = [
  `CREATE TABLE IF NOT EXISTS resenas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    estrellas INTEGER NOT NULL CHECK (estrellas BETWEEN 1 AND 5),
    comentario TEXT NOT NULL,
    servicio TEXT NOT NULL DEFAULT '',
    estado TEXT NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente','publicada','rechazada')),
    creada INTEGER NOT NULL,
    publicada INTEGER)`,
  "CREATE INDEX IF NOT EXISTS resenas_estado ON resenas (estado, publicada)",
  "CREATE TABLE IF NOT EXISTS intentos (huella TEXT NOT NULL, tipo TEXT NOT NULL, momento INTEGER NOT NULL)",
  "CREATE INDEX IF NOT EXISTS intentos_huella ON intentos (huella, tipo, momento)"
];

class Aviso extends Error {
  constructor(estado, mensaje, campos) { super(mensaje); this.estado = estado; this.campos = campos; }
}

function json(datos, estado = 200, cabeceras = {}) {
  return new Response(JSON.stringify(datos), {
    status: estado,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex",
      ...cabeceras
    }
  });
}

/* ---------- Entrada ---------- */
export async function onRequest({ request, env }) {
  try {
    const falta = loQueFalta(env);
    if (falta) throw new Aviso(503, "Las reseñas todavía no están configuradas. " + falta);
    if (request.method !== "GET") comprobarOrigen(request);
    try {
      return await atender(request, env);
    } catch (e) {
      // La primera vez las tablas no existen: se crean y se repite la petición
      if (!/no such table/i.test(String(e && e.message))) throw e;
      await env.DB.batch(TABLAS.map(t => env.DB.prepare(t)));
      return await atender(request, env);
    }
  } catch (e) {
    if (e instanceof Aviso) return json({ error: e.message, campos: e.campos }, e.estado);
    console.error("Error en /api:", e && e.message);
    return json({ error: "No se pudo completar la operación. Inténtalo de nuevo en unos minutos." }, 500);
  }
}

async function atender(peticion, env) {
  const request = peticion.clone();   // permite repetir la petición si hubo que crear las tablas
  const url = new URL(request.url);
  const ruta = url.pathname.replace(/^\/api\/?|\/+$/g, "");
  const metodo = request.method;

  if (ruta === "resenas") {
    if (metodo === "GET") return listarPublicas(env, url);
    if (metodo === "POST") return recibir(request, env);
    throw new Aviso(405, "Método no permitido.");
  }
  if (ruta === "admin/sesion") {
    if (metodo === "GET") return json({ activa: await sesionValida(request, env) });
    if (metodo === "POST") return entrar(request, env);
    if (metodo === "DELETE") return json({ activa: false }, 200, { "Set-Cookie": cookie("", 0) });
    throw new Aviso(405, "Método no permitido.");
  }
  if (ruta === "admin/resenas" || ruta.startsWith("admin/resenas/")) {
    if (!(await sesionValida(request, env))) throw new Aviso(401, "Inicia sesión para continuar.");
    if (ruta === "admin/resenas") {
      if (metodo === "GET") return listarAdmin(env, url);
      throw new Aviso(405, "Método no permitido.");
    }
    const id = ruta.slice("admin/resenas/".length);
    if (!/^\d{1,12}$/.test(id)) throw new Aviso(404, "Esa reseña no existe.");
    if (metodo === "PATCH") return cambiarEstado(request, env, Number(id));
    if (metodo === "DELETE") return eliminar(env, Number(id));
    throw new Aviso(405, "Método no permitido.");
  }
  throw new Aviso(404, "Dirección no encontrada.");
}

/* ---------- Reseñas públicas ---------- */
async function listarPublicas(env, url) {
  const orden = url.searchParams.get("orden") === "mejor"
    ? "estrellas DESC, publicada DESC, id DESC" : "publicada DESC, id DESC";
  const desde = Math.min(Math.max(parseInt(url.searchParams.get("desde"), 10) || 0, 0), 100000);
  const [resumen, lista] = await env.DB.batch([
    env.DB.prepare("SELECT COUNT(*) AS total, AVG(estrellas) AS promedio FROM resenas WHERE estado = 'publicada'"),
    env.DB.prepare(`SELECT id, nombre, estrellas, comentario, servicio, publicada AS fecha
      FROM resenas WHERE estado = 'publicada' ORDER BY ${orden} LIMIT ? OFFSET ?`).bind(POR_PAGINA, desde)
  ]);
  const { total, promedio } = resumen.results[0];
  return json({
    total,
    promedio: total ? Math.round(promedio * 10) / 10 : null,
    resenas: lista.results,
    hayMas: desde + lista.results.length < total
  });
}

async function recibir(request, env) {
  const d = await leerJson(request);
  if (d.web) throw new Aviso(400, "No se pudo enviar la reseña.");   // campo trampa para robots

  const nombre = limpiar(d.nombre).replace(/\s+/g, " ");
  const comentario = limpiar(d.comentario).replace(/\n{3,}/g, "\n\n");
  const servicio = limpiar(d.servicio).replace(/\s+/g, " ");
  const campos = {};
  if (!nombre) campos.nombre = "Escribe el nombre que quieres mostrar.";
  else if (nombre.length > MAX_NOMBRE) campos.nombre = `Usa como máximo ${MAX_NOMBRE} caracteres.`;
  if (!Number.isInteger(d.estrellas) || d.estrellas < 1 || d.estrellas > 5) campos.estrellas = "Elige de 1 a 5 estrellas.";
  if (!comentario) campos.comentario = "Cuéntanos cómo fue tu experiencia.";
  else if (comentario.length > MAX_COMENTARIO) campos.comentario = `Usa como máximo ${MAX_COMENTARIO} caracteres.`;
  else if (/https?:|www\./i.test(comentario)) campos.comentario = "Quita los enlaces del comentario.";
  if (/https?:|www\./i.test(nombre)) campos.nombre = "El nombre no puede ser un enlace.";
  if (servicio.length > MAX_SERVICIO) campos.servicio = "Elige un servicio de la lista.";
  if (Object.keys(campos).length) throw new Aviso(422, "Revisa los datos marcados.", campos);

  const cola = await env.DB.prepare("SELECT COUNT(*) AS n FROM resenas WHERE estado = 'pendiente'").first();
  if (cola.n >= MAX_PENDIENTES) throw new Aviso(429, "Ahora mismo no podemos recibir más reseñas. Inténtalo más adelante.");
  const huella = await huellaDe(request, env);
  if (await anotarIntento(env, huella, "resena", 24 * HORA) > LIMITE_RESENAS) {
    throw new Aviso(429, "Ya recibimos varias reseñas desde tu conexión. Inténtalo mañana.");
  }
  await env.DB.prepare("INSERT INTO resenas (nombre, estrellas, comentario, servicio, creada) VALUES (?, ?, ?, ?, ?)")
    .bind(nombre, d.estrellas, comentario, servicio, Date.now()).run();
  return json({ estado: "pendiente" }, 201);
}

/* ---------- Administración ---------- */
async function listarAdmin(env, url) {
  const estado = url.searchParams.get("estado") || "pendiente";
  if (!ESTADOS.includes(estado)) throw new Aviso(400, "Estado no válido.");
  const [conteo, lista] = await env.DB.batch([
    env.DB.prepare("SELECT estado, COUNT(*) AS n FROM resenas GROUP BY estado"),
    env.DB.prepare(`SELECT id, nombre, estrellas, comentario, servicio, estado, creada, publicada
      FROM resenas WHERE estado = ? ORDER BY COALESCE(publicada, creada) DESC, id DESC LIMIT 300`).bind(estado)
  ]);
  const cuentas = Object.fromEntries(ESTADOS.map(e => [e, 0]));
  conteo.results.forEach(f => { cuentas[f.estado] = f.n; });
  return json({ cuentas, resenas: lista.results });
}

async function cambiarEstado(request, env, id) {
  const { estado } = await leerJson(request);
  if (!ESTADOS.includes(estado)) throw new Aviso(400, "Estado no válido.");
  const r = await env.DB.prepare("UPDATE resenas SET estado = ?, publicada = ? WHERE id = ?")
    .bind(estado, estado === "publicada" ? Date.now() : null, id).run();
  if (!r.meta.changes) throw new Aviso(404, "Esa reseña ya no existe.");
  return json({ id, estado });
}

async function eliminar(env, id) {
  const r = await env.DB.prepare("DELETE FROM resenas WHERE id = ?").bind(id).run();
  if (!r.meta.changes) throw new Aviso(404, "Esa reseña ya no existe.");
  return json({ id, eliminada: true });
}

/* ---------- Sesión ---------- */
// Dice qué dato falta en Cloudflare, sin mostrar nunca su contenido
function loQueFalta(env) {
  const f = [];
  if (!env.DB) f.push("Falta conectar la base de datos con el nombre DB.");
  else if (typeof env.DB.prepare !== "function") f.push("DB debe ser un enlace a una base de datos D1, no una variable de texto.");
  if (!env.CLAVE_ADMIN) f.push("Falta el secreto CLAVE_ADMIN.");
  else if (typeof env.CLAVE_ADMIN !== "string" || env.CLAVE_ADMIN.length < 12) f.push("CLAVE_ADMIN debe tener al menos 12 caracteres.");
  return f.join(" ");
}

async function entrar(request, env) {
  const { clave } = await leerJson(request);
  const huella = await huellaDe(request, env);
  if (await anotarIntento(env, huella, "acceso", HORA / 4) > LIMITE_ACCESO) {
    throw new Aviso(429, "Demasiados intentos. Espera 15 minutos.");
  }
  // Se comparan firmas, no textos, para no filtrar información por el tiempo de respuesta
  const [a, b] = await Promise.all([firmar(env, "clave:" + String(clave || "")), firmar(env, "clave:" + env.CLAVE_ADMIN)]);
  if (!iguales(a, b)) throw new Aviso(401, "La contraseña no es correcta.");
  await env.DB.prepare("DELETE FROM intentos WHERE huella = ? AND tipo = 'acceso'").bind(huella).run();
  const caduca = String(Date.now() + SESION_HORAS * HORA);
  return json({ activa: true }, 200, { "Set-Cookie": cookie(caduca + "." + await firmar(env, "sesion:" + caduca), SESION_HORAS * 3600) });
}

async function sesionValida(request, env) {
  const valor = (request.headers.get("Cookie") || "").split(/;\s*/).find(c => c.startsWith(COOKIE + "="));
  if (!valor) return false;
  const [caduca, firma] = valor.slice(COOKIE.length + 1).split(".");
  if (!/^\d+$/.test(caduca) || Number(caduca) < Date.now() || !firma) return false;
  return iguales(firma, await firmar(env, "sesion:" + caduca));
}

function cookie(valor, segundos) {
  return `${COOKIE}=${valor}; Path=/; Max-Age=${segundos}; HttpOnly; Secure; SameSite=Strict`;
}

/* ---------- Utilidades ---------- */
function comprobarOrigen(request) {
  const origen = request.headers.get("Origin");
  if (origen !== new URL(request.url).origin) throw new Aviso(403, "Petición no permitida.");
}

async function leerJson(request) {
  if (!(request.headers.get("Content-Type") || "").startsWith("application/json")) throw new Aviso(415, "Formato no válido.");
  if (Number(request.headers.get("Content-Length")) > MAX_CUERPO) throw new Aviso(413, "El mensaje es demasiado largo.");
  const texto = await request.text();
  if (texto.length > MAX_CUERPO) throw new Aviso(413, "El mensaje es demasiado largo.");
  let datos;
  try { datos = JSON.parse(texto); } catch { throw new Aviso(400, "Formato no válido."); }
  if (!datos || typeof datos !== "object" || Array.isArray(datos)) throw new Aviso(400, "Formato no válido.");
  return datos;
}

// Quita caracteres de control e invisibles que sirven para falsear textos
function limpiar(v) {
  return typeof v !== "string" ? "" : v.normalize("NFC").replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F-\u009F\u200B\u200E\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g, " ").trim();
}

async function firmar(env, texto) {
  const cod = new TextEncoder();
  const llave = await crypto.subtle.importKey("raw", cod.encode(env.CLAVE_ADMIN), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const f = await crypto.subtle.sign("HMAC", llave, cod.encode(texto));
  return [...new Uint8Array(f)].map(b => b.toString(16).padStart(2, "0")).join("");
}

function iguales(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

// La dirección IP nunca se guarda: solo una firma irreconocible, que se borra a las 24 horas
function huellaDe(request, env) {
  let ip = request.headers.get("CF-Connecting-IP") || "local";
  if (ip.includes(":")) ip = ip.split(":").slice(0, 4).join(":");
  return firmar(env, "ip:" + ip);
}

async function anotarIntento(env, huella, tipo, ventana) {
  const ahora = Date.now();
  const r = await env.DB.batch([
    env.DB.prepare("DELETE FROM intentos WHERE momento < ?").bind(ahora - 24 * HORA),
    env.DB.prepare("INSERT INTO intentos (huella, tipo, momento) VALUES (?, ?, ?)").bind(huella, tipo, ahora),
    env.DB.prepare("SELECT COUNT(*) AS n FROM intentos WHERE huella = ? AND tipo = ? AND momento > ?").bind(huella, tipo, ahora - ventana)
  ]);
  return r[2].results[0].n;
}
