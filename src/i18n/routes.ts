import { locales, type Locale } from './config';

/**
 * Localized path segments per page. Adding a key here creates the page in all
 * locales (see src/pages/[locale]/[...slug].astro). Slugs must be unique per locale.
 */
export const routes = {
  home: { en: '', de: '', es: '' },
  services: { en: 'services', de: 'leistungen', es: 'servicios' },
  work: { en: 'work', de: 'projekte', es: 'proyectos' },
  about: { en: 'about', de: 'ueber-uns', es: 'sobre-nosotros' },
  blog: { en: 'blog', de: 'blog', es: 'blog' },
  start: { en: 'start-project', de: 'projekt-starten', es: 'empezar-proyecto' },
  contact: { en: 'contact', de: 'kontakt', es: 'contacto' },
  faq: { en: 'faq', de: 'haeufige-fragen', es: 'preguntas-frecuentes' },
  imprint: { en: 'legal/imprint', de: 'rechtliches/impressum', es: 'legal/aviso-legal' },
  privacy: { en: 'legal/privacy', de: 'rechtliches/datenschutz', es: 'legal/privacidad' },
} as const satisfies Record<string, Record<Locale, string>>;

export type RouteKey = keyof typeof routes;

export const routeKeys = Object.keys(routes) as RouteKey[];

/** Absolute path (with trailing slash) of a page in a given locale. */
export function pathFor(key: RouteKey, locale: Locale): string {
  const segments = [locale, routes[key][locale]].filter(Boolean);
  return `/${segments.join('/')}/`;
}

/** Paths of the same page in every locale — used for hreflang and the language switcher. */
export function alternatesFor(key: RouteKey): Record<Locale, string> {
  return Object.fromEntries(locales.map((l) => [l, pathFor(key, l)])) as Record<Locale, string>;
}
