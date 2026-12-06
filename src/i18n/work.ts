import { locales, type Locale } from './config';
import { pathFor } from './routes';
import type { ServiceId } from '../lib/lead/schema';

/**
 * Case studies. Facts come from the projects' live sites and public READMEs
 * (github.com/franciscojgonzalezfernandez-lgtm); no invented numbers.
 */
export const projectIds = ['ride-flumserberg', 'geomaster', 'sijou', 'javi-os'] as const;
export type ProjectId = (typeof projectIds)[number];

export type ProjectStatus = 'live' | 'beta' | 'building';

export type ShotKey = 'cover' | 'calendar' | 'admin' | 'emails' | 'mobile';

export const projectMeta: Record<
  ProjectId,
  {
    name: string;
    url: string;
    repo?: string;
    year: string;
    status: ProjectStatus;
    services: ServiceId[];
    stack: string[];
    /** Screenshots (files in src/assets/work/); a project without a cover gets a typographic one. */
    shots: ShotKey[];
  }
> = {
  'ride-flumserberg': {
    name: 'Ride Flumserberg',
    url: 'https://rideflumserberg.ch',
    repo: 'https://github.com/franciscojgonzalezfernandez-lgtm/snowboard-booking-platform',
    year: '2026',
    status: 'live',
    services: ['web', 'seo', 'marketing', 'ai'],
    stack: ['Next.js 15', 'React 19', 'TypeScript', 'Tailwind v4', 'Prisma', 'Neon Postgres', 'Better Auth', 'Stripe + TWINT', 'Resend', 'Google Calendar API', 'Sentry', 'Vercel', 'Playwright'],
    shots: ['cover', 'calendar', 'admin', 'emails'],
  },
  geomaster: {
    name: 'GEOMASTER',
    url: 'https://geo-masterizer.com',
    repo: 'https://github.com/franciscojgonzalezfernandez-lgtm/geomaster',
    year: '2026',
    status: 'beta',
    services: ['geo', 'ai', 'web', 'consulting'],
    stack: ['Java 25', 'Spring Boot 4', 'Next.js 16', 'Postgres 17 + pgvector', 'OpenAI', 'Gemini', 'Claude', 'Better Auth', 'Stripe', 'Fly.io', 'Vercel', 'Langfuse'],
    shots: ['cover'],
  },
  sijou: {
    name: 'Sijôu',
    url: 'https://sijou.vercel.app',
    repo: 'https://github.com/franciscojgonzalezfernandez-lgtm/sijou',
    year: '2026-2027',
    status: 'building',
    services: ['web', 'seo', 'consulting'],
    stack: ['Next.js', 'Payload CMS 3', 'Neon Postgres', 'Better Auth', 'Stripe Checkout + TWINT', 'Vercel Blob', 'Resend', 'Sentry', 'Lighthouse CI', 'Playwright'],
    shots: [],
  },
  'javi-os': {
    name: 'JaviOS',
    url: 'https://javier-gonzalez-portfolio.com',
    repo: 'https://github.com/franciscojgonzalezfernandez-lgtm/my-web-portfolio-nextjs',
    year: '2026',
    status: 'live',
    services: ['web', 'seo'],
    stack: ['Next.js 16 (static export)', 'React 19', 'TypeScript', 'Tailwind v4', 'motion', 'Zustand', 'pdf.js', 'GitHub Actions', 'GitHub Pages'],
    shots: ['cover', 'mobile'],
  },
};

export const projectPath = (id: ProjectId, locale: Locale): string => `${pathFor('work', locale)}${id}/`;

export const projectAlternates = (id: ProjectId): Record<Locale, string> =>
  Object.fromEntries(locales.map((l) => [l, projectPath(id, l)])) as Record<Locale, string>;

export type ProjectCopy = {
  tagline: string;
  /** SEO <title> and meta description. */
  title: string;
  description: string;
  client: string;
  industry: string;
  /** Answer-first summary (40–60 words). */
  summary: string;
  challenge: string;
  approach: { title: string; text: string }[];
  results: { value: string; label: string }[];
  /** Alt text per screenshot. */
  alts: Partial<Record<ShotKey, string>>;
};

type Shared = {
  overview: { lead: string; cardCta: string };
  home: { heading: string; lead: string; all: string };
  status: Record<ProjectStatus, string>;
  labels: {
    client: string;
    industry: string;
    year: string;
    services: string;
    stack: string;
    visit: string;
    code: string;
    challenge: string;
    approach: string;
    results: string;
    gallery: string;
    next: string;
    facts: string;
    related: string;
  };
  cta: { title: string; text: string; button: string };
};

