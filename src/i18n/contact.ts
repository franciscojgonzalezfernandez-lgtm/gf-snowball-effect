import type { Locale } from './config';

/**
 * Contact page copy. Email and phone come from `site`; no promised response times.
 * No em/en dashes in visible copy; German uses "du" and Swiss spelling.
 */
type ContactCopy = {
  lead: string;
  channelsTitle: string;
  email: { label: string; hint: string };
  phone: { label: string; hint: string };
  facts: { title: string; languages: string; languagesValue: string; based: string; basedValue: string; serving: string; servingValue: string };
  cta: { title: string; text: string; button: string };
};

export const contact: Record<Locale, ContactCopy> = {
  en: {
    lead: 'Write or call Javi directly. You talk to the person who builds your website and runs your campaigns, in English, German or Spanish. If you want a written proposal with scope and price, the project brief takes a few minutes.',
    channelsTitle: 'Reach us directly',
    email: { label: 'Email', hint: 'Best for briefs, links and files.' },
    phone: { label: 'Phone', hint: 'For a quick question or a first call.' },
    facts: {
      title: 'Good to know',
      languages: 'Languages',
      languagesValue: 'English, Deutsch, Español',
      based: 'Based in',
      basedValue: 'Uster, Zurich, Switzerland',
      serving: 'Working with',
      servingValue: 'Switzerland, Germany, Austria and Spain',
    },
    cta: {
      title: 'Prefer a structured brief?',
      text: 'Answer a few questions about your project and get a written proposal with scope and price.',
      button: 'Start your project',
    },
  },
  de: {
    lead: 'Schreib oder ruf Javi direkt an. Du sprichst mit der Person, die deine Website baut und deine Kampagnen betreut, auf Deutsch, Englisch oder Spanisch. Wenn du ein schriftliches Angebot mit Umfang und Preis möchtest, dauert das Projekt-Briefing nur wenige Minuten.',
    channelsTitle: 'Direkter Kontakt',
    email: { label: 'E-Mail', hint: 'Ideal für Briefings, Links und Dateien.' },
    phone: { label: 'Telefon', hint: 'Für eine kurze Frage oder ein erstes Gespräch.' },
    facts: {
      title: 'Gut zu wissen',
      languages: 'Sprachen',
      languagesValue: 'Deutsch, English, Español',
      based: 'Standort',
      basedValue: 'Uster, Zürich, Schweiz',
      serving: 'Kunden aus',
      servingValue: 'Schweiz, Deutschland, Österreich und Spanien',
    },
    cta: {
      title: 'Lieber ein strukturiertes Briefing?',
      text: 'Beantworte ein paar Fragen zu deinem Projekt und erhalte ein schriftliches Angebot mit Umfang und Preis.',
      button: 'Projekt starten',
    },
  },
  es: {
    lead: 'Escribe o llama a Javi directamente. Hablas con la persona que construye tu web y gestiona tus campañas, en español, alemán o inglés. Si quieres una propuesta por escrito con alcance y precio, el briefing del proyecto lleva solo unos minutos.',
    channelsTitle: 'Contacto directo',
    email: { label: 'Email', hint: 'Ideal para briefings, enlaces y archivos.' },
    phone: { label: 'Teléfono', hint: 'Para una pregunta rápida o una primera llamada.' },
    facts: {
      title: 'Bueno saber',
      languages: 'Idiomas',
      languagesValue: 'Español, English, Deutsch',
      based: 'Ubicación',
      basedValue: 'Uster, Zúrich, Suiza',
      serving: 'Trabajamos con',
      servingValue: 'Suiza, Alemania, Austria y España',
    },
    cta: {
      title: '¿Prefieres un briefing estructurado?',
      text: 'Responde unas preguntas sobre tu proyecto y recibe una propuesta por escrito con alcance y precio.',
      button: 'Empieza tu proyecto',
    },
  },
};
