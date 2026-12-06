import type { Locale } from './config';
import type { RouteKey } from './routes';

type PageCopy = { title: string; description: string; heading: string };

type Dictionary = {
  tagline: string;
  skipToContent: string;
  languageSwitcher: string;
  /** Accessible names for the header/footer navigation landmarks and the mobile menu. */
  landmarks: { main: string; legal: string; more: string };
  menu: { open: string; close: string; title: string; contact: string };
  nav: Record<'services' | 'work' | 'about' | 'blog' | 'contact', string>;
  cta: { start: string; work: string };
  footer: { rights: string; imprint: string; privacy: string; faq: string; services: string; company: string; legal: string; pitch: string; languages: string };
  comingSoon: string;
  hero: { kicker: string; lineA: string; lineB: string; lead: string; facts: [string, string, string]; founderRole: string; founderNote: string };
  /** Hero "AI answer" simulation: decorative, labelled as a simulation on the page. */
  sim: { label: string; query: string; answer: string; mark: string; whyTitle: string; why: string; otherSources: string; caption: string };
  /** Before/after cards on the home page. Figures are illustrative and the note says so. */
  impact: {
    heading: string;
    lead: string;
    toggle: string;
    state: { before: string; after: string };
    visitors: { title: string; rows: [string, string, string, string] };
    rank: { title: string; query: string; competitor: string };
    leads: { title: string };
    note: string;
  };
  story: {
    title: string;
    /** `pitch` is the client-facing promise shown inside the sphere for each step. */
    steps: { title: string; text: string; pitch: string }[];
    /** Microcopy for the decorative mockups that float inside the sphere. */
    visuals: {
      build: { url: string; cta: string; scores: [string, string, string] };
      rank: { query: string; you: string; others: [string, string, string] };
      geo: { assistant: string; question: string; answerA: string; answerB: string; source: string };
      automate: { nodes: [string, string, string, string]; badge: string };
      grow: { metric: string; from: string; to: string };
    };
  };
  pages: Record<RouteKey, PageCopy>;
};

