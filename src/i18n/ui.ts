import type { Locale } from './config';
import type { RouteKey } from './routes';

type PageCopy = { title: string; description: string; heading: string };

type Dictionary = {
  tagline: string;
  skipToContent: string;
  languageSwitcher: string;
  /** Accessible names for the header/footer navigation landmarks and the mobile menu. */
  landmarks: { main: string; legal: string };
  menu: { open: string; close: string; title: string; contact: string };
  nav: Record<'services' | 'work' | 'about' | 'blog' | 'contact', string>;
  cta: { start: string; work: string };
  footer: { rights: string; imprint: string; privacy: string };
  comingSoon: string;
  hero: { kicker: string; lineA: string; lineB: string; scroll: string };
  story: {
    eyebrow: string;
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
    landmarks: { main: 'Main', legal: 'Legal' },
    menu: { open: 'Open menu', close: 'Close menu', title: 'Menu', contact: 'Prefer email?' },
    nav: { services: 'Services', work: 'Work', about: 'About', blog: 'Insights', contact: 'Contact' },
    cta: { start: 'Start your project', work: 'See our work' },
    footer: { rights: 'All rights reserved.', imprint: 'Imprint', privacy: 'Privacy' },
    comingSoon: 'This page is being built.',
    hero: {
      kicker: 'Web · SEO · GEO · AI automation',
      lineA: 'Small moves.',
      lineB: 'Compounding growth.',
      scroll: 'Scroll to see the effect',
    },
    story: {
      eyebrow: 'The snowball effect',
      title: 'How the snowball grows',
      steps: [
        {
          title: 'Build',
          text: 'Fast, accessible websites and apps, engineered to convert.',
          pitch: 'Your website is your best salesperson. We make it fast, clear and impossible to ignore.',
        },
        {
          title: 'Rank',
          text: 'Technical and content SEO that gets you onto page one.',
          pitch: "If you're not on page one, you don't exist. We put you where your clients are searching.",
        },
        {
          title: 'Get cited by AI',
          text: 'GEO: we structure your expertise so ChatGPT, Perplexity and Google AI Overviews recommend you.',
          pitch: 'More and more people search with AI. Make sure these agents like you.',
        },
        {
          title: 'Automate',
          text: 'AI workflows that take repetitive work off your team.',
          pitch: 'Let AI handle the busywork, so your team can focus on clients.',
        },
        {
          title: 'Grow',
          text: "Each step feeds the next. That's the snowball effect.",
          pitch: 'Every step compounds: more visibility, more leads, less effort.',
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
        title: 'Services & prices – web, SEO, GEO and AI automation',
        description:
          'Web & app development, SEO, GEO, digital marketing, AI automation and IT consulting for Swiss and DACH SMEs, each with a transparent starting price in CHF.',
        heading: 'Services that compound',
      },
      work: {
        title: 'Case studies – booking platform, AI visibility SaaS, e-commerce',
        description:
          'Case studies from GF Snowball Effect: a commission-free booking platform, the GEOMASTER AI visibility SaaS, a trilingual cosmetics shop and a portfolio built as an operating system.',
        heading: 'Work that compounds',
      },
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
    landmarks: { main: 'Hauptnavigation', legal: 'Rechtliches' },
    menu: { open: 'Menü öffnen', close: 'Menü schliessen', title: 'Menü', contact: 'Lieber per E-Mail?' },
    nav: { services: 'Leistungen', work: 'Projekte', about: 'Über uns', blog: 'Insights', contact: 'Kontakt' },
    cta: { start: 'Starte dein Projekt', work: 'Unsere Projekte' },
    footer: { rights: 'Alle Rechte vorbehalten.', imprint: 'Impressum', privacy: 'Datenschutz' },
    comingSoon: 'Diese Seite ist im Aufbau.',
    hero: {
      kicker: 'Web · SEO · GEO · KI-Automatisierung',
      lineA: 'Kleine Schritte.',
      lineB: 'Exponentielles Wachstum.',
      scroll: 'Scroll und sieh den Effekt',
    },
    story: {
      eyebrow: 'Der Snowball Effect',
      title: 'So wächst der Schneeball',
      steps: [
        {
          title: 'Bauen',
          text: 'Schnelle, barrierefreie Websites und Apps, gebaut, um zu konvertieren.',
          pitch: 'Deine Website ist dein bester Verkäufer. Wir machen sie schnell, klar und unübersehbar.',
        },
        {
          title: 'Ranken',
          text: 'Technisches und inhaltliches SEO, das dich auf Seite eins bringt.',
          pitch: 'Wer nicht auf Seite eins steht, existiert nicht. Wir bringen dich dorthin, wo deine Kunden suchen.',
        },
        {
          title: 'Von KI zitiert werden',
          text: 'GEO: Wir strukturieren dein Know-how so, dass ChatGPT, Perplexity und Google AI Overviews dich empfehlen.',
          pitch: 'Immer mehr Menschen suchen mit KI. Sorg dafür, dass diese Agenten dich mögen.',
        },
        {
          title: 'Automatisieren',
          text: 'KI-Workflows, die deinem Team repetitive Arbeit abnehmen.',
          pitch: 'Lass die KI die Routinearbeit erledigen, damit sich dein Team auf die Kunden konzentrieren kann.',
        },
        {
          title: 'Wachsen',
          text: 'Jeder Schritt verstärkt den nächsten. Das ist der Snowball Effect.',
          pitch: 'Jeder Schritt zahlt sich mehrfach aus: mehr Sichtbarkeit, mehr Leads, weniger Aufwand.',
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
        title: 'Leistungen & Preise – Web, SEO, GEO und KI-Automatisierung',
        description:
          'Web- & App-Entwicklung, SEO, GEO, Online-Marketing, KI-Automatisierung und IT-Beratung für KMU in der Schweiz und im DACH-Raum – jeweils mit transparentem Einstiegspreis in CHF.',
        heading: 'Leistungen, die sich verstärken',
      },
      work: {
        title: 'Projekte & Fallstudien – Buchungsplattform, KI-Sichtbarkeit, E-Commerce',
        description:
          'Fallstudien von GF Snowball Effect: eine provisionsfreie Buchungsplattform, das SaaS GEOMASTER für KI-Sichtbarkeit, ein dreisprachiger Kosmetik-Shop und ein Portfolio als Betriebssystem.',
        heading: 'Projekte, die wirken',
      },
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
    landmarks: { main: 'Principal', legal: 'Legal' },
    menu: { open: 'Abrir menú', close: 'Cerrar menú', title: 'Menú', contact: '¿Prefieres email?' },
    nav: { services: 'Servicios', work: 'Proyectos', about: 'Nosotros', blog: 'Insights', contact: 'Contacto' },
    cta: { start: 'Empieza tu proyecto', work: 'Ver proyectos' },
    footer: { rights: 'Todos los derechos reservados.', imprint: 'Aviso legal', privacy: 'Privacidad' },
    comingSoon: 'Esta página está en construcción.',
    hero: {
      kicker: 'Web · SEO · GEO · Automatización con IA',
      lineA: 'Pequeños pasos.',
      lineB: 'Crecimiento exponencial.',
      scroll: 'Haz scroll para ver el efecto',
    },
    story: {
      eyebrow: 'El efecto bola de nieve',
      title: 'Así crece la bola de nieve',
      steps: [
        {
          title: 'Construir',
          text: 'Webs y apps rápidas y accesibles, diseñadas para convertir.',
          pitch: 'Tu web es tu mejor comercial. La hacemos rápida, clara e imposible de ignorar.',
        },
        {
          title: 'Posicionar',
          text: 'SEO técnico y de contenidos que te lleva a la primera página.',
          pitch: 'Si no estás en la primera página, no existes. Te ponemos donde te buscan tus clientes.',
        },
        {
          title: 'Ser citado por la IA',
          text: 'GEO: estructuramos tu conocimiento para que ChatGPT, Perplexity y Google AI Overviews te recomienden.',
          pitch: 'Cada vez más gente busca con IA. Asegúrate de caerles bien a estos agentes.',
        },
        {
          title: 'Automatizar',
          text: 'Flujos de trabajo con IA que liberan a tu equipo del trabajo repetitivo.',
          pitch: 'Deja que la IA haga el trabajo repetitivo y que tu equipo se centre en los clientes.',
        },
        {
          title: 'Crecer',
          text: 'Cada paso impulsa el siguiente. Eso es el efecto bola de nieve.',
          pitch: 'Cada paso se multiplica: más visibilidad, más clientes, menos esfuerzo.',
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
        title: 'Servicios y precios – web, SEO, GEO y automatización con IA',
        description:
          'Desarrollo web y de apps, SEO, GEO, marketing digital, automatización con IA y consultoría IT para pymes en Suiza, DACH y España, cada uno con un precio de partida transparente en CHF.',
        heading: 'Servicios que se refuerzan',
      },
      work: {
        title: 'Casos de éxito – plataforma de reservas, SaaS de visibilidad en IA, e-commerce',
        description:
          'Casos de éxito de GF Snowball Effect: una plataforma de reservas sin comisiones, el SaaS GEOMASTER de visibilidad en IA, una tienda de cosmética trilingüe y un portfolio hecho sistema operativo.',
        heading: 'Proyectos que crecen',
      },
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
