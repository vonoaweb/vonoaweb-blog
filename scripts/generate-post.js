import { GoogleGenerativeAI } from '@google/generative-ai';
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

// ── Paths ────────────────────────────────────────────
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ── APIs ──────────────────────────────────────────────
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
// En orden de preferencia. gemini-2.0-flash y 1.5-flash ya no existen, y desde
// el 1-dic-2026 Google manda gemini-2.5-flash a gemini-3.5-flash-lite: queda
// solo como último respaldo.
const MODELS = ['gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-2.5-flash'];
const UNSPLASH_KEY = process.env.UNSPLASH_ACCESS_KEY;
const PEXELS_KEY = process.env.PEXELS_API_KEY;

const CONTENT_DIR = path.resolve(__dirname, '..', 'content', 'posts');

// ── Temas (expandidos para +1 año de contenido) ──────
const topics = [
  // --- Chatbots & WhatsApp ---
  { topic: "Chatbot WhatsApp para restaurantes en Zapopan", tags: ["chatbot", "WhatsApp", "restaurantes", "Zapopan"], imgQuery: "restaurant mexico interior" },
  { topic: "Cómo un chatbot con IA puede triplicar tus ventas por WhatsApp", tags: ["chatbot", "IA", "ventas", "WhatsApp"], imgQuery: "artificial intelligence chat" },
  { topic: "WhatsApp Business API vs WhatsApp normal: qué conviene para tu negocio", tags: ["WhatsApp", "PYMES", "automatización", "Guadalajara"], imgQuery: "whatsapp business phone" },
  { topic: "Chatbot para clínicas dentales en Guadalajara: agenda citas 24/7", tags: ["chatbot", "salud", "Guadalajara", "automatización"], imgQuery: "dental clinic modern reception" },
  { topic: "Cómo configurar respuestas automáticas en WhatsApp para tu negocio", tags: ["WhatsApp", "automatización", "PYMES", "tutorial"], imgQuery: "smartphone business messaging" },

  // --- Diseño Web ---
  { topic: "Cuánto cuesta una página web en Guadalajara en 2026", tags: ["diseño web", "precios", "Guadalajara", "PYMES"], imgQuery: "web design laptop office" },
  { topic: "5 errores de diseño web que ahuyentan clientes en Guadalajara", tags: ["diseño web", "UX", "conversiones", "Guadalajara"], imgQuery: "web design mockup modern" },
  { topic: "Landing page vs sitio web completo: qué necesita tu PYME", tags: ["diseño web", "landing page", "PYMES", "conversiones"], imgQuery: "landing page website design" },
  { topic: "Diseño web para doctores y consultorios en Guadalajara", tags: ["diseño web", "salud", "Guadalajara", "consultorios"], imgQuery: "medical office modern clinic" },
  { topic: "Por qué tu negocio en Zapopan necesita una página web en 2026", tags: ["diseño web", "PYMES", "Zapopan", "marketing digital"], imgQuery: "small business storefront modern" },
  { topic: "Diseño web para talleres mecánicos en Guadalajara", tags: ["diseño web", "automotriz", "Guadalajara", "PYMES"], imgQuery: "auto repair shop modern" },
  { topic: "Tienda en línea para PYMES en Guadalajara: guía paso a paso", tags: ["e-commerce", "PYMES", "Guadalajara", "diseño web"], imgQuery: "ecommerce online shopping laptop" },
  { topic: "Diseño web para despachos de abogados en Guadalajara", tags: ["diseño web", "servicios profesionales", "Guadalajara", "PYMES"], imgQuery: "law office modern professional" },
  { topic: "Cómo elegir el mejor hosting para tu página web en México", tags: ["hosting", "diseño web", "tutorial", "México"], imgQuery: "server data center technology" },
  { topic: "Página web para gimnasios y estudios fitness en Zapopan", tags: ["diseño web", "fitness", "Zapopan", "PYMES"], imgQuery: "modern gym fitness studio" },

  // --- SEO & Marketing ---
  { topic: "SEO local para negocios en Guadalajara: guía completa", tags: ["SEO", "Guadalajara", "marketing digital", "Google"], imgQuery: "google search analytics" },
  { topic: "Google Business Profile: la herramienta gratuita que tu negocio en Zapopan necesita", tags: ["SEO", "Google", "Zapopan", "marketing digital"], imgQuery: "google maps local business" },
  { topic: "Cómo aparecer en el mapa de Google si tienes un negocio en Guadalajara", tags: ["SEO", "Google Maps", "Guadalajara", "PYMES"], imgQuery: "google maps pin location" },
  { topic: "Marketing digital para restaurantes en Guadalajara: estrategia completa", tags: ["marketing digital", "restaurantes", "Guadalajara", "redes sociales"], imgQuery: "restaurant social media food" },
  { topic: "Instagram para negocios locales en Guadalajara: guía 2026", tags: ["redes sociales", "Instagram", "Guadalajara", "marketing digital"], imgQuery: "instagram social media business" },
  { topic: "Google Ads vs Meta Ads: cuál funciona mejor para PYMES en Guadalajara", tags: ["marketing digital", "Google Ads", "Meta Ads", "Guadalajara"], imgQuery: "digital advertising analytics" },
  { topic: "Cómo conseguir reseñas en Google para tu negocio en Zapopan", tags: ["SEO", "Google", "Zapopan", "reputación online"], imgQuery: "five star review rating" },

  // --- IA & Automatización ---
  { topic: "Automatización de procesos para PYMES en Jalisco", tags: ["automatización", "PYMES", "Jalisco", "IA"], imgQuery: "automation technology business" },
  { topic: "Inteligencia artificial para PYMES: guía práctica 2026", tags: ["IA", "PYMES", "automatización", "tecnología"], imgQuery: "artificial intelligence business" },
  { topic: "Cómo usar IA para atender clientes en tu negocio de Guadalajara", tags: ["IA", "atención al cliente", "Guadalajara", "chatbot"], imgQuery: "customer service technology" },
  { topic: "Automatizar cotizaciones: ahorra 10 horas a la semana en tu negocio", tags: ["automatización", "PYMES", "productividad", "Guadalajara"], imgQuery: "business quote invoice" },
  { topic: "5 herramientas de IA gratuitas que toda PYME en Guadalajara debería usar", tags: ["IA", "herramientas", "PYMES", "Guadalajara"], imgQuery: "ai tools software laptop" },
  { topic: "CRM con IA para pequeños negocios en Guadalajara", tags: ["CRM", "IA", "PYMES", "Guadalajara"], imgQuery: "crm dashboard business" },
  { topic: "Email marketing automatizado para negocios en Zapopan", tags: ["email marketing", "automatización", "Zapopan", "PYMES"], imgQuery: "email marketing newsletter" },

  // --- Casos y tendencias ---
  { topic: "Tendencias de diseño web 2026 para negocios en México", tags: ["diseño web", "tendencias", "México", "2026"], imgQuery: "modern website design trend" },
  { topic: "Cómo una estética en Guadalajara duplicó sus citas con una página web", tags: ["caso de éxito", "salud y belleza", "Guadalajara", "diseño web"], imgQuery: "beauty salon modern interior" },
  { topic: "E-commerce en Guadalajara: por qué vender en línea ya no es opcional", tags: ["e-commerce", "Guadalajara", "PYMES", "ventas online"], imgQuery: "online store ecommerce packages" },
  { topic: "Qué es el diseño UX y por qué importa para tu negocio en Guadalajara", tags: ["UX", "diseño web", "Guadalajara", "conversiones"], imgQuery: "ux design wireframe user" },
  { topic: "Certificado SSL: qué es y por qué tu página web lo necesita", tags: ["seguridad web", "SSL", "diseño web", "tutorial"], imgQuery: "website security lock https" },
  { topic: "Velocidad web: por qué tu página lenta te está costando clientes", tags: ["rendimiento web", "SEO", "PageSpeed", "PYMES"], imgQuery: "speed performance loading fast" },
  { topic: "Redes sociales vs página web: qué necesita tu negocio primero", tags: ["redes sociales", "diseño web", "PYMES", "Guadalajara"], imgQuery: "social media vs website" },

  // --- Industrias locales (alta intención de compra) ---
  { topic: "Diseño web para inmobiliarias y agentes de bienes raíces en Guadalajara", tags: ["diseño web", "inmobiliarias", "Guadalajara", "PYMES"], imgQuery: "real estate agent modern office" },
  { topic: "Páginas web para contadores y despachos contables en Zapopan", tags: ["diseño web", "contadores", "Zapopan", "servicios profesionales"], imgQuery: "accountant office desk calculator" },
  { topic: "Diseño web para clínicas dentales en Guadalajara", tags: ["diseño web", "salud", "dental", "Guadalajara"], imgQuery: "dental clinic modern interior" },
  { topic: "Diseño web para constructoras y arquitectos en Jalisco", tags: ["diseño web", "construcción", "arquitectura", "Jalisco"], imgQuery: "architecture construction modern building" },
  { topic: "Páginas web para escuelas y colegios privados en Guadalajara", tags: ["diseño web", "educación", "Guadalajara", "PYMES"], imgQuery: "private school classroom modern" },
  { topic: "Diseño web para veterinarias en Zapopan", tags: ["diseño web", "veterinaria", "Zapopan", "PYMES"], imgQuery: "veterinary clinic pet care" },
  { topic: "Diseño web para notarías en Guadalajara", tags: ["diseño web", "notaría", "servicios profesionales", "Guadalajara"], imgQuery: "notary legal documents office" },

  // --- IA & Automatización avanzada ---
  { topic: "Cómo automatizar el agendamiento de citas en tu negocio sin contratar más personal", tags: ["automatización", "citas", "PYMES", "Guadalajara"], imgQuery: "calendar appointment booking app" },
  { topic: "Agentes de IA para PYMES: qué son y cómo te ahorran dinero en 2026", tags: ["IA", "agentes", "PYMES", "automatización"], imgQuery: "ai robot assistant technology" },
  { topic: "Cómo automatizar el seguimiento a clientes con IA y WhatsApp", tags: ["automatización", "WhatsApp", "IA", "ventas"], imgQuery: "whatsapp crm customer service" },
  { topic: "Cómo conectar tu página web con WhatsApp y un CRM automáticamente", tags: ["automatización", "CRM", "WhatsApp", "integración"], imgQuery: "software integration dashboard" },
  { topic: "IA para responder reseñas de Google automáticamente", tags: ["IA", "reseñas", "Google", "reputación online"], imgQuery: "online review rating stars" },

  // --- SEO local de alta intención ---
  { topic: "Cómo aparecer en las búsquedas 'cerca de mí' en Guadalajara", tags: ["SEO", "búsqueda local", "Guadalajara", "Google"], imgQuery: "smartphone map location search" },
  { topic: "Por qué tu competencia aparece en Google y tú no", tags: ["SEO", "Google", "PYMES", "marketing digital"], imgQuery: "google search results ranking" },

  // --- Conversión / decisión de compra ---
  { topic: "Cuánto cuesta una tienda en línea en Guadalajara en 2026", tags: ["e-commerce", "precios", "Guadalajara", "PYMES"], imgQuery: "online store shopping cart" },
  { topic: "Agencia de diseño web vs freelancer vs hacerlo tú mismo: qué te conviene", tags: ["diseño web", "PYMES", "comparativa", "Guadalajara"], imgQuery: "team meeting web design agency" },
  { topic: "Señales de que tu página web ya está obsoleta y te cuesta ventas", tags: ["diseño web", "rediseño", "UX", "PYMES"], imgQuery: "outdated old website laptop" },
  { topic: "Rediseño web: cuándo vale la pena renovar tu sitio", tags: ["diseño web", "rediseño", "PYMES", "Guadalajara"], imgQuery: "website redesign before after" },
  { topic: "Cómo elegir una agencia de diseño web en Zapopan: 10 preguntas antes de contratar", tags: ["diseño web", "Zapopan", "PYMES", "comparativa"], imgQuery: "business meeting web agency" },
  { topic: "Shopify vs WooCommerce para PYMES en México: cuál conviene", tags: ["e-commerce", "Shopify", "WooCommerce", "México"], imgQuery: "ecommerce platform laptop" },
  { topic: "Pasarelas de pago en México para tu tienda en línea: Mercado Pago, Stripe y más", tags: ["e-commerce", "pagos", "México", "PYMES"], imgQuery: "online payment card checkout" },
  { topic: "Cuánto cuesta mantener una página web al mes en México", tags: ["diseño web", "precios", "mantenimiento", "PYMES"], imgQuery: "website maintenance laptop" },
  { topic: "Cuánto tarda una página web nueva en aparecer en Google", tags: ["SEO", "Google", "diseño web", "PYMES"], imgQuery: "google search laptop waiting" },
  { topic: "Cómo saber si tu página web te está trayendo clientes con Google Analytics 4", tags: ["analítica", "Google Analytics", "PYMES", "marketing digital"], imgQuery: "analytics dashboard charts" },
  { topic: "Cómo hacer que ChatGPT y otros asistentes de IA recomienden tu negocio", tags: ["IA", "SEO", "ChatGPT", "PYMES"], imgQuery: "ai assistant chat smartphone" },
  { topic: "Chatbot con IA vs contratar a una persona para atender WhatsApp: cuánto cuesta cada opción", tags: ["chatbot", "WhatsApp", "costos", "PYMES"], imgQuery: "customer service phone chat" },
  { topic: "Cómo vender por WhatsApp con catálogo y pagos en línea en México", tags: ["WhatsApp", "ventas", "e-commerce", "México"], imgQuery: "whatsapp shopping smartphone" },
  { topic: "Dominio .mx o .com: cuál conviene para tu negocio en México", tags: ["dominio", "diseño web", "México", "tutorial"], imgQuery: "domain name website browser" },

  // --- Software a la medida (sin rentas) ---
  { topic: "Software a la medida vs software de renta: qué le conviene a una PYME", tags: ["software a la medida", "PYMES", "costos", "comparativa"], imgQuery: "business software laptop office" },
  { topic: "Sistema de inventario a la medida para negocios en Guadalajara", tags: ["software a la medida", "inventario", "Guadalajara", "PYMES"], imgQuery: "warehouse inventory tablet" },
  { topic: "Cuánto cuesta un software a la medida en México y cómo se cotiza", tags: ["software a la medida", "precios", "México", "PYMES"], imgQuery: "software developer planning meeting" },
  { topic: "Portal para clientes: cómo dejar de contestar '¿cómo va mi pedido?' por WhatsApp", tags: ["software a la medida", "atención al cliente", "WhatsApp", "PYMES"], imgQuery: "customer portal dashboard laptop" },

  // --- Más giros locales (diseño web por industria) ---
  { topic: "Página web para restaurantes en Guadalajara: qué debe tener para recibir más pedidos", tags: ["diseño web", "restaurantes", "Guadalajara", "PYMES"], imgQuery: "restaurant website menu phone" },
  { topic: "Diseño web para salones de belleza y estéticas en Guadalajara", tags: ["diseño web", "salud y belleza", "Guadalajara", "citas"], imgQuery: "beauty salon reception" },
  { topic: "Página web para psicólogos y terapeutas en Guadalajara", tags: ["diseño web", "salud", "Guadalajara", "consultorios"], imgQuery: "therapist office calm" },
  { topic: "Diseño web para empresas industriales y manufactureras en Jalisco", tags: ["diseño web", "industria", "Jalisco", "B2B"], imgQuery: "factory manufacturing modern" },
  { topic: "Página web para tiendas de ropa y boutiques en Guadalajara", tags: ["diseño web", "moda", "e-commerce", "Guadalajara"], imgQuery: "clothing boutique store" },
  { topic: "Página web para salones de eventos y banquetes en Zapopan", tags: ["diseño web", "eventos", "Zapopan", "PYMES"], imgQuery: "event venue banquet hall" },
  { topic: "Diseño web para empresas de logística y transporte en Jalisco", tags: ["diseño web", "logística", "Jalisco", "B2B"], imgQuery: "logistics trucks warehouse" },
  { topic: "Página web para agencias de viajes en Guadalajara", tags: ["diseño web", "turismo", "Guadalajara", "PYMES"], imgQuery: "travel agency planning" },

  // --- Estacionales (solo se publican en su temporada, ver campo "season") ---
  // season: meses (1-12) en los que el tema es elegible
  { topic: "Cómo preparar tu tienda en línea para El Buen Fin", tags: ["e-commerce", "Buen Fin", "ventas", "México"], imgQuery: "online shopping sale discount", season: [10, 11] },
  { topic: "Marketing digital para negocios en temporada navideña en Guadalajara", tags: ["marketing digital", "navidad", "Guadalajara", "ventas"], imgQuery: "christmas shopping marketing", season: [11, 12] },

  // ── Calendario dic-2026 a jun-2027 (agregado el 11-dic-2026) ──────────
  // date:  día en que toca publicarlo (lunes, miércoles o viernes). Antes de
  //        esa fecha no sale; si una corrida falla, sale en la siguiente.
  // until: solo en temas de temporada: después de esa fecha ya no se publica.
  // notes: indicaciones extra para Gemini en ese tema (ligas propias, qué no prometer).
  // Las fechas salen de Google Trends (México y Jalisco, último año) y de
  // fuentes oficiales: calendario SEP, SAT, AMVO (Hot Sale) y organizadores.
  // -- Diciembre 2026 --
  { date: "2026-12-11", until: "2026-12-31", topic: "Rosca de Reyes: cómo recibir pedidos por WhatsApp sin perder ninguno", tags: ["WhatsApp", "panaderías", "automatización", "Guadalajara"], imgQuery: "mexican sweet bread bakery" },
  { date: "2026-12-14", until: "2026-12-31", topic: "Día de Reyes: cómo preparar tu tienda en línea para vender más", tags: ["e-commerce", "Día de Reyes", "ventas", "México"], imgQuery: "wrapped gifts toys celebration" },
  { date: "2026-12-16", until: "2026-12-23", topic: "Vacaciones de diciembre: cómo no perder clientes por WhatsApp", tags: ["WhatsApp", "chatbot", "atención al cliente", "PYMES"], imgQuery: "christmas holidays smartphone message" },
  { date: "2026-12-18", topic: "Cómo aparecer en las recomendaciones de Gemini, la IA de Google", tags: ["IA", "Gemini", "Google", "SEO"], imgQuery: "artificial intelligence assistant phone" },
  { date: "2026-12-21", topic: "De Excel a un sistema a la medida: cuándo dar el salto", tags: ["software a la medida", "productividad", "PYMES", "Guadalajara"], imgQuery: "spreadsheet laptop office desk" },
  { date: "2026-12-23", topic: "Cómo evitar que el chatbot con IA de tu negocio invente respuestas", tags: ["chatbot", "IA", "WhatsApp", "atención al cliente"], imgQuery: "customer chat smartphone conversation" },
  { date: "2026-12-25", topic: "Tablero de ventas: ve los números de tu negocio en una sola pantalla", tags: ["software a la medida", "ventas", "analítica", "PYMES"], imgQuery: "business dashboard charts screen" },
  { date: "2026-12-28", topic: "Search Console: cómo saber qué buscan tus clientes en Google", tags: ["SEO", "Google", "analítica", "PYMES"], imgQuery: "analytics dashboard laptop search" },
  { date: "2026-12-30", topic: "Qué es el SEO para IA y en qué se diferencia del SEO de Google", tags: ["IA", "SEO", "ChatGPT", "PYMES"], imgQuery: "ai chatbot search laptop" },
  // -- Enero 2027 --
  { date: "2027-01-01", topic: "Qué preparar antes de pedir la página web de tu negocio", tags: ["diseño web", "PYMES", "guía", "Guadalajara"], imgQuery: "business owner planning notebook laptop" },
  { date: "2027-01-04", until: "2027-01-22", topic: "Cómo conseguir clientes en enero sin gastar más en publicidad", tags: ["marketing digital", "ventas", "PYMES", "Guadalajara"], imgQuery: "small business owner shop counter" },
  { date: "2027-01-06", topic: "Recordatorios de pago por WhatsApp: cómo cobrar sin incomodar", tags: ["automatización", "WhatsApp", "cobranza", "PYMES"], imgQuery: "smartphone payment reminder message" },
  { date: "2027-01-08", topic: "¿De quién es tu página web? Dominio, hosting y código a tu nombre", tags: ["diseño web", "dominio", "hosting", "PYMES"], imgQuery: "business contract signing laptop" },
  { date: "2027-01-11", topic: "Software para administrar condominios: cuotas, avisos y pagos", tags: ["software a la medida", "condominios", "cobranza", "Guadalajara"], imgQuery: "residential condominium buildings",
    notes: "Enlaza a [Cuota Clara](https://vonoaweb.com/software-para-administrar-condominios.html), el software de VonoaWeb para administrar condominios. Si lo mencionas, no digas que timbra facturas (CFDI): entrega recibos con folio. Tampoco digas que los vecinos consultan su saldo en línea: en la versión en línea solo apartan áreas comunes, como la cancha o la casa club. No des su precio." },
  { date: "2027-01-13", until: "2027-01-29", topic: "Intermoda: cómo convertir los contactos de la expo en pedidos", tags: ["ventas", "moda", "WhatsApp", "Guadalajara"], imgQuery: "trade show fashion booth" },
  { date: "2027-01-15", topic: "Tienda en línea propia o Mercado Libre: qué le conviene a tu negocio", tags: ["e-commerce", "Mercado Libre", "comparativa", "PYMES"], imgQuery: "online seller packing orders boxes" },
  { date: "2027-01-18", until: "2027-02-10", topic: "Página web para florerías en Guadalajara: pedidos para San Valentín", tags: ["diseño web", "florerías", "San Valentín", "Guadalajara"], imgQuery: "flower shop bouquets roses" },
  { date: "2027-01-20", topic: "WordPress, Wix o página a la medida: qué le conviene a tu negocio", tags: ["diseño web", "WordPress", "comparativa", "PYMES"], imgQuery: "website builder laptop design" },
  { date: "2027-01-22", topic: "Tienda en línea para mayoristas: precios por volumen y pedido mínimo", tags: ["e-commerce", "mayoreo", "B2B", "Guadalajara"], imgQuery: "wholesale warehouse boxes inventory" },
  { date: "2027-01-25", until: "2027-02-10", topic: "San Valentín: cómo vender más con tu tienda en línea y WhatsApp", tags: ["e-commerce", "San Valentín", "ventas", "WhatsApp"], imgQuery: "valentines gifts roses chocolates" },
  { date: "2027-01-27", topic: "Bing y Apple Maps: registra tu negocio también ahí, no solo en Google", tags: ["SEO", "búsqueda local", "Bing", "Apple Maps"], imgQuery: "smartphone map navigation city" },
  { date: "2027-01-29", topic: "Por qué publicar tus precios en tu página web te trae mejores clientes", tags: ["diseño web", "precios", "ventas", "PYMES"], imgQuery: "price tag shop owner" },
  // -- Febrero 2027 --
  { date: "2027-02-01", until: "2027-03-10", topic: "Cuaresma: cómo recibir pedidos de mariscos por WhatsApp y en línea", tags: ["WhatsApp", "restaurantes", "Cuaresma", "Guadalajara"], imgQuery: "seafood shrimp mexican dish" },
  { date: "2027-02-03", topic: "Qué preguntas debe contestar el chatbot de WhatsApp de tu negocio", tags: ["chatbot", "WhatsApp", "atención al cliente", "PYMES"], imgQuery: "whatsapp business chat smartphone" },
  { date: "2027-02-05", topic: "Cómo aparecer en las respuestas de Meta AI en WhatsApp e Instagram", tags: ["IA", "Meta AI", "WhatsApp", "Instagram"], imgQuery: "smartphone social media messaging" },
  { date: "2027-02-08", topic: "¿Tu negocio necesita una app o le basta con una página web?", tags: ["diseño web", "software a la medida", "comparativa", "PYMES"], imgQuery: "smartphone app laptop website" },
  { date: "2027-02-10", topic: "Página web para mueblerías y fabricantes de muebles en Guadalajara", tags: ["diseño web", "muebles", "Guadalajara", "e-commerce"], imgQuery: "furniture showroom modern sofa" },
  { date: "2027-02-12", topic: "Tienda en línea para artesanos de Tlaquepaque y Tonalá", tags: ["e-commerce", "artesanías", "Jalisco", "PYMES"], imgQuery: "mexican handcraft pottery artisan" },
  { date: "2027-02-15", until: "2027-03-12", topic: "Reservas directas para Semana Santa: página web para hoteles y cabañas", tags: ["diseño web", "turismo", "Semana Santa", "Jalisco"], imgQuery: "mountain cabin vacation rental" },
  { date: "2027-02-17", topic: "Sistema de pedidos y rutas para distribuidoras en Guadalajara", tags: ["software a la medida", "logística", "B2B", "Guadalajara"], imgQuery: "delivery van distribution warehouse" },
  { date: "2027-02-19", topic: "Página web para agentes de seguros en Guadalajara", tags: ["diseño web", "seguros", "Guadalajara", "servicios profesionales"], imgQuery: "insurance agent meeting client office" },
  { date: "2027-02-22", until: "2027-04-15", topic: "Chatbot de WhatsApp para contadores en temporada de declaración anual", tags: ["chatbot", "contadores", "WhatsApp", "declaración anual"], imgQuery: "accountant desk documents calculator" },
  { date: "2027-02-24", topic: "Varias sucursales en Guadalajara: cómo aparecer en Google con cada una", tags: ["SEO", "búsqueda local", "Google Maps", "Guadalajara"], imgQuery: "city street storefronts shops" },
  { date: "2027-02-26", topic: "Carritos abandonados: cómo recuperar ventas en tu tienda en línea", tags: ["e-commerce", "automatización", "ventas", "WhatsApp"], imgQuery: "online shopping cart laptop checkout" },
  // -- Marzo 2027 --
  { date: "2027-03-01", topic: "Qué poner en la página de Nosotros para que confíen en tu negocio", tags: ["diseño web", "conversiones", "reputación online", "PYMES"], imgQuery: "small business team portrait" },
  { date: "2027-03-03", topic: "Cómo influyen las reseñas de Google en lo que recomienda ChatGPT", tags: ["IA", "ChatGPT", "reseñas", "reputación online"], imgQuery: "five star review smartphone" },
  { date: "2027-03-05", topic: "Página web para técnicos y servicios a domicilio en Guadalajara", tags: ["diseño web", "servicios a domicilio", "Guadalajara", "SEO"], imgQuery: "technician repair home service" },
  { date: "2027-03-08", topic: "Chatbot de WhatsApp para inmobiliarias: cómo filtrar prospectos", tags: ["chatbot", "WhatsApp", "inmobiliarias", "Guadalajara"], imgQuery: "real estate agent phone house keys" },
  { date: "2027-03-10", topic: "Cotizador en tu página web: que el cliente calcule su precio solo", tags: ["diseño web", "precios", "automatización", "conversiones"], imgQuery: "calculator quote laptop customer" },
  { date: "2027-03-12", topic: "TikTok para negocios locales en Guadalajara: cómo empezar", tags: ["marketing digital", "TikTok", "redes sociales", "Guadalajara"], imgQuery: "filming smartphone small business video" },
  { date: "2027-03-15", topic: "Fotos de producto para tu tienda en línea: cómo tomarlas con tu celular", tags: ["e-commerce", "fotografía", "ventas", "PYMES"], imgQuery: "product photography smartphone table" },
  { date: "2027-03-17", topic: "Negocio sin local: cómo aparecer en Google con área de servicio", tags: ["SEO", "búsqueda local", "Google Maps", "PYMES"], imgQuery: "service van city map" },
  { date: "2027-03-19", topic: "Sistema para controlar la producción en talleres y fábricas pequeñas", tags: ["software a la medida", "industria", "PYMES", "Jalisco"], imgQuery: "small factory workshop production" },
  { date: "2027-03-22", topic: "Botón de WhatsApp en tu página: dónde ponerlo para que te escriban", tags: ["diseño web", "WhatsApp", "conversiones", "PYMES"], imgQuery: "website chat button phone" },
  { date: "2027-03-24", topic: "Página web para instaladores de minisplits en Guadalajara", tags: ["diseño web", "aire acondicionado", "servicios a domicilio", "Guadalajara"], imgQuery: "air conditioner installation technician" },
  { date: "2027-03-26", topic: "Resúmenes con IA de Google (AI Overviews): cómo aparecer con tu negocio", tags: ["IA", "SEO", "Google", "PYMES"], imgQuery: "google search smartphone screen" },
  { date: "2027-03-29", topic: "Página web para fabricantes y tiendas de calzado en Guadalajara", tags: ["diseño web", "calzado", "e-commerce", "Guadalajara"], imgQuery: "shoe store display leather shoes" },
  { date: "2027-03-31", topic: "Chatbot en tu página web o en WhatsApp: dónde conviene ponerlo", tags: ["chatbot", "IA", "WhatsApp", "diseño web"], imgQuery: "chatbot website laptop phone" },
  // -- Abril 2027 --
  { date: "2027-04-02", topic: "Google Merchant Center: cómo mostrar tus productos gratis en Google", tags: ["e-commerce", "Google", "SEO", "ventas"], imgQuery: "online store products laptop" },
  { date: "2027-04-05", topic: "Categorías de tu perfil de Google: cómo elegirlas bien", tags: ["SEO", "búsqueda local", "Google Maps", "PYMES"], imgQuery: "google maps business listing phone" },
  { date: "2027-04-07", topic: "Página web para salones de fiestas infantiles en Guadalajara", tags: ["diseño web", "eventos", "Día del Niño", "Guadalajara"], imgQuery: "kids birthday party balloons" },
  { date: "2027-04-09", topic: "Sistema para administrar rentas de casas y locales comerciales", tags: ["software a la medida", "inmobiliarias", "cobranza", "Guadalajara"], imgQuery: "house keys rental property" },
  { date: "2027-04-12", topic: "Página web para impermeabilizadoras en Guadalajara", tags: ["diseño web", "construcción", "servicios a domicilio", "Guadalajara"], imgQuery: "roof waterproofing worker" },
  { date: "2027-04-14", topic: "Página web para joyerías y fabricantes de joyería en Guadalajara", tags: ["diseño web", "joyería", "Guadalajara", "e-commerce"], imgQuery: "jewelry store display gold rings" },
  { date: "2027-04-16", topic: "Página web en inglés para vender a Estados Unidos desde Jalisco", tags: ["diseño web", "exportación", "B2B", "Jalisco"], imgQuery: "export shipping containers business" },
  { date: "2027-04-19", until: "2027-05-07", topic: "Tarjetas de regalo en línea para el Día de las Madres", tags: ["e-commerce", "Día de las Madres", "ventas", "México"], imgQuery: "gift card flowers mother" },
  { date: "2027-04-21", topic: "Página web para mudanzas y fletes en Guadalajara", tags: ["diseño web", "mudanzas", "logística", "Guadalajara"], imgQuery: "moving truck boxes movers" },
  { date: "2027-04-23", until: "2027-05-07", topic: "Reservaciones para el Día de las Madres: cómo tomarlas por WhatsApp", tags: ["WhatsApp", "restaurantes", "Día de las Madres", "automatización"], imgQuery: "restaurant family celebration table" },
  { date: "2027-04-26", topic: "Datos estructurados: cómo hacer que Google y la IA entiendan tu negocio", tags: ["SEO", "IA", "Google", "SEO técnico"], imgQuery: "code laptop website structure" },
  { date: "2027-04-28", until: "2027-05-21", topic: "Hot Sale: cómo preparar tu tienda en línea si eres un negocio pequeño", tags: ["e-commerce", "Hot Sale", "ventas", "México"], imgQuery: "online sale shopping laptop" },
  { date: "2027-04-30", topic: "Chatbot con IA: cuándo pasarle la conversación a una persona", tags: ["chatbot", "IA", "atención al cliente", "WhatsApp"], imgQuery: "customer service agent headset" },
  // -- Mayo 2027 --
  { date: "2027-05-03", topic: "Cómo vender productos sobre pedido en tu tienda en línea", tags: ["e-commerce", "ventas", "inventario", "PYMES"], imgQuery: "artisan workshop handmade product" },
  { date: "2027-05-05", topic: "Cómo responder una reseña negativa en Google sin perder clientes", tags: ["reseñas", "Google Maps", "reputación online", "PYMES"], imgQuery: "customer feedback phone review" },
  { date: "2027-05-07", topic: "Página web para empresas de limpieza en Guadalajara", tags: ["diseño web", "limpieza", "servicios a domicilio", "Guadalajara"], imgQuery: "cleaning service team office" },
  { date: "2027-05-10", topic: "Órdenes de servicio digitales para talleres y técnicos", tags: ["software a la medida", "automotriz", "servicios a domicilio", "PYMES"], imgQuery: "mechanic tablet workshop" },
  { date: "2027-05-12", topic: "Página web hackeada: cómo darte cuenta y qué hacer", tags: ["diseño web", "seguridad web", "mantenimiento", "PYMES"], imgQuery: "cyber security laptop warning" },
  { date: "2027-05-14", topic: "Tienda en línea para refaccionarias: catálogo por modelo de auto", tags: ["e-commerce", "refaccionarias", "automotriz", "Guadalajara"], imgQuery: "auto parts store shelves" },
  { date: "2027-05-17", topic: "Por qué ChatGPT da datos equivocados de tu negocio y cómo corregirlo", tags: ["IA", "ChatGPT", "reputación online", "PYMES"], imgQuery: "laptop ai chat screen" },
  { date: "2027-05-19", topic: "Página web para fotógrafos: cómo llenar tu agenda de graduaciones", tags: ["diseño web", "fotografía", "citas", "Guadalajara"], imgQuery: "graduation photographer camera" },
  { date: "2027-05-21", topic: "Pedidos de WhatsApp directo a una hoja de cálculo: cómo automatizarlo", tags: ["automatización", "WhatsApp", "productividad", "PYMES"], imgQuery: "spreadsheet orders laptop phone" },
  { date: "2027-05-24", topic: "Página web para estéticas caninas y tiendas de mascotas en Guadalajara", tags: ["diseño web", "mascotas", "citas", "Guadalajara"], imgQuery: "dog grooming salon" },
  { date: "2027-05-26", topic: "Vender en Instagram y en tu tienda en línea con un solo inventario", tags: ["e-commerce", "Instagram", "inventario", "PYMES"], imgQuery: "instagram shop smartphone products" },
  { date: "2027-05-28", topic: "Códigos QR rastreables: cómo saber si tus volantes y anuncios funcionan", tags: ["marketing digital", "códigos QR", "analítica", "PYMES"], imgQuery: "qr code flyer scan phone" },
  { date: "2027-05-31", topic: "Chatbot de WhatsApp para talleres mecánicos: citas y cotizaciones", tags: ["chatbot", "WhatsApp", "automotriz", "Guadalajara"], imgQuery: "car mechanic garage" },
  // -- Junio 2027 --
  { date: "2027-06-02", topic: "Página web para barberías en Guadalajara: citas en línea", tags: ["diseño web", "barberías", "citas", "Guadalajara"], imgQuery: "barber shop haircut" },
  { date: "2027-06-04", until: "2027-06-17", topic: "Día del Padre: cómo vender regalos personalizados por WhatsApp", tags: ["WhatsApp", "Día del Padre", "ventas", "e-commerce"], imgQuery: "personalized gift father" },
  { date: "2027-06-07", topic: "Página web para coaches y consultores: cómo conseguir clientes en línea", tags: ["diseño web", "servicios profesionales", "marketing digital", "PYMES"], imgQuery: "business coach meeting laptop" },
  { date: "2027-06-09", topic: "Cómo vender cursos en línea desde tu propia página web", tags: ["e-commerce", "cursos en línea", "diseño web", "PYMES"], imgQuery: "online course laptop learning" },
  { date: "2027-06-11", topic: "Página web para ferreterías y casas de materiales en Guadalajara", tags: ["diseño web", "ferreterías", "construcción", "Guadalajara"], imgQuery: "hardware store tools shelves" },
];

