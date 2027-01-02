export const BOOKING_URL = 'https://calendar.app.google/4j9N5qTFjie7effs7';
export const WHATSAPP_URL = 'https://wa.me/message/I6J7NRND3L7DB1';
export const WORKSHOP_WAITLIST_URL = 'https://taller.bellarulox.com/lista-espera';
export const EMAIL = 'marianm@bellarulox.com';
export const SITIOS_URL = 'https://sitios.bellarulox.com/';
export const GUMROAD_URL = 'https://bellarulox.gumroad.com/';
export const KIT_URL = 'https://bellarulox.gumroad.com/l/protocolo-uso-seguro';

/** Mismo formulario Kit que ya usa el sitio (fc551c7a63 → 7554780). TODO Marian: confirmar etiqueta. */
export const KIT_FORM_URL = 'https://app.kit.com/forms/7554780/subscriptions';
export const KIT_FORM_PAGE = 'https://deft-mover-9183.kit.com/fc551c7a63';

export const SPOTIFY_SHOW = 'https://open.spotify.com/show/3yxnEvf6hurBN4opbrD7AW';
export const SPOTIFY_EMBED =
  'https://open.spotify.com/embed/show/3yxnEvf6hurBN4opbrD7AW?utm_source=generator&si=c31a081db0f4400e';
export const APPLE_PODCAST = 'https://podcasts.apple.com/cm/podcast/del-caos-al-foco/id1565590418';
export const YOUTUBE = 'https://www.youtube.com/@MarianMOnline';

export const SOCIALS = [
  { label: 'Spotify', href: SPOTIFY_SHOW },
  { label: 'Apple Podcasts', href: APPLE_PODCAST },
  { label: 'YouTube', href: YOUTUBE },
  { label: 'Instagram', href: 'https://www.instagram.com/bellarulox' },
  { label: 'TikTok', href: 'https://www.tiktok.com/@bellarulox' },
  { label: 'Threads', href: 'https://www.threads.com/@bellarulox' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/marianmontilla/' },
] as const;

export const JOB_TITLE = 'Consultora de IA y operaciones para negocios';

/**
 * URL /exec de la aplicación web de Google Apps Script que guarda
 * las respuestas de /agenda (pestaña Agenda) y /gracias (pestaña Preparación)
 * en Google Sheets y envía el correo a marianm@bellarulox.com.
 * Pasos: docs/conectar-formulario.md
 */
export const AGENDA_FORM_ENDPOINT = '';

/**
 * Los formularios están desactivados: /agenda muestra directamente Google Calendar
 * y /contacto muestra el correo y WhatsApp.
 * FORMULARIOS_ACTIVOS muestra el formulario de /agenda y el de /contacto.
 * /gracias tiene su propio indicador: GRACIAS_FORMULARIO_VISIBLE.
 */
export const FORMULARIOS_ACTIVOS: boolean = false;
export const MOSTRAR_FORMULARIOS = FORMULARIOS_ACTIVOS && Boolean(AGENDA_FORM_ENDPOINT.trim());

/**
 * Página de reservas de Google Calendar (Hablemos de tu negocio, 30 min, Google Meet)
 * en su versión para insertar en una web (?gv=true). Comprobado el 28 de diciembre de 2026:
 * Google permite insertarla en un iframe.
 */
export const BOOKING_EMBED_URL =
  'https://calendar.google.com/calendar/appointments/schedules/AcZssZ1UyVSY3JOLC7Pwg6GCcg8MCI5bI4FKu0ILAkvOlrxfBfg0xftWxpz8oTvc7y8QWIFc5bm_ybmj?gv=true';

/** Formulario de /gracias y enlace desde /agenda. Activar cuando el formulario esté conectado. */
export const GRACIAS_FORMULARIO_VISIBLE: boolean = false;
