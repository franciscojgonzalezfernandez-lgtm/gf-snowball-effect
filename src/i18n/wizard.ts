import type { Locale } from './config';
import type {
  budgets,
  companySizes,
  contactChannels,
  countries,
  marketingChannels,
  marketingSpend,
  ServiceId,
  Step,
  timelines,
  webFeatures,
  webPageRanges,
  webTypes,
} from '../lib/lead/schema';

type Options<T extends readonly string[]> = Record<T[number], string>;

export type WizardCopy = {
  /** `{n}` and `{total}` are replaced. */
  progress: string;
  optional: string;
  back: string;
  next: string;
  submit: string;
  submitting: string;
  edit: string;
  steps: Record<Step, { title: string; hint: string }>;
  services: Record<ServiceId, { label: string; text: string }>;
  fields: {
    services: string;
    webType: string;
    webPages: string;
    webFeatures: string;
    siteUrl: string;
    markets: string;
    competitors: string;
    aiProcesses: string;
    aiTools: string;
    mktChannels: string;
    mktSpend: string;
    consultingTopic: string;
    company: string;
    website: string;
    industry: string;
    size: string;
    country: string;
    timeline: string;
    budget: string;
    budgetNote: string;
    name: string;
    email: string;
    phone: string;
    language: string;
    channel: string;
    message: string;
    consent: string;
  };
  options: {
    webType: Options<typeof webTypes>;
    webPages: Options<typeof webPageRanges>;
    webFeatures: Options<typeof webFeatures>;
    mktChannels: Options<typeof marketingChannels>;
    mktSpend: Options<typeof marketingSpend>;
    size: Options<typeof companySizes>;
    country: Options<typeof countries>;
    timeline: Options<typeof timelines>;
    budget: Options<typeof budgets>;
    channel: Options<typeof contactChannels>;
    language: Record<Locale, string>;
  };
  noDetails: string;
  errors: {
    summary: string;
    required: string;
    choose: string;
    email: string;
    consent: string;
    tooLong: string;
    network: string;
    server: string;
  };
  success: { title: string; text: string; reference: string; book: string; next: string[] };
  noscript: string;
  email: {
    subject: string;
    greeting: string;
    intro: string;
    outro: string;
    signoff: string;
  };
};

