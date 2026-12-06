import type { Locale } from './config';

/**
 * Imprint (Swiss UWG Art. 3 para. 1 lit. s) and privacy policy (revDSG / GDPR) in every locale.
 * Entity data (owner, address, phone, email) lives in `src/site.ts`; `{email}` in a paragraph
 * renders as a mailto link to `site.email`. Update `updated` whenever the wording changes.
 */

export const legalUpdated = '2026-12-01';

export type LegalSection = { id: string; title: string; body: string[]; list?: string[] };

type LegalCopy = {
  updatedLabel: string;
  imprint: {
    intro: string;
    labels: { company: string; form: string; owner: string; address: string; email: string; phone: string };
    form: string;
    country: string;
    vat: string;
    sections: LegalSection[];
  };
  privacy: { intro: string; sections: LegalSection[] };
};

export const legal: Record<Locale, LegalCopy> = {
  en: {
    updatedLabel: 'Last updated',
    imprint: {
      intro:
        'gf-snowball-effect.ch is run by the sole proprietorship below. We work from Uster (canton of Zurich) for clients in Switzerland and abroad.',
      labels: {
        company: 'Company',
        form: 'Legal form',
        owner: 'Owner',
        address: 'Registered address',
        email: 'Email',
        phone: 'Phone',
      },
      form: 'Einzelfirma (sole proprietorship)',
      country: 'Switzerland',
      vat: 'Not registered for Swiss VAT: annual turnover is below the CHF 100,000 threshold. This changes automatically once the threshold is exceeded.',
      sections: [
        {
          id: 'links',
          title: 'External links',
          body: [
            'This website links to other websites, such as client projects and code repositories. We checked them when we added the links, but we have no control over their content and are not responsible for it.',
          ],
        },
        {
          id: 'copyright',
          title: 'Copyright',
          body: [
            'Texts, graphics and code on this website belong to GF Snowball Effect unless stated otherwise. Screenshots of projects are shown with their owners’ permission. Ask us before reusing any of it.',
          ],
        },
      ],
    },
    privacy: {
      intro:
        'This page explains which personal data we process when you visit this website, send us a project request or write to us, who processes it on our behalf, and how you can use your rights under the Swiss Federal Act on Data Protection (revDSG) and, where it applies, the EU General Data Protection Regulation (GDPR).',
      sections: [
        {
          id: 'controller',
          title: 'Who is responsible',
          body: [
            'Gonzalez Fernandez Snowball Effect (sole proprietorship), owner Francisco Javier González Fernández, Josefstrasse 4, 8610 Uster, Switzerland, trading as GF Snowball Effect. Contact: {email}.',
          ],
        },
        {
          id: 'visits',
          title: 'Visiting this website',
          body: [
            'When you open a page, our hosting provider Vercel processes technical data that every browser sends: IP address, date and time, the page requested, referrer and browser type. We need it to deliver the site and to protect it against abuse (legitimate interest). Our project-request endpoint keeps your IP address in memory for at most 10 minutes to limit spam; it is never stored.',
            'We measure visits with Vercel Web Analytics. It sets no cookies, does not follow you across websites and only shows us aggregated numbers such as page views and countries. Visitors are counted with a hash that is reset every day.',
            'This website sets no cookies. Fonts are served from our own domain, and no ads or social media plugins are loaded. The only third-party service is the comment section on blog articles, described below.',
          ],
        },
        {
          id: 'request',
          title: 'Project requests',
          body: [
            'When you use the "Start your project" form we receive what you enter: the services you are interested in and project details, company name, size and country, timeline and budget range, your name and email address, and optionally your phone number, preferred language and contact channel, and a message.',
            'We use this data only to answer your request and prepare a proposal, based on your consent and on steps you asked for before a possible contract. The form is not saved in a database: it reaches us as an email, and you receive a confirmation email. While you fill in the form, your answers are kept in your browser (session storage) so you do not lose them on reload; they are deleted when you send the form or close the tab.',
            'We sort incoming requests automatically by fit, for example by budget and timeline, to decide which to answer first. This has no legal effect on you, and every request is read and answered by a person.',
          ],
        },
        {
          id: 'email',
          title: 'Email',
          body: [
            'When you write to {email}, your message and the data in it are received by our email provider and forwarded to our mailbox. We use them to reply and, if a project follows, to work with you.',
          ],
        },
        {
          id: 'comments',
          title: 'Blog comments',
          body: [
            'Reading the discussion under a blog article needs no account. To comment, reply or like, you sign in with Google, LinkedIn, GitHub or a one-time link sent to your email address. We then receive your email address, your name and, if the provider has one, your profile picture. Your name, picture, comments, likes and their dates are shown publicly; your email address never is.',
            'We use this data to run the discussion, prevent abuse (for example by limiting how often you can post) and moderate it, based on your consent when you sign in. While you are signed in, your session is kept in your browser (local storage), not in a cookie. Your profile picture is loaded from the sign-in provider.',
            'You can delete your comments at any time; they cannot be edited once posted. We delete your account and everything you posted on request, and accounts with no activity for 24 months. We may hide or delete comments that break the law or attack people.',
          ],
        },
        {
          id: 'processors',
          title: 'Service providers',
          body: [
            'These providers process data on our behalf under a data processing agreement:',
          ],
          list: [
            'Vercel Inc., USA: hosting and cookieless analytics, EU and USA.',
            'Resend (Plus Five Five, Inc.), USA: sending and receiving email, processed in the EU (Ireland).',
            'Supabase, Inc., USA: sign-in and storage of blog comments, processed in the EU (Frankfurt, Germany).',
            'Google LLC / Google Ireland Ltd.: our mailbox (Gmail), EU and USA.',
          ],
        },
        {
          id: 'transfers',
          title: 'Transfers abroad',
          body: [
            'Some of these providers are based in the USA. Transfers rely on the Swiss–US and EU–US Data Privacy Framework where the provider is certified, and otherwise on the standard contractual clauses approved by the European Commission and recognised by the Swiss Federal Data Protection and Information Commissioner (FDPIC).',
          ],
        },
        {
          id: 'retention',
          title: 'How long we keep data',
          body: [
            'We keep requests and correspondence as long as we need them to answer you and, if we work together, for the duration of the project. If no project follows, we delete them at the latest 24 months after our last contact. Contracts and invoices are kept for ten years, as Swiss accounting law requires (Art. 958f Code of Obligations).',
          ],
        },
        {
          id: 'rights',
          title: 'Your rights',
          body: [
            'You can ask at any time what data we hold about you, have it corrected or deleted, restrict or object to its processing, and receive it in a portable format. You can withdraw your consent at any time; this does not affect processing that happened before. Write to {email}; we reply within 30 days.',
            'If you think we have not handled your data correctly, you can complain to the FDPIC in Switzerland or, if you live in the EU, to the data protection authority in your country.',
          ],
        },
        {
          id: 'security',
          title: 'Security',
          body: [
            'All connections to this website are encrypted (HTTPS). Access to our accounts with these providers is limited to us.',
          ],
        },
        {
          id: 'changes',
          title: 'Changes',
          body: [
            'We update this page when our services or the law change. The date at the top shows the current version.',
          ],
        },
      ],
    },
  },

  de: {
    updatedLabel: 'Zuletzt aktualisiert am',
    imprint: {
      intro:
        'gf-snowball-effect.ch wird von der unten genannten Einzelfirma betrieben. Wir arbeiten von Uster (Kanton Zürich) aus für Kundinnen und Kunden in der Schweiz und im Ausland.',
      labels: {
        company: 'Firma',
        form: 'Rechtsform',
        owner: 'Inhaber',
        address: 'Geschäftsadresse',
        email: 'E-Mail',
        phone: 'Telefon',
      },
      form: 'Einzelfirma',
      country: 'Schweiz',
      vat: 'Nicht mehrwertsteuerpflichtig: Der Jahresumsatz liegt unter der Schwelle von CHF 100’000. Das ändert sich automatisch, sobald die Schwelle überschritten wird.',
      sections: [
        {
          id: 'links',
          title: 'Externe Links',
          body: [
            'Diese Website verlinkt auf andere Websites, etwa Kundenprojekte und Code-Repositories. Wir haben sie beim Verlinken geprüft, haben aber keinen Einfluss auf ihren Inhalt und übernehmen dafür keine Verantwortung.',
          ],
        },
        {
          id: 'copyright',
          title: 'Urheberrecht',
          body: [
            'Texte, Grafiken und Code auf dieser Website gehören GF Snowball Effect, sofern nicht anders angegeben. Screenshots von Projekten zeigen wir mit Erlaubnis ihrer Inhaber. Frag uns, bevor du etwas davon weiterverwendest.',
          ],
        },
      ],
    },
    privacy: {
      intro:
        'Diese Seite erklärt, welche Personendaten wir bearbeiten, wenn du diese Website besuchst, uns eine Projektanfrage sendest oder uns schreibst, wer sie in unserem Auftrag bearbeitet und wie du deine Rechte nach dem Schweizer Datenschutzgesetz (revDSG) und, wo anwendbar, der EU-Datenschutz-Grundverordnung (DSGVO) ausübst.',
      sections: [
        {
          id: 'controller',
          title: 'Verantwortlich',
          body: [
            'Gonzalez Fernandez Snowball Effect (Einzelfirma), Inhaber Francisco Javier González Fernández, Josefstrasse 4, 8610 Uster, Schweiz, Auftritt als GF Snowball Effect. Kontakt: {email}.',
          ],
        },
        {
          id: 'visits',
          title: 'Besuch dieser Website',
          body: [
            'Beim Aufruf einer Seite verarbeitet unser Hosting-Anbieter Vercel technische Daten, die jeder Browser sendet: IP-Adresse, Datum und Uhrzeit, aufgerufene Seite, Referrer und Browsertyp. Wir brauchen sie, um die Website auszuliefern und vor Missbrauch zu schützen (berechtigtes Interesse). Unser Endpunkt für Projektanfragen hält deine IP-Adresse höchstens 10 Minuten im Arbeitsspeicher, um Spam zu begrenzen; gespeichert wird sie nicht.',
            'Besuche messen wir mit Vercel Web Analytics. Es setzt keine Cookies, verfolgt dich nicht über andere Websites und zeigt uns nur zusammengefasste Zahlen wie Seitenaufrufe und Länder. Besucher werden über einen Hash gezählt, der täglich zurückgesetzt wird.',
            'Diese Website setzt keine Cookies. Schriften werden von unserer eigenen Domain geladen; es gibt keine Werbung und keine Social-Media-Plugins. Einziger Drittdienst ist der Kommentarbereich der Blogartikel, siehe unten.',
          ],
        },
        {
          id: 'request',
          title: 'Projektanfragen',
          body: [
            'Wenn du das Formular «Starte dein Projekt» nutzt, erhalten wir deine Eingaben: gewünschte Leistungen und Projektdetails, Firmenname, Grösse und Land, Zeitplan und Budgetrahmen, deinen Namen und deine E-Mail-Adresse sowie optional Telefonnummer, bevorzugte Sprache und Kontaktweg und eine Nachricht.',
            'Wir nutzen diese Daten nur, um deine Anfrage zu beantworten und ein Angebot zu erstellen, gestützt auf deine Einwilligung und auf vorvertragliche Schritte, um die du gebeten hast. Das Formular wird nicht in einer Datenbank gespeichert: Es erreicht uns als E-Mail, und du erhältst eine Bestätigung per E-Mail. Während du das Formular ausfüllst, bleiben deine Antworten in deinem Browser (Session Storage), damit sie beim Neuladen nicht verloren gehen; sie werden gelöscht, sobald du das Formular sendest oder den Tab schliesst.',
            'Eingehende Anfragen sortieren wir automatisch nach Passung, etwa nach Budget und Zeitplan, um zu entscheiden, welche wir zuerst beantworten. Das hat keine rechtliche Wirkung für dich, und jede Anfrage wird von einem Menschen gelesen und beantwortet.',
          ],
        },
        {
          id: 'email',
          title: 'E-Mail',
          body: [
            'Wenn du an {email} schreibst, empfängt unser E-Mail-Anbieter deine Nachricht samt den darin enthaltenen Daten und leitet sie an unser Postfach weiter. Wir nutzen sie, um dir zu antworten und, falls ein Projekt entsteht, für die Zusammenarbeit.',
          ],
        },
        {
          id: 'comments',
          title: 'Kommentare im Blog',
          body: [
            'Die Diskussion unter einem Blogartikel kannst du ohne Konto lesen. Zum Kommentieren, Antworten oder Liken meldest du dich mit Google, LinkedIn, GitHub oder einem Einmal-Link an deine E-Mail-Adresse an. Wir erhalten dann deine E-Mail-Adresse, deinen Namen und, falls vorhanden, dein Profilbild. Name, Bild, Kommentare, Likes und deren Datum sind öffentlich sichtbar, deine E-Mail-Adresse nie.',
            'Wir nutzen diese Daten, um die Diskussion zu betreiben, Missbrauch zu verhindern (etwa indem wir begrenzen, wie oft du posten kannst) und sie zu moderieren, gestützt auf deine Einwilligung bei der Anmeldung. Solange du angemeldet bist, wird deine Sitzung in deinem Browser (Local Storage) gespeichert, nicht in einem Cookie. Dein Profilbild wird vom Anmeldedienst geladen.',
            'Du kannst deine Kommentare jederzeit löschen; bearbeiten lassen sie sich nach dem Veröffentlichen nicht. Auf Wunsch löschen wir dein Konto und alles, was du gepostet hast, ebenso Konten ohne Aktivität während 24 Monaten. Kommentare, die gegen das Gesetz verstossen oder Personen angreifen, können wir ausblenden oder löschen.',
          ],
        },
        {
          id: 'processors',
          title: 'Dienstleister',
          body: ['Diese Anbieter bearbeiten Daten in unserem Auftrag auf Basis eines Auftragsverarbeitungsvertrags:'],
          list: [
            'Vercel Inc., USA: Hosting und cookieloses Analytics, EU und USA.',
            'Resend (Plus Five Five, Inc.), USA: Versand und Empfang von E-Mails, verarbeitet in der EU (Irland).',
            'Supabase, Inc., USA: Anmeldung und Speicherung der Blogkommentare, verarbeitet in der EU (Frankfurt, Deutschland).',
            'Google LLC / Google Ireland Ltd.: unser Postfach (Gmail), EU und USA.',
          ],
        },
        {
          id: 'transfers',
          title: 'Bekanntgabe ins Ausland',
          body: [
            'Einige dieser Anbieter haben ihren Sitz in den USA. Die Übermittlung stützt sich auf das Swiss–US bzw. EU–US Data Privacy Framework, sofern der Anbieter zertifiziert ist, sonst auf die von der EU-Kommission genehmigten und vom Eidgenössischen Datenschutz- und Öffentlichkeitsbeauftragten (EDÖB) anerkannten Standardvertragsklauseln.',
          ],
        },
        {
          id: 'retention',
          title: 'Aufbewahrung',
          body: [
            'Anfragen und Korrespondenz bewahren wir so lange auf, wie wir sie zur Beantwortung brauchen, und bei einer Zusammenarbeit für die Dauer des Projekts. Kommt kein Projekt zustande, löschen wir sie spätestens 24 Monate nach dem letzten Kontakt. Verträge und Rechnungen bewahren wir zehn Jahre auf, wie es das Schweizer Buchführungsrecht verlangt (Art. 958f OR).',
          ],
        },
        {
          id: 'rights',
          title: 'Deine Rechte',
          body: [
            'Du kannst jederzeit Auskunft über deine Daten verlangen, sie berichtigen oder löschen lassen, ihre Bearbeitung einschränken oder ihr widersprechen und sie in einem übertragbaren Format erhalten. Eine Einwilligung kannst du jederzeit widerrufen; das berührt die bis dahin erfolgte Bearbeitung nicht. Schreib an {email}; wir antworten innerhalb von 30 Tagen.',
            'Wenn du findest, dass wir deine Daten nicht korrekt bearbeitet haben, kannst du dich beim EDÖB beschweren oder, wenn du in der EU wohnst, bei der Datenschutzbehörde deines Landes.',
          ],
        },
        {
          id: 'security',
          title: 'Sicherheit',
          body: [
            'Alle Verbindungen zu dieser Website sind verschlüsselt (HTTPS). Zugang zu unseren Konten bei diesen Anbietern haben nur wir.',
          ],
        },
        {
          id: 'changes',
          title: 'Änderungen',
          body: [
            'Wir passen diese Seite an, wenn sich unsere Leistungen oder das Recht ändern. Das Datum oben zeigt die aktuelle Fassung.',
          ],
        },
      ],
    },
  },

  es: {
    updatedLabel: 'Última actualización:',
    imprint: {
      intro:
        'gf-snowball-effect.ch está operado por la empresa individual que se indica a continuación. Trabajamos desde Uster (cantón de Zúrich) para clientes en Suiza y en el extranjero.',
      labels: {
        company: 'Empresa',
        form: 'Forma jurídica',
        owner: 'Titular',
        address: 'Dirección registrada',
        email: 'Correo electrónico',
        phone: 'Teléfono',
      },
      form: 'Einzelfirma (empresa individual)',
      country: 'Suiza',
      vat: 'No sujeto al IVA suizo: la facturación anual está por debajo del umbral de CHF 100 000. Esto cambia automáticamente una vez superado el umbral.',
      sections: [
        {
          id: 'links',
          title: 'Enlaces externos',
          body: [
            'Este sitio enlaza a otras webs, como proyectos de clientes y repositorios de código. Las revisamos al añadir los enlaces, pero no controlamos su contenido ni somos responsables de él.',
          ],
        },
        {
          id: 'copyright',
          title: 'Derechos de autor',
          body: [
            'Los textos, gráficos y código de este sitio pertenecen a GF Snowball Effect salvo que se indique lo contrario. Las capturas de proyectos se muestran con permiso de sus propietarios. Pregúntanos antes de reutilizar cualquier parte.',
          ],
        },
      ],
    },
    privacy: {
      intro:
        'Esta página explica qué datos personales tratamos cuando visitas este sitio, nos envías una solicitud de proyecto o nos escribes, quién los trata en nuestro nombre y cómo puedes ejercer tus derechos según la Ley Federal suiza de Protección de Datos (revDSG) y, cuando se aplique, el Reglamento General de Protección de Datos de la UE (RGPD).',
      sections: [
        {
          id: 'controller',
          title: 'Responsable',
          body: [
            'Gonzalez Fernandez Snowball Effect (empresa individual), titular Francisco Javier González Fernández, Josefstrasse 4, 8610 Uster, Suiza, con el nombre comercial GF Snowball Effect. Contacto: {email}.',
          ],
        },
        {
          id: 'visits',
          title: 'Visitas a este sitio',
          body: [
            'Al abrir una página, nuestro proveedor de alojamiento Vercel trata los datos técnicos que envía cualquier navegador: dirección IP, fecha y hora, página solicitada, página de origen y tipo de navegador. Los necesitamos para servir el sitio y protegerlo frente a abusos (interés legítimo). Nuestro punto de entrada de solicitudes guarda tu dirección IP en memoria como máximo 10 minutos para limitar el spam; nunca se almacena.',
            'Medimos las visitas con Vercel Web Analytics. No usa cookies, no te sigue por otras webs y solo nos muestra cifras agregadas, como páginas vistas y países. Los visitantes se cuentan con un hash que se reinicia cada día.',
            'Este sitio no usa cookies. Las fuentes se sirven desde nuestro propio dominio y no se cargan anuncios ni plugins de redes sociales. El único servicio de terceros es la sección de comentarios de los artículos del blog, descrita más abajo.',
          ],
        },
        {
          id: 'request',
          title: 'Solicitudes de proyecto',
          body: [
            'Cuando usas el formulario «Empieza tu proyecto» recibimos lo que introduces: los servicios que te interesan y los detalles del proyecto, nombre, tamaño y país de la empresa, plazo y rango de presupuesto, tu nombre y correo electrónico y, de forma opcional, tu teléfono, idioma y canal de contacto preferidos y un mensaje.',
            'Usamos estos datos solo para responder a tu solicitud y preparar una propuesta, con base en tu consentimiento y en las medidas precontractuales que nos pides. El formulario no se guarda en ninguna base de datos: nos llega como correo electrónico y tú recibes un correo de confirmación. Mientras lo rellenas, tus respuestas se guardan en tu navegador (session storage) para que no se pierdan al recargar; se borran al enviar el formulario o cerrar la pestaña.',
            'Ordenamos las solicitudes de forma automática según su encaje, por ejemplo por presupuesto y plazo, para decidir cuáles responder primero. Esto no tiene ningún efecto jurídico para ti, y cada solicitud la lee y la responde una persona.',
          ],
        },
        {
          id: 'email',
          title: 'Correo electrónico',
          body: [
            'Cuando escribes a {email}, nuestro proveedor de correo recibe tu mensaje y los datos que contiene y lo reenvía a nuestro buzón. Los usamos para responderte y, si surge un proyecto, para trabajar contigo.',
          ],
        },
        {
          id: 'comments',
          title: 'Comentarios del blog',
          body: [
            'Leer el debate bajo un artículo del blog no requiere cuenta. Para comentar, responder o dar me gusta, inicias sesión con Google, LinkedIn, GitHub o un enlace de un solo uso enviado a tu correo. Entonces recibimos tu correo electrónico, tu nombre y, si el proveedor la tiene, tu foto de perfil. Tu nombre, tu foto, tus comentarios, tus me gusta y sus fechas se muestran públicamente; tu correo, nunca.',
            'Usamos estos datos para gestionar el debate, evitar abusos (por ejemplo, limitando cuántas veces puedes publicar) y moderarlo, con base en tu consentimiento al iniciar sesión. Mientras tienes la sesión iniciada, se guarda en tu navegador (almacenamiento local), no en una cookie. Tu foto de perfil se carga desde el proveedor de inicio de sesión.',
            'Puedes eliminar tus comentarios cuando quieras; una vez publicados no se pueden editar. Eliminamos tu cuenta y todo lo que hayas publicado si lo pides, y también las cuentas sin actividad durante 24 meses. Podemos ocultar o eliminar comentarios que incumplan la ley o ataquen a personas.',
          ],
        },
        {
          id: 'processors',
          title: 'Proveedores de servicios',
          body: ['Estos proveedores tratan datos en nuestro nombre con un contrato de encargo de tratamiento:'],
          list: [
            'Vercel Inc., EE. UU.: alojamiento y analítica sin cookies, UE y EE. UU.',
            'Resend (Plus Five Five, Inc.), EE. UU.: envío y recepción de correo, tratado en la UE (Irlanda).',
            'Supabase, Inc., EE. UU.: inicio de sesión y almacenamiento de los comentarios del blog, tratado en la UE (Fráncfort, Alemania).',
            'Google LLC / Google Ireland Ltd.: nuestro buzón (Gmail), UE y EE. UU.',
          ],
        },
        {
          id: 'transfers',
          title: 'Transferencias internacionales',
          body: [
            'Algunos de estos proveedores tienen su sede en EE. UU. Las transferencias se basan en el Data Privacy Framework Suiza–EE. UU. y UE–EE. UU. cuando el proveedor está certificado y, en caso contrario, en las cláusulas contractuales tipo aprobadas por la Comisión Europea y reconocidas por el Comisionado Federal suizo de Protección de Datos e Información (FDPIC/EDÖB).',
          ],
        },
        {
          id: 'retention',
          title: 'Conservación',
          body: [
            'Conservamos las solicitudes y la correspondencia mientras las necesitemos para responderte y, si trabajamos juntos, durante el proyecto. Si no surge ningún proyecto, las borramos como máximo 24 meses después del último contacto. Los contratos y facturas se conservan diez años, como exige la normativa contable suiza (art. 958f del Código de Obligaciones).',
          ],
        },
        {
          id: 'rights',
          title: 'Tus derechos',
          body: [
            'Puedes pedirnos en cualquier momento qué datos tenemos sobre ti, rectificarlos o borrarlos, limitar su tratamiento u oponerte a él y recibirlos en un formato portable. Puedes retirar tu consentimiento cuando quieras; esto no afecta al tratamiento anterior. Escribe a {email}; respondemos en un plazo de 30 días.',
            'Si crees que no hemos tratado tus datos correctamente, puedes presentar una reclamación ante el FDPIC/EDÖB en Suiza o, si vives en la UE, ante la autoridad de protección de datos de tu país (en España, la AEPD).',
          ],
        },
        {
          id: 'security',
          title: 'Seguridad',
          body: [
            'Todas las conexiones con este sitio están cifradas (HTTPS). Solo nosotros tenemos acceso a nuestras cuentas en estos proveedores.',
          ],
        },
        {
          id: 'changes',
          title: 'Cambios',
          body: [
            'Actualizamos esta página cuando cambian nuestros servicios o la ley. La fecha de arriba indica la versión vigente.',
          ],
        },
      ],
    },
  },
};
