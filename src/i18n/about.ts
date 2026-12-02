import type { Locale } from './config';

/**
 * About page copy. Founder facts come from the public portfolio
 * (javier-gonzalez-portfolio.com/experience) and the PRD; no invented numbers.
 * No em/en dashes in visible copy; German uses "du" and Swiss spelling.
 */

/** Public profiles of the founder, used for links and `Person.sameAs`. */
export const founderProfiles = {
  linkedin: 'https://www.linkedin.com/in/fjgonzalezfernandez/',
  github: 'https://github.com/franciscojgonzalezfernandez-lgtm',
  portfolio: 'https://javier-gonzalez-portfolio.com',
} as const;

export type ProfileKey = keyof typeof founderProfiles;

/**
 * A tool in the stack. `icon` is a simple-icons slug (see src/lib/stack-icons.ts); tools without
 * a published logo get a monogram tile in `color` instead.
 */
export type Tool = { name: string; icon?: string; mono?: string; color?: string };

/** Tools grouped by what they are used for. Names are proper nouns, so they are not translated. */
export const stackGroups = {
  build: [
    { name: 'Astro', icon: 'astro' },
    { name: 'Next.js', icon: 'nextdotjs' },
    { name: 'React', icon: 'react' },
    { name: 'TypeScript', icon: 'typescript' },
    { name: 'Node.js', icon: 'nodedotjs' },
    { name: 'Java + Spring Boot', icon: 'springboot' },
    { name: 'Tailwind CSS', icon: 'tailwindcss' },
    { name: 'Three.js', icon: 'threedotjs' },
  ],
  data: [
    { name: 'PostgreSQL', icon: 'postgresql' },
    { name: 'Prisma', icon: 'prisma' },
    { name: 'Vercel', icon: 'vercel' },
    { name: 'AWS', mono: 'AWS', color: '#FF9900' },
    { name: 'Google Cloud', icon: 'googlecloud' },
    { name: 'Docker', icon: 'docker' },
    { name: 'GitHub Actions', icon: 'githubactions' },
    { name: 'Playwright', mono: 'Pw', color: '#45BA4B' },
  ],
  grow: [
    { name: 'Google Search Console', icon: 'googlesearchconsole' },
    { name: 'Schema.org', mono: '{ }', color: '#F97316' },
    { name: 'GEOMASTER', mono: 'GM', color: '#22D3EE' },
    { name: 'Resend', icon: 'resend' },
    { name: 'Stripe + TWINT', icon: 'stripe' },
  ],
  ai: [
    { name: 'OpenAI', mono: 'AI', color: '#10A37F' },
    { name: 'Gemini', icon: 'googlegemini' },
    { name: 'Claude', icon: 'claude' },
    { name: 'Langfuse', mono: 'LF', color: '#F472B6' },
    { name: 'pgvector', mono: 'pg', color: '#6C8EEF' },
  ],
} as const satisfies Record<string, readonly Tool[]>;

/** Professional certifications, from the founder's CV. Titles and issuers are proper nouns. */
export const certifications = [
  { name: 'Claude 101 and Claude Code 101', issuer: 'Anthropic', year: '2026' },
  { name: 'Professional Scrum Master I', issuer: 'Scrum.org', year: '2020' },
] as const;

/** Where the founder studied (CV); localized school names live in the copy. */
export const schools = {
  degree: { name: 'University of Granada', url: 'https://www.ugr.es', year: '2017' },
  mba: { name: 'IMF Business School', url: 'https://www.imf-formacion.com', year: '2022' },
} as const;

export type StackGroup = keyof typeof stackGroups;

type AboutCopy = {
  lead: string;
  photoAlt: { hero: string; portrait: string };
  story: { title: string; paragraphs: string[] };
  founder: {
    title: string;
    name: string;
    role: string;
    bio: string[];
    timelineTitle: string;
    timeline: { year: string; role: string; place: string }[];
    credentials: string[];
    education: { title: string; items: { kind: string; name: string; school: string }[] };
    certificationsTitle: string;
    profiles: Record<ProfileKey, string>;
  };
  principles: { title: string; items: { title: string; text: string }[] };
  stack: { title: string; lead: string; groups: Record<StackGroup, string> };
  markets: { title: string; lead: string; items: { name: string; text: string }[] };
  cta: { title: string; text: string; button: string };
  /** Short job title for `Person.jobTitle`. */
  jobTitle: string;
};