/** German uses informal "du" and Swiss spelling (ss, no ß). */
export const wizard: Record<Locale, WizardCopy> = {
  en: {
    progress: 'Step {n} of {total}',
    optional: 'optional',
    back: 'Back',
    next: 'Continue',
    submit: 'Send my project brief',
    submitting: 'Sending…',
    edit: 'Edit',
    steps: {
      needs: { title: 'What do you need?', hint: 'Pick everything that applies. You can refine it later.' },
      details: { title: 'Tell us a bit more', hint: 'A few questions per service, so our first reply is already useful.' },
      company: { title: 'About your company', hint: 'Helps us understand your market and context.' },
      timeline: { title: 'When do you want to start?', hint: 'No pressure, exploring is fine too.' },
      budget: { title: 'What budget do you have in mind?', hint: 'An honest range helps us propose the right scope.' },
      contact: { title: 'How can we reach you?', hint: 'We reply within one business day.' },
      summary: { title: 'Review your brief', hint: 'Check everything before sending. You can edit any section.' },
    },
    services: {
      web: { label: 'Web & app development', text: 'New websites, redesigns, web apps.' },
      seo: { label: 'SEO', text: 'Technical, on-page and local SEO.' },
      geo: { label: 'GEO — AI search', text: 'Get cited by ChatGPT, Perplexity and AI Overviews.' },
      marketing: { label: 'Digital marketing', text: 'Ads, social, analytics and CRO.' },
      ai: { label: 'AI workflows & automation', text: 'Take repetitive work off your team.' },
      consulting: { label: 'IT consulting', text: 'Architecture, tooling and tech decisions.' },
    },
    fields: {
      services: 'Services',
      webType: 'New website or redesign?',
      webPages: 'Roughly how many pages?',
      webFeatures: 'Features you need',
      siteUrl: 'Current website URL',
      markets: 'Target markets (countries, regions or cities)',
      competitors: 'Main competitors',
      aiProcesses: 'Which processes would you like to automate?',
      aiTools: 'Tools you already use',
      mktChannels: 'Channels you are interested in',
      mktSpend: 'Current monthly ad spend',
      consultingTopic: 'What would you like advice on?',
      company: 'Company name',
      website: 'Company website',
      industry: 'Industry',
      size: 'Team size',
      country: 'Country',
      timeline: 'Timeline',
      budget: 'Budget',
      budgetNote: 'Indicative only. We set the final price after reviewing your full scope with you.',
      name: 'Your name',
      email: 'Email',
      phone: 'Phone',
      language: 'Preferred language',
      channel: 'Preferred contact channel',
      message: 'Anything else we should know?',
      consent: 'I agree that GF Snowball Effect may use my details to reply to this request, as described in the privacy policy.',
    },
    options: {
      webType: { new: 'New website or app', redesign: 'Redesign of an existing one' },
      webPages: { '1-5': '1–5', '6-15': '6–15', '16+': '16 or more' },
      webFeatures: {
        i18n: 'Multiple languages',
        booking: 'Online booking',
        shop: 'Online shop',
        blog: 'Blog',
        cms: 'Self-editable content (CMS)',
        accounts: 'User accounts / login',
      },
      mktChannels: {
        'search-ads': 'Google / search ads',
        'social-ads': 'Social ads',
        'social-organic': 'Organic social media',
        email: 'Email marketing',
        analytics: 'Analytics & tracking',
        cro: 'Conversion optimization',
      },
      mktSpend: { none: 'None yet', lt1k: 'Under CHF 1,000', '1k-5k': 'CHF 1,000–5,000', '5k-20k': 'CHF 5,000–20,000', gt20k: 'Over CHF 20,000' },
      size: { '1': 'Just me', '2-10': '2–10', '11-50': '11–50', '51-250': '51–250', '250+': 'More than 250' },
      country: { CH: 'Switzerland', DE: 'Germany', AT: 'Austria', ES: 'Spain', other: 'Other' },
      timeline: { asap: 'As soon as possible', '1-3m': 'In 1–3 months', '3-6m': 'In 3–6 months', exploring: 'Just exploring' },
      budget: {
        lt5k: 'Under CHF 5,000',
        '5k-15k': 'CHF 5,000–15,000',
        '15k-30k': 'CHF 15,000–30,000',
        '30k-60k': 'CHF 30,000–60,000',
        gt60k: 'Over CHF 60,000',
        unsure: 'Not sure yet',
      },
      channel: { email: 'Email', phone: 'Phone call', video: 'Video call' },
      language: { en: 'English', de: 'German', es: 'Spanish' },
    },
    noDetails: 'No extra questions for the services you picked. Continue when you are ready.',
    errors: {
      summary: 'Please fix the highlighted fields.',
      required: 'This field is required.',
      choose: 'Please choose an option.',
      email: 'Please enter a valid email address.',
      consent: 'Please accept so we can reply to you.',
      tooLong: 'This text is too long.',
      network: 'We could not send your brief. Check your connection and try again.',
      server: 'Something went wrong on our side. Please try again or email us at {email}.',
    },
    success: {
      title: 'Thanks, your brief is on its way!',
      text: 'We sent a copy to your inbox. Our team reviews every request personally and replies within one business day.',
      reference: 'Reference',
      book: 'Want to speed up your project? Book a call with us now',
      next: ['We review your brief and research your market.', 'We get back to you with questions or a first proposal.', 'Together we define the final scope and price.'],
    },
    noscript: 'The project wizard needs JavaScript. You can also email your brief to {email}.',
    email: {
      subject: 'Your project brief for GF Snowball Effect',
      greeting: 'Hi {name},',
      intro: 'thanks for telling us about your project. Here is a summary of what you sent us:',
      outro: 'We review every request personally and get back to you within one business day.',
      signoff: 'The GF Snowball Effect team',
    },
  },

  de: {
    progress: 'Schritt {n} von {total}',
    optional: 'optional',
    back: 'Zurück',
    next: 'Weiter',
    submit: 'Projekt-Briefing senden',
    submitting: 'Wird gesendet…',
    edit: 'Bearbeiten',
    steps: {
      needs: { title: 'Was brauchst du?', hint: 'Wähle alles aus, was passt. Du kannst es später noch anpassen.' },
      details: { title: 'Erzähl uns etwas mehr', hint: 'Ein paar Fragen pro Leistung, damit unsere erste Antwort schon weiterhilft.' },
      company: { title: 'Über dein Unternehmen', hint: 'So verstehen wir deinen Markt und Kontext besser.' },
      timeline: { title: 'Wann möchtest du starten?', hint: 'Kein Druck, auch «nur informieren» ist okay.' },
      budget: { title: 'Welches Budget schwebt dir vor?', hint: 'Eine ehrliche Spanne hilft uns, den passenden Umfang vorzuschlagen.' },
      contact: { title: 'Wie erreichen wir dich?', hint: 'Wir antworten innerhalb eines Arbeitstages.' },
      summary: { title: 'Dein Briefing prüfen', hint: 'Prüfe alles vor dem Senden. Jeder Abschnitt lässt sich bearbeiten.' },
    },
    services: {
      web: { label: 'Web- & App-Entwicklung', text: 'Neue Websites, Redesigns, Web-Apps.' },
      seo: { label: 'SEO', text: 'Technisches, On-Page- und lokales SEO.' },
      geo: { label: 'GEO – KI-Suche', text: 'Werde von ChatGPT, Perplexity und AI Overviews zitiert.' },
      marketing: { label: 'Online-Marketing', text: 'Ads, Social Media, Analytics und CRO.' },
      ai: { label: 'KI-Workflows & Automatisierung', text: 'Nimm deinem Team repetitive Arbeit ab.' },
      consulting: { label: 'IT-Beratung', text: 'Architektur, Tools und Tech-Entscheide.' },
    },
    fields: {
      services: 'Leistungen',
      webType: 'Neue Website oder Redesign?',
      webPages: 'Ungefähr wie viele Seiten?',
      webFeatures: 'Benötigte Funktionen',
      siteUrl: 'URL deiner aktuellen Website',
      markets: 'Zielmärkte (Länder, Regionen oder Städte)',
      competitors: 'Wichtigste Mitbewerber',
      aiProcesses: 'Welche Prozesse möchtest du automatisieren?',
      aiTools: 'Tools, die du bereits nutzt',
      mktChannels: 'Kanäle, die dich interessieren',
      mktSpend: 'Aktuelles monatliches Werbebudget',
      consultingTopic: 'Wozu möchtest du beraten werden?',
      company: 'Firmenname',
      website: 'Firmenwebsite',
      industry: 'Branche',
      size: 'Teamgrösse',
      country: 'Land',
      timeline: 'Zeitrahmen',
      budget: 'Budget',
      budgetNote: 'Nur als Richtwert. Den finalen Preis legen wir erst fest, nachdem wir den ganzen Umfang mit dir besprochen haben.',
      name: 'Dein Name',
      email: 'E-Mail',
      phone: 'Telefon',
      language: 'Bevorzugte Sprache',
      channel: 'Bevorzugter Kontaktweg',
      message: 'Sonst noch etwas, das wir wissen sollten?',
      consent: 'Ich bin einverstanden, dass GF Snowball Effect meine Angaben gemäss Datenschutzerklärung nutzt, um auf diese Anfrage zu antworten.',
    },
    options: {
      webType: { new: 'Neue Website oder App', redesign: 'Redesign einer bestehenden' },
      webPages: { '1-5': '1–5', '6-15': '6–15', '16+': '16 oder mehr' },
      webFeatures: {
        i18n: 'Mehrsprachigkeit',
        booking: 'Online-Buchung',
        shop: 'Onlineshop',
        blog: 'Blog',
        cms: 'Selbst pflegbare Inhalte (CMS)',
        accounts: 'Benutzerkonten / Login',
      },
      mktChannels: {
        'search-ads': 'Google- / Suchanzeigen',
        'social-ads': 'Social Ads',
        'social-organic': 'Organisches Social Media',
        email: 'E-Mail-Marketing',
        analytics: 'Analytics & Tracking',
        cro: 'Conversion-Optimierung',
      },
      mktSpend: { none: 'Noch keins', lt1k: 'Unter CHF 1000', '1k-5k': 'CHF 1000–5000', '5k-20k': 'CHF 5000–20 000', gt20k: 'Über CHF 20 000' },
      size: { '1': 'Nur ich', '2-10': '2–10', '11-50': '11–50', '51-250': '51–250', '250+': 'Mehr als 250' },
      country: { CH: 'Schweiz', DE: 'Deutschland', AT: 'Österreich', ES: 'Spanien', other: 'Anderes' },
      timeline: { asap: 'So bald wie möglich', '1-3m': 'In 1–3 Monaten', '3-6m': 'In 3–6 Monaten', exploring: 'Ich informiere mich nur' },
      budget: {
        lt5k: 'Unter CHF 5000',
        '5k-15k': 'CHF 5000–15 000',
        '15k-30k': 'CHF 15 000–30 000',
        '30k-60k': 'CHF 30 000–60 000',
        gt60k: 'Über CHF 60 000',
        unsure: 'Noch unklar',
      },
      channel: { email: 'E-Mail', phone: 'Telefonat', video: 'Videocall' },
      language: { en: 'Englisch', de: 'Deutsch', es: 'Spanisch' },
    },
    noDetails: 'Für die gewählten Leistungen gibt es keine Zusatzfragen. Mach weiter, wenn du bereit bist.',
    errors: {
      summary: 'Bitte korrigiere die markierten Felder.',
      required: 'Dieses Feld ist erforderlich.',
      choose: 'Bitte wähle eine Option.',
      email: 'Bitte gib eine gültige E-Mail-Adresse ein.',
      consent: 'Bitte stimme zu, damit wir dir antworten können.',
      tooLong: 'Dieser Text ist zu lang.',
      network: 'Dein Briefing konnte nicht gesendet werden. Prüfe deine Verbindung und versuch es nochmals.',
      server: 'Bei uns ist etwas schiefgelaufen. Versuch es nochmals oder schreib uns an {email}.',
    },
    success: {
      title: 'Danke, dein Briefing ist unterwegs!',
      text: 'Eine Kopie liegt in deinem Posteingang. Wir prüfen jede Anfrage persönlich und melden uns innerhalb eines Arbeitstages.',
      reference: 'Referenz',
      book: 'Willst du dein Projekt beschleunigen? Buch jetzt einen Termin mit uns',
      next: ['Wir prüfen dein Briefing und recherchieren deinen Markt.', 'Wir melden uns mit Rückfragen oder einem ersten Vorschlag.', 'Gemeinsam legen wir Umfang und Preis fest.'],
    },
    noscript: 'Der Projekt-Assistent braucht JavaScript. Du kannst dein Briefing auch an {email} senden.',
    email: {
      subject: 'Dein Projekt-Briefing für GF Snowball Effect',
      greeting: 'Hallo {name}',
      intro: 'danke, dass du uns von deinem Projekt erzählt hast. Hier eine Zusammenfassung deiner Angaben:',
      outro: 'Wir prüfen jede Anfrage persönlich und melden uns innerhalb eines Arbeitstages.',
      signoff: 'Dein GF Snowball Effect Team',
    },
  },

  es: {
    progress: 'Paso {n} de {total}',
    optional: 'opcional',
    back: 'Atrás',
    next: 'Continuar',
    submit: 'Enviar mi proyecto',
    submitting: 'Enviando…',
    edit: 'Editar',
    steps: {
      needs: { title: '¿Qué necesitas?', hint: 'Elige todo lo que aplique. Podrás ajustarlo más adelante.' },
      details: { title: 'Cuéntanos un poco más', hint: 'Unas preguntas por servicio para que nuestra primera respuesta ya te sea útil.' },
      company: { title: 'Sobre tu empresa', hint: 'Nos ayuda a entender tu mercado y contexto.' },
      timeline: { title: '¿Cuándo quieres empezar?', hint: 'Sin presión, también vale si solo estás explorando.' },
      budget: { title: '¿Qué presupuesto tienes en mente?', hint: 'Un rango honesto nos ayuda a proponer el alcance adecuado.' },
      contact: { title: '¿Cómo te contactamos?', hint: 'Respondemos en un día laborable.' },
      summary: { title: 'Revisa tu proyecto', hint: 'Revisa todo antes de enviar. Puedes editar cualquier sección.' },
    },
    services: {
      web: { label: 'Desarrollo web y apps', text: 'Webs nuevas, rediseños, aplicaciones web.' },
      seo: { label: 'SEO', text: 'SEO técnico, on-page y local.' },
      geo: { label: 'GEO — búsqueda con IA', text: 'Que ChatGPT, Perplexity y AI Overviews te citen.' },
      marketing: { label: 'Marketing digital', text: 'Anuncios, redes sociales, analítica y CRO.' },
      ai: { label: 'Flujos de IA y automatización', text: 'Quita trabajo repetitivo a tu equipo.' },
      consulting: { label: 'Consultoría IT', text: 'Arquitectura, herramientas y decisiones técnicas.' },
    },
    fields: {
      services: 'Servicios',
      webType: '¿Web nueva o rediseño?',
      webPages: '¿Cuántas páginas, aproximadamente?',
      webFeatures: 'Funcionalidades que necesitas',
      siteUrl: 'URL de tu web actual',
      markets: 'Mercados objetivo (países, regiones o ciudades)',
      competitors: 'Principales competidores',
      aiProcesses: '¿Qué procesos te gustaría automatizar?',
      aiTools: 'Herramientas que ya usas',
      mktChannels: 'Canales que te interesan',
      mktSpend: 'Inversión publicitaria mensual actual',
      consultingTopic: '¿Sobre qué necesitas asesoría?',
      company: 'Nombre de la empresa',
      website: 'Web de la empresa',
      industry: 'Sector',
      size: 'Tamaño del equipo',
      country: 'País',
      timeline: 'Plazo',
      budget: 'Presupuesto',
      budgetNote: 'Solo orientativo. El precio final lo fijamos tras revisar contigo el alcance completo.',
      name: 'Tu nombre',
      email: 'Email',
      phone: 'Teléfono',
      language: 'Idioma preferido',
      channel: 'Canal de contacto preferido',
      message: '¿Algo más que debamos saber?',
      consent: 'Acepto que GF Snowball Effect use mis datos para responder a esta solicitud, según la política de privacidad.',
    },
    options: {
      webType: { new: 'Web o app nueva', redesign: 'Rediseño de una existente' },
      webPages: { '1-5': '1–5', '6-15': '6–15', '16+': '16 o más' },
      webFeatures: {
        i18n: 'Varios idiomas',
        booking: 'Reservas online',
        shop: 'Tienda online',
        blog: 'Blog',
        cms: 'Contenido editable (CMS)',
        accounts: 'Cuentas de usuario / login',
      },
      mktChannels: {
        'search-ads': 'Google / anuncios de búsqueda',
        'social-ads': 'Anuncios en redes',
        'social-organic': 'Redes sociales orgánicas',
        email: 'Email marketing',
        analytics: 'Analítica y medición',
        cro: 'Optimización de conversión',
      },
      mktSpend: { none: 'Ninguna aún', lt1k: 'Menos de CHF 1.000', '1k-5k': 'CHF 1.000–5.000', '5k-20k': 'CHF 5.000–20.000', gt20k: 'Más de CHF 20.000' },
      size: { '1': 'Solo yo', '2-10': '2–10', '11-50': '11–50', '51-250': '51–250', '250+': 'Más de 250' },
      country: { CH: 'Suiza', DE: 'Alemania', AT: 'Austria', ES: 'España', other: 'Otro' },
      timeline: { asap: 'Lo antes posible', '1-3m': 'En 1–3 meses', '3-6m': 'En 3–6 meses', exploring: 'Solo estoy explorando' },
      budget: {
        lt5k: 'Menos de CHF 5.000',
        '5k-15k': 'CHF 5.000–15.000',
        '15k-30k': 'CHF 15.000–30.000',
        '30k-60k': 'CHF 30.000–60.000',
        gt60k: 'Más de CHF 60.000',
        unsure: 'Aún no lo sé',
      },
      channel: { email: 'Email', phone: 'Llamada', video: 'Videollamada' },
      language: { en: 'Inglés', de: 'Alemán', es: 'Español' },
    },
    noDetails: 'No hay preguntas extra para los servicios elegidos. Continúa cuando quieras.',
    errors: {
      summary: 'Revisa los campos marcados.',
      required: 'Este campo es obligatorio.',
      choose: 'Elige una opción.',
      email: 'Introduce un email válido.',
      consent: 'Acepta para que podamos responderte.',
      tooLong: 'Este texto es demasiado largo.',
      network: 'No pudimos enviar tu proyecto. Revisa tu conexión e inténtalo de nuevo.',
      server: 'Algo falló por nuestra parte. Inténtalo de nuevo o escríbenos a {email}.',
    },
    success: {
      title: '¡Gracias, tu proyecto está en camino!',
      text: 'Te hemos enviado una copia. Revisamos cada solicitud personalmente y respondemos en un día laborable.',
      reference: 'Referencia',
      book: '¿Quieres agilizar tu proyecto? Agenda una cita con nosotros ahora',
      next: ['Revisamos tu proyecto e investigamos tu mercado.', 'Te respondemos con preguntas o una primera propuesta.', 'Juntos definimos el alcance y el precio final.'],
    },
    noscript: 'El asistente de proyecto necesita JavaScript. También puedes enviarnos tu proyecto a {email}.',
    email: {
      subject: 'Tu proyecto para GF Snowball Effect',
      greeting: 'Hola {name}:',
      intro: 'gracias por contarnos tu proyecto. Este es un resumen de lo que nos enviaste:',
      outro: 'Revisamos cada solicitud personalmente y te respondemos en un día laborable.',
      signoff: 'El equipo de GF Snowball Effect',
    },
  },
};