export const workShared: Record<Locale, Shared> = {
  en: {
    overview: {
      lead: 'Real products we designed, built and run: a booking platform, an AI-visibility SaaS, an online shop and a portfolio that behaves like an operating system. The numbers on these pages come from the live products.',
      cardCta: 'Read the case study',
    },
    home: { heading: 'Products we designed and built', lead: 'Each one is designed, built and run by us. Every card shows its real status.', all: 'All projects' },
    status: { live: 'Live', beta: 'Closed beta', building: 'In development' },
    labels: {
      client: 'Client',
      industry: 'Industry',
      year: 'Year',
      services: 'Services',
      stack: 'Tech stack',
      visit: 'Visit the site',
      code: 'View the code',
      challenge: 'The challenge',
      approach: 'What we built',
      results: 'Results',
      gallery: 'Inside the product',
      next: 'Next project',
      facts: 'Project facts',
      related: 'Related work',
    },
    cta: {
      title: 'Want results like these?',
      text: 'Tell us about your project in two minutes. You get a first assessment within one business day.',
      button: 'Start your project',
    },
  },
  de: {
    overview: {
      lead: 'Echte Produkte, die wir gestaltet, gebaut und betrieben haben: eine Buchungsplattform, ein SaaS für KI-Sichtbarkeit, ein Onlineshop und ein Portfolio, das sich wie ein Betriebssystem verhält. Die Zahlen auf diesen Seiten stammen aus den laufenden Produkten.',
      cardCta: 'Zur Fallstudie',
    },
    home: { heading: 'Produkte, die wir entworfen und gebaut haben', lead: 'Jedes davon entwerfen, bauen und betreiben wir selbst. Jede Karte zeigt den echten Status.', all: 'Alle Projekte' },
    status: { live: 'Live', beta: 'Geschlossene Beta', building: 'In Entwicklung' },
    labels: {
      client: 'Kunde',
      industry: 'Branche',
      year: 'Jahr',
      services: 'Leistungen',
      stack: 'Tech-Stack',
      visit: 'Website besuchen',
      code: 'Code ansehen',
      challenge: 'Die Herausforderung',
      approach: 'Was wir gebaut haben',
      results: 'Ergebnisse',
      gallery: 'Einblick ins Produkt',
      next: 'Nächstes Projekt',
      facts: 'Projektdaten',
      related: 'Passende Projekte',
    },
    cta: {
      title: 'Du willst solche Ergebnisse?',
      text: 'Erzähl uns in zwei Minuten von deinem Projekt. Du bekommst innerhalb eines Arbeitstags eine erste Einschätzung.',
      button: 'Projekt starten',
    },
  },
  es: {
    overview: {
      lead: 'Productos reales que hemos diseñado, construido y operamos: una plataforma de reservas, un SaaS de visibilidad en IA, una tienda online y un portfolio que se comporta como un sistema operativo. Las cifras de estas páginas salen de los productos en producción.',
      cardCta: 'Ver el caso',
    },
    home: { heading: 'Productos que diseñamos y construimos', lead: 'Cada uno lo diseñamos, construimos y mantenemos nosotros. Cada tarjeta muestra su estado real.', all: 'Todos los proyectos' },
    status: { live: 'En producción', beta: 'Beta cerrada', building: 'En desarrollo' },
    labels: {
      client: 'Cliente',
      industry: 'Sector',
      year: 'Año',
      services: 'Servicios',
      stack: 'Stack tecnológico',
      visit: 'Visitar la web',
      code: 'Ver el código',
      challenge: 'El reto',
      approach: 'Qué construimos',
      results: 'Resultados',
      gallery: 'Por dentro',
      next: 'Siguiente proyecto',
      facts: 'Datos del proyecto',
      related: 'Proyectos relacionados',
    },
    cta: {
      title: '¿Quieres resultados así?',
      text: 'Cuéntanos tu proyecto en dos minutos. Recibes una primera valoración en un día laborable.',
      button: 'Empieza tu proyecto',
    },
  },
};

