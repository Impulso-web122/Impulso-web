/* ============================================================
   PORTAFOLIO — para añadir un proyecto, copia un bloque { ... },
   pégalo al principio de la lista y cambia sus datos.

   titulo       Nombre del proyecto
   categoria    "web" | "herramientas" | "aplicaciones" | "chatbots"
   tipo         "real" (trabajo para un cliente) | "demo" (demostración)
   descripcion  Una o dos frases
   imagen       Captura guardada en img/portafolio/ (ideal: 1200 x 750)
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
    imagen: "img/portafolio/tienda-peru.jpg",
    alt: "Portada de la web de Tienda Perú, con el menú y los accesos al catálogo y las ofertas",
    enlace: "https://tiendaperuconstanza.online/"
  },
  {
    titulo: "Pangea Clash Services",
    categoria: "aplicaciones",
    tipo: "real",
    descripcion: "Panel de servicios para jugadores de Clash of Clans, con cuentas de usuario, reseñas y contacto por WhatsApp.",
    imagen: "img/portafolio/clash-services.jpg",
    alt: "Pantalla de acceso de Clash Services con el logotipo en tonos dorados y rojos",
    enlace: "https://pangea-7h4.pages.dev/"
  },
  {
    titulo: "Menú digital para cafetería",
    categoria: "web",
    tipo: "demo",
    descripcion: "Carta con precios y filtros por categoría, pensada para abrirse desde el móvil.",
    imagen: "img/portafolio/menu.png",
    alt: "Menú digital de una cafetería de ejemplo con bebidas, desayunos y postres",
    enlace: "demos/menu.html"
  },
  {
    titulo: "Reservas para barbería",
    categoria: "aplicaciones",
    tipo: "demo",
    descripcion: "El cliente elige servicio, fecha y hora, y la solicitud queda lista para WhatsApp.",
    imagen: "img/portafolio/reservas.png",
    alt: "Página de reservas de una barbería de ejemplo con selección de servicio y hora",
    enlace: "demos/reservas.html"
  },
  {
    titulo: "Calculadora de pintura",
    categoria: "herramientas",
    tipo: "demo",
    descripcion: "Calcula litros y coste aproximado a partir de las medidas de una habitación.",
    imagen: "img/portafolio/calculadora.png",
    alt: "Calculadora que muestra los litros de pintura y el coste estimado",
    enlace: "demos/calculadora.html"
  },
  {
    titulo: "Chatbot de preguntas frecuentes",
    categoria: "chatbots",
    tipo: "demo",
    descripcion: "Responde dudas sobre horarios, envíos y pagos con respuestas preparadas.",
    imagen: "img/portafolio/chatbot.png",
    alt: "Conversación con un chatbot de una tienda de plantas de ejemplo",
    enlace: "demos/chatbot.html"
  },
  {
    titulo: "Portafolio de diseño",
    categoria: "web",
    tipo: "demo",
    descripcion: "Presentación personal con proyectos, habilidades y medios de contacto.",
    imagen: "img/portafolio/portafolio.png",
    alt: "Portafolio personal de ejemplo con una galería de carteles geométricos",
    enlace: "demos/portafolio.html"
  }
];
