import type { Locale } from './config';

/**
 * Blog discussion (comments, replies, likes) UI copy.
 * No em/en dashes in visible copy; German uses "du" and Swiss spelling (ss, no ß).
 */

export const oauthProviders = ['google', 'linkedin_oidc', 'github'] as const;
export type OAuthProvider = (typeof oauthProviders)[number];

export type CommentsCopy = {
  title: string;
  count: (n: number) => string;
  lead: string;
  signInTitle: string;
  signInLead: string;
  providers: Record<OAuthProvider, string>;
  emailLabel: string;
  emailOnlyLabel: string;
  emailPlaceholder: string;
  emailSubmit: string;
  emailSent: (email: string) => string;
  or: string;
  consent: string;
  privacyLink: string;
  signedInAs: (name: string) => string;
  signOut: string;
  placeholder: string;
  replyPlaceholder: (name: string) => string;
  post: string;
  posting: string;
  reply: string;
  cancel: string;
  edit: string;
  save: string;
  delete: string;
  confirmDelete: string;
  edited: string;
  deleted: string;
  hiddenNote: string;
  hide: string;
  unhide: string;
  like: string;
  unlike: string;
  likes: (n: number) => string;
  signInToLike: string;
  signInToReply: string;
  empty: string;
  loading: string;
  loadError: string;
  retry: string;
  unavailable: string;
  errors: { rate_limited: string; too_long: string; generic: string; auth: string };
  chars: (left: number) => string;
  ago: { now: string; minutes: (n: number) => string; hours: (n: number) => string; days: (n: number) => string };
  writtenIn: string;
};

