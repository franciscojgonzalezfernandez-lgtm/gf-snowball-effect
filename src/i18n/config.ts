export const locales = ['en', 'de', 'es'] as const;
export type Locale = (typeof locales)[number];

/** x-default locale and fallback for undetected languages. */
export const defaultLocale: Locale = 'en';

export const localeMeta: Record<
  Locale,
  { label: string; short: string; htmlLang: string; hreflang: string; ogLocale: string }
> = {
  en: { label: 'English', short: 'EN', htmlLang: 'en', hreflang: 'en', ogLocale: 'en_US' },
  de: { label: 'Deutsch', short: 'DE', htmlLang: 'de-CH', hreflang: 'de', ogLocale: 'de_CH' },
  es: { label: 'Español', short: 'ES', htmlLang: 'es', hreflang: 'es', ogLocale: 'es_ES' },
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (locales as readonly string[]).includes(value);
}

/** Pick the best supported locale from an Accept-Language header. */
export function negotiateLocale(header: string | null): Locale {
  if (!header) return defaultLocale;
  const ranked = header
    .split(',')
    .map((part) => {
      const [tag = '', q] = part.trim().split(';q=');
      return { lang: tag.toLowerCase().split('-')[0], q: q ? Number(q) : 1 };
    })
    .sort((a, b) => b.q - a.q);
  return ranked.find((r) => isLocale(r.lang))?.lang as Locale ?? defaultLocale;
}
