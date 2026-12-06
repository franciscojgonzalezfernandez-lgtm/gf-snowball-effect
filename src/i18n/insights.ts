import type { Locale } from './config';

/**
 * Insights (blog) UI copy. Article bodies live in src/content/blog/{locale}/*.mdx.
 * No em/en dashes in visible copy; German uses "du" and Swiss spelling (ss, no ß).
 */

export const insightCategories = ['geo', 'seo', 'development', 'ai', 'marketing'] as const;
export type InsightCategory = (typeof insightCategories)[number];

type InsightsCopy = {
  eyebrow: string;
  lead: string;
  categories: Record<InsightCategory, string>;
  filterLabel: string;
  all: string;
  featured: string;
  readMore: string;
  minRead: (minutes: number) => string;
  published: string;
  updated: string;
  by: string;
  answerTitle: string;
  takeawaysTitle: string;
  tocTitle: string;
  faqTitle: string;
  sourcesTitle: string;
  relatedTitle: string;
  authorTitle: string;
  authorBio: string;
  authorLink: string;
  rss: string;
  empty: string;
  home: { eyebrow: string; heading: string; lead: string; all: string };
  serviceReading: string;
  cta: { title: string; text: string; button: string };
  progress: string;
};

export const insights: Record<Locale, InsightsCopy> = {
  en: {
    eyebrow: 'Insights',
    lead: 'Field notes on getting found on Google and in AI answers, building fast websites and automating the busywork. Written by the people who do the work, with sources.',
    categories: { geo: 'GEO & AI search', seo: 'SEO', development: 'Web development', ai: 'AI & automation', marketing: 'Marketing' },
    filterLabel: 'Filter by topic',
    all: 'All topics',
    featured: 'Latest',
    readMore: 'Read article',
    minRead: (m) => `${m} min read`,
    published: 'Published',
    updated: 'Updated',
    by: 'By',
    answerTitle: 'The short answer',
    takeawaysTitle: 'Key takeaways',
    tocTitle: 'On this page',
    faqTitle: 'Frequently asked questions',
    sourcesTitle: 'Sources',
    relatedTitle: 'Keep reading',
    authorTitle: 'About the author',
    authorBio:
      'Founder of GF Snowball Effect. Full-stack engineer since 2017 with seven years at Telefónica, the last three as tech lead, Scrum Master and architect. Computer engineer with an MBA in digital marketing. He builds, ranks and automates the sites he writes about.',
    authorLink: 'More about Javi',
    rss: 'RSS feed',
    empty: 'No articles in this topic yet.',
    home: {
      eyebrow: 'Insights',
      heading: 'Learn what compounds',
      lead: 'Practical guides on SEO, GEO, performance and AI automation. No fluff, just what works.',
      all: 'All insights',
    },
    serviceReading: 'Related reading',
    cta: {
      title: 'Want this done for you?',
      text: 'Tell us where you are today. You get a first assessment within one business day.',
      button: 'Start your project',
    },
    progress: 'Reading progress',
  },
  de: {
    eyebrow: 'Insights',
    lead: 'Praxiswissen dazu, wie du auf Google und in KI-Antworten gefunden wirst, schnelle Websites baust und Routinearbeit automatisierst. Geschrieben von den Leuten, die es umsetzen, mit Quellen.',
    categories: { geo: 'GEO & KI-Suche', seo: 'SEO', development: 'Webentwicklung', ai: 'KI & Automatisierung', marketing: 'Marketing' },
    filterLabel: 'Nach Thema filtern',
    all: 'Alle Themen',
    featured: 'Neu',
    readMore: 'Artikel lesen',
    minRead: (m) => `${m} Min. Lesezeit`,
    published: 'Veröffentlicht',
    updated: 'Aktualisiert',
    by: 'Von',
    answerTitle: 'Die kurze Antwort',
    takeawaysTitle: 'Das Wichtigste',
    tocTitle: 'Auf dieser Seite',
    faqTitle: 'Häufige Fragen',
    sourcesTitle: 'Quellen',
    relatedTitle: 'Weiterlesen',
    authorTitle: 'Über den Autor',
    authorBio:
      'Gründer von GF Snowball Effect. Full-Stack-Entwickler seit 2017, sieben Jahre bei Telefónica, zuletzt drei Jahre als Tech Lead, Scrum Master und Architekt. Informatikingenieur mit MBA in Digital Marketing. Er baut, optimiert und automatisiert die Websites, über die er schreibt.',
    authorLink: 'Mehr über Javi',
    rss: 'RSS-Feed',
    empty: 'Zu diesem Thema gibt es noch keine Artikel.',
    home: {
      eyebrow: 'Insights',
      heading: 'Wissen, das sich aufbaut',
      lead: 'Praxisnahe Leitfäden zu SEO, GEO, Performance und KI-Automatisierung. Ohne Floskeln, nur was funktioniert.',
      all: 'Alle Insights',
    },
    serviceReading: 'Passende Artikel',
    cta: {
      title: 'Sollen wir das für dich umsetzen?',
      text: 'Erzähl uns, wo du heute stehst. Du bekommst innerhalb eines Werktags eine erste Einschätzung.',
      button: 'Projekt starten',
    },
    progress: 'Lesefortschritt',
  },
  es: {
    eyebrow: 'Insights',
    lead: 'Notas de campo para aparecer en Google y en las respuestas de la IA, construir webs rápidas y automatizar el trabajo repetitivo. Escritas por quienes hacen el trabajo, con fuentes.',
    categories: { geo: 'GEO y búsqueda con IA', seo: 'SEO', development: 'Desarrollo web', ai: 'IA y automatización', marketing: 'Marketing' },
    filterLabel: 'Filtrar por tema',
    all: 'Todos los temas',
    featured: 'Lo último',
    readMore: 'Leer artículo',
    minRead: (m) => `${m} min de lectura`,
    published: 'Publicado',
    updated: 'Actualizado',
    by: 'Por',
    answerTitle: 'La respuesta corta',
    takeawaysTitle: 'Ideas clave',
    tocTitle: 'En esta página',
    faqTitle: 'Preguntas frecuentes',
    sourcesTitle: 'Fuentes',
    relatedTitle: 'Sigue leyendo',
    authorTitle: 'Sobre el autor',
    authorBio:
      'Fundador de GF Snowball Effect. Ingeniero full stack desde 2017, con siete años en Telefónica, los tres últimos como tech lead, Scrum Master y arquitecto. Ingeniero informático con un MBA en marketing digital. Construye, posiciona y automatiza las webs sobre las que escribe.',
    authorLink: 'Más sobre Javi',
    rss: 'Feed RSS',
    empty: 'Todavía no hay artículos sobre este tema.',
    home: {
      eyebrow: 'Insights',
      heading: 'Aprende lo que suma',
      lead: 'Guías prácticas de SEO, GEO, rendimiento y automatización con IA. Sin relleno, solo lo que funciona.',
      all: 'Todos los insights',
    },
    serviceReading: 'Lecturas relacionadas',
    cta: {
      title: '¿Quieres que lo hagamos por ti?',
      text: 'Cuéntanos dónde estás hoy. Recibes una primera valoración en un día laborable.',
      button: 'Empezar proyecto',
    },
    progress: 'Progreso de lectura',
  },
};
