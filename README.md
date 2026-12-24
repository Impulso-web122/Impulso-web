# CREA DIGITAL

Sitio estático: no necesita instalación ni compilación.

| Archivo | Para qué sirve |
|---|---|
| `js/config.js` | Nombre, eslogan, WhatsApp, correo, redes y dominio. |
| `js/proyectos.js` | Proyectos del portafolio, con instrucciones para añadir más. |
| `index.html` | Textos, servicios y precios. |
| `DATOS_PENDIENTES.md` | Lo que falta por completar. |
| `css/estilos.css` | Colores y diseño. |
| `demos/` | Demostraciones con negocios ficticios. |
| `img/` | Logotipo, iconos e imágenes. |

## Cambiar un precio

En `index.html`, cada precio de servicio aparece en su tarjeta, en la tabla de precios y en la lista del formulario. Cambia los tres. El precio de partida también se menciona en la portada.

## Publicar cambios

La web está en Cloudflare Workers y se publica sola con cada `git push` a `main`. `wrangler.jsonc` contiene la configuración y `.assetsignore` lo que no debe verse en la web.

## Verlo en tu computadora

Abre `index.html` con doble clic.
