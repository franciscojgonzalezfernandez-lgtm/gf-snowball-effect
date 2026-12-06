/** Global brand / entity data. Feeds meta tags and JSON-LD (keep consistent everywhere for SEO/GEO). */
export const site = {
  name: 'GF Snowball Effect',
  legalName: 'Gonzalez Fernandez Snowball Effect',
  url: 'https://gf-snowball-effect.ch',
  email: 'hello@gf-snowball-effect.ch',
  founder: 'Javi González Fernández',
  /** Company founded July 2026 (own projects since January 2026). Organization `foundingDate`. */
  foundingDate: '2026-07',
  country: 'CH',
  /** Legal entity behind the brand (imprint, privacy policy, Organization JSON-LD). */
  legal: {
    owner: 'Francisco Javier González Fernández',
    streetAddress: 'Josefstrasse 4',
    postalCode: '8610',
    locality: 'Uster',
    region: 'ZH',
    phone: '+41 76 638 18 70',
  },
  areaServed: ['CH', 'DE', 'AT', 'ES'],
  themeColor: '#FFFFFF',
  /** Public profiles for `sameAs` (task T-5). */
  sameAs: [] as string[],
  /** Calendly event link shown after the wizard (task T-7). Empty hides the booking CTA. */
  calendlyUrl: '' as string,
  /** IndexNow key (public by design): served at `/<key>.txt`, sent with every ping. */
  indexNowKey: 'c7ad6115a1975d2f9126392158ac6b29',
} as const;