const brandImages = [
  "images/blog/diseno-web-guadalajara.jpg",
  "images/blog/chatbot-restaurante.jpg",
  "images/blog/seo-guadalajara.jpg",
  "images/blog/ia-operaciones-pymes.jpg",
  "images/blog/ecommerce-alto-desempeno.jpg",
  "images/blog/core-web-vitals-analytics.jpg",
  "images/blog/diseno-producto-wireframe.jpg",
];

// ── Helpers ──────────────────────────────────────────

// Slugs ya ocupados: el nombre de cada archivo mas sus aliases. Un tema que se
// fusiono con otro articulo queda como alias (aliases: ["/posts/<slug>/"]) y
// no debe volver a generarse, o Google ve dos articulos compitiendo.
function getUsedSlugs() {
  if (!fs.existsSync(CONTENT_DIR)) return [];
  const used = [];
  for (const f of fs.readdirSync(CONTENT_DIR).filter(f => f.endsWith('.md'))) {
    used.push(f.replace('.md', ''));
    const content = fs.readFileSync(path.join(CONTENT_DIR, f), 'utf8');
    const m = content.match(/^aliases:\s*\[(.*)\]/m);
    if (m) for (const a of m[1].matchAll(/\/posts\/([^/"]+)\/?/g)) used.push(a[1]);
  }
  return used;
}

// ¿Ya existe un artículo publicado con la fecha de hoy?
// Evita duplicados cuando varios triggers de respaldo corren el mismo día.
function alreadyPublishedOn(dateStr) {
  if (!fs.existsSync(CONTENT_DIR)) return false;
  return fs.readdirSync(CONTENT_DIR)
    .filter(f => f.endsWith('.md'))
    .some(f => {
      const content = fs.readFileSync(path.join(CONTENT_DIR, f), 'utf8');
      const m = content.match(/^date:\s*(\d{4}-\d{2}-\d{2})/m);
      return m && m[1] === dateStr;
    });
}

function slugify(text) {
  const s = text.toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  if (s.length <= 70) return s;
  return s.substring(0, 70).replace(/-[^-]*$/, '').replace(/-+$/, '');
}

// Un tema es elegible si no tiene "season", o si el mes actual está en su temporada
function isInSeason(topic, month) {
  if (!topic.season) return true;
  return topic.season.includes(month);
}

const today = () => new Date().toISOString().split('T')[0];

// Temas que todavía pueden salir: sin usar y sin vencer ("until").
function pendingTopics(date = today(), used = getUsedSlugs()) {
  return topics.filter(t => !used.includes(slugify(t.topic)) && (!t.until || date <= t.until));
}

// Elige el tema del día. Un tema con "date" nunca sale antes de esa fecha.
function pickTopic(date = today(), used = getUsedSlugs()) {
  const month = Number(date.slice(5, 7)); // 1-12
  const due = pendingTopics(date, used)
    .filter(t => isInSeason(t, month) && (!t.date || t.date <= date));

  // Sin temas nuevos no se publica nada: repetir un tema crea un segundo
  // articulo que compite con el primero en Google (canibalizacion).
  if (!due.length) return null;

  // Los de temporada van primero, el que vence antes: su ventana es corta y,
  // si una corrida falló, no deben perderse detrás de los demás.
  const seasonal = due.filter(t => t.until || t.season)
    .sort((a, b) => (a.until || '9999').localeCompare(b.until || '9999') || (a.date || '').localeCompare(b.date || ''));
  if (seasonal.length) return seasonal[0];

  // Luego el calendario, en orden de fecha.
  const planned = due.filter(t => t.date).sort((a, b) => a.date.localeCompare(b.date));
  if (planned.length) return planned[0];

  // Temas sin fecha: aleatorio para variar categorías
  return due[Math.floor(Math.random() * due.length)];
}

// ── Image APIs (Pexels → Unsplash → Brand fallback) ─

async function getPexelsImage(query) {
  if (!PEXELS_KEY) return null;
  try {
    const res = await fetch(
      `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=3&orientation=landscape`,
      { headers: { Authorization: PEXELS_KEY } }
    );
    const data = await res.json();
    if (data.photos && data.photos.length > 0) {
      const photo = data.photos[Math.floor(Math.random() * data.photos.length)];
      return {
        url: photo.src.large2x,
        credit: `${photo.photographer} / Pexels`
      };
    }
  } catch (e) {
    console.log('⚠️  Pexels no disponible.');
  }
  return null;
}

async function getUnsplashImage(query) {
  if (!UNSPLASH_KEY) return null;
  try {
    const res = await fetch(
      `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=3&orientation=landscape`,
      { headers: { Authorization: `Client-ID ${UNSPLASH_KEY}` } }
    );
    const data = await res.json();
    if (data.results && data.results.length > 0) {
      const photo = data.results[Math.floor(Math.random() * data.results.length)];
      return {
        url: photo.urls.regular,
        credit: `${photo.user.name} / Unsplash`
      };
    }
  } catch (e) {
    console.log('⚠️  Unsplash no disponible.');
  }
  return null;
}

async function getImage(query) {
  // Intentar Pexels primero, luego Unsplash, luego imagen de marca
  let img = await getPexelsImage(query);
  if (!img) img = await getUnsplashImage(query);
  if (!img) {
    img = {
      url: brandImages[Math.floor(Math.random() * brandImages.length)],
      credit: 'Unsplash'
    };
  }
  return img;
}

// ── Gemini AI Generation (with retry + fallback) ─────

const RETRY_DELAYS = [5000, 15000, 30000];

async function geminiGenerate(prompt, maxTokens = 2500) {
  for (const modelName of MODELS) {
    const model = genAI.getGenerativeModel({ model: modelName });
    for (let attempt = 0; attempt <= RETRY_DELAYS.length; attempt++) {
      try {
        const result = await model.generateContent({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          // Sin "temperature": Gemini 3 la ignora y Google avisa que los
          // modelos siguientes la rechazarán con error 400.
          generationConfig: {
            maxOutputTokens: maxTokens,
          },
        });
        // Gemini "piensa" antes de responder y esos tokens cuentan contra
        // maxOutputTokens: con un limite corto la respuesta sale vacia o cortada.
        // Una respuesta cortada no se publica; se intenta con el siguiente modelo.
        const finish = result.response.candidates?.[0]?.finishReason;
        if (finish === 'MAX_TOKENS') {
          console.log(`⚠️  ${modelName} se quedó sin tokens (respuesta cortada).`);
          break;
        }
        console.log(`🤖 Respondió ${modelName}`);
        return result.response.text().trim();
      } catch (err) {
        const isRetryable = err.message?.includes('503') || err.message?.includes('429') || err.message?.includes('overloaded') || err.message?.includes('high demand');
        if (isRetryable && attempt < RETRY_DELAYS.length) {
          const delay = RETRY_DELAYS[attempt];
          console.log(`⏳ ${modelName} no disponible (intento ${attempt + 1}), reintentando en ${delay / 1000}s...`);
          await new Promise(r => setTimeout(r, delay));
          continue;
        }
        console.log(`⚠️  ${modelName} falló: ${err.message}`);
        break;
      }
    }
    console.log(`🔄 Cambiando a siguiente modelo...`);
  }
  throw new Error('Todos los modelos de Gemini fallaron después de múltiples reintentos');
}

function articlePrompt(topic, date = today(), notes = '') {
  const fecha = new Date(`${date}T12:00:00Z`).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  return `Eres un experto en diseño web, IA y marketing digital para PYMES en Guadalajara, Jalisco. Trabajas en VonoaWeb, una agencia real de diseño web en Zapopan.

Escribe un artículo de blog de 900-1200 palabras sobre: "${topic}"

Se publica el ${fecha}. Tenlo en cuenta para no hablar de fechas pasadas como si fueran futuras; si el tema es de temporada, el consejo debe servir para la que viene. No hace falta mencionar la fecha.
${notes ? `\nIndicaciones para este tema: ${notes}\n` : ''}
REGLAS ESTRICTAS:
- Tono profesional pero cercano, como hablando con el dueño de un negocio local en Guadalajara
- Incluye datos y ejemplos específicos de Guadalajara/Zapopan/Jalisco cuando sea relevante
- Estructura: usa ## para H2 y ### para H3 (NO uses # para H1)
- Párrafos cortos (máximo 3 líneas cada uno)
- Incluye bullet points donde tenga sentido
- Incluye al menos una tabla comparativa si aplica al tema
- NO uses frases genéricas como "en el mundo digital actual", "en la era de la tecnología", "en el competitivo mundo de"
- NO empieces párrafos con "Es importante", "Cabe destacar", "Sin duda alguna"
- Si mencionas precios de VonoaWeb, usa SOLO estos (MXN, IVA no incluido; vigentes en https://vonoaweb.com/precios.html): páginas web en pago único: Landing Express $5,900 (1 página, hasta 3 secciones), Sistema Web Activo $9,900 (hasta 5 secciones o páginas, textos redactados por nosotros) y tienda en línea desde $14,900; Sistema Captación IA 360 $14,900 de instalación + $3,500 al mes (página + agente con IA en WhatsApp + seguimiento automático); Asistente IA $4,999 de instalación + $2,999 al mes; automatización de procesos $2,999 de instalación + $1,999 al mes por automatización; Plan Cuidado & Google Maps $1,490 al mes; marketing digital + SEO $4,900 al mes. NO uses los nombres Impulso, Presencia Pro ni Transformación IA (ya no existen) (el presupuesto de anuncios se paga aparte); SEO para IA (que ChatGPT, Gemini y Meta AI recomienden el negocio) desde $2,999 al mes por sitio (vigente en https://vonoaweb.com/seo-para-ia.html); software a la medida: cotización personalizada, se paga una sola vez y el código es del cliente, sin rentas mensuales ni licencias por usuario (no des un precio)
- NO inventes casos de clientes, nombres de negocios, testimonios ni porcentajes de resultados. Si das una estadística, que sea conocida y atribuida a su fuente (Google, INEGI, AMVO); si no la conoces con certeza, no la pongas
- NO inventes fechas de eventos ni plazos (Hot Sale, Buen Fin, expos, trámites del SAT): da solo fechas fijas y conocidas, como el 14 de febrero o el 10 de mayo, y para las demás remite a la fuente oficial (AMVO, SAT o el organizador)
- Enlaza en el texto, con Markdown, a la página de VonoaWeb que corresponda: [servicios](https://vonoaweb.com/servicios.html), [precios](https://vonoaweb.com/precios.html), [portafolio](https://vonoaweb.com/portafolio.html), [chatbot con IA para WhatsApp](https://vonoaweb.com/chatbot-whatsapp-ia.html), [tienda en línea](https://vonoaweb.com/tienda-en-linea.html) , [software a la medida](https://vonoaweb.com/software-a-la-medida.html), [SEO local y marketing digital](https://vonoaweb.com/seo-local-guadalajara.html), [SEO para IA](https://vonoaweb.com/seo-para-ia.html), [automatización de procesos](https://vonoaweb.com/automatizacion-de-procesos.html) o, si el artículo es de ese giro, páginas web para [dentistas](https://vonoaweb.com/paginas-web-para-dentistas.html), [médicos y consultorios](https://vonoaweb.com/paginas-web-para-medicos.html), [restaurantes](https://vonoaweb.com/paginas-web-para-restaurantes.html) o [abogados](https://vonoaweb.com/paginas-web-para-abogados.html)
- Termina con una conclusión que invite a solicitar un [video-diagnóstico gratis de 5 minutos](https://vonoaweb.com/maqueta-gratis.html) sobre su Google Maps, visibilidad en ChatGPT y WhatsApp, o a contactar a VonoaWeb en [vonoaweb.com/contacto.html](https://vonoaweb.com/contacto.html)
- NO incluyas el título principal (H1), empieza directo con el contenido
- Escribe en español de México natural (usa "tú", no "usted")
- NO incluyas "Artículo escrito con IA" ni disclaimers
- Que cada sección aporte valor real, no relleno`;
}

async function generateArticle(topic, date, notes) {
  return geminiGenerate(articlePrompt(topic, date, notes), 12000);
}

async function generateAltText(title) {
  const prompt = `Basado en este título de artículo: "${title}"
Genera UN SOLO alt text descriptivo para una imagen de blog.
REGLAS:
- Mínimo 40 caracteres, máximo 125 caracteres
- Debe ser una frase descriptiva completa
- Incluir "Guadalajara" o "Zapopan" si aplica al tema
- NO uses comillas
- Devuelve SOLO el texto, sin explicaciones ni prefijos
Ejemplo: "Consultorio médico moderno con diseño web profesional en Guadalajara"`;

  const result = (await geminiGenerate(prompt, 8192)).replace(/"/g, '');
  // Fallback si la respuesta es muy corta
  if (result.length < 30) return `${title} - VonoaWeb Guadalajara`;
  return result;
}

async function generateDescription(title, content) {
  const prompt = `Genera una meta description SEO para este artículo de blog.
Título: "${title}"
Primeras líneas: "${content.substring(0, 500)}"
REGLAS:
- Mínimo 120 caracteres, máximo 155 caracteres
- Incluir la ubicación (Guadalajara/Zapopan) si aplica
- Incluir un call to action sutil al final
- NO uses comillas
- Devuelve SOLO el texto de la meta description, nada más
Ejemplo: "Descubre cómo el SEO local puede ayudar a tu negocio en Guadalajara a aparecer en Google. Guía completa con estrategias probadas."`;

  const result = (await geminiGenerate(prompt, 8192)).replace(/"/g, '');
  // Fallback si la respuesta es muy corta
  if (result.length >= 50) return result.length > 160 ? result.slice(0, 157).replace(/\s+\S*$/, '') + '...' : result;
  // Respaldo: el primer parrafo del articulo, recortado a 155 caracteres
  const firstPara = content.split('\n').find(l => l.trim() && !l.startsWith('#') && !l.startsWith('|') && !l.trim().startsWith('*')) || title;
  const plain = firstPara.replace(/[*_`#>\[\]]/g, '').replace(/\(https?:[^)]*\)/g, '').replace(/"/g, '').trim();
  return plain.length > 155 ? plain.slice(0, 152).replace(/\s+\S*$/, '') + '...' : plain;
}

// ── Main ─────────────────────────────────────────────

async function main() {
  const date = today();

  // Idempotencia: si ya se publicó hoy, no hacer nada (varios triggers de respaldo)
  if (alreadyPublishedOn(date)) {
    console.log(`✋ Ya existe un artículo con fecha ${date}. Nada que hacer.`);
    return;
  }

  const picked = pickTopic(date);
  if (!picked) {
    const next = pendingTopics(date).map(t => t.date).filter(d => d && d > date).sort()[0];
    if (next) {
      console.log(`✋ Hoy no toca tema. El siguiente está programado para el ${next}.`);
      return;
    }
    // En rojo, no en verde: así GitHub avisa en vez de pasar en silencio.
    throw new Error('No quedan temas por publicar. Agrega temas con fecha a la lista `topics` en scripts/generate-post.js.');
  }
  const { topic, tags, imgQuery, notes } = picked;
  const slug = slugify(topic);

  console.log(`\n🚀 Generando artículo: "${topic}"`);
  console.log(`📅 Fecha: ${date}`);
  console.log(`🔗 Slug: ${slug}\n`);

  // Generar contenido e imagen en paralelo
  const [content, altText, img] = await Promise.all([
    generateArticle(topic, date, notes),
    generateAltText(topic),
    getImage(imgQuery),
  ]);

  // Meta description depende del contenido
  // Un articulo cortado o muy corto no se publica: es contenido de baja
  // calidad para Google. Mejor no publicar ese dia que publicar a medias.
  const words = content.split(/\s+/).length;
  const lastChar = content.trim().slice(-1);
  if (words < 700 || !'.!?)'.includes(lastChar)) {
    throw new Error(`Artículo incompleto (${words} palabras, termina en "${content.trim().slice(-40)}"). No se publica.`);
  }

  const description = await generateDescription(topic, content);

  const frontmatter = `---
title: "${topic}"
date: ${date}
draft: false
slug: "${slug}"
description: "${description}"
tags: [${tags.map(t => `"${t}"`).join(', ')}]
author: "VonoaWeb"
image: "${img.url}"
imageAlt: "${altText}"
imageCredit: "${img.credit}"
---

${content}
`;

  if (!fs.existsSync(CONTENT_DIR)) {
    fs.mkdirSync(CONTENT_DIR, { recursive: true });
  }

  const outFile = path.join(CONTENT_DIR, `${slug}.md`);
  if (fs.existsSync(outFile)) {
    // Nunca reescribir un articulo publicado: cambiaria su contenido y su fecha.
    throw new Error(`Ya existe ${slug}.md; no se sobrescribe.`);
  }
  fs.writeFileSync(outFile, frontmatter);

  console.log(`✅ Artículo generado: ${slug}.md`);
  console.log(`📝 Alt text: ${altText}`);
  console.log(`🖼️  Imagen: ${img.url}`);
  console.log(`🔍 Crédito: ${img.credit}`);
  console.log(`📋 Descripción SEO: ${description}`);
  console.log(`📊 Palabras: ~${content.split(/\s+/).length}`);

  // Aviso con tres semanas de anticipación (amarillo en el resumen de la
  // corrida en GitHub Actions) para agregar temas antes de que se acaben.
  const left = pendingTopics(date);
  if (left.length <= 9) {
    const last = left.map(t => t.date).filter(Boolean).sort().pop();
    console.log(`::warning::Quedan ${left.length} temas por publicar${last ? ` (el último programado para el ${last})` : ''}. Agrega más en scripts/generate-post.js.`);
  }
}

// Exports para pruebas (no se ejecuta main al importar)
export { topics, slugify, isInSeason, pickTopic, pendingTopics, alreadyPublishedOn, articlePrompt };

// Solo ejecuta main() cuando se corre el script directamente (node generate-post.js)
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(err => {
    console.error('❌ Error:', err.message);
    process.exit(1);
  });
}
