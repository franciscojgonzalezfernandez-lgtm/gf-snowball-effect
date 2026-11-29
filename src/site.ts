/** Global brand / entity data. Feeds meta tags and JSON-LD (keep consistent everywhere for SEO/GEO). */
export const site = {
  name: 'GF Snowball Effect',
  legalName: 'Gonzalez Fernandez Snowball Effect',
  url: 'https://gfsnowballeffect.ch',
  email: 'hello@gfsnowballeffect.ch',
  founder: 'Javi González Fernández',
  country: 'CH',
  areaServed: ['CH', 'DE', 'AT', 'ES'],
  themeColor: '#050F24',
  /** Public profiles for `sameAs` (task T-5). */
  sameAs: [] as string[],
} as const;
