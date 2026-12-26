# CREA DIGITAL

Web de CREA DIGITAL: páginas web, herramientas, aplicaciones sencillas y chatbots para emprendedores y pequeños negocios. Es un sitio estático, sin instalación ni compilación. Las reseñas usan una función y una base de datos de Cloudflare.

## Cómo está organizado

| Carpeta o archivo | Para qué sirve |
|---|---|
| `index.html` | La página principal: textos, servicios y precios |
| `css/estilos.css` | Colores y diseño |
| `js/config.js` | Nombre, eslogan, WhatsApp, correo, redes y dirección |
| `js/proyectos.js` | Proyectos del portafolio y tarjetas de demostraciones |
| `js/main.js` | Menú, formulario de contacto y galerías |
| `js/resenas.js` | Muestra las reseñas y envía las nuevas |
| `admin/` | Panel para aprobar, rechazar y eliminar reseñas |
| `functions/api/[[ruta]].js` | Parte del servidor: guarda y protege las reseñas |
| `demos/` | Las cinco demostraciones, una carpeta para cada una |
| `assets/logo`, `assets/iconos` | Logotipo e iconos del sitio |
| `assets/imagenes/proyectos` | Capturas de proyectos reales |
| `assets/imagenes/demostraciones` | Capturas de las demostraciones |
| `assets/redes-sociales` | Imagen que sale al compartir el enlace |
| `documentos/` | Esta guía y los datos pendientes |

### Archivos que deben quedarse en la raíz

Cloudflare y Git los buscan ahí. Si se mueven, dejan de funcionar.

| Archivo | Para qué sirve |
|---|---|
| `_headers` | Reglas de seguridad |
| `_redirects` | Lleva las direcciones antiguas a las nuevas y oculta los archivos internos |
| `robots.txt` | Permite que los buscadores visiten la web |
| `functions/` | Cloudflare Pages exige este nombre y este lugar |
| `wrangler.jsonc`, `.assetsignore` | Configuración de la dirección antigua (`workers.dev`) |
| `.gitignore` | Archivos que no se suben a GitHub |

## Ver la web en tu computadora

Abre `index.html` con doble clic. Funciona todo menos las reseñas, que necesitan Cloudflare: verás «Las opiniones no están disponibles en este momento».

**Demostraciones:** pulsa «Probar ejemplo» en la página, o abre el `index.html` de cada carpeta de `demos/`.

## Cambios habituales

- **Datos del negocio:** `js/config.js`.
- **Un precio:** en `index.html` aparece en la tarjeta, en la tabla y en la lista del formulario. Cambia los tres. El precio de partida también está en la portada.
- **Un proyecto o una demostración:** `js/proyectos.js` tiene las instrucciones al principio.
- **La dirección de la web:** `dominio` en `js/config.js` y las tres líneas señaladas al principio de `index.html`.

## Reseñas

### Cómo funcionan

1. Un visitante pulsa «Dejar una reseña» y la envía.
2. Se guarda en la base de datos como **pendiente**. Nadie más la ve.
3. Entras en `/admin/` y la apruebas, la rechazas o la eliminas.
4. Al aprobarla aparece en la web y cuenta para el promedio.

**Protección:** máximo 5 envíos por conexión cada 24 horas, campo trampa para robots, sin enlaces en los comentarios y máximo 600 caracteres. El panel se bloquea 15 minutos tras 5 contraseñas incorrectas y la sesión dura 8 horas. No se guarda la dirección IP de nadie: solo un código irreconocible que se elimina pasadas 24 horas, con el siguiente envío.

### Configurarlas (una sola vez)

En [dash.cloudflare.com](https://dash.cloudflare.com), con la cuenta donde está el proyecto de Pages:

1. **Crear la base de datos.** Entra en **D1 SQL database** → **Create Database**. Nombre: `crea-digital-resenas`. No hace falta crear tablas: se crean solas.
2. **Conectarla.** En **Workers & Pages**, abre el proyecto `creadigital-rd` → **Settings** → **Bindings** → **Add** → **D1 database**. Variable name: `DB`. Elige la base de datos anterior.
3. **Crear la contraseña del panel.** En **Settings** → **Variables and Secrets** → **Add**. Nombre: `CLAVE_ADMIN`. Escribe una contraseña larga y única, de **12 caracteres como mínimo**. Pulsa **Encrypt** y guarda.
4. **Publicar de nuevo** para que se apliquen los cambios: con un `git push`, o en **Deployments** → último despliegue → **Retry deployment**.

Para comprobarlo, abre la web, envía una reseña que diga «PRUEBA», apruébala en `/admin/`, mira que aparezca y elimínala.

La contraseña solo vive en Cloudflare. No la escribas en ningún archivo del proyecto. Para cambiarla, edita `CLAVE_ADMIN` y vuelve a publicar: las sesiones abiertas se cierran.

### Si algo falla

| Qué ves | Qué significa |
|---|---|
| «Las opiniones no están disponibles» | Falta `DB` o `CLAVE_ADMIN`, la contraseña tiene menos de 12 caracteres, o no se publicó de nuevo. Abre `/admin/`: ahí se indica cuál es el problema |
| «Demasiados intentos» en el panel | Espera 15 minutos |

## Publicar

La web está en Cloudflare Pages, conectada a GitHub: cada `git push` a `main` la publica. En la configuración del proyecto, el comando de compilación va vacío y la carpeta de salida es la raíz (`/`).

La dirección antigua, `impulso-web.alonsozorteodos.workers.dev`, también se actualiza con cada `git push`, pero **ahí no funcionan las reseñas**. Comparte siempre la de Pages.
