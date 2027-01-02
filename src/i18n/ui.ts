export const locales = ['es', 'en'] as const;
export type Locale = (typeof locales)[number];

export function localeFromPath(path: string): Locale {
  return path === '/en' || path.startsWith('/en/') ? 'en' : 'es';
}

export function stripLocale(path: string) {
  const bare = path.replace(/^\/en(?=\/|$)/, '') || '/';
  return bare.endsWith('/') ? bare : `${bare}/`;
}

/** Rutas que ya tienen versión en inglés. El resto sigue en español. */
const translated = new Set(['/', '/agenda/', '/book/', '/contacto/']);

export function localePath(locale: Locale, path: string) {
  const bare = stripLocale(path);
  if (bare === '/agenda/' || bare === '/book/') {
    return locale === 'en' ? '/en/book/' : '/agenda/';
  }
  if (locale === 'es') return bare === '/book/' ? '/agenda/' : bare;
  if (!translated.has(bare)) return '/en/';
  return bare === '/' ? '/en/' : `/en${bare}`;
}

export function agendaPath(locale: Locale) {
  return locale === 'en' ? '/en/book/' : '/agenda/';
}

export function contactoPath(locale: Locale, servicio = 'otro') {
  const base = locale === 'en' ? '/en/contacto/' : '/contacto/';
  return `${base}?servicio=${servicio}`;
}

export function homeHash(locale: Locale, hash: string) {
  const base = locale === 'en' ? '/en/' : '/';
  return `${base}${hash}`;
}

export const ui = {
  es: {
    skip: 'Saltar al contenido',
    menu: 'Menú',
    close: 'Cerrar menú',
    lang: 'Idioma',
    cta: 'Agenda una llamada',
    nav: [
      { href: '/', label: 'Inicio', hash: false },
      { href: '/servicios/', label: 'Servicios', hash: false },
      { href: '/#como-trabajo', label: 'Cómo trabajo', hash: true },
      { href: '/#taller', label: 'Taller', hash: true },
      { href: '/#quien-soy', label: 'Quién soy', hash: true },
      { href: '/#preguntas', label: 'Preguntas', hash: true },
    ],
    helpTitle: 'Cómo te ayudo',
    help: [
      { href: '/servicios/#diagnostico', label: 'Diagnóstico de tu operación' },
      { href: '/servicios/#implementacion', label: 'Implementación 1 a 1 en vivo' },
      { href: '/servicios/#equipo', label: 'Tu equipo de asistentes, llave en mano' },
      { href: '/servicios/#web', label: 'Tu web lista para vender' },
      { href: '/#taller', label: 'Taller' },
    ],
    more: 'Más',
    talk: 'Hablemos',
    agenda: 'Agenda',
    podcast: 'Podcast',
    faq: 'Preguntas frecuentes',
    press: 'Prensa y podcasts: escríbeme a',
    callLine: 'Hablemos de tu negocio: 30 minutos gratis por Google Meet',
    motto: 'Crea. Organiza. Manifiesta.',
    where: 'Desde Manta, Ecuador · Online a cualquier país',
    pay: 'Pagos: tarjeta, transferencia o Deuna (Ecuador); PayPal para otros países.',
    rights: '© 2026 Marian Montilla · Bellarulox',
  },
  en: {
    skip: 'Skip to content',
    menu: 'Menu',
    close: 'Close menu',
    lang: 'Language',
    cta: 'Book a call',
    nav: [
      { href: '/en/', label: 'Home', hash: false },
      { href: '/en/#servicios', label: 'Services', hash: true },
      { href: '/en/#como-trabajo', label: 'How I work', hash: true },
      { href: '/en/#taller', label: 'Workshop', hash: true },
      { href: '/en/#quien-soy', label: 'About', hash: true },
      { href: '/en/#preguntas', label: 'Questions', hash: true },
    ],
    helpTitle: 'How I help',
    help: [
      { href: '/en/#servicios', label: 'AI operations diagnostic' },
      { href: '/en/#servicios', label: 'Live 1-to-1 implementation' },
      { href: '/en/#servicios', label: 'Your turnkey team of bots' },
      { href: '/en/#taller', label: 'Workshop' },
    ],
    more: 'More',
    talk: 'Let us talk',
    agenda: 'Book',
    podcast: 'Podcast',
    faq: 'Frequently asked questions',
    press: 'Press & podcasts: email',
    callLine: "Let's talk about your business · 30 min via Google Meet",
    motto: 'Create. Organize. Manifest.',
    where: 'From Manta, Ecuador · Online for any country',
    pay: 'Payments: card, transfer or Deuna (Ecuador); PayPal for other countries.',
    rights: '© 2026 Marian Montilla · Bellarulox',
  },
} as const;
