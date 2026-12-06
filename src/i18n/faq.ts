import type { Locale } from './config';
import { formatChf, servicePrices, services, servicesShared } from './services';
import { serviceIds, type ServiceId } from '../lib/lead/schema';
import { site } from '../site';

/**
 * FAQ page copy (/en/faq/, /de/haeufige-fragen/, /es/preguntas-frecuentes/).
 *
 * Written natively per language, answer-first, 2 to 5 sentences. Every fact about the company
 * comes from the repo: `site` (legal entity, address, founding date), prices from
 * `servicePrices`, founder facts as in `about.ts`, case studies as in `work.ts`. Never add
 * testimonials, ratings, client names or numbers that are not already on the site.
 *
 * Links inside answers use `[label](kind:id)`, resolved at build time by `resolveFaqLink`:
 *   route:<RouteKey> · service:<ServiceId> · project:<ProjectId> · post:<insight key>
 * `{chf:<ServiceId>}` becomes that service's starting price (e.g. CHF 2,500).
 * No em/en dashes in visible copy; German uses "du" and Swiss spelling.
 */

export type FaqItem = { id: string; q: string; a: string };
export type FaqSection = { id: string; title: string; items: FaqItem[] };

type FaqCopy = {
  eyebrow: string;
  lead: string;
  tocLabel: string;
  search: { label: string; placeholder: string; none: string; clear: string };
  ask: { title: string; text: string; button: string };
  questions: (n: number) => string;
  sections: FaqSection[];
  cta: { title: string; text: string; button: string };
};

const legal = site.legal;
const address = `${legal.streetAddress}, ${legal.postalCode} ${legal.locality}`;