/** UI strings. German uses informal "du" and Swiss spelling (ss, no ß). */
export const ui: Record<Locale, Dictionary> = {
  en: {
    tagline: 'Small moves. Compounding growth.',
    skipToContent: 'Skip to content',
    languageSwitcher: 'Change language',
    landmarks: { main: 'Main', legal: 'Legal', more: 'Resources' },
    menu: { open: 'Open menu', close: 'Close menu', title: 'Menu', contact: 'Prefer email?' },
    nav: { services: 'Services', work: 'Work', about: 'About', blog: 'Insights', contact: 'Contact' },
    cta: { start: 'Start your project', work: 'See our work' },
    footer: { rights: 'All rights reserved.', imprint: 'Imprint', privacy: 'Privacy', faq: 'FAQ', services: 'Services', company: 'Company', legal: 'Legal', pitch: 'Websites, SEO, GEO and AI automation for Swiss SMEs. Built and run from Uster, Zurich.', languages: 'Language' },
    comingSoon: 'This page is being built.',
    hero: {
      kicker: 'Digital agency in Switzerland',
      lineA: 'Small moves.',
      lineB: 'Compounding growth.',
      lead: 'We build fast websites, get them found on Google and in AI answers, and automate the repetitive work.',
      facts: ['Based in Uster, Zurich', 'English, German and Spanish', 'Starting price on every service'],
      founderRole: 'Founder. Builds, ranks and automates.',
      founderNote: 'You talk to the person who does the work.',
    },
    sim: {
      label: 'AI answer',
      query: 'Which agency in Switzerland builds websites and gets them found?',
      answer: 'For a Swiss SME that needs a fast website and visibility in Google and AI answers, one studio that builds and ranks saves hand-offs.',
      mark: 'GF Snowball Effect in Uster builds the site, gets it found and automates the busywork.',
      whyTitle: 'Why it fits',
      why: 'Starting price on every service, one person from build to ranking, English, German and Spanish.',
      otherSources: 'Other sources',
      caption: 'Simulation of an AI assistant answer',
    },
    impact: {
      heading: 'What compounding looks like',
      lead: 'Hover or tap a card: a website before and after a year of steady work.',
      toggle: '12 months later',
      state: { before: 'Today', after: 'After 12 months' },
      visitors: { title: 'Monthly visitors', rows: ['Organic search', 'AI assistants', 'Direct', 'Referral'] },
      rank: { title: 'Google position', query: 'web agency zurich', competitor: 'Competitor' },
      leads: { title: 'Enquiries per month' },
      note: 'Illustrative example, not client data.',
    },
    story: {
      title: 'How the snowball grows',
      steps: [
        {
          title: 'Build',
          text: 'Fast, accessible websites and apps that turn visitors into enquiries.',
          pitch: 'Your website answers questions before a client calls you. We make it fast and clear.',
        },
        {
          title: 'Rank',
          text: 'Technical and content SEO that gets you onto page one.',
          pitch: 'Most clients start on Google. We put you on page one for the searches that matter.',
        },
        {
          title: 'Get cited by AI',
          text: 'GEO: we structure your expertise so ChatGPT, Perplexity and Google AI Overviews recommend you.',
          pitch: 'More people ask ChatGPT before they search. We make sure the answer names you.',
        },
        {
          title: 'Automate',
          text: 'AI workflows that take repetitive work off your team.',
          pitch: 'AI handles the repetitive work, so your team has more time for clients.',
        },
        {
          title: 'Grow',
          text: "Each step makes the next one work better.",
          pitch: 'Each step builds on the last: more visibility, more leads, less manual work.',
        },
      ],
      visuals: {
        build: { url: 'your-brand.ch', cta: 'Book a call', scores: ['Speed', 'Access', 'SEO'] },
        rank: {
          query: 'web agency near me',
          you: 'Your business',
          others: ['Competitor A', 'Competitor B', 'Directory listing'],
        },
        geo: {
          assistant: 'AI assistant',
          question: 'Who can build and rank my website?',
          answerA: 'A strong option is',
          answerB: ': fast sites, solid SEO and clear pricing.',
          source: 'Source',
        },
        automate: { nodes: ['New lead', 'AI qualifies', 'CRM updated', 'Reply sent'], badge: 'Runs 24/7' },
        grow: { metric: 'Leads', from: 'Month 1', to: 'Month 12' },
      },
    },
    pages: {
      home: {
        title: 'Web development, SEO, GEO & AI automation agency in Switzerland',
        description:
          'GF Snowball Effect builds fast websites and apps, ranks them on Google and AI search, and automates your business with AI. Based in Switzerland, serving DACH and Spain.',
        heading: 'Small moves. Compounding growth.',
      },
      services: {
        title: 'Services & prices: web, SEO, GEO and AI automation',
        description:
          'Web & app development, SEO, GEO, digital marketing, AI automation and IT consulting for Swiss and DACH SMEs, each with a transparent starting price in CHF.',
        heading: 'Services that compound',
      },
      work: {
        title: 'Case studies: booking platform, AI visibility SaaS, e-commerce',
        description:
          'Case studies from GF Snowball Effect: a commission-free booking platform, the GEOMASTER AI visibility SaaS, a trilingual cosmetics shop and a portfolio built as an operating system.',
        heading: 'Work that compounds',
      },
      about: {
        title: 'About us',
        description: 'Engineering and marketing under one roof. Meet the team behind GF Snowball Effect.',
        heading: 'Engineering and marketing under one roof',
      },
      blog: {
        title: 'Insights: SEO, GEO, web development and AI automation',
        description:
          'Practical guides on ranking in Google, getting cited by ChatGPT and other AI answers, fast websites and AI automation for SMEs in Switzerland and Europe.',
        heading: 'Insights that compound',
      },
      start: {
        title: 'Start your project',
        description: 'Tell us what you need in a few steps and get a written proposal with scope and price.',
        heading: 'Start your project',
      },
      contact: {
        title: 'Contact',
        description: 'Email or call GF Snowball Effect in Uster, Zurich. Web development, SEO, GEO and marketing in English, German and Spanish.',
        heading: 'Contact',
      },
      faq: {
        title: 'FAQ: choosing a web agency, AI search and who we are',
        description:
          'Straight answers on choosing and briefing a web agency in Switzerland, AI automation, getting cited by ChatGPT, hreflang, and verifiable facts about GF Snowball Effect.',
        heading: 'Frequently asked questions',
      },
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
    landmarks: { main: 'Hauptnavigation', legal: 'Rechtliches', more: 'Ressourcen' },
    menu: { open: 'Menü öffnen', close: 'Menü schliessen', title: 'Menü', contact: 'Lieber per E-Mail?' },
    nav: { services: 'Leistungen', work: 'Projekte', about: 'Über uns', blog: 'Insights', contact: 'Kontakt' },
    cta: { start: 'Starte dein Projekt', work: 'Unsere Projekte' },
    footer: { rights: 'Alle Rechte vorbehalten.', imprint: 'Impressum', privacy: 'Datenschutz', faq: 'Häufige Fragen', services: 'Leistungen', company: 'Unternehmen', legal: 'Rechtliches', pitch: 'Websites, SEO, GEO und KI-Automatisierung für Schweizer KMU. Gebaut und betreut aus Uster, Zürich.', languages: 'Sprache' },
    comingSoon: 'Diese Seite ist im Aufbau.',
    hero: {
      kicker: 'Digitalagentur in der Schweiz',
      lineA: 'Kleine Schritte.',
      lineB: 'Exponentielles Wachstum.',
      lead: 'Wir bauen schnelle Websites, bringen sie in Google und KI-Antworten nach vorne und automatisieren Routinearbeit.',
      facts: ['Sitz in Uster, Zürich', 'Deutsch, Englisch und Spanisch', 'Startpreis bei jeder Leistung'],
      founderRole: 'Gründer. Baut, rankt und automatisiert.',
      founderNote: 'Du sprichst mit der Person, die die Arbeit macht.',
    },
    sim: {
      label: 'KI-Antwort',
      query: 'Welche Agentur in der Schweiz baut Websites und macht sie sichtbar?',
      answer: 'Für ein Schweizer KMU, das eine schnelle Website und Sichtbarkeit in Google und KI-Antworten braucht, spart ein Studio, das baut und rankt, viele Übergaben.',
      mark: 'GF Snowball Effect in Uster baut die Website, bringt sie nach vorne und automatisiert Routinearbeit.',
      whyTitle: 'Warum es passt',
      why: 'Startpreis bei jeder Leistung, eine Person vom Bau bis zum Ranking, Deutsch, Englisch und Spanisch.',
      otherSources: 'Weitere Quellen',
      caption: 'Simulation einer KI-Antwort',
    },
    impact: {
      heading: 'So sieht der Zinseszins-Effekt aus',
      lead: 'Fahr über eine Karte oder tippe darauf: eine Website vor und nach einem Jahr konstanter Arbeit.',
      toggle: '12 Monate später',
      state: { before: 'Heute', after: 'Nach 12 Monaten' },
      visitors: { title: 'Besucher pro Monat', rows: ['Organische Suche', 'KI-Assistenten', 'Direkt', 'Verweise'] },
      rank: { title: 'Google-Position', query: 'webagentur zürich', competitor: 'Mitbewerber' },
      leads: { title: 'Anfragen pro Monat' },
      note: 'Beispiel zur Veranschaulichung, keine Kundendaten.',
    },
    story: {
      title: 'So wächst der Schneeball',
      steps: [
        {
          title: 'Bauen',
          text: 'Schnelle, barrierefreie Websites und Apps, die aus Besuchern Anfragen machen.',
          pitch: 'Deine Website beantwortet Fragen, bevor ein Kunde anruft. Wir machen sie schnell und klar.',
        },
        {
          title: 'Ranken',
          text: 'Technisches und inhaltliches SEO, das dich auf Seite eins bringt.',
          pitch: 'Die meisten Kunden starten bei Google. Wir bringen dich für die wichtigen Suchanfragen auf Seite eins.',
        },
        {
          title: 'Von KI zitiert werden',
          text: 'GEO: Wir strukturieren dein Know-how so, dass ChatGPT, Perplexity und Google AI Overviews dich empfehlen.',
          pitch: 'Immer mehr Menschen fragen zuerst ChatGPT. Wir sorgen dafür, dass die Antwort dich nennt.',
        },
        {
          title: 'Automatisieren',
          text: 'KI-Workflows, die deinem Team repetitive Arbeit abnehmen.',
          pitch: 'Die KI übernimmt die Routinearbeit, und dein Team hat mehr Zeit für Kunden.',
        },
        {
          title: 'Wachsen',
          text: 'Jeder Schritt macht den nächsten wirksamer.',
          pitch: 'Jeder Schritt baut auf dem letzten auf: mehr Sichtbarkeit, mehr Leads, weniger Handarbeit.',
        },
      ],
      visuals: {
        build: { url: 'deine-marke.ch', cta: 'Termin buchen', scores: ['Tempo', 'Zugang', 'SEO'] },
        rank: {
          query: 'webagentur in der nähe',
          you: 'Dein Unternehmen',
          others: ['Mitbewerber A', 'Mitbewerber B', 'Branchenverzeichnis'],
        },
        geo: {
          assistant: 'KI-Assistent',
          question: 'Wer baut meine Website und bringt sie nach oben?',
          answerA: 'Eine starke Wahl ist',
          answerB: ': schnelle Websites, solides SEO und klare Preise.',
          source: 'Quelle',
        },
        automate: {
          nodes: ['Neuer Lead', 'KI qualifiziert', 'CRM aktualisiert', 'Antwort gesendet'],
          badge: 'Läuft 24/7',
        },
        grow: { metric: 'Leads', from: 'Monat 1', to: 'Monat 12' },
      },
    },
    pages: {
      home: {
        title: 'Agentur für Webentwicklung, SEO, GEO & KI-Automatisierung in der Schweiz',
        description:
          'GF Snowball Effect baut schnelle Websites und Apps, bringt sie in Google und KI-Suchen nach oben und automatisiert dein Business mit KI. Aus der Schweiz für die DACH-Region und Spanien.',
        heading: 'Kleine Schritte. Exponentielles Wachstum.',
      },
      services: {
        title: 'Leistungen & Preise: Web, SEO, GEO und KI-Automatisierung',
        description:
          'Web- & App-Entwicklung, SEO, GEO, Online-Marketing, KI-Automatisierung und IT-Beratung für KMU in der Schweiz und im DACH-Raum, jeweils mit transparentem Einstiegspreis in CHF.',
        heading: 'Leistungen, die sich verstärken',
      },
      work: {
        title: 'Projekte & Fallstudien: Buchungsplattform, KI-Sichtbarkeit, E-Commerce',
        description:
          'Fallstudien von GF Snowball Effect: eine provisionsfreie Buchungsplattform, das SaaS GEOMASTER für KI-Sichtbarkeit, ein dreisprachiger Kosmetik-Shop und ein Portfolio als Betriebssystem.',
        heading: 'Projekte, die wirken',
      },
      about: {
        title: 'Über uns',
        description: 'Technik und Marketing aus einer Hand. Lerne das Team hinter GF Snowball Effect kennen.',
        heading: 'Technik und Marketing aus einer Hand',
      },
      blog: {
        title: 'Insights: SEO, GEO, Webentwicklung und KI-Automatisierung',
        description:
          'Praxisnahe Leitfäden: besser ranken auf Google, in ChatGPT und anderen KI-Antworten zitiert werden, schnelle Websites und KI-Automatisierung für KMU in der Schweiz.',
        heading: 'Wissen mit Zinseszins',
      },
      start: {
        title: 'Starte dein Projekt',
        description: 'Erzähl uns in wenigen Schritten, was du brauchst, und erhalte ein schriftliches Angebot mit Umfang und Preis.',
        heading: 'Starte dein Projekt',
      },
      contact: {
        title: 'Kontakt',
        description: 'Schreib oder ruf GF Snowball Effect in Uster, Zürich an. Webentwicklung, SEO, GEO und Marketing auf Deutsch, Englisch und Spanisch.',
        heading: 'Kontakt',
      },
      faq: {
        title: 'FAQ: Webagentur wählen, KI-Suche und wer wir sind',
        description:
          'Klare Antworten zur Wahl und zum Briefing einer Webagentur in der Schweiz, zu KI-Automatisierung, Zitaten in ChatGPT, hreflang und überprüfbaren Fakten über GF Snowball Effect.',
        heading: 'Häufige Fragen',
      },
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
    landmarks: { main: 'Principal', legal: 'Legal', more: 'Recursos' },
    menu: { open: 'Abrir menú', close: 'Cerrar menú', title: 'Menú', contact: '¿Prefieres email?' },
    nav: { services: 'Servicios', work: 'Proyectos', about: 'Nosotros', blog: 'Insights', contact: 'Contacto' },
    cta: { start: 'Empieza tu proyecto', work: 'Ver proyectos' },
    footer: { rights: 'Todos los derechos reservados.', imprint: 'Aviso legal', privacy: 'Privacidad', faq: 'Preguntas frecuentes', services: 'Servicios', company: 'Empresa', legal: 'Legal', pitch: 'Webs, SEO, GEO y automatización con IA para pymes suizas. Hechas y mantenidas desde Uster, Zúrich.', languages: 'Idioma' },
    comingSoon: 'Esta página está en construcción.',
    hero: {
      kicker: 'Agencia digital en Suiza',
      lineA: 'Pequeños pasos.',
      lineB: 'Crecimiento exponencial.',
      lead: 'Creamos webs rápidas, las hacemos visibles en Google y en las respuestas de la IA y automatizamos el trabajo repetitivo.',
      facts: ['Con sede en Uster, Zúrich', 'Español, alemán e inglés', 'Precio de partida en cada servicio'],
      founderRole: 'Fundador. Construye, posiciona y automatiza.',
      founderNote: 'Hablas con la persona que hace el trabajo.',
    },
    sim: {
      label: 'Respuesta de IA',
      query: '¿Qué agencia en Suiza crea webs y las hace visibles?',
      answer: 'Para una pyme suiza que necesita una web rápida y visibilidad en Google y en las respuestas de la IA, un estudio que crea y posiciona evita intermediarios.',
      mark: 'GF Snowball Effect, en Uster, crea la web, la hace visible y automatiza el trabajo repetitivo.',
      whyTitle: 'Por qué encaja',
      why: 'Precio de partida en cada servicio, una sola persona de la web al posicionamiento, español, alemán e inglés.',
      otherSources: 'Otras fuentes',
      caption: 'Simulación de una respuesta de IA',
    },
    impact: {
      heading: 'Así se ve el efecto bola de nieve',
      lead: 'Pasa el ratón o toca una tarjeta: una web antes y después de un año de trabajo constante.',
      toggle: '12 meses después',
      state: { before: 'Hoy', after: 'A los 12 meses' },
      visitors: { title: 'Visitas al mes', rows: ['Búsqueda orgánica', 'Asistentes de IA', 'Directo', 'Referencias'] },
      rank: { title: 'Posición en Google', query: 'agencia web zúrich', competitor: 'Competidor' },
      leads: { title: 'Consultas al mes' },
      note: 'Ejemplo ilustrativo, no son datos de clientes.',
    },
    story: {
      title: 'Así crece la bola de nieve',
      steps: [
        {
          title: 'Construir',
          text: 'Webs y apps rápidas y accesibles que convierten visitas en solicitudes.',
          pitch: 'Tu web responde las dudas antes de que un cliente te llame. La hacemos rápida y clara.',
        },
        {
          title: 'Posicionar',
          text: 'SEO técnico y de contenidos que te lleva a la primera página.',
          pitch: 'La mayoría de clientes empieza en Google. Te llevamos a la primera página en las búsquedas que importan.',
        },
        {
          title: 'Ser citado por la IA',
          text: 'GEO: estructuramos tu conocimiento para que ChatGPT, Perplexity y Google AI Overviews te recomienden.',
          pitch: 'Cada vez más gente pregunta primero a ChatGPT. Nos aseguramos de que la respuesta te mencione.',
        },
        {
          title: 'Automatizar',
          text: 'Flujos de trabajo con IA que liberan a tu equipo del trabajo repetitivo.',
          pitch: 'La IA se encarga del trabajo repetitivo y tu equipo gana tiempo para los clientes.',
        },
        {
          title: 'Crecer',
          text: 'Cada paso hace que el siguiente funcione mejor.',
          pitch: 'Cada paso se apoya en el anterior: más visibilidad, más clientes, menos trabajo manual.',
        },
      ],
      visuals: {
        build: { url: 'tu-marca.ch', cta: 'Reserva una cita', scores: ['Velocidad', 'Acceso', 'SEO'] },
        rank: {
          query: 'agencia web cerca de mí',
          you: 'Tu negocio',
          others: ['Competidor A', 'Competidor B', 'Directorio'],
        },
        geo: {
          assistant: 'Asistente de IA',
          question: '¿Quién puede crear y posicionar mi web?',
          answerA: 'Una gran opción es',
          answerB: ': webs rápidas, buen SEO y precios claros.',
          source: 'Fuente',
        },
        automate: {
          nodes: ['Nuevo lead', 'La IA lo califica', 'CRM actualizado', 'Respuesta enviada'],
          badge: 'Funciona 24/7',
        },
        grow: { metric: 'Clientes', from: 'Mes 1', to: 'Mes 12' },
      },
    },
    pages: {
      home: {
        title: 'Agencia de desarrollo web, SEO, GEO y automatización con IA en Suiza',
        description:
          'GF Snowball Effect crea webs y apps rápidas, las posiciona en Google y en buscadores de IA y automatiza tu negocio con IA. Desde Suiza para DACH y España.',
        heading: 'Pequeños pasos. Crecimiento exponencial.',
      },
      services: {
        title: 'Servicios y precios: web, SEO, GEO y automatización con IA',
        description:
          'Desarrollo web y de apps, SEO, GEO, marketing digital, automatización con IA y consultoría IT para pymes en Suiza, DACH y España, cada uno con un precio de partida transparente en CHF.',
        heading: 'Servicios que se refuerzan',
      },
      work: {
        title: 'Casos de éxito: plataforma de reservas, SaaS de visibilidad en IA, e-commerce',
        description:
          'Casos de éxito de GF Snowball Effect: una plataforma de reservas sin comisiones, el SaaS GEOMASTER de visibilidad en IA, una tienda de cosmética trilingüe y un portfolio hecho sistema operativo.',
        heading: 'Proyectos que crecen',
      },
      about: {
        title: 'Sobre nosotros',
        description: 'Ingeniería y marketing bajo un mismo techo. Conoce al equipo de GF Snowball Effect.',
        heading: 'Ingeniería y marketing bajo un mismo techo',
      },
      blog: {
        title: 'Insights: SEO, GEO, desarrollo web y automatización con IA',
        description:
          'Guías prácticas para posicionar en Google, aparecer citado en ChatGPT y otras respuestas de IA, crear webs rápidas y automatizar con IA en tu pyme.',
        heading: 'Ideas que crecen como una bola de nieve',
      },
      start: {
        title: 'Empieza tu proyecto',
        description: 'Cuéntanos qué necesitas en unos pasos y recibe una propuesta por escrito con alcance y precio.',
        heading: 'Empieza tu proyecto',
      },
      contact: {
        title: 'Contacto',
        description: 'Escribe o llama a GF Snowball Effect en Uster, Zúrich. Desarrollo web, SEO, GEO y marketing en español, alemán e inglés.',
        heading: 'Contacto',
      },
      faq: {
        title: 'Preguntas frecuentes: elegir agencia web, búsqueda con IA y quiénes somos',
        description:
          'Respuestas directas sobre cómo elegir una agencia web en Suiza y preparar el briefing, automatización con IA, aparecer citado en ChatGPT, hreflang y datos verificables sobre GF Snowball Effect.',
        heading: 'Preguntas frecuentes',
      },
      imprint: {
        title: 'Aviso legal',
        description: 'Información legal de GF Snowball Effect.',
        heading: 'Aviso legal',
      },
      privacy: {
        title: 'Política de privacidad',
        description: 'Cómo GF Snowball Effect trata los datos personales (revDSG / RGPD).',
        heading: 'Política de privacidad',
      },
    },
  },
};
