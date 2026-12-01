import { locales, type Locale } from './config';
import { pathFor } from './routes';
import { serviceIds, serviceSlugs, type ServiceId } from '../lib/lead/schema';

export { serviceIds, type ServiceId };

/**
 * Indicative starting prices in CHF, excl. VAT (task T-2, mid-market level decided 2026-11-30).
 * The final price is always set after a scope review — every page says so next to the price.
 */
export const servicePrices: Record<ServiceId, { amount: number; unit: PriceUnit }> = {
  web: { amount: 4900, unit: 'project' },
  seo: { amount: 900, unit: 'month' },
  geo: { amount: 1500, unit: 'audit' },
  marketing: { amount: 900, unit: 'month' },
  ai: { amount: 2500, unit: 'workflow' },
  consulting: { amount: 160, unit: 'hour' },
};

export type PriceUnit = 'project' | 'month' | 'audit' | 'workflow' | 'hour';

/** URL slug of each service per locale (PRD §5). Shared with the wizard's `?service=` parser. */
export const serviceSlug = (id: ServiceId, locale: Locale): string => {
  const slugs = serviceSlugs[id];
  const index = { en: 0, de: 1, es: 2 }[locale];
  return slugs[index] ?? slugs[0]!;
};

/** Absolute path of a service detail page, e.g. /de/leistungen/webentwicklung/ */
export const servicePath = (id: ServiceId, locale: Locale): string =>
  `${pathFor('services', locale)}${serviceSlug(id, locale)}/`;

export const serviceAlternates = (id: ServiceId): Record<Locale, string> =>
  Object.fromEntries(locales.map((l) => [l, servicePath(id, l)])) as Record<Locale, string>;

/** Swiss-style grouping per locale: CHF 4,900 · CHF 4’900 · CHF 4.900 */
export function formatChf(amount: number, locale: Locale): string {
  const sep = { en: ',', de: '’', es: '.' }[locale];
  return `CHF\u00a0${String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, sep)}`;
}

export type ServiceCopy = {
  name: string;
  /** Card summary on the overview (one sentence). */
  summary: string;
  /** SEO <title> and meta description. */
  title: string;
  description: string;
  /** Answer-first opening (40–60 words): what it is, who it is for, what it costs. */
  answer: string;
  problem: { title: string; text: string };
  offers: { title: string; text: string }[];
  deliverables: string[];
  faq: { q: string; a: string }[];
};

type Shared = {
  overview: { lead: string; cardCta: string };
  /** Services section on the home page. */
  home: { eyebrow: string; heading: string; lead: string; all: string };
  price: { label: string; from: string; units: Record<PriceUnit, string>; vat: string; note: string; adSpend: string };
  sections: { offers: string; deliverables: string; process: string; faq: string; others: string };
  process: { title: string; text: string }[];
  cta: { title: string; text: string; button: string };
  breadcrumbHome: string;
  breadcrumb: string;
};

export const servicesShared: Record<Locale, Shared> = {
  en: {
    home: {
      eyebrow: 'Services',
      heading: 'What we build for you',
      lead: 'Six services that work together, each with a transparent starting price. Pick one or combine them.',
      all: 'All services and prices',
    },
    overview: {
      lead: 'Six services that compound: a fast site, found on Google and in AI answers, filled by marketing and run by automation. Every service shows a transparent starting price.',
      cardCta: 'Details & pricing',
    },
    price: {
      label: 'Pricing',
      from: 'from',
      units: { project: 'per project', month: 'per month', audit: 'for the audit', workflow: 'per workflow', hour: 'per hour' },
      vat: 'excl. VAT',
      note: 'Indicative starting price. We set the final price only after reviewing your full scope with you.',
      adSpend: 'Ad spend is paid directly to the platforms and is not included.',
    },
    sections: {
      offers: 'What we do',
      deliverables: 'What you get',
      process: 'How we work',
      faq: 'Frequently asked questions',
      others: 'Other services',
    },
    process: [
      { title: 'Discover', text: 'A free call to understand your goals, numbers and constraints.' },
      { title: 'Plan', text: 'A written scope with a fixed price or a clear monthly budget.' },
      { title: 'Build', text: 'Short iterations you can see and test, in your language.' },
      { title: 'Compound', text: 'We measure, learn and keep the snowball rolling.' },
    ],
    cta: {
      title: 'Ready to start the snowball?',
      text: 'Tell us about your project in two minutes. You get a first assessment within one business day.',
      button: 'Start your project',
    },
    breadcrumbHome: 'Home',
    breadcrumb: 'Breadcrumb',
  },
  de: {
    home: {
      eyebrow: 'Leistungen',
      heading: 'Was wir für dich bauen',
      lead: 'Sechs Leistungen, die zusammenspielen, jede mit transparentem Einstiegspreis. Wähle eine oder kombiniere sie.',
      all: 'Alle Leistungen und Preise',
    },
    overview: {
      lead: 'Sechs Leistungen, die sich gegenseitig verstärken: eine schnelle Website, gefunden auf Google und in KI-Antworten, gefüllt durch Marketing und entlastet durch Automatisierung. Jede Leistung mit transparentem Einstiegspreis.',
      cardCta: 'Details & Preise',
    },
    price: {
      label: 'Preise',
      from: 'ab',
      units: { project: 'pro Projekt', month: 'pro Monat', audit: 'für das Audit', workflow: 'pro Workflow', hour: 'pro Stunde' },
      vat: 'exkl. MWST',
      note: 'Unverbindlicher Einstiegspreis. Den finalen Preis legen wir erst fest, nachdem wir den ganzen Umfang mit dir besprochen haben.',
      adSpend: 'Das Werbebudget zahlst du direkt an die Plattformen, es ist nicht enthalten.',
    },
    sections: {
      offers: 'Was wir machen',
      deliverables: 'Was du bekommst',
      process: 'So arbeiten wir',
      faq: 'Häufige Fragen',
      others: 'Weitere Leistungen',
    },
    process: [
      { title: 'Verstehen', text: 'Ein kostenloses Gespräch über deine Ziele, Zahlen und Rahmenbedingungen.' },
      { title: 'Planen', text: 'Ein schriftlicher Umfang mit Fixpreis oder klarem Monatsbudget.' },
      { title: 'Umsetzen', text: 'Kurze Iterationen, die du siehst und testen kannst, in deiner Sprache.' },
      { title: 'Wachsen', text: 'Wir messen, lernen und halten den Schneeball am Rollen.' },
    ],
    cta: {
      title: 'Bereit, den Schneeball ins Rollen zu bringen?',
      text: 'Erzähl uns in zwei Minuten von deinem Projekt. Du bekommst innerhalb eines Arbeitstags eine erste Einschätzung.',
      button: 'Projekt starten',
    },
    breadcrumbHome: 'Start',
    breadcrumb: 'Navigationspfad',
  },
  es: {
    home: {
      eyebrow: 'Servicios',
      heading: 'Lo que construimos para ti',
      lead: 'Seis servicios que funcionan juntos, cada uno con un precio de partida transparente. Elige uno o combínalos.',
      all: 'Todos los servicios y precios',
    },
    overview: {
      lead: 'Seis servicios que se refuerzan entre sí: una web rápida, encontrada en Google y en las respuestas de la IA, alimentada por marketing y aligerada por la automatización. Cada servicio con un precio de partida transparente.',
      cardCta: 'Detalles y precios',
    },
    price: {
      label: 'Precios',
      from: 'desde',
      units: { project: 'por proyecto', month: 'al mes', audit: 'por la auditoría', workflow: 'por flujo', hour: 'por hora' },
      vat: 'IVA no incluido',
      note: 'Precio de partida orientativo. El precio final lo fijamos solo tras revisar contigo el alcance completo.',
      adSpend: 'La inversión en anuncios se paga directamente a las plataformas y no está incluida.',
    },
    sections: {
      offers: 'Qué hacemos',
      deliverables: 'Qué recibes',
      process: 'Cómo trabajamos',
      faq: 'Preguntas frecuentes',
      others: 'Otros servicios',
    },
    process: [
      { title: 'Entender', text: 'Una llamada gratuita para conocer tus objetivos, cifras y limitaciones.' },
      { title: 'Planificar', text: 'Un alcance por escrito con precio cerrado o un presupuesto mensual claro.' },
      { title: 'Construir', text: 'Iteraciones cortas que puedes ver y probar, en tu idioma.' },
      { title: 'Crecer', text: 'Medimos, aprendemos y mantenemos la bola de nieve rodando.' },
    ],
    cta: {
      title: '¿Listo para poner en marcha la bola de nieve?',
      text: 'Cuéntanos tu proyecto en dos minutos. Recibes una primera valoración en un día laborable.',
      button: 'Empieza tu proyecto',
    },
    breadcrumbHome: 'Inicio',
    breadcrumb: 'Ruta de navegación',
  },
};

