// The time zone of the pages that show times (first: the forex calendar).
// It is the browser's until the user chooses one, which is remembered.

export const TIME_ZONE_KEY = 'time-zone';

export function browserTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

function isTimeZone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone });
    return true;
  } catch {
    return false;
  }
}

/** The time zone chosen by the user (`chosen: true`), else the browser's. */
export function loadTimeZone(storage: Storage = localStorage): { timeZone: string; chosen: boolean } {
  const saved = storage.getItem(TIME_ZONE_KEY);
  return saved && isTimeZone(saved) ? { timeZone: saved, chosen: true } : { timeZone: browserTimeZone(), chosen: false };
}

/** Remembers a time zone; the browser's own forgets the choice, to follow the browser again. */
export function saveTimeZone(timeZone: string, storage: Storage = localStorage) {
  if (timeZone === browserTimeZone()) storage.removeItem(TIME_ZONE_KEY);
  else storage.setItem(TIME_ZONE_KEY, timeZone);
}

/** Every time zone the browser knows, UTC included. */
export function timeZones(): string[] {
  const zones = Intl.supportedValuesOf('timeZone');
  return zones.includes('UTC') ? zones : [...zones, 'UTC'];
}

/** "America/Sao_Paulo (GMT-3)": the zone with its offset at `at`. */
export function timeZoneLabel(timeZone: string, at: Date = new Date()): string {
  const offset = new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'shortOffset' })
    .formatToParts(at)
    .find((part) => part.type === 'timeZoneName')?.value;
  return offset ? `${timeZone} (${offset})` : timeZone;
}

// Time zone ids are written without accents; the cities that have them.
const ACCENTED: Record<string, string> = {
  Araguaina: 'Araguaína',
  Asuncion: 'Asunción',
  Belem: 'Belém',
  Bogota: 'Bogotá',
  Cancun: 'Cancún',
  Ciudad_Juarez: 'Ciudad Juárez',
  Cuiaba: 'Cuiabá',
  Curacao: 'Curaçao',
  Maceio: 'Maceió',
  Merida: 'Mérida',
  Reunion: 'Réunion',
  Santarem: 'Santarém',
  Sao_Paulo: 'São Paulo',
};

/** "São Paulo" for America/Sao_Paulo: the last part of the id, as written. */
export function cityName(timeZone: string): string {
  const last = timeZone.split('/').pop() ?? timeZone;
  return ACCENTED[last] ?? last.replaceAll('_', ' ');
}

/** The day of `date` in `timeZone`, as YYYY-MM-DD. */
export function dayKey(date: string | Date, timeZone: string): string {
  // en-CA formats dates as YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(
    new Date(date),
  );
}

/** The time of `date` in `timeZone`, e.g. 20:50 or 08:50 PM. */
export function formatTime(date: string | Date, timeZone: string, locale: string): string {
  return new Date(date).toLocaleTimeString(locale, { timeZone, hour: '2-digit', minute: '2-digit' });
}
