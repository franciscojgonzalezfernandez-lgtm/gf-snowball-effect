import type { Locale } from './config';
import type { RouteKey } from './routes';

type PageCopy = { title: string; description: string; heading: string };

type Dictionary = {
  tagline: string;
  skipToContent: string;
  languageSwitcher: string;
  nav: Record<'services' | 'work' | 'about' | 'blog' | 'contact', string>;
  cta: { start: string; work: string };
  footer: { rights: string; imprint: string; privacy: string };
  comingSoon: string;
  pages: Record<RouteKey, PageCopy>;
};

/** UI strings. German uses informal "du" and Swiss spelling (ss, no ß). */
export const ui: Record<Locale, Dictionary> = {
  en: {
    tagline: 'Small moves. Compounding growth.',
    skipToContent: 'Skip to content',
    languageSwitcher: 'Change language',
    nav: { services: 'Services', work: 'Work', about: 'About', blog: 'Insights', contact: 'Contact' },
    cta: { start: 'Start your project', work: 'See our work' },
    footer: { rights: 'All rights reserved.', imprint: 'Imprint', privacy: 'Privacy' },
    comingSoon: 'This page is being built.',
    pages: {
      home: {
        title: 'Web development, SEO, GEO & AI automation agency in Switzerland',
        description:
          'GF Snowball Effect builds fast websites and apps, ranks them on Google and AI search, and automates your business with AI. Based in Switzerland, serving DACH and Spain.',
        heading: 'Small moves. Compounding growth.',
      },
      services: {
        title: 'Services',
        description: 'Web & app development, SEO, GEO, digital marketing, AI automation and IT consulting.',
        heading: 'Services',
      },
      work: { title: 'Case studies', description: 'Real projects with measurable results.', heading: 'Our work' },
      about: {
        title: 'About us',
        description: 'Engineering and marketing under one roof. Meet the team behind GF Snowball Effect.',
        heading: 'About GF Snowball Effect',
      },
      blog: {
        title: 'Insights',
        description: 'Practical articles on SEO, GEO, web development and AI automation.',
        heading: 'Insights',
      },
      start: {
        title: 'Start your project',
        description: 'Tell us what you need in a few steps and get a tailored proposal.',
        heading: 'Start your project',
      },
      contact: { title: 'Contact', description: 'Get in touch with GF Snowball Effect.', heading: 'Contact' },
      imprint: { title: 'Imprint', description: 'Legal information about GF Snowball Effect.', heading: 'Imprint' },
      privacy: {
        title: 'Privacy policy',
        description: 'How GF Snowball Effect processes personal data (revDSG / GDPR).',
        heading: 'Privacy policy',
      },
    },
  },
  de: {
    tagline: 'Kleine Schritte. Exponentielles Wachstum.',
    skipToContent: 'Zum Inhalt springen',
    languageSwitcher: 'Sprache wechseln',
    nav: { services: 'Leistungen', work: 'Projekte', about: 'Über uns', blog: 'Insights', contact: 'Kontakt' },
    cta: { start: 'Starte dein Projekt', work: 'Unsere Projekte' },
    footer: { rights: 'Alle Rechte vorbehalten.', imprint: 'Impressum', privacy: 'Datenschutz' },
    comingSoon: 'Diese Seite ist im Aufbau.',
    pages: {
      home: {
        title: 'Agentur für Webentwicklung, SEO, GEO & KI-Automatisierung in der Schweiz',
        description:
          'GF Snowball Effect baut schnelle Websites und Apps, bringt sie in Google und KI-Suchen nach oben und automatisiert dein Business mit KI. Aus der Schweiz für die DACH-Region und Spanien.',
        heading: 'Kleine Schritte. Exponentielles Wachstum.',
      },
      services: {
        title: 'Leistungen',
        description: 'Web- & App-Entwicklung, SEO, GEO, Online-Marketing, KI-Automatisierung und IT-Beratung.',
        heading: 'Leistungen',
      },
      work: { title: 'Projekte', description: 'Echte Projekte mit messbaren Ergebnissen.', heading: 'Unsere Projekte' },
      about: {
        title: 'Über uns',
        description: 'Technik und Marketing aus einer Hand. Lerne das Team hinter GF Snowball Effect kennen.',
        heading: 'Über GF Snowball Effect',
      },
      blog: {
        title: 'Insights',
        description: 'Praxisnahe Artikel zu SEO, GEO, Webentwicklung und KI-Automatisierung.',
        heading: 'Insights',
      },
      start: {
        title: 'Starte dein Projekt',
        description: 'Erzähl uns in wenigen Schritten, was du brauchst, und erhalte ein massgeschneidertes Angebot.',
        heading: 'Starte dein Projekt',
      },
      contact: { title: 'Kontakt', description: 'Nimm Kontakt mit GF Snowball Effect auf.', heading: 'Kontakt' },
      imprint: { title: 'Impressum', description: 'Rechtliche Angaben zu GF Snowball Effect.', heading: 'Impressum' },
      privacy: {
        title: 'Datenschutzerklärung',
        description: 'Wie GF Snowball Effect Personendaten bearbeitet (revDSG / DSGVO).',
        heading: 'Datenschutzerklärung',
      },
    },
  },
  es: {
    tagline: 'Pequeños pasos. Crecimiento exponencial.',
    skipToContent: 'Saltar al contenido',
    languageSwitcher: 'Cambiar idioma',
    nav: { services: 'Servicios', work: 'Proyectos', about: 'Nosotros', blog: 'Insights', contact: 'Contacto' },
    cta: { start: 'Empieza tu proyecto', work: 'Ver proyectos' },
    footer: { rights: 'Todos los derechos reservados.', imprint: 'Aviso legal', privacy: 'Privacidad' },
    comingSoon: 'Esta página está en construcción.',
    pages: {
      home: {
        title: 'Agencia de desarrollo web, SEO, GEO y automatización con IA en Suiza',
        description:
          'GF Snowball Effect crea webs y apps rápidas, las posiciona en Google y en buscadores de IA y automatiza tu negocio con IA. Desde Suiza para DACH y España.',
        heading: 'Pequeños pasos. Crecimiento exponencial.',
      },
      services: {
        title: 'Servicios',
        description: 'Desarrollo web y de apps, SEO, GEO, marketing digital, automatización con IA y consultoría IT.',
        heading: 'Servicios',
      },
      work: { title: 'Casos de éxito', description: 'Proyectos reales con resultados medibles.', heading: 'Proyectos' },
      about: {
        title: 'Sobre nosotros',
        description: 'Ingeniería y marketing bajo un mismo techo. Conoce al equipo de GF Snowball Effect.',
        heading: 'Sobre GF Snowball Effect',
      },
      blog: {
        title: 'Insights',
        description: 'Artículos prácticos sobre SEO, GEO, desarrollo web y automatización con IA.',
        heading: 'Insights',
      },
      start: {
        title: 'Empieza tu proyecto',
        description: 'Cuéntanos qué necesitas en unos pasos y recibe una propuesta a medida.',
        heading: 'Empieza tu proyecto',
      },
      contact: { title: 'Contacto', description: 'Ponte en contacto con GF Snowball Effect.', heading: 'Contacto' },
      imprint: { title: 'Aviso legal', description: 'Información legal de GF Snowball Effect.', heading: 'Aviso legal' },
      privacy: {
        title: 'Política de privacidad',
        description: 'Cómo GF Snowball Effect trata los datos personales (revDSG / RGPD).',
        heading: 'Política de privacidad',
      },
    },
  },
};