const copy: Record<Locale, Record<ServiceId, ServiceCopy>> = {
  en: {
    web: {
      name: 'Web & app development',
      summary: 'Fast, accessible websites and web apps that turn visitors into enquiries.',
      title: 'Web & app development in Switzerland, from CHF 4,900',
      description:
        'Custom websites and web apps for Swiss and DACH SMEs: fast, accessible, multilingual and built to convert. Indicative price from CHF 4,900 per project.',
      answer:
        'We design and build custom websites and web apps for SMEs and startups in Switzerland, the DACH region and Spain. Every site is fast (Core Web Vitals in the green), accessible (WCAG 2.2 AA), multilingual and ready for search and AI assistants. Projects start from CHF 4,900; the final price follows a scope review.',
      problem: {
        title: 'A slow, generic site costs you clients every day',
        text: 'Most SME websites are built from heavy templates: they load slowly on mobile, look like the competition and leave visitors unsure what to do next. Search engines and AI assistants then struggle to understand them, so the site neither sells nor gets found. We fix the foundation first, because every other channel sends traffic to it.',
      },
      offers: [
        { title: 'Marketing websites', text: 'Clear structure, sharp copy and a design that feels like your brand, built with Astro for near-instant loads.' },
        { title: 'Web apps & MVPs', text: 'Customer portals, booking flows and internal tools with modern stacks (TypeScript, React, Node.js).' },
        { title: 'Multilingual sites', text: 'German, English, Spanish and more, with proper hreflang, localized URLs and Swiss formats.' },
        { title: 'Redesigns & migrations', text: 'We move you off slow builders without losing rankings, with redirects mapped page by page.' },
      ],
      deliverables: [
        'UX structure and design built around your brand',
        'Responsive, accessible build (WCAG 2.2 AA)',
        'Technical SEO and structured data from day one',
        'Analytics and conversion tracking, privacy-friendly',
        'Hosting setup, handover and a short training',
      ],
      faq: [
        {
          q: 'How much does a website cost in Switzerland?',
          a: 'A professional SME website with custom design typically costs between CHF 3,000 and 12,000 in Switzerland. Our projects start from CHF 4,900 excl. VAT. The price depends on pages, languages and features such as booking or a shop, and we fix it in writing after a scope review.',
        },
        {
          q: 'How long does a website project take?',
          a: 'A marketing site with 5-10 pages usually takes 4-8 weeks from kickoff to launch. Web apps and MVPs take longer and are planned in short, visible iterations.',
        },
        {
          q: 'Can I edit the content myself?',
          a: 'Yes. If you need to update content often, we connect an easy CMS. If changes are rare, we keep the site lean and handle updates for you.',
        },
        {
          q: 'Will I lose my Google rankings with a redesign?',
          a: 'Not if the migration is planned. We map every old URL to its new page with 301 redirects, keep valuable content and monitor Search Console after launch.',
        },
      ],
    },
    seo: {
      name: 'SEO',
      summary: 'Technical, on-page and local SEO that puts you where your clients search.',
      title: 'SEO agency in Switzerland, from CHF 900 per month',
      description:
        'Technical, on-page and local SEO for Swiss and DACH SMEs. Clear reporting, no lock-in. Indicative price from CHF 900 per month.',
      answer:
        'We help SMEs rank on Google in Switzerland, Germany, Austria and Spain through technical SEO, content and local search. You get a prioritized plan, hands-on implementation and monthly reporting in plain language. Ongoing SEO starts from CHF 900 per month; the final budget depends on your market and goals.',
      problem: {
        title: 'If you are not on page one, you do not exist',
        text: 'Most clicks go to the first few results. Many SME sites have technical issues that block indexing, pages that do not match what people search, and no local presence on Google Maps. Competitors with weaker offers win the client because they are found first.',
      },
      offers: [
        { title: 'Technical SEO', text: 'Crawling, indexing, Core Web Vitals, structured data and international setup (hreflang).' },
        { title: 'Keyword & content strategy', text: 'Research per market and language, then pages that answer real questions better than the competition.' },
        { title: 'Local SEO', text: 'Google Business Profile, local citations and reviews for searches like "agency near me".' },
        { title: 'Monitoring & reporting', text: 'Rankings, traffic and leads in one monthly report, with the next steps already prioritized.' },
      ],
      deliverables: [
        'SEO audit with a prioritized action plan',
        'Keyword map per market and language',
        'On-page optimization of key pages',
        'Monthly content or technical improvements',
        'Monthly report with rankings, traffic and leads',
      ],
      faq: [
        {
          q: 'How much does SEO cost per month in Switzerland?',
          a: 'Swiss SEO retainers usually range from CHF 500 for a local business to CHF 5,000+ for competitive national markets. Our ongoing SEO starts from CHF 900 per month excl. VAT. A one-off audit is also possible if you want to implement yourself.',
        },
        {
          q: 'How long until SEO shows results?',
          a: 'Technical fixes can show effects within weeks; content and authority typically need 3-6 months. That is why SEO compounds: every improvement keeps working after it is done.',
        },
        {
          q: 'Is there a minimum contract term?',
          a: 'No long lock-in. We recommend at least three months to see a trend, after that the retainer is cancellable monthly.',
        },
        {
          q: 'Do you guarantee first place on Google?',
          a: 'No serious agency can, because Google decides. We guarantee transparent work, measurable progress and honest reporting.',
        },
      ],
    },
    geo: {
      name: 'GEO: AI search visibility',
      summary: 'Get recommended by ChatGPT, Perplexity, Gemini and Google AI Overviews.',
      title: 'GEO agency: get cited by ChatGPT & AI search, from CHF 1,500',
      description:
        'Generative Engine Optimization (GEO) for Swiss and DACH companies: we measure and improve how AI assistants mention your brand. GEO audit from CHF 1,500.',
      answer:
        'GEO (Generative Engine Optimization) makes your company visible in answers from ChatGPT, Perplexity, Gemini, Claude and Google AI Overviews. We measure how often AI assistants mention you today, find the gaps and fix your content, structure and reputation signals. A GEO audit starts from CHF 1,500; ongoing work is quoted after it.',
      problem: {
        title: 'More and more people ask AI instead of searching',
        text: 'When someone asks an assistant "Which agency in Zurich should I hire?", it names two or three companies. If your site is hard for machines to read, your prices and services are vague, or nobody else mentions you, the AI recommends someone else, and you never see that lost lead.',
      },
      offers: [
        { title: 'AI visibility audit', text: 'We test the real questions your clients ask across major assistants and languages, and benchmark you against competitors.' },
        { title: 'Answer-first content', text: 'Clear, quotable answers, facts and prices on your pages, so assistants can cite you with confidence.' },
        { title: 'Machine-readable site', text: 'Structured data, llms.txt, clean HTML and crawler access for AI bots.' },
        { title: 'Authority & mentions', text: 'Consistent entity data and third-party mentions that AI models use to decide whom to trust.' },
      ],
      deliverables: [
        'Baseline of AI mentions for your key questions',
        'Competitor comparison per assistant and language',
        'Prioritized GEO action plan',
        'Structured data and llms.txt implementation',
        'Re-measurement to show progress',
      ],
      faq: [
        {
          q: 'What is the difference between SEO and GEO?',
          a: 'SEO optimizes for ranked links on search engines. GEO optimizes for being mentioned and cited inside AI-generated answers. They share foundations, such as a fast, well-structured site, but GEO adds answer-first content, entity consistency and AI crawler access.',
        },
        {
          q: 'How much does GEO cost?',
          a: 'In Switzerland, GEO audits typically cost CHF 1,400-2,500 and ongoing programmes from around CHF 700 per month. Our GEO audit starts from CHF 1,500 excl. VAT; ongoing work is quoted based on its findings.',
        },
        {
          q: 'Can you guarantee that ChatGPT recommends us?',
          a: 'No. AI answers vary by question, model and user. What we can do is measure your visibility, improve the signals assistants rely on and show the change over time.',
        },
        {
          q: 'Do I need SEO before GEO?',
          a: 'Not necessarily, but they reinforce each other. Many AI assistants use search results as a source, so a solid SEO base makes GEO work faster.',
        },
      ],
    },
    marketing: {
      name: 'Digital marketing',
      summary: 'Search ads, social, analytics and CRO that turn budget into qualified leads.',
      title: 'Digital marketing for SMEs in Switzerland, from CHF 900 per month',
      description:
        'Google Ads, social media, analytics and conversion optimization for Swiss and DACH SMEs. Management from CHF 900 per month plus ad spend.',
      answer:
        'We plan and run digital marketing for SMEs: Google and Microsoft Ads, social media campaigns, email, analytics and conversion rate optimization (CRO). Every franc is tracked to leads and sales, so you know what works. Campaign management starts from CHF 900 per month; ad spend is paid directly to the platforms.',
      problem: {
        title: 'Spending on ads without knowing what they bring',
        text: 'Many SMEs run ads that are boosted posts or broad campaigns without proper tracking. Budget disappears, reports show clicks instead of clients, and nobody can say which channel pays off. Good marketing starts with measurement, then puts money only where it returns.',
      },
      offers: [
        { title: 'Search ads (SEA)', text: 'Google and Microsoft Ads campaigns built around intent, with tight keywords and landing pages that convert.' },
        { title: 'Social media', text: 'Paid and organic campaigns on LinkedIn, Instagram and Meta for awareness and lead generation.' },
        { title: 'Analytics & tracking', text: 'GA4, consent-friendly tracking and dashboards that show leads and sales.' },
        { title: 'Conversion optimization', text: 'A/B tests and UX improvements so more of your visitors become enquiries.' },
      ],
      deliverables: [
        'Channel strategy with budget recommendation',
        'Campaign setup and ongoing optimization',
        'Conversion tracking (privacy-compliant)',
        'Monthly dashboard with cost per lead',
        'Quarterly review and new test ideas',
      ],
      faq: [
        {
          q: 'How much does digital marketing management cost?',
          a: 'Our campaign management starts from CHF 900 per month excl. VAT for one to two channels. Ad spend comes on top and is paid directly to Google, Meta or LinkedIn, so you always keep control of it.',
        },
        {
          q: 'What ad budget do I need?',
          a: 'For search ads in Switzerland, we recommend starting with at least CHF 1,000-1,500 per month in ad spend to gather meaningful data. We size it to your market during the scope review.',
        },
        {
          q: 'Who owns the ad accounts?',
          a: 'You do. Accounts, data and tracking stay in your name; we work with access rights.',
        },
        {
          q: 'Which channels are right for my business?',
          a: 'It depends on how your clients buy. B2B often works best with search ads and LinkedIn, local services with Google Ads and Maps. We pick the channels from your data.',
        },
      ],
    },
    ai: {
      name: 'AI workflows & automation',
      summary: 'Let AI handle repetitive work, so your team can focus on clients.',
      title: 'AI automation for SMEs in Switzerland, from CHF 2,500 per workflow',
      description:
        'AI workflows and process automation for Swiss and DACH SMEs with n8n, Make and LLMs, privacy-first. From CHF 2,500 per workflow.',
      answer:
        'We automate repetitive business processes with AI: lead handling, email triage, document processing, reporting and internal assistants. We use tools like n8n, Make and modern language models, hosted with data protection in mind (Swiss and EU options). A first workflow starts from CHF 2,500; the price depends on systems and complexity.',
      problem: {
        title: 'Your team spends hours on work a machine can do',
        text: 'Copying data between tools, answering the same questions, sorting emails and preparing reports: in many SMEs this eats several hours per person every week. It is slow, error-prone and keeps people away from clients. Most of it can be automated safely, step by step.',
      },
      offers: [
        { title: 'Process analysis', text: 'We find the tasks with the best effort-to-savings ratio before writing a single workflow.' },
        { title: 'Workflow automation', text: 'Connect your CRM, email, forms and spreadsheets so data flows without manual work.' },
        { title: 'AI assistants', text: 'Assistants that draft replies, summarize documents or answer from your own knowledge base.' },
        { title: 'Privacy-first setup', text: 'Self-hosted or Swiss/EU hosting options, with clear rules on what data goes where.' },
      ],
      deliverables: [
        'Process map with estimated time savings',
        'Working, tested automation in your tools',
        'Error handling and notifications',
        'Documentation and team training',
        'Optional monitoring and maintenance plan',
      ],
      faq: [
        {
          q: 'How much does AI automation cost for an SME?',
          a: 'A single automated workflow typically costs CHF 1,500-8,000 in Switzerland, depending on the systems involved. Ours start from CHF 2,500 excl. VAT. Running costs for tools and AI usage are usually low and shown transparently in the offer.',
        },
        {
          q: 'Is our data safe?',
          a: 'We design every workflow with data protection (Swiss FADP and GDPR) in mind: minimal data, clear processors, and self-hosted or Swiss/EU hosting when needed.',
        },
        {
          q: 'Which tools do you use?',
          a: 'Mostly n8n and Make for workflows, plus language models from OpenAI, Anthropic or open-source models, chosen per use case. We connect to the tools you already use.',
        },
        {
          q: 'What if the workflow breaks?',
          a: 'Every automation includes error handling and alerts. With an optional maintenance plan we monitor it and fix issues before they hurt.',
        },
      ],
    },
    consulting: {
      name: 'IT consulting',
      summary: 'Independent advice on stack, architecture and digital projects.',
      title: 'IT consulting for SMEs and startups, from CHF 160 per hour',
      description:
        'Independent IT consulting for Swiss and DACH SMEs and startups: tech stack, architecture, vendor selection and project rescue. From CHF 160 per hour.',
      answer:
        'We give independent IT advice to SMEs and startups: choosing the right tech stack, reviewing architecture and code, selecting vendors and rescuing stuck projects. You get a senior full-stack perspective without hiring a CTO. Consulting starts from CHF 160 per hour, with fixed-price packages for audits and workshops.',
      problem: {
        title: 'Big technical decisions without a technical advisor',
        text: 'Which platform? Build or buy? Is this agency quote fair? Many SMEs make long-term technical decisions without someone on their side who understands both code and business. The result is expensive rework, lock-in and projects that stall.',
      },
      offers: [
        { title: 'Tech stack & architecture', text: 'Pragmatic choices that fit your team, budget and growth plans.' },
        { title: 'Code & project audits', text: 'An honest review of quality, security and maintainability with concrete fixes.' },
        { title: 'Vendor selection', text: 'Requirements, tenders and quote reviews so you buy the right thing at a fair price.' },
        { title: 'Fractional tech lead', text: 'Ongoing hours as your technical counterpart for agencies, freelancers and your team.' },
      ],
      deliverables: [
        'Clear written recommendations',
        'Architecture or audit report',
        'Prioritized roadmap with effort estimates',
        'Workshops with your team',
        'Flexible hours, billed transparently',
      ],
      faq: [
        {
          q: 'What does IT consulting cost in Switzerland?',
          a: 'Senior IT consultants in Switzerland typically charge CHF 140-250 per hour. We start from CHF 160 per hour excl. VAT, and offer fixed prices for audits and workshops so you know the cost upfront.',
        },
        {
          q: 'Are you independent of vendors?',
          a: 'Yes. We take no commissions from software vendors or agencies, so our advice is only in your interest.',
        },
        {
          q: 'Can you take over a stuck project?',
          a: 'Often, yes. We start with a short audit to understand the state of the code and the project, then propose whether to fix, finish or restart.',
        },
        {
          q: 'Do you work remotely?',
          a: 'Mostly remote across Switzerland, DACH and Spain, with on-site workshops when they add value.',
        },
      ],
    },
  },

  de: {
    web: {
      name: 'Web- & App-Entwicklung',
      summary: 'Schnelle, barrierefreie Websites und Web-Apps, die Besucher zu Anfragen machen.',
      title: 'Webentwicklung in der Schweiz, ab CHF 4’900',
      description:
        'Massgeschneiderte Websites und Web-Apps für KMU in der Schweiz und im DACH-Raum: schnell, barrierefrei, mehrsprachig und auf Anfragen ausgelegt. Richtpreis ab CHF 4’900 pro Projekt.',
      answer:
        'Wir gestalten und entwickeln massgeschneiderte Websites und Web-Apps für KMU und Startups in der Schweiz, im DACH-Raum und in Spanien. Jede Website ist schnell (Core Web Vitals im grünen Bereich), barrierefrei (WCAG 2.2 AA), mehrsprachig und bereit für Suchmaschinen und KI-Assistenten. Projekte starten ab CHF 4’900; der finale Preis folgt nach der Umfangsklärung.',
      problem: {
        title: 'Eine langsame, austauschbare Website kostet dich täglich Kunden',
        text: 'Die meisten KMU-Websites basieren auf schweren Templates: Sie laden auf dem Handy langsam, sehen aus wie die Konkurrenz und lassen Besucher im Unklaren, was sie tun sollen. Suchmaschinen und KI-Assistenten verstehen sie schlecht. Die Website verkauft nicht und wird nicht gefunden. Wir reparieren zuerst das Fundament, denn alle anderen Kanäle schicken Besucher dorthin.',
      },
      offers: [
        { title: 'Marketing-Websites', text: 'Klare Struktur, präzise Texte und ein Design, das sich nach deiner Marke anfühlt, mit Astro gebaut für fast sofortige Ladezeiten.' },
        { title: 'Web-Apps & MVPs', text: 'Kundenportale, Buchungsstrecken und interne Tools mit modernen Stacks (TypeScript, React, Node.js).' },
        { title: 'Mehrsprachige Websites', text: 'Deutsch, Englisch, Spanisch und mehr, mit sauberem hreflang, lokalisierten URLs und Schweizer Formaten.' },
        { title: 'Redesigns & Migrationen', text: 'Wir holen dich von langsamen Baukästen weg, ohne Rankings zu verlieren, mit Weiterleitungen Seite für Seite.' },
      ],
      deliverables: [
        'UX-Struktur und Design passend zu deiner Marke',
        'Responsive, barrierefreie Umsetzung (WCAG 2.2 AA)',
        'Technisches SEO und strukturierte Daten ab Tag eins',
        'Datenschutzfreundliches Analytics und Conversion-Tracking',
        'Hosting-Setup, Übergabe und kurze Schulung',
      ],
      faq: [
        {
          q: 'Was kostet eine Website in der Schweiz?',
          a: 'Eine professionelle KMU-Website mit eigenem Design kostet in der Schweiz meist zwischen CHF 3’000 und 12’000. Unsere Projekte starten ab CHF 4’900 exkl. MWST. Der Preis hängt von Seiten, Sprachen und Funktionen wie Buchung oder Shop ab. Wir legen ihn nach der Umfangsklärung schriftlich fest.',
        },
        {
          q: 'Wie lange dauert ein Website-Projekt?',
          a: 'Eine Marketing-Website mit 5-10 Seiten dauert meist 4-8 Wochen vom Kickoff bis zum Launch. Web-Apps und MVPs dauern länger und werden in kurzen, sichtbaren Iterationen geplant.',
        },
        {
          q: 'Kann ich Inhalte selbst bearbeiten?',
          a: 'Ja. Wenn du oft Inhalte änderst, binden wir ein einfaches CMS an. Wenn Änderungen selten sind, halten wir die Website schlank und übernehmen Updates für dich.',
        },
        {
          q: 'Verliere ich bei einem Redesign meine Google-Rankings?',
          a: 'Nicht, wenn die Migration geplant ist. Wir leiten jede alte URL per 301 auf die neue Seite um, behalten wertvolle Inhalte und beobachten die Search Console nach dem Launch.',
        },
      ],
    },
    seo: {
      name: 'SEO',
      summary: 'Technisches, On-Page- und lokales SEO, damit dich deine Kunden finden.',
      title: 'SEO-Agentur Schweiz, ab CHF 900 pro Monat',
      description:
        'Technisches, On-Page- und lokales SEO für KMU in der Schweiz und im DACH-Raum. Klares Reporting, keine Knebelverträge. Richtpreis ab CHF 900 pro Monat.',
      answer:
        'Wir bringen KMU in der Schweiz, in Deutschland, Österreich und Spanien auf Google nach vorne, mit technischem SEO, Inhalten und lokaler Suche. Du bekommst einen priorisierten Plan, konkrete Umsetzung und ein monatliches Reporting in verständlicher Sprache. Laufendes SEO startet ab CHF 900 pro Monat; das finale Budget hängt von Markt und Zielen ab.',
      problem: {
        title: 'Wer nicht auf Seite eins steht, existiert nicht',
        text: 'Die meisten Klicks gehen an die ersten Ergebnisse. Viele KMU-Websites haben technische Fehler, die die Indexierung blockieren, Seiten, die nicht zu den Suchanfragen passen, und keine lokale Präsenz auf Google Maps. Konkurrenten mit schwächerem Angebot gewinnen den Kunden, nur weil sie zuerst gefunden werden.',
      },
      offers: [
        { title: 'Technisches SEO', text: 'Crawling, Indexierung, Core Web Vitals, strukturierte Daten und internationales Setup (hreflang).' },
        { title: 'Keyword- & Content-Strategie', text: 'Recherche pro Markt und Sprache, dann Seiten, die echte Fragen besser beantworten als die Konkurrenz.' },
        { title: 'Lokales SEO', text: 'Google-Unternehmensprofil, lokale Einträge und Bewertungen für Suchen wie «Agentur in der Nähe».' },
        { title: 'Monitoring & Reporting', text: 'Rankings, Traffic und Anfragen in einem Monatsbericht, mit bereits priorisierten nächsten Schritten.' },
      ],
      deliverables: [
        'SEO-Audit mit priorisiertem Massnahmenplan',
        'Keyword-Map pro Markt und Sprache',
        'On-Page-Optimierung der wichtigsten Seiten',
        'Monatliche Content- oder Technik-Verbesserungen',
        'Monatsbericht mit Rankings, Traffic und Anfragen',
      ],
      faq: [
        {
          q: 'Was kostet SEO pro Monat in der Schweiz?',
          a: 'SEO-Betreuung kostet in der Schweiz meist zwischen CHF 500 für ein lokales Geschäft und über CHF 5’000 für umkämpfte nationale Märkte. Unser laufendes SEO startet ab CHF 900 pro Monat exkl. MWST. Auch ein einmaliges Audit ist möglich, wenn du selbst umsetzen willst.',
        },
        {
          q: 'Wann zeigt SEO Wirkung?',
          a: 'Technische Korrekturen wirken oft innerhalb weniger Wochen; Inhalte und Autorität brauchen meist 3-6 Monate. Darum wirkt SEO wie ein Schneeball: Jede Verbesserung arbeitet weiter, auch wenn sie längst umgesetzt ist.',
        },
        {
          q: 'Gibt es eine Mindestlaufzeit?',
          a: 'Keine lange Bindung. Wir empfehlen mindestens drei Monate, um einen Trend zu sehen. Danach ist die Betreuung monatlich kündbar.',
        },
        {
          q: 'Garantiert ihr Platz eins auf Google?',
          a: 'Das kann keine seriöse Agentur, denn Google entscheidet. Wir garantieren transparente Arbeit, messbare Fortschritte und ehrliches Reporting.',
        },
      ],
    },
    geo: {
      name: 'GEO: Sichtbarkeit in KI-Suche',
      summary: 'Werde von ChatGPT, Perplexity, Gemini und Google AI Overviews empfohlen.',
      title: 'GEO-Agentur: in ChatGPT & KI-Suche zitiert werden, ab CHF 1’500',
      description:
        'Generative Engine Optimization (GEO) für Unternehmen in der Schweiz und im DACH-Raum: Wir messen und verbessern, wie KI-Assistenten deine Marke nennen. GEO-Audit ab CHF 1’500.',
      answer:
        'GEO (Generative Engine Optimization) macht dein Unternehmen in den Antworten von ChatGPT, Perplexity, Gemini, Claude und Google AI Overviews sichtbar. Wir messen, wie oft KI-Assistenten dich heute nennen, finden die Lücken und verbessern Inhalte, Struktur und Reputationssignale. Ein GEO-Audit startet ab CHF 1’500; die laufende Arbeit offerieren wir danach.',
      problem: {
        title: 'Immer mehr Menschen fragen die KI statt zu suchen',
        text: 'Wenn jemand einen Assistenten fragt «Welche Agentur in Zürich soll ich nehmen?», nennt er zwei oder drei Firmen. Ist deine Website für Maschinen schwer lesbar, sind Preise und Leistungen vage oder erwähnt dich niemand sonst, empfiehlt die KI jemand anderen, und du siehst diese verlorene Anfrage nie.',
      },
      offers: [
        { title: 'KI-Sichtbarkeits-Audit', text: 'Wir testen die echten Fragen deiner Kunden in den wichtigsten Assistenten und Sprachen und vergleichen dich mit der Konkurrenz.' },
        { title: 'Answer-first-Inhalte', text: 'Klare, zitierbare Antworten, Fakten und Preise auf deinen Seiten, damit Assistenten dich mit Sicherheit nennen.' },
        { title: 'Maschinenlesbare Website', text: 'Strukturierte Daten, llms.txt, sauberes HTML und Zugang für KI-Crawler.' },
        { title: 'Autorität & Erwähnungen', text: 'Konsistente Firmendaten und Erwähnungen auf anderen Seiten, nach denen KI-Modelle Vertrauen vergeben.' },
      ],
      deliverables: [
        'Ausgangslage der KI-Erwähnungen für deine Kernfragen',
        'Konkurrenzvergleich pro Assistent und Sprache',
        'Priorisierter GEO-Massnahmenplan',
        'Umsetzung von strukturierten Daten und llms.txt',
        'Erneute Messung, um den Fortschritt zu zeigen',
      ],
      faq: [
        {
          q: 'Was ist der Unterschied zwischen SEO und GEO?',
          a: 'SEO optimiert für Platzierungen in den Suchergebnissen. GEO optimiert dafür, in KI-generierten Antworten genannt und zitiert zu werden. Beide teilen die Basis (eine schnelle, gut strukturierte Website), aber GEO ergänzt answer-first-Inhalte, konsistente Firmendaten und Zugang für KI-Crawler.',
        },
        {
          q: 'Was kostet GEO?',
          a: 'In der Schweiz kosten GEO-Audits meist CHF 1’400-2’500, laufende Programme ab etwa CHF 700 pro Monat. Unser GEO-Audit startet ab CHF 1’500 exkl. MWST; die laufende Arbeit offerieren wir auf Basis der Ergebnisse.',
        },
        {
          q: 'Könnt ihr garantieren, dass ChatGPT uns empfiehlt?',
          a: 'Nein. KI-Antworten variieren je nach Frage, Modell und Nutzer. Wir können deine Sichtbarkeit messen, die Signale verbessern, auf die sich Assistenten stützen, und die Veränderung über die Zeit zeigen.',
        },
        {
          q: 'Brauche ich zuerst SEO?',
          a: 'Nicht unbedingt, aber beides verstärkt sich. Viele KI-Assistenten nutzen Suchergebnisse als Quelle. Eine solide SEO-Basis lässt GEO schneller wirken.',
        },
      ],
    },
    marketing: {
      name: 'Online-Marketing',
      summary: 'Suchanzeigen, Social Media, Analytics und CRO, die Budget in Anfragen verwandeln.',
      title: 'Online-Marketing für KMU in der Schweiz, ab CHF 900 pro Monat',
      description:
        'Google Ads, Social Media, Analytics und Conversion-Optimierung für KMU in der Schweiz und im DACH-Raum. Betreuung ab CHF 900 pro Monat plus Werbebudget.',
      answer:
        'Wir planen und betreuen Online-Marketing für KMU: Google und Microsoft Ads, Social-Media-Kampagnen, E-Mail, Analytics und Conversion-Optimierung (CRO). Jeder Franken wird bis zur Anfrage und zum Verkauf gemessen. So weisst du, was wirkt. Die Kampagnenbetreuung startet ab CHF 900 pro Monat; das Werbebudget zahlst du direkt an die Plattformen.',
      problem: {
        title: 'Werbegeld ausgeben, ohne zu wissen, was es bringt',
        text: 'Viele KMU schalten beworbene Posts oder breite Kampagnen ohne sauberes Tracking. Das Budget verschwindet, Berichte zeigen Klicks statt Kunden, und niemand kann sagen, welcher Kanal sich lohnt. Gutes Marketing beginnt mit Messung und investiert dann nur dort, wo es zurückkommt.',
      },
      offers: [
        { title: 'Suchmaschinenwerbung (SEA)', text: 'Google- und Microsoft-Ads-Kampagnen nach Suchabsicht, mit präzisen Keywords und Landingpages, die konvertieren.' },
        { title: 'Social Media', text: 'Bezahlte und organische Kampagnen auf LinkedIn, Instagram und Meta für Bekanntheit und Leads.' },
        { title: 'Analytics & Tracking', text: 'GA4, einwilligungsfreundliches Tracking und Dashboards, die Anfragen und Verkäufe zeigen.' },
        { title: 'Conversion-Optimierung', text: 'A/B-Tests und UX-Verbesserungen, damit mehr Besucher zu Anfragen werden.' },
      ],
      deliverables: [
        'Kanalstrategie mit Budgetempfehlung',
        'Kampagnen-Setup und laufende Optimierung',
        'Datenschutzkonformes Conversion-Tracking',
        'Monatliches Dashboard mit Kosten pro Anfrage',
        'Quartalsreview mit neuen Testideen',
      ],
      faq: [
        {
          q: 'Was kostet die Betreuung von Online-Marketing?',
          a: 'Unsere Kampagnenbetreuung startet ab CHF 900 pro Monat exkl. MWST für ein bis zwei Kanäle. Das Werbebudget kommt dazu und geht direkt an Google, Meta oder LinkedIn. So behältst du immer die Kontrolle darüber.',
        },
        {
          q: 'Welches Werbebudget brauche ich?',
          a: 'Für Suchanzeigen in der Schweiz empfehlen wir zum Start mindestens CHF 1’000-1’500 Werbebudget pro Monat, um aussagekräftige Daten zu sammeln. Wir dimensionieren es bei der Umfangsklärung passend zu deinem Markt.',
        },
        {
          q: 'Wem gehören die Werbekonten?',
          a: 'Dir. Konten, Daten und Tracking laufen auf deinen Namen; wir arbeiten mit Zugriffsrechten.',
        },
        {
          q: 'Welche Kanäle passen zu meinem Unternehmen?',
          a: 'Das hängt davon ab, wie deine Kunden kaufen. B2B funktioniert oft am besten mit Suchanzeigen und LinkedIn, lokale Dienstleistungen mit Google Ads und Maps. Wir wählen die Kanäle anhand deiner Daten.',
        },
      ],
    },
    ai: {
      name: 'KI-Workflows & Automatisierung',
      summary: 'Lass die KI Routinearbeit erledigen, damit sich dein Team auf Kunden konzentriert.',
      title: 'KI-Automatisierung für KMU in der Schweiz, ab CHF 2’500 pro Workflow',
      description:
        'KI-Workflows und Prozessautomatisierung für KMU in der Schweiz und im DACH-Raum mit n8n, Make und LLMs, datenschutzfreundlich. Ab CHF 2’500 pro Workflow.',
      answer:
        'Wir automatisieren wiederkehrende Geschäftsprozesse mit KI: Lead-Bearbeitung, E-Mail-Triage, Dokumentenverarbeitung, Reporting und interne Assistenten. Wir setzen Tools wie n8n, Make und moderne Sprachmodelle ein, mit Blick auf Datenschutz (Hosting-Optionen in der Schweiz und der EU). Ein erster Workflow startet ab CHF 2’500; der Preis hängt von Systemen und Komplexität ab.',
      problem: {
        title: 'Dein Team verbringt Stunden mit Arbeit, die eine Maschine erledigen kann',
        text: 'Daten zwischen Tools kopieren, immer gleiche Fragen beantworten, E-Mails sortieren, Berichte vorbereiten: In vielen KMU frisst das pro Person mehrere Stunden pro Woche. Es ist langsam, fehleranfällig und hält Leute von Kunden fern. Das meiste lässt sich sicher und Schritt für Schritt automatisieren.',
      },
      offers: [
        { title: 'Prozessanalyse', text: 'Wir finden die Aufgaben mit dem besten Verhältnis von Aufwand zu Ersparnis, bevor wir den ersten Workflow bauen.' },
        { title: 'Workflow-Automatisierung', text: 'Wir verbinden CRM, E-Mail, Formulare und Tabellen, damit Daten ohne Handarbeit fliessen.' },
        { title: 'KI-Assistenten', text: 'Assistenten, die Antworten entwerfen, Dokumente zusammenfassen oder aus deiner Wissensbasis antworten.' },
        { title: 'Datenschutz zuerst', text: 'Selbst gehostet oder mit Hosting in der Schweiz/EU, mit klaren Regeln, welche Daten wohin gehen.' },
      ],
      deliverables: [
        'Prozesslandkarte mit geschätzter Zeitersparnis',
        'Funktionierende, getestete Automatisierung in deinen Tools',
        'Fehlerbehandlung und Benachrichtigungen',
        'Dokumentation und Schulung fürs Team',
        'Optionaler Monitoring- und Wartungsplan',
      ],
      faq: [
        {
          q: 'Was kostet KI-Automatisierung für ein KMU?',
          a: 'Ein einzelner automatisierter Workflow kostet in der Schweiz meist CHF 1’500-8’000, je nach beteiligten Systemen. Unsere starten ab CHF 2’500 exkl. MWST. Die laufenden Kosten für Tools und KI-Nutzung sind meist tief und stehen transparent in der Offerte.',
        },
        {
          q: 'Sind unsere Daten sicher?',
          a: 'Wir planen jeden Workflow mit Blick auf Datenschutz (revDSG und DSGVO): minimale Daten, klare Auftragsverarbeiter und bei Bedarf selbst gehostet oder in der Schweiz/EU.',
        },
        {
          q: 'Welche Tools nutzt ihr?',
          a: 'Meist n8n und Make für Workflows sowie Sprachmodelle von OpenAI, Anthropic oder Open-Source-Modelle, je nach Anwendungsfall. Wir verbinden die Tools, die du schon nutzt.',
        },
        {
          q: 'Was passiert, wenn ein Workflow ausfällt?',
          a: 'Jede Automatisierung hat Fehlerbehandlung und Alarme. Mit einem optionalen Wartungsplan überwachen wir sie und beheben Probleme, bevor sie schaden.',
        },
      ],
    },
    consulting: {
      name: 'IT-Beratung',
      summary: 'Unabhängige Beratung zu Stack, Architektur und digitalen Projekten.',
      title: 'IT-Beratung für KMU und Startups, ab CHF 160 pro Stunde',
      description:
        'Unabhängige IT-Beratung für KMU und Startups in der Schweiz und im DACH-Raum: Tech-Stack, Architektur, Anbieterwahl und Projektrettung. Ab CHF 160 pro Stunde.',
      answer:
        'Wir beraten KMU und Startups unabhängig in IT-Fragen: den passenden Tech-Stack wählen, Architektur und Code prüfen, Anbieter auswählen und festgefahrene Projekte retten. Du bekommst die Sicht eines erfahrenen Full-Stack-Entwicklers, ohne einen CTO einzustellen. Beratung startet ab CHF 160 pro Stunde, mit Fixpreis-Paketen für Audits und Workshops.',
      problem: {
        title: 'Grosse technische Entscheidungen ohne technische Beratung',
        text: 'Welche Plattform? Selbst bauen oder kaufen? Ist diese Agentur-Offerte fair? Viele KMU treffen langfristige technische Entscheidungen ohne jemanden an ihrer Seite, der Code und Business versteht. Das Ergebnis: teure Nacharbeit, Abhängigkeiten und Projekte, die stocken.',
      },
      offers: [
        { title: 'Tech-Stack & Architektur', text: 'Pragmatische Entscheidungen, die zu Team, Budget und Wachstumsplänen passen.' },
        { title: 'Code- & Projekt-Audits', text: 'Eine ehrliche Prüfung von Qualität, Sicherheit und Wartbarkeit mit konkreten Lösungen.' },
        { title: 'Anbieterauswahl', text: 'Anforderungen, Ausschreibungen und Offertprüfung, damit du das Richtige zum fairen Preis kaufst.' },
        { title: 'Tech-Lead auf Zeit', text: 'Laufende Stunden als dein technisches Gegenüber für Agenturen, Freelancer und dein Team.' },
      ],
      deliverables: [
        'Klare schriftliche Empfehlungen',
        'Architektur- oder Audit-Bericht',
        'Priorisierte Roadmap mit Aufwandschätzung',
        'Workshops mit deinem Team',
        'Flexible Stunden, transparent abgerechnet',
      ],
      faq: [
        {
          q: 'Was kostet IT-Beratung in der Schweiz?',
          a: 'Erfahrene IT-Berater verrechnen in der Schweiz meist CHF 140-250 pro Stunde. Wir starten ab CHF 160 pro Stunde exkl. MWST und bieten Fixpreise für Audits und Workshops, damit du die Kosten im Voraus kennst.',
        },
        {
          q: 'Seid ihr unabhängig von Anbietern?',
          a: 'Ja. Wir nehmen keine Provisionen von Software-Anbietern oder Agenturen. Unsere Empfehlungen sind nur in deinem Interesse.',
        },
        {
          q: 'Könnt ihr ein festgefahrenes Projekt übernehmen?',
          a: 'Oft ja. Wir starten mit einem kurzen Audit zum Stand von Code und Projekt und schlagen dann vor, ob reparieren, fertigstellen oder neu starten.',
        },
        {
          q: 'Arbeitet ihr remote?',
          a: 'Meist remote in der Schweiz, im DACH-Raum und in Spanien, mit Workshops vor Ort, wenn sie einen Mehrwert bringen.',
        },
      ],
    },
  },

  es: {
    web: {
      name: 'Desarrollo web y apps',
      summary: 'Webs y aplicaciones web rápidas y accesibles que convierten visitas en solicitudes.',
      title: 'Desarrollo web en Suiza y España, desde CHF 4.900',
      description:
        'Webs y aplicaciones web a medida para pymes en Suiza, DACH y España: rápidas, accesibles, multilingües y pensadas para convertir. Precio orientativo desde CHF 4.900 por proyecto.',
      answer:
        'Diseñamos y desarrollamos webs y aplicaciones web a medida para pymes y startups en Suiza, la región DACH y España. Cada web es rápida (Core Web Vitals en verde), accesible (WCAG 2.2 AA), multilingüe y está preparada para buscadores y asistentes de IA. Los proyectos parten de CHF 4.900; el precio final se fija tras revisar el alcance.',
      problem: {
        title: 'Una web lenta y genérica te cuesta clientes cada día',
        text: 'La mayoría de webs de pymes se basan en plantillas pesadas: cargan lento en el móvil, se parecen a la competencia y no dejan claro qué hacer a continuación. A los buscadores y asistentes de IA les cuesta entenderlas, así que ni venden ni se encuentran. Primero arreglamos la base, porque todos los demás canales envían tráfico hacia ella.',
      },
      offers: [
        { title: 'Webs corporativas', text: 'Estructura clara, textos precisos y un diseño que se siente como tu marca, hecho con Astro para cargas casi instantáneas.' },
        { title: 'Apps web y MVPs', text: 'Portales de cliente, flujos de reserva y herramientas internas con stacks modernos (TypeScript, React, Node.js).' },
        { title: 'Webs multilingües', text: 'Español, alemán, inglés y más, con hreflang correcto, URLs localizadas y formatos de cada país.' },
        { title: 'Rediseños y migraciones', text: 'Te sacamos de constructores lentos sin perder posiciones, con redirecciones página a página.' },
      ],
      deliverables: [
        'Estructura UX y diseño a medida de tu marca',
        'Desarrollo responsive y accesible (WCAG 2.2 AA)',
        'SEO técnico y datos estructurados desde el primer día',
        'Analítica y medición de conversiones respetuosas con la privacidad',
        'Configuración del hosting, entrega y una formación breve',
      ],
      faq: [
        {
          q: '¿Cuánto cuesta una página web?',
          a: 'En Suiza, una web profesional para pymes con diseño propio suele costar entre CHF 3.000 y 12.000. Nuestros proyectos parten de CHF 4.900 sin IVA. El precio depende de páginas, idiomas y funciones como reservas o tienda, y lo fijamos por escrito tras revisar el alcance.',
        },
        {
          q: '¿Cuánto tarda un proyecto web?',
          a: 'Una web corporativa de 5-10 páginas suele llevar de 4 a 8 semanas desde el arranque hasta el lanzamiento. Las apps web y los MVPs llevan más tiempo y se planifican en iteraciones cortas y visibles.',
        },
        {
          q: '¿Puedo editar los contenidos yo mismo?',
          a: 'Sí. Si cambias contenidos a menudo, conectamos un CMS sencillo. Si los cambios son raros, mantenemos la web ligera y nos encargamos de las actualizaciones.',
        },
        {
          q: '¿Perderé posiciones en Google con un rediseño?',
          a: 'No si la migración está planificada. Redirigimos cada URL antigua a su nueva página con un 301, conservamos el contenido valioso y vigilamos Search Console tras el lanzamiento.',
        },
      ],
    },
    seo: {
      name: 'SEO',
      summary: 'SEO técnico, on-page y local para estar donde te buscan tus clientes.',
      title: 'Agencia SEO en Suiza y España, desde CHF 900 al mes',
      description:
        'SEO técnico, on-page y local para pymes en Suiza, DACH y España. Informes claros y sin permanencias abusivas. Precio orientativo desde CHF 900 al mes.',
      answer:
        'Ayudamos a pymes a posicionarse en Google en Suiza, Alemania, Austria y España con SEO técnico, contenidos y búsqueda local. Recibes un plan priorizado, implementación real y un informe mensual en lenguaje claro. El SEO continuo parte de CHF 900 al mes; el presupuesto final depende de tu mercado y tus objetivos.',
      problem: {
        title: 'Si no estás en la primera página, no existes',
        text: 'La mayoría de clics van a los primeros resultados. Muchas webs de pymes tienen errores técnicos que bloquean la indexación, páginas que no responden a lo que la gente busca y ninguna presencia local en Google Maps. Competidores con peor oferta se llevan al cliente solo porque los encuentran antes.',
      },
      offers: [
        { title: 'SEO técnico', text: 'Rastreo, indexación, Core Web Vitals, datos estructurados y configuración internacional (hreflang).' },
        { title: 'Estrategia de keywords y contenido', text: 'Investigación por mercado e idioma, y páginas que responden mejor que la competencia a preguntas reales.' },
        { title: 'SEO local', text: 'Perfil de Empresa en Google, citas locales y reseñas para búsquedas como «agencia cerca de mí».' },
        { title: 'Seguimiento e informes', text: 'Posiciones, tráfico y solicitudes en un informe mensual, con los siguientes pasos ya priorizados.' },
      ],
      deliverables: [
        'Auditoría SEO con plan de acción priorizado',
        'Mapa de keywords por mercado e idioma',
        'Optimización on-page de las páginas clave',
        'Mejoras mensuales de contenido o técnicas',
        'Informe mensual con posiciones, tráfico y solicitudes',
      ],
      faq: [
        {
          q: '¿Cuánto cuesta el SEO al mes?',
          a: 'En Suiza, el SEO mensual suele ir de CHF 500 para un negocio local a más de CHF 5.000 en mercados nacionales competidos. Nuestro SEO continuo parte de CHF 900 al mes sin IVA. También es posible una auditoría puntual si prefieres implementarla tú.',
        },
        {
          q: '¿Cuándo se ven resultados de SEO?',
          a: 'Las correcciones técnicas pueden notarse en semanas; el contenido y la autoridad suelen necesitar de 3 a 6 meses. Por eso el SEO funciona como una bola de nieve: cada mejora sigue trabajando después de hecha.',
        },
        {
          q: '¿Hay permanencia mínima?',
          a: 'Sin ataduras largas. Recomendamos al menos tres meses para ver una tendencia; después el servicio se puede cancelar mes a mes.',
        },
        {
          q: '¿Garantizáis el primer puesto en Google?',
          a: 'Ninguna agencia seria puede, porque decide Google. Garantizamos trabajo transparente, progreso medible e informes honestos.',
        },
      ],
    },
    geo: {
      name: 'GEO: visibilidad en búsqueda con IA',
      summary: 'Haz que ChatGPT, Perplexity, Gemini y Google AI Overviews te recomienden.',
      title: 'Agencia GEO: aparece en ChatGPT y la búsqueda con IA, desde CHF 1.500',
      description:
        'Generative Engine Optimization (GEO) para empresas en Suiza, DACH y España: medimos y mejoramos cómo te mencionan los asistentes de IA. Auditoría GEO desde CHF 1.500.',
      answer:
        'El GEO (Generative Engine Optimization) hace visible a tu empresa en las respuestas de ChatGPT, Perplexity, Gemini, Claude y Google AI Overviews. Medimos cuántas veces te mencionan hoy los asistentes de IA, detectamos los huecos y mejoramos contenidos, estructura y señales de reputación. Una auditoría GEO parte de CHF 1.500; el trabajo continuo se presupuesta después.',
      problem: {
        title: 'Cada vez más gente pregunta a la IA en vez de buscar',
        text: 'Cuando alguien pregunta a un asistente «¿Qué agencia de Madrid contrato?», nombra dos o tres empresas. Si tu web es difícil de leer para las máquinas, tus precios y servicios son vagos o nadie más te menciona, la IA recomienda a otro, y nunca ves ese cliente perdido.',
      },
      offers: [
        { title: 'Auditoría de visibilidad en IA', text: 'Probamos las preguntas reales de tus clientes en los principales asistentes e idiomas y te comparamos con la competencia.' },
        { title: 'Contenido answer-first', text: 'Respuestas claras y citables, datos y precios en tus páginas, para que los asistentes te mencionen con confianza.' },
        { title: 'Web legible por máquinas', text: 'Datos estructurados, llms.txt, HTML limpio y acceso para los rastreadores de IA.' },
        { title: 'Autoridad y menciones', text: 'Datos de empresa coherentes y menciones en otras webs, que los modelos usan para decidir en quién confiar.' },
      ],
      deliverables: [
        'Punto de partida de menciones en IA para tus preguntas clave',
        'Comparativa con la competencia por asistente e idioma',
        'Plan de acción GEO priorizado',
        'Implementación de datos estructurados y llms.txt',
        'Nueva medición para mostrar el progreso',
      ],
      faq: [
        {
          q: '¿Qué diferencia hay entre SEO y GEO?',
          a: 'El SEO optimiza para posicionar enlaces en los buscadores. El GEO optimiza para ser mencionado y citado dentro de las respuestas generadas por IA. Comparten la base, una web rápida y bien estructurada, pero el GEO añade contenido answer-first, coherencia de marca y acceso para rastreadores de IA.',
        },
        {
          q: '¿Cuánto cuesta el GEO?',
          a: 'En Suiza, las auditorías GEO suelen costar CHF 1.400-2.500 y los programas continuos desde unos CHF 700 al mes. Nuestra auditoría GEO parte de CHF 1.500 sin IVA; el trabajo continuo se presupuesta según sus resultados.',
        },
        {
          q: '¿Podéis garantizar que ChatGPT nos recomiende?',
          a: 'No. Las respuestas de la IA varían según la pregunta, el modelo y el usuario. Lo que sí hacemos es medir tu visibilidad, mejorar las señales en las que se apoyan los asistentes y mostrar el cambio con el tiempo.',
        },
        {
          q: '¿Necesito SEO antes que GEO?',
          a: 'No necesariamente, pero se refuerzan. Muchos asistentes de IA usan resultados de búsqueda como fuente, así que una buena base SEO acelera el GEO.',
        },
      ],
    },
    marketing: {
      name: 'Marketing digital',
      summary: 'Anuncios en buscadores, redes, analítica y CRO que convierten presupuesto en clientes.',
      title: 'Marketing digital para pymes, desde CHF 900 al mes',
      description:
        'Google Ads, redes sociales, analítica y optimización de conversiones para pymes en Suiza, DACH y España. Gestión desde CHF 900 al mes más inversión publicitaria.',
      answer:
        'Planificamos y gestionamos el marketing digital de pymes: Google y Microsoft Ads, campañas en redes sociales, email, analítica y optimización de la conversión (CRO). Cada franco se mide hasta la solicitud y la venta, para que sepas qué funciona. La gestión de campañas parte de CHF 900 al mes; la inversión en anuncios se paga directamente a las plataformas.',
      problem: {
        title: 'Invertir en anuncios sin saber qué devuelven',
        text: 'Muchas pymes promocionan publicaciones o lanzan campañas amplias sin una medición correcta. El presupuesto desaparece, los informes muestran clics en vez de clientes y nadie sabe qué canal compensa. El buen marketing empieza midiendo y después invierte solo donde hay retorno.',
      },
      offers: [
        { title: 'Publicidad en buscadores (SEM)', text: 'Campañas en Google y Microsoft Ads según la intención de búsqueda, con keywords precisas y landings que convierten.' },
        { title: 'Redes sociales', text: 'Campañas de pago y orgánicas en LinkedIn, Instagram y Meta para notoriedad y captación.' },
        { title: 'Analítica y medición', text: 'GA4, medición compatible con el consentimiento y paneles que muestran solicitudes y ventas.' },
        { title: 'Optimización de la conversión', text: 'Tests A/B y mejoras de UX para que más visitas se conviertan en solicitudes.' },
      ],
      deliverables: [
        'Estrategia de canales con recomendación de presupuesto',
        'Configuración de campañas y optimización continua',
        'Medición de conversiones conforme a la privacidad',
        'Panel mensual con coste por solicitud',
        'Revisión trimestral con nuevas ideas de test',
      ],
      faq: [
        {
          q: '¿Cuánto cuesta la gestión de marketing digital?',
          a: 'Nuestra gestión de campañas parte de CHF 900 al mes sin IVA para uno o dos canales. La inversión publicitaria va aparte y se paga directamente a Google, Meta o LinkedIn, así siempre mantienes el control.',
        },
        {
          q: '¿Qué presupuesto publicitario necesito?',
          a: 'Para anuncios en buscadores en Suiza recomendamos empezar con al menos CHF 1.000-1.500 al mes de inversión para reunir datos fiables. Lo ajustamos a tu mercado al revisar el alcance.',
        },
        {
          q: '¿De quién son las cuentas publicitarias?',
          a: 'Tuyas. Las cuentas, los datos y la medición están a tu nombre; nosotros trabajamos con permisos de acceso.',
        },
        {
          q: '¿Qué canales encajan con mi negocio?',
          a: 'Depende de cómo compran tus clientes. En B2B suelen funcionar mejor los anuncios en buscadores y LinkedIn; en servicios locales, Google Ads y Maps. Elegimos los canales a partir de tus datos.',
        },
      ],
    },
    ai: {
      name: 'Flujos de IA y automatización',
      summary: 'Deja que la IA haga el trabajo repetitivo para que tu equipo se centre en los clientes.',
      title: 'Automatización con IA para pymes, desde CHF 2.500 por flujo',
      description:
        'Flujos de IA y automatización de procesos para pymes en Suiza, DACH y España con n8n, Make y LLMs, con la privacidad primero. Desde CHF 2.500 por flujo.',
      answer:
        'Automatizamos procesos de negocio repetitivos con IA: gestión de leads, clasificación de emails, procesamiento de documentos, informes y asistentes internos. Usamos herramientas como n8n, Make y modelos de lenguaje modernos, con la protección de datos en mente (opciones de alojamiento en Suiza y la UE). Un primer flujo parte de CHF 2.500; el precio depende de los sistemas y la complejidad.',
      problem: {
        title: 'Tu equipo dedica horas a trabajo que puede hacer una máquina',
        text: 'Copiar datos entre herramientas, responder las mismas preguntas, ordenar emails y preparar informes: en muchas pymes esto se come varias horas por persona cada semana. Es lento, propenso a errores y aleja a la gente de los clientes. Casi todo se puede automatizar de forma segura, paso a paso.',
      },
      offers: [
        { title: 'Análisis de procesos', text: 'Encontramos las tareas con mejor relación entre esfuerzo y ahorro antes de construir el primer flujo.' },
        { title: 'Automatización de flujos', text: 'Conectamos tu CRM, email, formularios y hojas de cálculo para que los datos fluyan sin trabajo manual.' },
        { title: 'Asistentes de IA', text: 'Asistentes que redactan respuestas, resumen documentos o responden desde tu propia base de conocimiento.' },
        { title: 'Privacidad primero', text: 'Autoalojado o con alojamiento en Suiza/UE, con reglas claras sobre qué datos van adónde.' },
      ],
      deliverables: [
        'Mapa de procesos con ahorro de tiempo estimado',
        'Automatización funcionando y probada en tus herramientas',
        'Gestión de errores y notificaciones',
        'Documentación y formación del equipo',
        'Plan opcional de monitorización y mantenimiento',
      ],
      faq: [
        {
          q: '¿Cuánto cuesta automatizar con IA en una pyme?',
          a: 'En Suiza, un flujo automatizado suele costar CHF 1.500-8.000 según los sistemas implicados. Los nuestros parten de CHF 2.500 sin IVA. Los costes de herramientas y uso de IA suelen ser bajos y aparecen de forma transparente en el presupuesto.',
        },
        {
          q: '¿Están seguros nuestros datos?',
          a: 'Diseñamos cada flujo pensando en la protección de datos (LPD suiza y RGPD): datos mínimos, encargados de tratamiento claros y, si hace falta, autoalojado o en Suiza/UE.',
        },
        {
          q: '¿Qué herramientas usáis?',
          a: 'Sobre todo n8n y Make para los flujos, y modelos de lenguaje de OpenAI, Anthropic o de código abierto, según el caso. Nos conectamos a las herramientas que ya usas.',
        },
        {
          q: '¿Qué pasa si un flujo falla?',
          a: 'Cada automatización incluye gestión de errores y alertas. Con un plan de mantenimiento opcional la vigilamos y corregimos los problemas antes de que hagan daño.',
        },
      ],
    },
    consulting: {
      name: 'Consultoría IT',
      summary: 'Asesoramiento independiente sobre stack, arquitectura y proyectos digitales.',
      title: 'Consultoría IT para pymes y startups, desde CHF 160 por hora',
      description:
        'Consultoría IT independiente para pymes y startups en Suiza, DACH y España: stack tecnológico, arquitectura, selección de proveedores y rescate de proyectos. Desde CHF 160 por hora.',
      answer:
        'Asesoramos de forma independiente a pymes y startups en cuestiones de IT: elegir el stack adecuado, revisar arquitectura y código, seleccionar proveedores y rescatar proyectos atascados. Tienes la visión de un desarrollador full-stack sénior sin contratar a un CTO. La consultoría parte de CHF 160 por hora, con paquetes de precio cerrado para auditorías y talleres.',
      problem: {
        title: 'Grandes decisiones técnicas sin un asesor técnico',
        text: '¿Qué plataforma? ¿Desarrollar o comprar? ¿Es justo el presupuesto de esta agencia? Muchas pymes toman decisiones técnicas a largo plazo sin nadie de su lado que entienda tanto el código como el negocio. El resultado: retrabajo caro, dependencia de proveedores y proyectos que se estancan.',
      },
      offers: [
        { title: 'Stack y arquitectura', text: 'Decisiones pragmáticas que encajan con tu equipo, tu presupuesto y tus planes de crecimiento.' },
        { title: 'Auditorías de código y proyecto', text: 'Una revisión honesta de calidad, seguridad y mantenibilidad con soluciones concretas.' },
        { title: 'Selección de proveedores', text: 'Requisitos, licitaciones y revisión de presupuestos para que compres lo adecuado a un precio justo.' },
        { title: 'Tech lead a tiempo parcial', text: 'Horas continuas como tu interlocutor técnico ante agencias, freelancers y tu equipo.' },
      ],
      deliverables: [
        'Recomendaciones claras por escrito',
        'Informe de arquitectura o auditoría',
        'Hoja de ruta priorizada con estimación de esfuerzo',
        'Talleres con tu equipo',
        'Horas flexibles, facturadas con transparencia',
      ],
      faq: [
        {
          q: '¿Cuánto cuesta la consultoría IT?',
          a: 'En Suiza, los consultores IT sénior suelen cobrar entre CHF 140 y 250 por hora. Partimos de CHF 160 por hora sin IVA y ofrecemos precio cerrado para auditorías y talleres, para que conozcas el coste de antemano.',
        },
        {
          q: '¿Sois independientes de los proveedores?',
          a: 'Sí. No cobramos comisiones de proveedores de software ni de agencias, así que nuestro consejo solo responde a tu interés.',
        },
        {
          q: '¿Podéis haceros cargo de un proyecto atascado?',
          a: 'A menudo, sí. Empezamos con una auditoría breve para entender el estado del código y del proyecto, y después proponemos si arreglar, terminar o empezar de nuevo.',
        },
        {
          q: '¿Trabajáis en remoto?',
          a: 'Sobre todo en remoto en Suiza, DACH y España, con talleres presenciales cuando aportan valor.',
        },
      ],
    },
  },
};

/** Keep "CHF" and its amount on one line wherever prices appear in running text. */
const keepPricesTogether = <T,>(value: T): T =>
  (typeof value === 'string'
    ? value.replace(/CHF (?=\d)/g, 'CHF\u00a0')
    : Array.isArray(value)
      ? value.map(keepPricesTogether)
      : value && typeof value === 'object'
        ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, keepPricesTogether(v)]))
        : value) as T;

export const services = keepPricesTogether(copy);
