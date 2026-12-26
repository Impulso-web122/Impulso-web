/* ============================================================
   PORTAFOLIO Y DEMOSTRACIONES — para añadir un proyecto, copia un bloque { ... },
   pégalo al principio de la lista y cambia sus datos.

   titulo       Nombre del proyecto
   categoria    "web" | "herramientas" | "aplicaciones" | "chatbots"
   tipo         "real" (trabajo publicado: sale en Portafolio)
                "demo" (ejemplo ficticio: sale en Demostraciones)
   descripcion  Una o dos frases
   imagen       Captura de 1200 x 750, guardada en assets/imagenes/proyectos/
                o en assets/imagenes/demostraciones/
   alt          Qué se ve en la imagen
   video        Opcional: ruta a un .mp4 (se muestra en lugar de la imagen)
   enlace       Opcional: dirección del proyecto publicado
   ============================================================ */
window.CREA_PROYECTOS = [
  {
    titulo: "Tienda Perú",
    categoria: "web",
    tipo: "real",
    descripcion: "Catálogo de una tienda de accesorios y moda en Constanza, con carrito y reservas por WhatsApp.",
    imagen: "assets/imagenes/proyectos/tienda-peru.jpg",
    alt: "Portada de la web de Tienda Perú, con el menú y los accesos al catálogo y las ofertas",
    enlace: "https://tiendaperuconstanza.online/"
  },
  {
    titulo: "Pangea Clash Services",
    categoria: "aplicaciones",
    tipo: "real",
    descripcion: "Panel de servicios para jugadores de Clash of Clans, con cuentas de usuario, reseñas y contacto por WhatsApp.",
    imagen: "assets/imagenes/proyectos/pangea-clash-services.jpg",
    alt: "Pantalla de acceso de Clash Services con el logotipo en tonos dorados y rojos",
    enlace: "https://pangea-7h4.pages.dev/"
  },
  {
    titulo: "Menú digital",
    categoria: "web",
    tipo: "demo",
    descripcion: "Carta de una cafetería con precios y filtros por categoría, pensada para abrirse desde el móvil.",
    imagen: "assets/imagenes/demostraciones/menu-digital.png",
    alt: "Menú digital de una cafetería de ejemplo con bebidas, desayunos y postres",
    enlace: "demos/menu-digital/index.html"
  },
  {
    titulo: "Sistema de reservas",
    categoria: "aplicaciones",
    tipo: "demo",
    descripcion: "Citas para una barbería: el cliente elige servicio, fecha y hora, y la solicitud queda lista para WhatsApp.",
    imagen: "assets/imagenes/demostraciones/sistema-reservas.png",
    alt: "Página de reservas de una barbería de ejemplo con selección de servicio y hora",
    enlace: "demos/sistema-reservas/index.html"
  },
  {
    titulo: "Calculadora",
    categoria: "herramientas",
    tipo: "demo",
    descripcion: "Calcula los litros de pintura y el coste aproximado a partir de las medidas de una habitación.",
    imagen: "assets/imagenes/demostraciones/calculadora.png",
    alt: "Calculadora que muestra los litros de pintura y el coste estimado",
    enlace: "demos/calculadora/index.html"
  },
  {
    titulo: "Chatbot",
    categoria: "chatbots",
    tipo: "demo",
    descripcion: "Responde dudas sobre horarios, envíos y pagos con respuestas preparadas.",
    imagen: "assets/imagenes/demostraciones/chatbot.png",
    alt: "Conversación con un chatbot de una tienda de plantas de ejemplo",
    enlace: "demos/chatbot/index.html"
  },
  {
    titulo: "Portafolio personal",
    categoria: "web",
    tipo: "demo",
    descripcion: "Presentación de una diseñadora con proyectos, habilidades y medios de contacto.",
    imagen: "assets/imagenes/demostraciones/portafolio.png",
    alt: "Portafolio personal de ejemplo con una galería de carteles geométricos",
    enlace: "demos/portafolio/index.html"
  }
];