export const about: Record<Locale, AboutCopy> = {
  en: {
    lead: 'GF Snowball Effect is a digital agency in Switzerland, founded by full-stack engineer Javi González Fernández. We build websites and web apps, get them found in Google and in AI answers, and automate the routine work around them, for small and mid-sized companies in Switzerland, Germany, Austria and Spain.',
    photoAlt: {
      hero: 'Javi González Fernández, founder of GF Snowball Effect, arms crossed, in a navy shirt.',
      portrait: 'Portrait of Javi González Fernández.',
    },
    story: {
      title: 'Why "Snowball Effect"',
      paragraphs: [
        'A faster page ranks a little better. Better rankings bring more visitors, more visitors tell you which pages convert, and the time saved by automation goes into the next improvement. Each step is small. Together they compound.',
        'The sphere in our logo shows the idea: every node is one piece of work, and every new node connects to the ones already there. We plan projects the same way, starting with the change that pays off first and building on it.',
      ],
    },
    founder: {
      title: 'The founder',
      name: 'Javi González Fernández',
      role: 'Founder and full-stack engineer',
      bio: [
        'Javi wrote his first production code in 2017 at the University of Granada. He then spent seven years at Telefónica on movistar.es. As a full-stack developer he built a lead generation system on Google Cloud and raised the React and Next.js apps to 90% on Core Web Vitals. From 2022 he was tech lead, Scrum Master and architect of the Adobe Experience Manager migration, mentoring six engineers and acting as product owner.',
        'He started his own projects in January 2026 and founded GF Snowball Effect in Zurich in July 2026. Ride Flumserberg, the booking platform of his own snowboard school, is one of our case studies. He studied computer engineering, holds an MBA specialized in digital marketing and works with clients in English, German and Spanish.',
      ],
      timelineTitle: 'Career',
      timeline: [
        { year: '2026', role: 'Founder and senior full-stack engineer', place: 'GF Snowball Effect, Zurich' },
        { year: '2022', role: 'Tech lead, Scrum Master and architect', place: 'Telefónica, movistar.es' },
        { year: '2018', role: 'Full-stack developer', place: 'Telefónica, movistar.es' },
        { year: '2017', role: 'Junior developer', place: 'University of Granada' },
      ],
      credentials: ['Full-stack engineer since 2017', 'Spanish native', 'English C1', 'German B1'],
      education: {
        title: 'Education',
        items: [
          { kind: 'Bachelor', name: 'Computer Engineering', school: 'University of Granada' },
          { kind: 'MBA', name: 'Business Administration, specialized in Digital Marketing', school: 'IMF Business School' },
        ],
      },
      certificationsTitle: 'Certifications',
      profiles: { linkedin: 'LinkedIn', github: 'GitHub', portfolio: 'Portfolio' },
    },
    principles: {
      title: 'How we work',
      items: [
        {
          title: 'One team from code to ranking',
          text: 'The people who build your site also handle its SEO and analytics. A technical fix for a ranking problem does not wait for a ticket at another agency.',
        },
        {
          title: 'Prices up front',
          text: 'Every service shows a starting price in CHF. The final price comes in writing after we have reviewed the full scope with you.',
        },
        {
          title: 'Numbers you can check',
          text: 'We report from your own Search Console and analytics. For AI search we repeat each measurement and show the margin of error, because one chat screenshot proves nothing.',
        },
        {
          title: 'Senior work on every project',
          text: 'The founder plans and reviews every project. You talk directly to the person who writes the code.',
        },
      ],
    },
    stack: {
      title: 'What we build with',
      lead: 'The tools behind our case studies. We pick per project, based on what your team can run after launch.',
      groups: { build: 'Build', data: 'Data and hosting', grow: 'Search and growth', ai: 'AI' },
    },
    markets: {
      title: 'Where we work',
      lead: 'Based in Switzerland, working remotely across the DACH region and Spain.',
      items: [
        { name: 'Switzerland', text: 'Our home market. Prices in CHF, hosting in the EU and data handling under the Swiss revDSG.' },
        { name: 'Germany and Austria', text: 'German-language sites, with SEO researched for local search intent in each country.' },
        { name: 'Spain', text: 'Spanish is our founder’s first language, so Spanish sites are written natively.' },
      ],
    },
    cta: {
      title: 'Work with us',
      text: 'Tell us about your project in two minutes. You get a first assessment within one business day.',
      button: 'Start your project',
    },
    jobTitle: 'Founder and full-stack engineer',
  },
  de: {
    lead: 'GF Snowball Effect ist eine Digitalagentur in der Schweiz, gegründet vom Full-Stack-Entwickler Javi González Fernández. Wir bauen Websites und Web-Apps, bringen sie in Google und in KI-Antworten nach vorne und automatisieren die Routinearbeit drumherum, für KMU in der Schweiz, in Deutschland, Österreich und Spanien.',
    photoAlt: {
      hero: 'Javi González Fernández, Gründer von GF Snowball Effect, mit verschränkten Armen im dunkelblauen Hemd.',
      portrait: 'Porträt von Javi González Fernández.',
    },
    story: {
      title: 'Warum «Snowball Effect»',
      paragraphs: [
        'Eine schnellere Seite rankt ein wenig besser. Bessere Rankings bringen mehr Besucher, mehr Besucher zeigen, welche Seiten konvertieren, und die Zeit, die Automatisierung spart, fliesst in die nächste Verbesserung. Jeder Schritt ist klein. Zusammen wachsen sie exponentiell.',
        'Die Kugel in unserem Logo zeigt die Idee: Jeder Knoten ist ein Stück Arbeit, und jeder neue Knoten verbindet sich mit den bestehenden. So planen wir auch Projekte: Wir beginnen mit der Änderung, die sich zuerst auszahlt, und bauen darauf auf.',
      ],
    },
    founder: {
      title: 'Der Gründer',
      name: 'Javi González Fernández',
      role: 'Gründer und Full-Stack-Entwickler',
      bio: [
        'Javi schrieb 2017 an der Universität Granada seinen ersten produktiven Code. Danach war er sieben Jahre bei Telefónica für movistar.es tätig. Als Full-Stack-Entwickler baute er ein Lead-Generierungssystem auf Google Cloud und brachte die React- und Next.js-Apps bei den Core Web Vitals auf 90 %. Ab 2022 war er Tech Lead, Scrum Master und Architekt der Migration auf Adobe Experience Manager, betreute sechs Entwickler und war zugleich Product Owner.',
        'Im Januar 2026 startete er seine eigenen Projekte, im Juli 2026 gründete er in Zürich GF Snowball Effect. Ride Flumserberg, die Buchungsplattform seiner eigenen Snowboardschule, ist eine unserer Fallstudien. Er hat Informatik studiert, einen MBA mit Schwerpunkt Digital Marketing und arbeitet mit Kunden auf Englisch, Deutsch und Spanisch.',
      ],
      timelineTitle: 'Werdegang',
      timeline: [
        { year: '2026', role: 'Gründer und Senior Full-Stack-Entwickler', place: 'GF Snowball Effect, Zürich' },
        { year: '2022', role: 'Tech Lead, Scrum Master und Architekt', place: 'Telefónica, movistar.es' },
        { year: '2018', role: 'Full-Stack-Entwickler', place: 'Telefónica, movistar.es' },
        { year: '2017', role: 'Junior-Entwickler', place: 'Universität Granada' },
      ],
      credentials: ['Full-Stack-Entwickler seit 2017', 'Spanisch Muttersprache', 'Englisch C1', 'Deutsch B1'],
      education: {
        title: 'Ausbildung',
        items: [
          { kind: 'Bachelor', name: 'Informatik (Ingenieurstudium)', school: 'Universität Granada' },
          { kind: 'MBA', name: 'Betriebswirtschaft mit Schwerpunkt Digital Marketing', school: 'IMF Business School' },
        ],
      },
      certificationsTitle: 'Zertifikate',
      profiles: { linkedin: 'LinkedIn', github: 'GitHub', portfolio: 'Portfolio' },
    },
    principles: {
      title: 'So arbeiten wir',
      items: [
        {
          title: 'Ein Team vom Code bis zum Ranking',
          text: 'Wer deine Website baut, kümmert sich auch um SEO und Analytics. Ein technischer Fix für ein Ranking-Problem wartet nicht auf ein Ticket bei einer anderen Agentur.',
        },
        {
          title: 'Preise vorab',
          text: 'Jede Leistung zeigt einen Startpreis in CHF. Den finalen Preis bekommst du schriftlich, nachdem wir den ganzen Umfang mit dir besprochen haben.',
        },
        {
          title: 'Zahlen, die du prüfen kannst',
          text: 'Wir berichten aus deiner eigenen Search Console und deinem Analytics. Bei KI-Suche wiederholen wir jede Messung und zeigen die Fehlermarge, denn ein einzelner Chat-Screenshot beweist nichts.',
        },
        {
          title: 'Erfahrung in jedem Projekt',
          text: 'Der Gründer plant und prüft jedes Projekt. Du sprichst direkt mit der Person, die den Code schreibt.',
        },
      ],
    },
    stack: {
      title: 'Womit wir bauen',
      lead: 'Die Werkzeuge hinter unseren Fallstudien. Wir wählen pro Projekt, je nachdem, was dein Team nach dem Launch selbst betreiben kann.',
      groups: { build: 'Entwicklung', data: 'Daten und Hosting', grow: 'Suche und Wachstum', ai: 'KI' },
    },
    markets: {
      title: 'Wo wir arbeiten',
      lead: 'Mit Sitz in der Schweiz, remote im ganzen DACH-Raum und in Spanien.',
      items: [
        { name: 'Schweiz', text: 'Unser Heimmarkt. Preise in CHF, Hosting in der EU und Datenschutz nach revDSG.' },
        { name: 'Deutschland und Österreich', text: 'Deutschsprachige Websites, mit SEO recherchiert für die lokalen Suchabsichten in jedem Land.' },
        { name: 'Spanien', text: 'Spanisch ist die Muttersprache unseres Gründers, spanische Websites schreiben wir deshalb nativ.' },
      ],
    },
    cta: {
      title: 'Arbeite mit uns',
      text: 'Beschreib dein Projekt in zwei Minuten. Du bekommst innerhalb eines Arbeitstags eine erste Einschätzung.',
      button: 'Projekt starten',
    },
    jobTitle: 'Gründer und Full-Stack-Entwickler',
  },
  es: {
    lead: 'GF Snowball Effect es una agencia digital en Suiza, fundada por el ingeniero full-stack Javi González Fernández. Creamos webs y aplicaciones web, las posicionamos en Google y en las respuestas de la IA y automatizamos el trabajo rutinario que las rodea, para pymes de Suiza, Alemania, Austria y España.',
    photoAlt: {
      hero: 'Javi González Fernández, fundador de GF Snowball Effect, de brazos cruzados con camisa azul marino.',
      portrait: 'Retrato de Javi González Fernández.',
    },
    story: {
      title: 'Por qué «Snowball Effect»',
      paragraphs: [
        'Una página más rápida posiciona un poco mejor. Mejores posiciones traen más visitas, más visitas muestran qué páginas convierten, y el tiempo que ahorra la automatización se invierte en la siguiente mejora. Cada paso es pequeño. Juntos se acumulan.',
        'La esfera de nuestro logo resume la idea: cada nodo es una pieza de trabajo, y cada nodo nuevo se conecta con los que ya existen. Así planificamos los proyectos: empezamos por el cambio que antes da resultado y construimos sobre él.',
      ],
    },
    founder: {
      title: 'El fundador',
      name: 'Javi González Fernández',
      role: 'Fundador e ingeniero full-stack',
      bio: [
        'Javi escribió su primer código en producción en 2017, en la Universidad de Granada. Después pasó siete años en Telefónica, en movistar.es. Como desarrollador full-stack creó un sistema de captación de leads en Google Cloud y llevó las aplicaciones React y Next.js al 90 % en Core Web Vitals. Desde 2022 fue tech lead, Scrum Master y arquitecto de la migración a Adobe Experience Manager, donde formó a seis ingenieros y ejerció también de product owner.',
        'En enero de 2026 empezó sus propios proyectos y en julio de 2026 fundó GF Snowball Effect en Zúrich. Ride Flumserberg, la plataforma de reservas de su propia escuela de snowboard, es uno de nuestros casos de éxito. Es ingeniero informático, tiene un MBA especializado en marketing digital y trabaja con clientes en inglés, alemán y español.',
      ],
      timelineTitle: 'Trayectoria',
      timeline: [
        { year: '2026', role: 'Fundador e ingeniero full-stack senior', place: 'GF Snowball Effect, Zúrich' },
        { year: '2022', role: 'Tech lead, Scrum Master y arquitecto', place: 'Telefónica, movistar.es' },
        { year: '2018', role: 'Desarrollador full-stack', place: 'Telefónica, movistar.es' },
        { year: '2017', role: 'Desarrollador junior', place: 'Universidad de Granada' },
      ],
      credentials: ['Ingeniero full-stack desde 2017', 'Español nativo', 'Inglés C1', 'Alemán B1'],
      education: {
        title: 'Formación',
        items: [
          { kind: 'Grado', name: 'Ingeniería Informática', school: 'Universidad de Granada' },
          { kind: 'MBA', name: 'Administración de Empresas, especialidad en Marketing Digital', school: 'IMF Business School' },
        ],
      },
      certificationsTitle: 'Certificaciones',
      profiles: { linkedin: 'LinkedIn', github: 'GitHub', portfolio: 'Portfolio' },
    },
    principles: {
      title: 'Cómo trabajamos',
      items: [
        {
          title: 'Un equipo del código al posicionamiento',
          text: 'Quien construye tu web también se ocupa del SEO y la analítica. Un arreglo técnico para un problema de posicionamiento no espera a un ticket en otra agencia.',
        },
        {
          title: 'Precios por adelantado',
          text: 'Cada servicio muestra un precio desde, en CHF. El precio final llega por escrito, después de revisar contigo el alcance completo.',
        },
        {
          title: 'Cifras que puedes comprobar',
          text: 'Informamos con tu propia Search Console y tu analítica. En búsqueda con IA repetimos cada medición y mostramos el margen de error, porque una captura de un chat no demuestra nada.',
        },
        {
          title: 'Experiencia en cada proyecto',
          text: 'El fundador planifica y revisa cada proyecto. Hablas con quien escribe el código, sin intermediarios.',
        },
      ],
    },
    stack: {
      title: 'Con qué construimos',
      lead: 'Las herramientas detrás de nuestros casos de éxito. Elegimos en cada proyecto según lo que tu equipo pueda mantener después del lanzamiento.',
      groups: { build: 'Desarrollo', data: 'Datos y hosting', grow: 'Búsqueda y crecimiento', ai: 'IA' },
    },
    markets: {
      title: 'Dónde trabajamos',
      lead: 'Con sede en Suiza y trabajo en remoto en toda la región DACH y en España.',
      items: [
        { name: 'Suiza', text: 'Nuestro mercado principal. Precios en CHF, hosting en la UE y tratamiento de datos según la revDSG suiza.' },
        { name: 'Alemania y Austria', text: 'Webs en alemán y SEO para la intención de búsqueda local, con palabras clave investigadas en cada idioma.' },
        { name: 'España', text: 'El español es la lengua materna de nuestro fundador, así que las webs en español se escriben de forma nativa.' },
      ],
    },
    cta: {
      title: 'Trabaja con nosotros',
      text: 'Cuéntanos tu proyecto en dos minutos. Recibirás una primera valoración en un día laborable.',
      button: 'Empieza tu proyecto',
    },
    jobTitle: 'Fundador e ingeniero full-stack',
  },
};
