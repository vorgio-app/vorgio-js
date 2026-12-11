export type Locale = 'de' | 'en';

export interface Strings {
  idleButton: string;
  pending: string;
  successTitle: string;
  successBody: (email?: string) => string;
  errorTitle: string;
  errorRetry: string;
  errors: {
    notFound: string;
    conflict: string;
    subscriptionExists: string;
    expired: string;
    network: string;
    generic: string;
  };
}

const de: Strings = {
  idleButton: 'Bestellung abschließen',
  pending: 'Rechnung wird gesendet…',
  successTitle: 'Rechnung versendet',
  successBody: (email) =>
    email ? `Wir haben die Rechnung an ${email} geschickt.` : 'Wir haben die Rechnung versendet.',
  errorTitle: 'Bestellung konnte nicht abgeschlossen werden',
  errorRetry: 'Bitte versuchen Sie es erneut.',
  errors: {
    notFound: 'Diese Bestellung wurde nicht gefunden.',
    conflict: 'Diese Bestellung wurde bereits abgeschlossen.',
    subscriptionExists:
      'Sie haben bereits ein laufendes Abonnement. Ein neues kann erst abgeschlossen werden, wenn dieses beendet ist.',
    expired: 'Der Bezahllink ist abgelaufen. Bitte fordern Sie einen neuen an.',
    network: 'Netzwerkfehler. Bitte prüfen Sie Ihre Verbindung.',
    generic: 'Ein unerwarteter Fehler ist aufgetreten.',
  },
};

const en: Strings = {
  idleButton: 'Complete order',
  pending: 'Sending invoice…',
  successTitle: 'Invoice on its way',
  successBody: (email) =>
    email ? `We've emailed the invoice to ${email}.` : "We've sent the invoice.",
  errorTitle: "Couldn't complete the order",
  errorRetry: 'Please try again.',
  errors: {
    notFound: 'This checkout could not be found.',
    conflict: 'This checkout has already been completed.',
    subscriptionExists:
      'You already have a running subscription. A new one can only be started once it has ended.',
    expired: 'This checkout link has expired. Please request a new one.',
    network: 'Network error. Please check your connection.',
    generic: 'An unexpected error occurred.',
  },
};

const tables: Record<Locale, Strings> = { de, en };

export function stringsFor(locale: Locale | undefined): Strings {
  return tables[locale ?? 'de'] ?? de;
}
