/**
 * TODO lo que cambia del evento vive aquí. Si hay que cambiar un dato,
 * se cambia en este archivo y nada más.
 */
export const evento = {
  nombre: "Dimensión de Gloria",
  subtitulo: "Entrada gratuita con inscripción previa",
  organiza: "Restauración Vida Nueva",
  // Fecha y hora en hora de Madrid (CET/CEST). Es lo que ve la gente.
  inicio: "2026-12-17T19:00:00+01:00",
  etiquetaFecha: "Jueves 17 de diciembre de 2026",
  etiquetaHora: "19:00 h",
  lugar: "Avinguda de Sant Joan Baptista de la Salle, 13",
  ciudad: "43850 Cambrils (Tarragona)",
  // Hasta cuándo se puede inscribir (hora de Madrid). Después se cierra sola.
  cierreInscripcion: "2026-12-10T23:59:00+01:00",
  // Bloque de donación voluntaria (opcional). El enlace va en la variable DONACION_URL.
  donacion: {
    titulo: "Apoya la obra (opcional)",
    texto: "La entrada es gratuita. Si deseas colaborar con la obra de la iglesia, puedes hacerlo de forma voluntaria.",
  },
  // Aforo real de la sala. Se guarda también en la base de datos (tabla config_evento).
  aforo: 350,
  entradaGratis: true,
  // Contacto que aparece en la web para dudas.
  whatsapp: "",
  // Texto de la casilla de consentimiento (RGPD). Revísalo con tu asesor antes de publicar.
  consentimiento:
    "Acepto que mis datos se usen solo para gestionar mi inscripción y enviarme mi entrada. Puedo pedir su borrado en cualquier momento.",
  colores: {
    fondo: "#0d0b09",
    tinta: "#f5efe6",
    acento: "#d9a441",
  },
} as const;

export const URL_PUBLICA = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