export const comments: Record<Locale, CommentsCopy> = {
  en: {
    title: 'Discussion',
    count: (n) => (n === 1 ? '1 comment' : `${n} comments`),
    lead: 'One thread for every language of this article. Be kind, argue with ideas, not people.',
    signInTitle: 'Sign in to join the debate',
    signInLead: 'Reading is open to everyone. To comment, reply or like, sign in. Only your name and picture are shown.',
    providers: { google: 'Continue with Google', linkedin_oidc: 'Continue with LinkedIn', github: 'Continue with GitHub' },
    emailLabel: 'Or get a sign-in link by email',
    emailOnlyLabel: 'Get a sign-in link by email',
    emailPlaceholder: 'you@company.ch',
    emailSubmit: 'Send link',
    emailSent: (email) => `Check ${email}: we sent you a sign-in link. It brings you back here.`,
    or: 'or',
    consent: 'By signing in you agree that we store your name, picture and comments as described in our',
    privacyLink: 'privacy policy',
    signedInAs: (name) => `Signed in as ${name}`,
    signOut: 'Sign out',
    placeholder: 'What do you think? Take a side or ask a question.',
    replyPlaceholder: (name) => `Reply to ${name}`,
    post: 'Post comment',
    posting: 'Posting…',
    reply: 'Reply',
    cancel: 'Cancel',
    edit: 'Edit',
    save: 'Save',
    delete: 'Delete',
    confirmDelete: 'Delete this comment?',
    edited: 'edited',
    deleted: 'This comment was deleted.',
    hiddenNote: 'Hidden by a moderator. Only you can see it.',
    hide: 'Hide',
    unhide: 'Show again',
    like: 'Like',
    unlike: 'Remove like',
    likes: (n) => (n === 1 ? '1 like' : `${n} likes`),
    signInToLike: 'Sign in to like',
    signInToReply: 'Sign in to reply',
    empty: 'No comments yet. Start the debate.',
    loading: 'Loading the discussion…',
    loadError: 'The discussion could not be loaded.',
    retry: 'Try again',
    unavailable: 'Comments are not available right now.',
    errors: {
      rate_limited: 'You are posting very fast. Please wait a few minutes.',
      too_long: 'Comments can be up to 2,000 characters.',
      generic: 'Something went wrong. Please try again.',
      auth: 'Sign-in failed. Please try again.',
    },
    chars: (left) => `${left} characters left`,
    ago: { now: 'just now', minutes: (n) => `${n} min ago`, hours: (n) => `${n} h ago`, days: (n) => `${n} d ago` },
    writtenIn: 'Written in',
  },
  de: {
    title: 'Diskussion',
    count: (n) => (n === 1 ? '1 Kommentar' : `${n} Kommentare`),
    lead: 'Ein Thread für alle Sprachen dieses Artikels. Bleib fair und streite über Ideen, nicht über Personen.',
    signInTitle: 'Melde dich an und diskutiere mit',
    signInLead: 'Lesen kann jede und jeder. Zum Kommentieren, Antworten oder Liken meldest du dich an. Angezeigt werden nur dein Name und dein Bild.',
    providers: { google: 'Weiter mit Google', linkedin_oidc: 'Weiter mit LinkedIn', github: 'Weiter mit GitHub' },
    emailLabel: 'Oder Anmeldelink per E-Mail erhalten',
    emailOnlyLabel: 'Anmeldelink per E-Mail erhalten',
    emailPlaceholder: 'du@firma.ch',
    emailSubmit: 'Link senden',
    emailSent: (email) => `Schau in dein Postfach ${email}: Wir haben dir einen Anmeldelink geschickt. Er bringt dich hierher zurück.`,
    or: 'oder',
    consent: 'Mit der Anmeldung bist du einverstanden, dass wir deinen Namen, dein Bild und deine Kommentare speichern, wie in unserer',
    privacyLink: 'Datenschutzerklärung',
    signedInAs: (name) => `Angemeldet als ${name}`,
    signOut: 'Abmelden',
    placeholder: 'Was denkst du? Bezieh Position oder stell eine Frage.',
    replyPlaceholder: (name) => `Antwort an ${name}`,
    post: 'Kommentar senden',
    posting: 'Wird gesendet…',
    reply: 'Antworten',
    cancel: 'Abbrechen',
    edit: 'Bearbeiten',
    save: 'Speichern',
    delete: 'Löschen',
    confirmDelete: 'Diesen Kommentar löschen?',
    edited: 'bearbeitet',
    deleted: 'Dieser Kommentar wurde gelöscht.',
    hiddenNote: 'Von der Moderation ausgeblendet. Nur du siehst ihn.',
    hide: 'Ausblenden',
    unhide: 'Wieder zeigen',
    like: 'Gefällt mir',
    unlike: 'Gefällt mir entfernen',
    likes: (n) => (n === 1 ? '1 Like' : `${n} Likes`),
    signInToLike: 'Zum Liken anmelden',
    signInToReply: 'Zum Antworten anmelden',
    empty: 'Noch keine Kommentare. Eröffne die Debatte.',
    loading: 'Diskussion wird geladen…',
    loadError: 'Die Diskussion konnte nicht geladen werden.',
    retry: 'Erneut versuchen',
    unavailable: 'Kommentare sind gerade nicht verfügbar.',
    errors: {
      rate_limited: 'Du schreibst sehr schnell. Bitte warte ein paar Minuten.',
      too_long: 'Kommentare dürfen höchstens 2000 Zeichen lang sein.',
      generic: 'Etwas ist schiefgelaufen. Bitte versuch es nochmals.',
      auth: 'Anmeldung fehlgeschlagen. Bitte versuch es nochmals.',
    },
    chars: (left) => `Noch ${left} Zeichen`,
    ago: { now: 'gerade eben', minutes: (n) => `vor ${n} Min.`, hours: (n) => `vor ${n} Std.`, days: (n) => `vor ${n} T.` },
    writtenIn: 'Geschrieben auf',
  },
  es: {
    title: 'Debate',
    count: (n) => (n === 1 ? '1 comentario' : `${n} comentarios`),
    lead: 'Un solo hilo para todos los idiomas de este artículo. Sé amable y discute ideas, no personas.',
    signInTitle: 'Inicia sesión para entrar en el debate',
    signInLead: 'Leer es libre. Para comentar, responder o dar me gusta, inicia sesión. Solo se muestran tu nombre y tu foto.',
    providers: { google: 'Continuar con Google', linkedin_oidc: 'Continuar con LinkedIn', github: 'Continuar con GitHub' },
    emailLabel: 'O recibe un enlace de acceso por correo',
    emailOnlyLabel: 'Recibe un enlace de acceso por correo',
    emailPlaceholder: 'tu@empresa.com',
    emailSubmit: 'Enviar enlace',
    emailSent: (email) => `Revisa ${email}: te hemos enviado un enlace de acceso. Te traerá de vuelta aquí.`,
    or: 'o',
    consent: 'Al iniciar sesión aceptas que guardemos tu nombre, tu foto y tus comentarios como se explica en nuestra',
    privacyLink: 'política de privacidad',
    signedInAs: (name) => `Sesión iniciada como ${name}`,
    signOut: 'Cerrar sesión',
    placeholder: '¿Qué opinas? Toma partido o haz una pregunta.',
    replyPlaceholder: (name) => `Responder a ${name}`,
    post: 'Publicar comentario',
    posting: 'Publicando…',
    reply: 'Responder',
    cancel: 'Cancelar',
    edit: 'Editar',
    save: 'Guardar',
    delete: 'Eliminar',
    confirmDelete: '¿Eliminar este comentario?',
    edited: 'editado',
    deleted: 'Este comentario se ha eliminado.',
    hiddenNote: 'Ocultado por moderación. Solo tú lo ves.',
    hide: 'Ocultar',
    unhide: 'Volver a mostrar',
    like: 'Me gusta',
    unlike: 'Quitar me gusta',
    likes: (n) => (n === 1 ? '1 me gusta' : `${n} me gusta`),
    signInToLike: 'Inicia sesión para dar me gusta',
    signInToReply: 'Inicia sesión para responder',
    empty: 'Aún no hay comentarios. Abre el debate.',
    loading: 'Cargando el debate…',
    loadError: 'No se ha podido cargar el debate.',
    retry: 'Reintentar',
    unavailable: 'Los comentarios no están disponibles ahora mismo.',
    errors: {
      rate_limited: 'Estás publicando muy rápido. Espera unos minutos.',
      too_long: 'Los comentarios pueden tener hasta 2000 caracteres.',
      generic: 'Algo ha fallado. Inténtalo de nuevo.',
      auth: 'No se ha podido iniciar sesión. Inténtalo de nuevo.',
    },
    chars: (left) => `Quedan ${left} caracteres`,
    ago: { now: 'ahora', minutes: (n) => `hace ${n} min`, hours: (n) => `hace ${n} h`, days: (n) => `hace ${n} d` },
    writtenIn: 'Escrito en',
  },
};