const founded = (locale: Locale) =>
  new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${site.foundingDate}-01T00:00:00Z`),
  );

/** "[Web & app development](service:web) from CHF 4,900 per project", one per service. */
function priceList(locale: Locale): string {
  const p = servicesShared[locale].price;
  return serviceIds
    .map((id: ServiceId) => {
      const { amount, unit } = servicePrices[id];
      return `[${services[locale][id].name}](service:${id}) ${p.from} ${formatChf(amount, locale)} ${p.units[unit]}`;
    })
    .join('; ');
}

const copy: Record<Locale, FaqCopy> = {
  en: {
    eyebrow: 'FAQ',
    lead: `Straight answers to the questions people ask before they hire a web agency: how to choose and brief one, where AI and search fit in, and who is behind ${site.name}. Every fact about us on this page can be checked on this website.`,
    tocLabel: 'On this page',
    search: { label: 'Search the questions', placeholder: 'Search, e.g. price, hreflang, briefing', none: 'No question matches. Ask us directly and we answer within one working day.', clear: 'Clear search' },
    ask: { title: 'Ask the person who builds it', text: 'Missing a question? Write to Javi and you get an answer from the person who would do the work.', button: 'Ask a question' },
    questions: (n) => `${n} ${n === 1 ? 'question' : 'questions'}`,
    sections: [
      {
        id: 'choosing-an-agency',
        title: 'Choosing an agency and preparing your project',
        items: [
          {
            id: 'choose-web-agency-switzerland',
            q: 'How do I choose a web agency in Switzerland and compare offers fairly?',
            a: 'Send every agency the same written brief, so you compare scope instead of guesses. Check that each offer lists pages, languages, features, hosting, who owns the code and what support costs after launch. Look at live sites the agency really built, test them on your phone and ask who will actually work on your project. Our [starting prices](route:services) are public, and [How much does a website cost in Switzerland?](post:website-cost-switzerland) explains the usual price ranges.',
          },
          {
            id: 'website-briefing',
            q: 'What should a website briefing include?',
            a: 'A good briefing states your goal (enquiries, bookings, sales), your audience and markets, the languages you need and the pages or features you have in mind, such as booking, a shop or a blog. Add examples you like and dislike, what you already have (logo, texts, photos, domain), your deadline and a budget range. The budget range is not a trap: it lets the agency propose what fits instead of guessing. Our [project brief](route:start) asks for exactly these points in a few steps.',
          },
          {
            id: 'prepare-first-meeting',
            q: 'How do I prepare before contacting an agency, so the quote is accurate?',
            a: 'Write down what the website must achieve in the next twelve months and how you will measure it. Collect access to your current site, domain, Google Search Console and analytics, and note what works today and what does not. Decide who approves texts and design on your side and how much time they have. With that, a first call can turn straight into a written scope with a fixed price instead of a rough estimate; our [project brief](route:start) helps you sort it out.',
          },
          {
            id: 'freelancer-or-agency',
            q: 'Should I hire a freelancer or an agency?',
            a: 'A freelancer is usually cheaper and you talk to the person doing the work, but one person rarely covers design, development, SEO and marketing equally well, and a holiday or illness stops the project. A large agency has more specialists, but you often deal with an account manager and pay for the overhead. GF Snowball Effect sits in between: the [founder](route:about) plans and reviews every project and writes the code, and you get web, SEO, GEO and automation from one place. Whoever you choose, ask who does the work and who looks after the site after launch.',
          },
        ],
      },
      {
        id: 'ai-and-search',
        title: 'AI and search',
        items: [
          {
            id: 'start-ai-automation',
            q: 'Where should an SME start automating repetitive tasks with AI?',
            a: 'Start with one task that is frequent, follows clear rules and nobody enjoys: sorting incoming enquiries, drafting replies, copying data between tools or summarising documents. Measure how many hours it takes today, automate that single workflow and keep a person approving the output until it is reliable. Only then move on to the next one. [AI automation for SMEs](post:ai-automation-smes) describes six concrete starting points, and our [AI workflows](service:ai) start from {chf:ai} per workflow.',
          },
          {
            id: 'get-cited-by-ai',
            q: 'How do I get my company cited by ChatGPT and Google AI Overviews?',
            a: 'AI assistants cite pages that answer a question directly, are easy to crawl and whose facts are confirmed elsewhere on the web. In practice: allow AI crawlers in robots.txt, open each key page with a clear answer of two or three sentences, add structured data (Organization, Service, FAQPage), keep your name, address and services identical everywhere, and earn mentions on sites the assistants trust. Then measure, because answers change from one run to the next. [What is GEO?](post:what-is-geo) explains the method, and our [GEO service](service:geo) starts with an audit from {chf:geo}.',
          },
          {
            id: 'multilingual-seo-hreflang',
            q: 'How does multilingual SEO with hreflang work in Switzerland?',
            a: 'Give each language its own URLs (for example /de/, /fr/, /it/), translated slugs and texts written in that language rather than machine-translated, because people search with different words in each language. Every version links to all the others with hreflang tags plus an x-default, and every page sets its canonical to itself. Do keyword research per language and region, since searches in Switzerland differ from those in Germany. Our [guide to multilingual SEO in Switzerland](post:multilingual-seo-switzerland) goes step by step, and this website runs the same setup in three languages.',
          },
        ],
      },
      {
        id: 'about-gf-snowball-effect',
        title: 'About GF Snowball Effect',
        items: [
          {
            id: 'is-it-a-real-company',
            q: 'Is GF Snowball Effect a real company, and who is behind it?',
            a: `Yes. ${site.name} is the trading name of ${site.legalName}, a Swiss sole proprietorship (Einzelfirma) owned by ${legal.owner}, with its registered address at ${address} in the canton of Zurich. The company was founded in ${founded('en')}. All legal details, including phone and email, are in the [imprint](route:imprint).`,
          },
          {
            id: 'who-works-on-my-project',
            q: 'Who works on my project?',
            a: `The founder, ${site.founder}, plans and reviews every project, and you talk directly to the person who writes the code. Javi has been a full-stack engineer since 2017 and spent seven years at Telefónica on movistar.es, first as a developer and from 2022 as tech lead and architect. He studied computer engineering and holds an MBA specialized in digital marketing. Career, education and certifications are on the [about page](route:about).`,
          },
          {
            id: 'services-and-prices',
            q: 'What does GF Snowball Effect offer, and what does it cost?',
            a: `Six services, each with a public starting price: ${priceList('en')}. Ad spend for marketing is paid directly to the platforms. These are indicative starting prices: the final price is set in writing after we review the full scope with you.`,
          },
          {
            id: 'working-languages',
            q: 'In which languages can I work with you?',
            a: 'English, German and Spanish: you talk directly to Javi in the language you prefer. Spanish is his first language, so Spanish websites are written natively, not translated. We work from Uster for clients in Switzerland, Germany, Austria and Spain, mostly remotely.',
          },
          {
            id: 'see-real-work',
            q: 'Where can I see real work by GF Snowball Effect?',
            a: 'In our [case studies](route:work), with links to the live sites and the code repositories: [Ride Flumserberg](project:ride-flumserberg), a commission-free booking platform for the founder’s own snowboard school; [GEOMASTER](project:geomaster), our AI visibility SaaS, in beta; [Sijôu](project:sijou), an online shop for a Swiss natural cosmetics brand, with launch planned for February 2027; and [JaviOS](project:javi-os), the founder’s portfolio. We say openly which projects are our own, so you can judge the work itself.',
          },
          {
            id: 'reviews',
            q: 'What do clients say? Are there reviews of GF Snowball Effect?',
            a: `We do not publish testimonials or star ratings on this website. The company was founded in ${founded('en')}, and we would rather show evidence you can check yourself than quotes you cannot: live projects, public code, measured results in each case study and the legal details in the imprint. Look through the [case studies](route:work) and test the sites yourself.`,
          },
          {
            id: 'quotes-and-scope-review',
            q: 'How do quotes and the scope review work?',
            a: 'You describe your project in the [project brief](route:start) or by [email or phone](route:contact), and you get a first assessment within one business day. Next comes a free call about your goals, numbers and constraints, followed by a written scope with a fixed price or a clear monthly budget. The starting prices on our service pages are indicative: the final price is only set after this scope review.',
          },
        ],
      },
    ],
    cta: {
      title: 'Your question is not here?',
      text: 'Tell us about your project in two minutes. You get a first assessment within one business day.',
      button: 'Start your project',
    },
  },
  de: {
    eyebrow: 'FAQ',
    lead: `Klare Antworten auf die Fragen, die man vor der Wahl einer Webagentur stellt: wie du eine findest und briefst, wo KI und Suche ins Spiel kommen und wer hinter ${site.name} steht. Jede Angabe über uns auf dieser Seite kannst du auf dieser Website überprüfen.`,
    tocLabel: 'Auf dieser Seite',
    search: { label: 'Fragen durchsuchen', placeholder: 'Suche, z. B. Preis, hreflang, Briefing', none: 'Keine Frage passt. Frag uns direkt, wir antworten innerhalb eines Arbeitstags.', clear: 'Suche löschen' },
    ask: { title: 'Frag die Person, die es baut', text: 'Deine Frage fehlt? Schreib Javi und du bekommst die Antwort von der Person, die die Arbeit machen würde.', button: 'Frage stellen' },
    questions: (n) => `${n} ${n === 1 ? 'Frage' : 'Fragen'}`,
    sections: [
      {
        id: 'agentur-waehlen',
        title: 'Agentur wählen und Projekt vorbereiten',
        items: [
          {
            id: 'webagentur-schweiz-waehlen',
            q: 'Wie wähle ich eine Webagentur in der Schweiz und vergleiche Offerten fair?',
            a: 'Gib allen Agenturen dasselbe schriftliche Briefing, dann vergleichst du Leistungen statt Vermutungen. Prüfe, ob jede Offerte Seiten, Sprachen, Funktionen, Hosting, die Rechte am Code und die Kosten nach dem Launch klar nennt. Schau dir Websites an, die die Agentur wirklich gebaut hat, teste sie auf dem Handy und frag, wer konkret an deinem Projekt arbeitet. Unsere [Einstiegspreise](route:services) sind öffentlich, und [Was kostet eine Website in der Schweiz?](post:website-cost-switzerland) zeigt die üblichen Preisspannen.',
          },
          {
            id: 'website-briefing',
            q: 'Was gehört in ein Website-Briefing?',
            a: 'Ein gutes Briefing nennt dein Ziel (Anfragen, Buchungen, Verkäufe), deine Zielgruppe und Märkte, die nötigen Sprachen und die Seiten oder Funktionen, an die du denkst, etwa Buchung, Shop oder Blog. Ergänze Beispiele, die dir gefallen oder eben nicht, vorhandenes Material (Logo, Texte, Bilder, Domain), deinen Termin und einen Budgetrahmen. Der Budgetrahmen ist keine Falle: Mit ihm kann die Agentur vorschlagen, was passt, statt zu raten. Unser [Projekt-Briefing](route:start) fragt genau diese Punkte in wenigen Schritten ab.',
          },
          {
            id: 'erstgespraech-vorbereiten',
            q: 'Wie bereite ich mich auf das Erstgespräch vor, damit die Offerte stimmt?',
            a: 'Schreib auf, was die Website in den nächsten zwölf Monaten erreichen soll und woran du das misst. Sammle die Zugänge zu Website, Domain, Google Search Console und Analytics und notiere, was heute funktioniert und was nicht. Kläre, wer bei dir Texte und Design freigibt und wie viel Zeit diese Person hat. So kann aus dem ersten Gespräch direkt ein schriftlicher Umfang mit Fixpreis werden statt einer groben Schätzung; unser [Projekt-Briefing](route:start) hilft dir beim Sortieren.',
          },
          {
            id: 'freelancer-oder-agentur',
            q: 'Freelancer oder Agentur: was passt besser?',
            a: 'Ein Freelancer ist meist günstiger, und du sprichst mit der Person, die arbeitet. Eine Person deckt aber selten Design, Entwicklung, SEO und Marketing gleich gut ab, und Ferien oder Krankheit stoppen das Projekt. Eine grosse Agentur hat mehr Fachleute, dafür sprichst du oft mit einer Kundenberatung und zahlst den Overhead mit. GF Snowball Effect liegt dazwischen: Der [Gründer](route:about) plant und prüft jedes Projekt und schreibt den Code, und du bekommst Web, SEO, GEO und Automatisierung aus einer Hand. Egal, wen du wählst: Frag, wer die Arbeit macht und wer die Website nach dem Launch betreut.',
          },
        ],
      },
      {
        id: 'ki-und-suche',
        title: 'KI und Suche',
        items: [
          {
            id: 'ki-automatisierung-starten',
            q: 'Wo fängt ein KMU mit der Automatisierung wiederkehrender Aufgaben durch KI an?',
            a: 'Fang mit einer Aufgabe an, die oft vorkommt, klaren Regeln folgt und niemand gern macht: Anfragen sortieren, Antworten vorformulieren, Daten zwischen Tools übertragen oder Dokumente zusammenfassen. Miss, wie viele Stunden sie heute kostet, automatisiere genau diesen einen Ablauf und lass eine Person die Ergebnisse freigeben, bis sie zuverlässig sind. Erst dann kommt der nächste. [KI-Automatisierung für KMU](post:ai-automation-smes) zeigt sechs konkrete Einstiege, und unsere [KI-Workflows](service:ai) gibt es ab {chf:ai} pro Workflow.',
          },
          {
            id: 'von-ki-zitiert-werden',
            q: 'Wie wird meine Firma von ChatGPT und den KI-Übersichten von Google zitiert?',
            a: 'KI-Assistenten zitieren Seiten, die eine Frage direkt beantworten, leicht zu crawlen sind und deren Fakten anderswo im Netz bestätigt werden. Konkret heisst das: KI-Crawler in der robots.txt zulassen, jede wichtige Seite mit einer klaren Antwort in zwei, drei Sätzen eröffnen, strukturierte Daten ergänzen (Organization, Service, FAQPage), Name, Adresse und Leistungen überall gleich angeben und Erwähnungen auf Websites sammeln, denen die Assistenten vertrauen. Danach messen, denn die Antworten ändern sich von Abfrage zu Abfrage. [Was ist GEO?](post:what-is-geo) erklärt die Methode, und unser [GEO-Angebot](service:geo) beginnt mit einem Audit ab {chf:geo}.',
          },
          {
            id: 'mehrsprachiges-seo-hreflang',
            q: 'Wie funktioniert mehrsprachiges SEO mit hreflang in der Schweiz?',
            a: 'Jede Sprache bekommt eigene URLs (etwa /de/, /fr/, /it/), übersetzte Slugs und Texte, die in dieser Sprache geschrieben statt maschinell übersetzt sind, denn in jeder Sprache wird mit anderen Begriffen gesucht. Jede Version verweist per hreflang auf alle anderen und auf eine x-default-Version, und jede Seite setzt den Canonical auf sich selbst. Die Keyword-Recherche machst du pro Sprache und Region, weil in der Schweiz anders gesucht wird als in Deutschland. Unser [Leitfaden zu mehrsprachigem SEO in der Schweiz](post:multilingual-seo-switzerland) geht Schritt für Schritt vor, und diese Website läuft selbst mit diesem Setup in drei Sprachen.',
          },
        ],
      },
      {
        id: 'ueber-gf-snowball-effect',
        title: 'Über GF Snowball Effect',
        items: [
          {
            id: 'echtes-unternehmen',
            q: 'Ist GF Snowball Effect ein echtes Unternehmen, und wer steht dahinter?',
            a: `Ja. ${site.name} ist der Markenname von ${site.legalName}, einer Schweizer Einzelfirma von ${legal.owner} mit Sitz an der ${address} im Kanton Zürich. Das Unternehmen wurde im ${founded('de')} gegründet. Alle rechtlichen Angaben mit Telefon und E-Mail findest du im [Impressum](route:imprint).`,
          },
          {
            id: 'wer-arbeitet-am-projekt',
            q: 'Wer arbeitet an meinem Projekt?',
            a: `Der Gründer, ${site.founder}, plant und prüft jedes Projekt, und du sprichst direkt mit der Person, die den Code schreibt. Javi ist seit 2017 Full-Stack-Entwickler und war sieben Jahre bei Telefónica für movistar.es tätig, zuerst als Entwickler, ab 2022 als Tech Lead und Architekt. Er hat Informatik studiert und einen MBA mit Schwerpunkt Digital Marketing. Werdegang, Ausbildung und Zertifikate stehen auf der Seite [Über uns](route:about).`,
          },
          {
            id: 'leistungen-und-preise',
            q: 'Was bietet GF Snowball Effect an, und was kostet es?',
            a: `Sechs Leistungen, jede mit öffentlichem Einstiegspreis: ${priceList('de')}. Das Werbebudget fürs Marketing zahlst du direkt an die Plattformen. Es sind unverbindliche Einstiegspreise: Den finalen Preis halten wir schriftlich fest, nachdem wir den ganzen Umfang mit dir besprochen haben.`,
          },
          {
            id: 'arbeitssprachen',
            q: 'In welchen Sprachen kann ich mit euch arbeiten?',
            a: 'Auf Deutsch, Englisch und Spanisch: Du sprichst direkt mit Javi, in der Sprache, die dir lieber ist. Spanisch ist seine Muttersprache, deshalb entstehen spanische Websites direkt auf Spanisch statt als Übersetzung. Wir arbeiten von Uster aus für Kunden in der Schweiz, in Deutschland, Österreich und Spanien, meist remote.',
          },
          {
            id: 'echte-arbeiten',
            q: 'Wo sehe ich echte Arbeiten von GF Snowball Effect?',
            a: 'In unseren [Fallstudien](route:work), mit Links zu den Live-Websites und den Code-Repositories: [Ride Flumserberg](project:ride-flumserberg), eine provisionsfreie Buchungsplattform für die eigene Snowboardschule des Gründers; [GEOMASTER](project:geomaster), unser SaaS für KI-Sichtbarkeit, in der Beta; [Sijôu](project:sijou), ein Onlineshop für eine Schweizer Naturkosmetik-Marke, Launch geplant im Februar 2027; und [JaviOS](project:javi-os), das Portfolio des Gründers. Wir sagen offen, welche Projekte uns selbst gehören, damit du die Arbeit an sich beurteilen kannst.',
          },
          {
            id: 'bewertungen',
            q: 'Was sagen Kunden? Gibt es Bewertungen zu GF Snowball Effect?',
            a: `Auf dieser Website veröffentlichen wir keine Testimonials und keine Sternebewertungen. Das Unternehmen wurde im ${founded('de')} gegründet, und wir zeigen lieber Belege, die du selbst prüfen kannst, als Zitate, die du nicht prüfen kannst: Live-Projekte, öffentlichen Code, gemessene Ergebnisse in jeder Fallstudie und die rechtlichen Angaben im Impressum. Schau dir die [Fallstudien](route:work) an und teste die Websites selbst.`,
          },
          {
            id: 'offerte-und-umfang',
            q: 'Wie laufen Offerte und Umfangsprüfung ab?',
            a: 'Du beschreibst dein Projekt im [Projekt-Briefing](route:start) oder per [E-Mail oder Telefon](route:contact) und bekommst innerhalb eines Arbeitstags eine erste Einschätzung. Danach folgt ein kostenloses Gespräch über deine Ziele, Zahlen und Rahmenbedingungen, und du erhältst einen schriftlichen Umfang mit Fixpreis oder klarem Monatsbudget. Die Einstiegspreise auf unseren Leistungsseiten sind unverbindlich: Den finalen Preis legen wir erst nach dieser Prüfung fest.',
          },
        ],
      },
    ],
    cta: {
      title: 'Deine Frage ist nicht dabei?',
      text: 'Erzähl uns in zwei Minuten von deinem Projekt. Du bekommst innerhalb eines Arbeitstags eine erste Einschätzung.',
      button: 'Projekt starten',
    },
  },
  es: {
    eyebrow: 'Preguntas frecuentes',
    lead: `Respuestas directas a lo que se pregunta antes de contratar una agencia web: cómo elegirla y preparar el briefing, qué papel juegan la IA y la búsqueda, y quién está detrás de ${site.name}. Todo lo que decimos aquí sobre nosotros se puede comprobar en esta web.`,
    tocLabel: 'En esta página',
    search: { label: 'Buscar en las preguntas', placeholder: 'Busca, p. ej. precio, hreflang, briefing', none: 'Ninguna pregunta coincide. Escríbenos y te respondemos en un día laborable.', clear: 'Borrar búsqueda' },
    ask: { title: 'Pregunta a quien lo construye', text: '¿Falta tu pregunta? Escribe a Javi y te responde la persona que haría el trabajo.', button: 'Hacer una pregunta' },
    questions: (n) => `${n} ${n === 1 ? 'pregunta' : 'preguntas'}`,
    sections: [
      {
        id: 'elegir-agencia',
        title: 'Elegir agencia y preparar el proyecto',
        items: [
          {
            id: 'elegir-agencia-web-suiza',
            q: '¿Cómo elijo una agencia web en Suiza y comparo presupuestos de forma justa?',
            a: 'Envía el mismo briefing por escrito a todas las agencias: así comparas alcances y no suposiciones. Comprueba que cada presupuesto detalle páginas, idiomas, funcionalidades, alojamiento, quién es dueño del código y cuánto cuesta el soporte tras el lanzamiento. Revisa webs que la agencia haya hecho de verdad, pruébalas en el móvil y pregunta quién va a trabajar en tu proyecto. Nuestros [precios de partida](route:services) son públicos, y [¿Cuánto cuesta una página web profesional?](post:website-cost-switzerland) explica los rangos habituales.',
          },
          {
            id: 'briefing-web',
            q: '¿Qué debe incluir el briefing de una web?',
            a: 'Un buen briefing recoge tu objetivo (solicitudes, reservas, ventas), tu público y tus mercados, los idiomas que necesitas y las páginas o funciones que imaginas, como reservas, tienda o blog. Añade ejemplos que te gusten y que no, el material que ya tienes (logo, textos, fotos, dominio), tu plazo y una horquilla de presupuesto. La horquilla no es una trampa: permite a la agencia proponer lo que encaja en lugar de adivinar. Nuestro [briefing de proyecto](route:start) te pide justo estos puntos en pocos pasos.',
          },
          {
            id: 'preparar-primera-reunion',
            q: '¿Cómo me preparo antes de contactar con una agencia para recibir un presupuesto preciso?',
            a: 'Apunta qué debe conseguir la web en los próximos doce meses y cómo lo vas a medir. Reúne los accesos a la web actual, el dominio, Google Search Console y la analítica, y anota qué funciona hoy y qué no. Decide quién aprueba textos y diseño en tu empresa y cuánto tiempo tiene. Con eso, la primera reunión puede convertirse directamente en un alcance por escrito con precio cerrado en lugar de una estimación aproximada; nuestro [briefing de proyecto](route:start) te ayuda a ordenarlo.',
          },
          {
            id: 'freelance-o-agencia',
            q: '¿Freelance o agencia: qué me conviene?',
            a: 'Un freelance suele ser más barato y hablas con quien hace el trabajo, pero una sola persona rara vez domina igual diseño, desarrollo, SEO y marketing, y unas vacaciones o una baja paran el proyecto. Una agencia grande reúne más perfiles, aunque a menudo tratas con un gestor de cuentas y pagas su estructura. GF Snowball Effect está en medio: el [fundador](route:about) planifica y revisa cada proyecto y escribe el código, y tienes web, SEO, GEO y automatización en un solo sitio. Elijas a quien elijas, pregunta quién hará el trabajo y quién mantendrá la web después del lanzamiento.',
          },
        ],
      },
      {
        id: 'ia-y-busqueda',
        title: 'IA y búsqueda',
        items: [
          {
            id: 'empezar-automatizacion-ia',
            q: '¿Por dónde empieza una pyme a automatizar tareas repetitivas con IA?',
            a: 'Empieza por una tarea frecuente, con reglas claras y que nadie quiere hacer: clasificar solicitudes, redactar borradores de respuesta, pasar datos de una herramienta a otra o resumir documentos. Mide cuántas horas cuesta hoy, automatiza solo ese flujo y deja que una persona revise el resultado hasta que sea fiable. Después, pasa al siguiente. En [Automatización con IA para pymes](post:ai-automation-smes) tienes seis flujos concretos para empezar, y nuestros [flujos de IA](service:ai) parten de {chf:ai} por flujo.',
          },
          {
            id: 'aparecer-citado-en-ia',
            q: '¿Cómo consigo que ChatGPT y las respuestas con IA de Google citen a mi empresa?',
            a: 'Los asistentes de IA citan páginas que responden directamente a una pregunta, se rastrean sin problemas y cuyos datos coinciden con lo que dicen otras fuentes. En la práctica: permite los rastreadores de IA en robots.txt, abre cada página clave con una respuesta clara de dos o tres frases, añade datos estructurados (Organization, Service, FAQPage), mantén idénticos en todas partes tu nombre, dirección y servicios, y consigue menciones en sitios en los que los asistentes confían. Después mide, porque las respuestas cambian de una consulta a otra. [¿Qué es el GEO?](post:what-is-geo) explica el método, y nuestro [servicio de GEO](service:geo) empieza con una auditoría desde {chf:geo}.',
          },
          {
            id: 'seo-multilingue-hreflang',
            q: '¿Cómo funciona el SEO multilingüe con hreflang en Suiza?',
            a: 'Cada idioma necesita sus propias URL (por ejemplo /de/, /fr/, /it/), slugs traducidos y textos escritos en ese idioma, no traducidos a máquina, porque en cada idioma se busca con palabras distintas. Cada versión enlaza a todas las demás con etiquetas hreflang y a una versión x-default, y cada página apunta su canonical a sí misma. La investigación de palabras clave se hace por idioma y región, ya que en Suiza se busca distinto que en Alemania. Nuestra [guía de SEO multilingüe en Suiza](post:multilingual-seo-switzerland) lo explica paso a paso, y esta web usa ese mismo montaje en tres idiomas.',
          },
        ],
      },
      {
        id: 'sobre-gf-snowball-effect',
        title: 'Sobre GF Snowball Effect',
        items: [
          {
            id: 'empresa-real',
            q: '¿GF Snowball Effect es una empresa real? ¿Quién está detrás?',
            a: `Sí. ${site.name} es el nombre comercial de ${site.legalName}, una empresa individual suiza (Einzelfirma) cuyo titular es ${legal.owner}, con domicilio en ${address}, en el cantón de Zúrich. La empresa se fundó en ${founded('es')}. Todos los datos legales, con teléfono y correo, están en el [aviso legal](route:imprint).`,
          },
          {
            id: 'quien-trabaja-en-mi-proyecto',
            q: '¿Quién trabaja en mi proyecto?',
            a: `El fundador, ${site.founder}, planifica y revisa cada proyecto, y hablas directamente con la persona que escribe el código. Javi es desarrollador full-stack desde 2017 y pasó siete años en Telefónica trabajando en movistar.es, primero como desarrollador y desde 2022 como tech lead y arquitecto. Es ingeniero informático y tiene un MBA especializado en marketing digital. Su trayectoria, formación y certificaciones están en [Sobre nosotros](route:about).`,
          },
          {
            id: 'servicios-y-precios',
            q: '¿Qué ofrece GF Snowball Effect y cuánto cuesta?',
            a: `Seis servicios, cada uno con un precio de partida público: ${priceList('es')}. La inversión en anuncios se paga directamente a las plataformas. Son precios orientativos: el precio final se fija por escrito tras revisar contigo el alcance completo.`,
          },
          {
            id: 'idiomas-de-trabajo',
            q: '¿En qué idiomas puedo trabajar con vosotros?',
            a: 'En español, alemán e inglés: hablas directamente con Javi en el idioma que prefieras. El español es su lengua materna, así que las webs en español se escriben de forma nativa, no como traducción. Trabajamos desde Uster para clientes de Suiza, Alemania, Austria y España, sobre todo en remoto.',
          },
          {
            id: 'trabajos-reales',
            q: '¿Dónde puedo ver trabajos reales de GF Snowball Effect?',
            a: 'En nuestros [casos de estudio](route:work), con enlaces a las webs en producción y a los repositorios de código: [Ride Flumserberg](project:ride-flumserberg), una plataforma de reservas sin comisiones para la escuela de snowboard del propio fundador; [GEOMASTER](project:geomaster), nuestro SaaS de visibilidad en IA, en beta; [Sijôu](project:sijou), una tienda online para una marca suiza de cosmética natural, con lanzamiento previsto en febrero de 2027; y [JaviOS](project:javi-os), el portfolio del fundador. Decimos abiertamente qué proyectos son nuestros, para que juzgues el trabajo en sí.',
          },
          {
            id: 'opiniones',
            q: '¿Qué opinan los clientes? ¿Hay reseñas de GF Snowball Effect?',
            a: `En esta web no publicamos testimonios ni valoraciones con estrellas. La empresa se fundó en ${founded('es')} y preferimos mostrar pruebas que puedes comprobar tú mismo antes que citas que no puedes verificar: proyectos en producción, código público, resultados medidos en cada caso de estudio y los datos legales del aviso legal. Revisa los [casos de estudio](route:work) y prueba las webs por tu cuenta.`,
          },
          {
            id: 'presupuesto-y-alcance',
            q: '¿Cómo funcionan el presupuesto y la revisión del alcance?',
            a: 'Describes tu proyecto en el [briefing de proyecto](route:start) o por [correo o teléfono](route:contact) y recibes una primera valoración en un día laborable. Después hacemos una llamada gratuita sobre tus objetivos, cifras y limitaciones, y te enviamos un alcance por escrito con precio cerrado o un presupuesto mensual claro. Los precios de partida de nuestras páginas de servicios son orientativos: el precio final solo se fija tras esa revisión.',
          },
        ],
      },
    ],
    cta: {
      title: '¿No encuentras tu pregunta?',
      text: 'Cuéntanos tu proyecto en dos minutos. Recibes una primera valoración en un día laborable.',
      button: 'Empieza tu proyecto',
    },
  },
};

/** Replace `{chf:<id>}` with the service's formatted starting price, keeping "CHF" and the amount together. */
const withPrices = (text: string, locale: Locale) =>
  text.replace(/\{chf:([a-z]+)\}/g, (_, id: ServiceId) => {
    if (!servicePrices[id]) throw new Error(`FAQ: unknown service price {chf:${id}}`);
    return formatChf(servicePrices[id].amount, locale);
  });

export const faq: Record<Locale, FaqCopy> = Object.fromEntries(
  Object.entries(copy).map(([locale, c]) => [
    locale,
    {
      ...c,
      sections: c.sections.map((s) => ({
        ...s,
        items: s.items.map((i) => ({ ...i, a: withPrices(i.a, locale as Locale) })),
      })),
    },
  ]),
) as Record<Locale, FaqCopy>;

/** `[label](kind:id)` links inside an answer. */
export const FAQ_LINK = /\[([^\]]+)\]\(([a-z]+):([^)]+)\)/g;

export type FaqSegment = { text: string; kind?: string; ref?: string };

/** Split an answer into plain text and link segments. */
export function faqSegments(answer: string): FaqSegment[] {
  const out: FaqSegment[] = [];
  let last = 0;
  for (const m of answer.matchAll(FAQ_LINK)) {
    if (m.index! > last) out.push({ text: answer.slice(last, m.index) });
    out.push({ text: m[1]!, kind: m[2], ref: m[3] });
    last = m.index! + m[0].length;
  }
  if (last < answer.length) out.push({ text: answer.slice(last) });
  return out;
}

/** The answer as plain text (link labels kept), for JSON-LD and llms.txt. */
export const faqPlain = (answer: string) => answer.replace(FAQ_LINK, '$1');