export const projects: Record<Locale, Record<ProjectId, ProjectCopy>> = {
  en: {
    'ride-flumserberg': {
      tagline: 'A commission-free booking platform for a Swiss snowboard school.',
      title: 'Ride Flumserberg: booking platform for a Swiss snowboard school',
      description:
        'Case study: a trilingual booking platform with Stripe and TWINT, admin and instructor panels for a snowboard school in Flumserberg. Real-user LCP 1.65 s.',
      client: 'Ride Flumserberg (our founder’s own snowboard school)',
      industry: 'Sports & tourism',
      summary:
        'Ride Flumserberg is a private snowboard school in the Swiss Alps. We built its brand site and a complete booking platform: a five-step booking flow in English, German and Spanish, payments by card, TWINT, Apple Pay and Google Pay, and back offices for the owner and every instructor, without paying a commission to booking marketplaces.',
      challenge:
        'Generic booking tools such as Bókun, Peek or FareHarbor work, but they look like every other school and keep a commission of up to 18 % on every lesson. A small, premium school needed its own brand, a booking flow tourists finish on a phone in their own language, and tools to run a season: prices, availability, bad-weather days and marketing campaigns.',
      approach: [
        { title: 'Five-step booking flow', text: 'Lesson → date → time and instructor → details → payment, on one page that never loses your progress. A smart calendar only shows a day as available when an instructor is free.' },
        { title: 'Payments you can trust', text: 'Stripe Payment Element with card, TWINT, Apple Pay and Google Pay. Bookings are confirmed by a signed, idempotent webhook inside one database transaction, never by the browser.' },
        { title: 'Owner cockpit', text: 'Per-lesson prices with promo prices, a season calendar, partner discount codes, home banners, QR and UTM campaign tracking, and a bad-weather tool that cancels a day and refunds every booking.' },
        { title: 'Instructor panel & emails', text: 'Each coach manages availability, a public profile and private student notes. Confirmation with calendar invite, reminder the day before and a post-lesson email that asks for a Google review, in the booker’s language.' },
      ],
      results: [
        { value: '1.65 s', label: 'Largest Contentful Paint for real users (p75)' },
        { value: '0.003', label: 'Cumulative Layout Shift (p75)' },
        { value: '0 %', label: 'Commission per booking, instead of up to 18 % on marketplaces' },
        { value: '3', label: 'Languages with translated URLs: EN, DE, ES' },
      ],
      alts: {
        cover: 'Ride Flumserberg home page: a snowboarder carving under the headline “Ride better with someone who lives it.”',
        calendar: 'Booking flow step two: a month calendar that marks the days with an instructor available.',
        admin: 'Owner cockpit: lesson price editor with per-duration prices and optional promo prices.',
        emails: 'The booking confirmation email shown side by side in English, German and Spanish.',
      },
    },
    geomaster: {
      tagline: 'A SaaS that measures how ChatGPT, Gemini and Claude talk about your brand.',
      title: 'GEOMASTER: AI visibility SaaS for Swiss and DACH companies',
      description:
        'Case study: GEOMASTER measures brand mentions in ChatGPT, Gemini and Claude in four languages, with 95 % confidence intervals. Java 25, Spring Boot 4, Next.js 16, pgvector.',
      client: 'Our own product',
      industry: 'SaaS · AI search (GEO)',
      summary:
        'GEOMASTER is our generative engine optimization (GEO) platform. It asks real questions to ChatGPT, Gemini and Claude with web search on, in English, German, French and Spanish, extracts which brands they recommend and which pages they cite, and turns the gaps into recommendations whose impact is checked on the next scan.',
      challenge:
        'When someone asks an AI assistant for a recommendation, the answer names two or three brands and the decision is made there. A brand that is not named disappears, and has no reliable way to find out. AI answers also change from one run to the next, so a single screenshot of a chat proves nothing.',
      approach: [
        { title: 'Confidence intervals on every metric', text: 'Every answer is treated as a sample. Each metric comes with a 95 % confidence interval (Wilson and bootstrap) and any breakdown under 30 answers shows “insufficient data” instead of a number.' },
        { title: 'One GEO Score, five axes', text: 'Presence, prominence, share of voice, authority (citations of your own domain) and a technical audit: AI bots in robots.txt, llms.txt, structured data and hreflang.' },
        { title: 'Three AI providers behind one layer', text: 'OpenAI, Gemini and Claude with their web search tools, behind a provider adapter that records model, tokens and real cost for every call, with a budget guard.' },
        { title: 'Built for Swiss data rules', text: 'Next.js on Vercel and a Java core on Fly.io, both in Frankfurt, Neon Postgres in the EU, and tracing without prompt text by default.' },
      ],
      results: [
        { value: '3', label: 'AI assistants measured: ChatGPT, Gemini and Claude' },
        { value: '4', label: 'Languages per scan: EN, DE, FR, ES' },
        { value: '95 %', label: 'Confidence interval published with every metric' },
        { value: '20 %', label: 'Baseline AI mention rate of our first customer, the number we now work to raise' },
      ],
      alts: {
        cover: 'GEOMASTER preview: a GEO Score of 62 with a 95 % confidence interval and mention rates for ChatGPT, Gemini and Claude.',
      },
    },
    sijou: {
      tagline: 'A trilingual online shop for a Swiss natural cosmetics brand.',
      title: 'Sijôu: online shop for a Swiss natural cosmetics brand',
      description:
        'Case study: a trilingual e-commerce shop with Next.js, Payload CMS and Stripe (TWINT) for a Swiss natural cosmetics brand. Lighthouse ≥ 90 in all four categories, enforced in CI.',
      client: 'Sijôu',
      industry: 'Natural cosmetics · e-commerce',
      summary:
        'Sijôu is a one-person Swiss brand of natural cosmetics. We are building its online shop in English, German and Spanish, with prices in CHF and payment by TWINT and card, plus a Spanish admin panel where the owner manages products, stock with batches and expiry dates, orders and content from her phone.',
      challenge:
        'Cosmetics have batches and expiry dates, products sell out and come back, and the owner runs everything alone. Shop builders either hide that complexity or cannot handle it, and they rarely deliver fast, accessible pages in three languages. The shop has to be easy to run without a developer and fast enough to compete on search.',
      approach: [
        { title: 'Admin she can run alone', text: 'Payload CMS with a Spanish admin: products with variants, packs, translated content that cannot be published until all three languages are complete.' },
        { title: 'Stock that respects expiry dates', text: 'Stock is made of batches; sales consume the batch that expires first, expired units are written off automatically and products close to expiry move to an offers section.' },
        { title: 'Checkout for Switzerland', text: 'Stripe Checkout with TWINT, cards and wallets. Stock is only deducted when the payment is confirmed by webhook.' },
        { title: 'Quality gates in CI', text: 'Every pull request runs unit tests, Playwright on mobile Chrome, mobile Safari and desktop with axe, and Lighthouse on the preview. Nothing merges below 90.' },
      ],
      results: [
        { value: '≥ 90', label: 'Lighthouse score required in all four categories, on every template' },
        { value: '3', label: 'Storefront languages: EN, DE, ES' },
        { value: 'AA', label: 'WCAG 2.2 accessibility level, tested with axe' },
        { value: '2027', label: 'Public launch planned for February' },
      ],
      alts: {},
    },
    'javi-os': {
      tagline: 'A portfolio that turns into a macOS desktop and an iOS home screen.',
      title: 'JaviOS: a portfolio built as an operating system',
      description:
        'Case study: a portfolio that works as a macOS-style desktop on wide screens and an iOS home screen on phones, in three languages. Next.js 16 static export on GitHub Pages.',
      client: 'Javi González, our founder',
      industry: 'Personal brand',
      summary:
        'JaviOS is the professional portfolio of our founder, built as a fake operating system: a macOS desktop on wide screens and an iOS home screen on phones. Projects, CV, certificates and contact live in windows and apps, in English, German and Spanish, and every route still ships crawlable HTML for search engines.',
      challenge:
        'A developer portfolio usually looks like every other one: a hero, a grid of cards and a contact form. It had to be memorable enough for recruiters and clients to explore, while staying fast, shareable by link and readable for search engines, which normally see nothing inside an app-like interface.',
      approach: [
        { title: 'Two interfaces, one codebase', text: 'A window manager with folders, a Dock and widgets on desktop; an iOS home screen with apps on phones.' },
        { title: 'Deep links everywhere', text: 'Every window has its own URL, and the address bar follows the window in front, so any project can be shared directly.' },
        { title: 'Crawlable by design', text: 'Each route ships its real content as static HTML, so search engines see the text and links the windows show.' },
        { title: 'No server to run', text: 'Next.js 16 static export deployed to GitHub Pages by GitHub Actions, with typed translations that fail the build when a language is missing.' },
      ],
      results: [
        { value: '2', label: 'Interfaces from one codebase: macOS desktop and iOS home screen' },
        { value: '3', label: 'Languages, switchable from the menu bar, settings or terminal' },
        { value: '0', label: 'Servers: a fully static site on GitHub Pages' },
        { value: '10', label: 'Projects documented with stack, links and write-up' },
      ],
      alts: {
        cover: 'JaviOS on desktop: a macOS-style desktop with weather and music widgets, folders and a Dock.',
        mobile: 'JaviOS on a phone: an iOS-style home screen with widgets and app icons.',
      },
    },
  },

  de: {
    'ride-flumserberg': {
      tagline: 'Eine provisionsfreie Buchungsplattform für eine Schweizer Snowboardschule.',
      title: 'Ride Flumserberg: Buchungsplattform für eine Schweizer Snowboardschule',
      description:
        'Fallstudie: dreisprachige Buchungsplattform mit Stripe und TWINT, Admin- und Instruktoren-Panel für eine Snowboardschule in Flumserberg. LCP echter Nutzer 1,65 s.',
      client: 'Ride Flumserberg (die eigene Snowboardschule unseres Gründers)',
      industry: 'Sport & Tourismus',
      summary:
        'Ride Flumserberg ist eine private Snowboardschule in den Schweizer Alpen. Wir haben die Markenwebsite und eine komplette Buchungsplattform gebaut: eine Buchung in fünf Schritten auf Englisch, Deutsch und Spanisch, Zahlung per Karte, TWINT, Apple Pay und Google Pay sowie Backoffices für den Inhaber und jeden Instruktor, ohne Provision an Buchungsportale.',
      challenge:
        'Standard-Buchungstools wie Bókun, Peek oder FareHarbor funktionieren, sehen aber aus wie bei jeder anderen Schule und behalten bis zu 18 % Provision pro Lektion. Eine kleine Premium-Schule brauchte eine eigene Marke, eine Buchung, die Touristen auf dem Handy in ihrer Sprache abschliessen, und Werkzeuge für die Saison: Preise, Verfügbarkeiten, Schlechtwettertage und Marketingkampagnen.',
      approach: [
        { title: 'Buchung in fünf Schritten', text: 'Lektion → Datum → Zeit und Instruktor → Angaben → Zahlung, auf einer Seite, die deinen Fortschritt nie verliert. Ein smarter Kalender zeigt einen Tag nur als frei, wenn ein Instruktor verfügbar ist.' },
        { title: 'Zahlungen, denen man vertraut', text: 'Stripe Payment Element mit Karte, TWINT, Apple Pay und Google Pay. Buchungen werden über einen signierten, idempotenten Webhook in einer einzigen Datenbanktransaktion bestätigt, nie vom Browser.' },
        { title: 'Cockpit für den Inhaber', text: 'Preise pro Lektion mit Aktionspreisen, Saisonkalender, Rabattcodes für Partner, Banner auf der Startseite, Kampagnen-Tracking per QR-Code und UTM und ein Schlechtwetter-Tool, das einen Tag absagt und jede Buchung erstattet.' },
        { title: 'Instruktoren-Panel & E-Mails', text: 'Jeder Coach verwaltet Verfügbarkeit, öffentliches Profil und private Notizen zu Schülern. Bestätigung mit Kalendereinladung, Erinnerung am Vortag und eine E-Mail nach der Lektion mit Bitte um Google-Bewertung, in der Sprache des Buchenden.' },
      ],
      results: [
        { value: '1,65 s', label: 'Largest Contentful Paint bei echten Nutzern (p75)' },
        { value: '0,003', label: 'Cumulative Layout Shift (p75)' },
        { value: '0 %', label: 'Provision pro Buchung statt bis zu 18 % auf Buchungsportalen' },
        { value: '3', label: 'Sprachen mit übersetzten URLs: EN, DE, ES' },
      ],
      alts: {
        cover: 'Startseite von Ride Flumserberg: ein Snowboarder in einer Kurve unter dem Titel «Ride better with someone who lives it.»',
        calendar: 'Zweiter Buchungsschritt: ein Monatskalender, der die Tage mit verfügbarem Instruktor markiert.',
        admin: 'Cockpit des Inhabers: Preiseditor mit Preisen pro Dauer und optionalen Aktionspreisen.',
        emails: 'Die Buchungsbestätigung nebeneinander auf Englisch, Deutsch und Spanisch.',
      },
    },
    geomaster: {
      tagline: 'Ein SaaS, das misst, wie ChatGPT, Gemini und Claude über deine Marke sprechen.',
      title: 'GEOMASTER: SaaS für KI-Sichtbarkeit für Unternehmen in der Schweiz und im DACH-Raum',
      description:
        'Fallstudie: GEOMASTER misst Markenerwähnungen in ChatGPT, Gemini und Claude in vier Sprachen, mit 95-%-Konfidenzintervallen. Java 25, Spring Boot 4, Next.js 16, pgvector.',
      client: 'Unser eigenes Produkt',
      industry: 'SaaS · KI-Suche (GEO)',
      summary:
        'GEOMASTER ist unsere Plattform für Generative Engine Optimization (GEO). Sie stellt ChatGPT, Gemini und Claude echte Fragen mit aktivierter Websuche auf Englisch, Deutsch, Französisch und Spanisch, erkennt, welche Marken empfohlen und welche Seiten zitiert werden, und macht aus den Lücken Empfehlungen, deren Wirkung beim nächsten Scan geprüft wird.',
      challenge:
        'Fragt jemand einen KI-Assistenten nach einer Empfehlung, nennt die Antwort zwei oder drei Marken, und dort fällt die Entscheidung. Eine Marke, die nicht genannt wird, verschwindet und hat keine verlässliche Möglichkeit, das zu erfahren. Zudem ändern sich KI-Antworten von Durchlauf zu Durchlauf: Ein einzelner Screenshot eines Chats beweist nichts.',
      approach: [
        { title: 'Konfidenzintervall für jede Kennzahl', text: 'Jede Antwort ist eine Stichprobe. Jede Kennzahl kommt mit einem 95-%-Konfidenzintervall (Wilson und Bootstrap), und jede Aufschlüsselung mit weniger als 30 Antworten zeigt «zu wenige Daten» statt einer Zahl.' },
        { title: 'Ein GEO-Score, fünf Achsen', text: 'Präsenz, Prominenz, Share of Voice, Autorität (Zitate der eigenen Domain) und ein technisches Audit: KI-Bots in robots.txt, llms.txt, strukturierte Daten und hreflang.' },
        { title: 'Drei KI-Anbieter hinter einer Schicht', text: 'OpenAI, Gemini und Claude mit ihren Websuche-Tools, hinter einem Provider-Adapter, der Modell, Tokens und echte Kosten jedes Aufrufs erfasst, mit Budgetschutz.' },
        { title: 'Für Schweizer Datenschutz gebaut', text: 'Next.js auf Vercel und ein Java-Core auf Fly.io, beide in Frankfurt, Neon Postgres in der EU und Tracing standardmässig ohne Prompt-Texte.' },
      ],
      results: [
        { value: '3', label: 'Gemessene KI-Assistenten: ChatGPT, Gemini und Claude' },
        { value: '4', label: 'Sprachen pro Scan: EN, DE, FR, ES' },
        { value: '95 %', label: 'Konfidenzintervall bei jeder Kennzahl' },
        { value: '20 %', label: 'Ausgangswert der KI-Erwähnungen unseres ersten Kunden (die Zahl, die wir jetzt steigern)' },
      ],
      alts: {
        cover: 'GEOMASTER-Vorschau: ein GEO-Score von 62 mit 95-%-Konfidenzintervall und Erwähnungsraten für ChatGPT, Gemini und Claude.',
      },
    },
    sijou: {
      tagline: 'Ein dreisprachiger Onlineshop für eine Schweizer Naturkosmetik-Marke.',
      title: 'Sijôu: Onlineshop für eine Schweizer Naturkosmetik-Marke',
      description:
        'Fallstudie: dreisprachiger Onlineshop mit Next.js, Payload CMS und Stripe (TWINT) für eine Schweizer Naturkosmetik-Marke. Lighthouse ≥ 90 in allen vier Kategorien, in der CI erzwungen.',
      client: 'Sijôu',
      industry: 'Naturkosmetik · E-Commerce',
      summary:
        'Sijôu ist eine Schweizer Ein-Frau-Marke für Naturkosmetik. Wir bauen ihren Onlineshop auf Englisch, Deutsch und Spanisch, mit Preisen in CHF und Zahlung per TWINT und Karte, dazu ein spanisches Admin-Panel, in dem die Inhaberin Produkte, Lager mit Chargen und Ablaufdaten, Bestellungen und Inhalte vom Handy aus verwaltet.',
      challenge:
        'Kosmetik hat Chargen und Ablaufdaten, Produkte sind ausverkauft und kommen wieder, und die Inhaberin macht alles allein. Shop-Baukästen verstecken diese Komplexität oder können sie nicht abbilden und liefern selten schnelle, barrierefreie Seiten in drei Sprachen. Der Shop muss ohne Entwickler bedienbar und schnell genug sein, um in der Suche mitzuhalten.',
      approach: [
        { title: 'Ein Admin, den sie allein bedient', text: 'Payload CMS mit spanischem Admin: Produkte mit Varianten, Sets und übersetzten Inhalten, die erst veröffentlicht werden können, wenn alle drei Sprachen vollständig sind.' },
        { title: 'Lager, das Ablaufdaten respektiert', text: 'Der Bestand besteht aus Chargen; Verkäufe verbrauchen zuerst die Charge, die am frühesten abläuft, abgelaufene Einheiten werden automatisch ausgebucht und Produkte kurz vor Ablauf wandern in einen Angebotsbereich.' },
        { title: 'Checkout für die Schweiz', text: 'Stripe Checkout mit TWINT, Karten und Wallets. Der Bestand wird erst abgezogen, wenn die Zahlung per Webhook bestätigt ist.' },
        { title: 'Qualitätsgrenzen in der CI', text: 'Jeder Pull Request läuft durch Unit-Tests, Playwright auf mobilem Chrome, mobilem Safari und Desktop mit axe sowie Lighthouse auf der Preview. Unter 90 wird nichts gemergt.' },
      ],
      results: [
        { value: '≥ 90', label: 'Lighthouse-Wert in allen vier Kategorien, auf jeder Vorlage' },
        { value: '3', label: 'Shop-Sprachen: EN, DE, ES' },
        { value: 'AA', label: 'Barrierefreiheit nach WCAG 2.2, mit axe getestet' },
        { value: '2027', label: 'Öffentlicher Launch geplant im Februar' },
      ],
      alts: {},
    },
    'javi-os': {
      tagline: 'Ein Portfolio, das zum macOS-Desktop und zum iOS-Homescreen wird.',
      title: 'JaviOS: ein Portfolio als Betriebssystem',
      description:
        'Fallstudie: ein Portfolio, das auf grossen Bildschirmen als macOS-Desktop und auf dem Handy als iOS-Homescreen funktioniert, in drei Sprachen. Next.js 16 als statischer Export auf GitHub Pages.',
      client: 'Javi González, unser Gründer',
      industry: 'Personal Brand',
      summary:
        'JaviOS ist das Portfolio unseres Gründers, gebaut als nachgemachtes Betriebssystem: ein macOS-Desktop auf grossen Bildschirmen und ein iOS-Homescreen auf dem Handy. Projekte, Lebenslauf, Zertifikate und Kontakt leben in Fenstern und Apps (auf Englisch, Deutsch und Spanisch), und jede Route liefert trotzdem crawlbares HTML für Suchmaschinen.',
      challenge:
        'Entwickler-Portfolios sehen meist gleich aus: ein Hero, ein Raster aus Karten und ein Kontaktformular. Dieses sollte so einprägsam sein, dass Recruiter und Kunden es erkunden wollen, und trotzdem schnell, per Link teilbar und für Suchmaschinen lesbar bleiben, die in einer App-ähnlichen Oberfläche normalerweise nichts sehen.',
      approach: [
        { title: 'Zwei Oberflächen, eine Codebasis', text: 'Ein Fenstermanager mit Ordnern, Dock und Widgets auf dem Desktop; ein iOS-Homescreen mit Apps auf dem Handy.' },
        { title: 'Deep Links überall', text: 'Jedes Fenster hat eine eigene URL, und die Adresszeile folgt dem Fenster im Vordergrund. So lässt sich jedes Projekt direkt teilen.' },
        { title: 'Crawlbar by Design', text: 'Jede Route liefert ihren echten Inhalt als statisches HTML, damit Suchmaschinen die Texte und Links der Fenster sehen.' },
        { title: 'Kein Server nötig', text: 'Next.js 16 als statischer Export, per GitHub Actions auf GitHub Pages deployt, mit typisierten Übersetzungen, die den Build abbrechen, wenn eine Sprache fehlt.' },
      ],
      results: [
        { value: '2', label: 'Oberflächen aus einer Codebasis: macOS-Desktop und iOS-Homescreen' },
        { value: '3', label: 'Sprachen, umschaltbar über Menüleiste, Einstellungen oder Terminal' },
        { value: '0', label: 'Server: eine komplett statische Website auf GitHub Pages' },
        { value: '10', label: 'Projekte mit Stack, Links und Beschreibung dokumentiert' },
      ],
      alts: {
        cover: 'JaviOS auf dem Desktop: ein Desktop im macOS-Stil mit Wetter- und Musik-Widget, Ordnern und Dock.',
        mobile: 'JaviOS auf dem Handy: ein Homescreen im iOS-Stil mit Widgets und App-Symbolen.',
      },
    },
  },

  es: {
    'ride-flumserberg': {
      tagline: 'Una plataforma de reservas sin comisiones para una escuela de snowboard suiza.',
      title: 'Ride Flumserberg: plataforma de reservas para una escuela de snowboard en Suiza',
      description:
        'Caso de éxito: plataforma de reservas trilingüe con Stripe y TWINT, paneles de administración e instructores para una escuela de snowboard en Flumserberg. LCP real de 1,65 s.',
      client: 'Ride Flumserberg (la escuela de snowboard de nuestro fundador)',
      industry: 'Deporte y turismo',
      summary:
        'Ride Flumserberg es una escuela privada de snowboard en los Alpes suizos. Construimos su web de marca y una plataforma de reservas completa: reserva en cinco pasos en inglés, alemán y español, pago con tarjeta, TWINT, Apple Pay y Google Pay, y paneles de gestión para el propietario y cada instructor, sin pagar comisión a portales de reservas.',
      challenge:
        'Las herramientas genéricas como Bókun, Peek o FareHarbor funcionan, pero se parecen a las de cualquier escuela y se quedan hasta un 18 % de comisión por clase. Una escuela pequeña y premium necesitaba marca propia, una reserva que los turistas terminen en el móvil en su idioma y herramientas para gestionar la temporada: precios, disponibilidad, días de mal tiempo y campañas de marketing.',
      approach: [
        { title: 'Reserva en cinco pasos', text: 'Clase → fecha → hora e instructor → datos → pago, en una sola página que nunca pierde tu progreso. Un calendario inteligente solo marca un día como disponible si hay un instructor libre.' },
        { title: 'Pagos fiables', text: 'Stripe Payment Element con tarjeta, TWINT, Apple Pay y Google Pay. Las reservas se confirman con un webhook firmado e idempotente dentro de una única transacción, nunca desde el navegador.' },
        { title: 'Panel del propietario', text: 'Precios por clase con precios promocionales, calendario de temporada, códigos de descuento para socios, banners en la portada, seguimiento de campañas con QR y UTM y una herramienta de mal tiempo que cancela un día y reembolsa cada reserva.' },
        { title: 'Panel de instructores y emails', text: 'Cada monitor gestiona su disponibilidad, su perfil público y notas privadas de alumnos. Confirmación con invitación de calendario, recordatorio el día antes y un email tras la clase que pide una reseña en Google, en el idioma de quien reserva.' },
      ],
      results: [
        { value: '1,65 s', label: 'Largest Contentful Paint con usuarios reales (p75)' },
        { value: '0,003', label: 'Cumulative Layout Shift (p75)' },
        { value: '0 %', label: 'Comisión por reserva, frente a hasta un 18 % en portales' },
        { value: '3', label: 'Idiomas con URLs traducidas: EN, DE, ES' },
      ],
      alts: {
        cover: 'Portada de Ride Flumserberg: un snowboarder trazando una curva bajo el titular «Ride better with someone who lives it.»',
        calendar: 'Segundo paso de la reserva: un calendario mensual que marca los días con instructor disponible.',
        admin: 'Panel del propietario: editor de precios por duración con precios promocionales opcionales.',
        emails: 'El email de confirmación de reserva en inglés, alemán y español, uno junto a otro.',
      },
    },
    geomaster: {
      tagline: 'Un SaaS que mide cómo hablan ChatGPT, Gemini y Claude de tu marca.',
      title: 'GEOMASTER: SaaS de visibilidad en IA para empresas en Suiza y DACH',
      description:
        'Caso de éxito: GEOMASTER mide las menciones de marca en ChatGPT, Gemini y Claude en cuatro idiomas, con intervalos de confianza del 95 %. Java 25, Spring Boot 4, Next.js 16, pgvector.',
      client: 'Producto propio',
      industry: 'SaaS · búsqueda con IA (GEO)',
      summary:
        'GEOMASTER es nuestra plataforma de Generative Engine Optimization (GEO). Hace preguntas reales a ChatGPT, Gemini y Claude con la búsqueda web activada, en inglés, alemán, francés y español, extrae qué marcas recomiendan y qué páginas citan, y convierte los huecos en recomendaciones cuyo impacto se comprueba en el siguiente escaneo.',
      challenge:
        'Cuando alguien pide una recomendación a un asistente de IA, la respuesta nombra dos o tres marcas y la decisión se toma ahí. Una marca que no aparece desaparece, y no tiene una forma fiable de saberlo. Además, las respuestas de la IA cambian de una ejecución a otra, así que una captura de un chat no demuestra nada.',
      approach: [
        { title: 'Intervalo de confianza en cada métrica', text: 'Cada respuesta es una muestra. Cada métrica lleva un intervalo de confianza del 95 % (Wilson y bootstrap), y cualquier desglose con menos de 30 respuestas muestra «datos insuficientes» en lugar de una cifra.' },
        { title: 'Un GEO Score, cinco ejes', text: 'Presencia, prominencia, cuota de voz, autoridad (citas a tu propio dominio) y una auditoría técnica: bots de IA en robots.txt, llms.txt, datos estructurados y hreflang.' },
        { title: 'Tres proveedores de IA tras una capa', text: 'OpenAI, Gemini y Claude con sus herramientas de búsqueda web, tras un adaptador que registra modelo, tokens y coste real de cada llamada, con control de presupuesto.' },
        { title: 'Pensado para la normativa suiza', text: 'Next.js en Vercel y un núcleo Java en Fly.io, ambos en Fráncfort, Neon Postgres en la UE y trazas sin texto de los prompts por defecto.' },
      ],
      results: [
        { value: '3', label: 'Asistentes de IA medidos: ChatGPT, Gemini y Claude' },
        { value: '4', label: 'Idiomas por escaneo: EN, DE, FR, ES' },
        { value: '95 %', label: 'Intervalo de confianza publicado con cada métrica' },
        { value: '20 %', label: 'Tasa inicial de menciones en IA de nuestro primer cliente, la cifra que ahora trabajamos para subir' },
      ],
      alts: {
        cover: 'Vista previa de GEOMASTER: un GEO Score de 62 con intervalo de confianza del 95 % y tasas de mención en ChatGPT, Gemini y Claude.',
      },
    },
    sijou: {
      tagline: 'Una tienda online trilingüe para una marca suiza de cosmética natural.',
      title: 'Sijôu: tienda online para una marca suiza de cosmética natural',
      description:
        'Caso de éxito: tienda online trilingüe con Next.js, Payload CMS y Stripe (TWINT) para una marca suiza de cosmética natural. Lighthouse ≥ 90 en las cuatro categorías, exigido en CI.',
      client: 'Sijôu',
      industry: 'Cosmética natural · e-commerce',
      summary:
        'Sijôu es una marca suiza de cosmética natural llevada por una sola persona. Estamos construyendo su tienda online en inglés, alemán y español, con precios en CHF y pago con TWINT y tarjeta, además de un panel en español donde la propietaria gestiona productos, stock por lotes y caducidades, pedidos y contenidos desde el móvil.',
      challenge:
        'La cosmética tiene lotes y fechas de caducidad, los productos se agotan y vuelven, y la propietaria lo lleva todo sola. Los creadores de tiendas esconden esa complejidad o no pueden con ella, y rara vez ofrecen páginas rápidas y accesibles en tres idiomas. La tienda tiene que poder gestionarse sin programador y ser lo bastante rápida para competir en los buscadores.',
      approach: [
        { title: 'Un panel que maneja sola', text: 'Payload CMS con panel en español: productos con variantes, packs y contenidos traducidos que no se pueden publicar hasta que los tres idiomas están completos.' },
        { title: 'Stock que respeta las caducidades', text: 'El stock se compone de lotes; las ventas consumen primero el que caduca antes, las unidades caducadas se dan de baja solas y los productos a punto de caducar pasan a una sección de ofertas.' },
        { title: 'Checkout para Suiza', text: 'Stripe Checkout con TWINT, tarjetas y wallets. El stock solo se descuenta cuando el pago se confirma por webhook.' },
        { title: 'Controles de calidad en CI', text: 'Cada pull request pasa tests unitarios, Playwright en Chrome móvil, Safari móvil y escritorio con axe, y Lighthouse sobre la preview. Nada se fusiona por debajo de 90.' },
      ],
      results: [
        { value: '≥ 90', label: 'Puntuación Lighthouse exigida en las cuatro categorías, en cada plantilla' },
        { value: '3', label: 'Idiomas de la tienda: EN, DE, ES' },
        { value: 'AA', label: 'Nivel de accesibilidad WCAG 2.2, probado con axe' },
        { value: '2027', label: 'Lanzamiento público previsto en febrero' },
      ],
      alts: {},
    },
    'javi-os': {
      tagline: 'Un portfolio que se convierte en un escritorio de macOS y en la pantalla de inicio de iOS.',
      title: 'JaviOS: un portfolio construido como un sistema operativo',
      description:
        'Caso de éxito: un portfolio que funciona como escritorio estilo macOS en pantallas grandes y como pantalla de inicio de iOS en el móvil, en tres idiomas. Next.js 16 con exportación estática en GitHub Pages.',
      client: 'Javi González, nuestro fundador',
      industry: 'Marca personal',
      summary:
        'JaviOS es el portfolio profesional de nuestro fundador, construido como un sistema operativo de mentira: un escritorio de macOS en pantallas grandes y una pantalla de inicio de iOS en el móvil. Proyectos, CV, certificados y contacto viven en ventanas y apps, en inglés, alemán y español, y cada ruta sigue sirviendo HTML rastreable para los buscadores.',
      challenge:
        'Los portfolios de desarrolladores suelen ser iguales: un hero, una cuadrícula de tarjetas y un formulario de contacto. Este tenía que ser lo bastante memorable para que reclutadores y clientes quisieran explorarlo, sin dejar de ser rápido, compartible por enlace y legible para los buscadores, que normalmente no ven nada dentro de una interfaz tipo app.',
      approach: [
        { title: 'Dos interfaces, un solo código', text: 'Un gestor de ventanas con carpetas, Dock y widgets en escritorio; una pantalla de inicio de iOS con apps en el móvil.' },
        { title: 'Enlaces directos en todas partes', text: 'Cada ventana tiene su propia URL y la barra de direcciones sigue a la ventana activa, así cualquier proyecto se comparte directamente.' },
        { title: 'Rastreable por diseño', text: 'Cada ruta sirve su contenido real como HTML estático, para que los buscadores vean los textos y enlaces de las ventanas.' },
        { title: 'Sin servidor que mantener', text: 'Next.js 16 con exportación estática, desplegado en GitHub Pages con GitHub Actions, y traducciones tipadas que rompen el build si falta un idioma.' },
      ],
      results: [
        { value: '2', label: 'Interfaces con un solo código: escritorio macOS y pantalla de inicio iOS' },
        { value: '3', label: 'Idiomas, cambiables desde la barra de menús, los ajustes o el terminal' },
        { value: '0', label: 'Servidores: una web completamente estática en GitHub Pages' },
        { value: '10', label: 'Proyectos documentados con stack, enlaces y explicación' },
      ],
      alts: {
        cover: 'JaviOS en escritorio: un escritorio estilo macOS con widgets de tiempo y música, carpetas y Dock.',
        mobile: 'JaviOS en el móvil: una pantalla de inicio estilo iOS con widgets e iconos de apps.',
      },
    },
  },
};

/** Projects that used a given service, for cross-links from service pages. */
export const projectsFor = (service: ServiceId): ProjectId[] =>
  projectIds.filter((id) => projectMeta[id].services.includes(service));
