// Position size calculator logic, without React. Exchange rates are the ECB
// reference rates served by Frankfurter: published once per business day, so
// they lag the market a little, which barely changes a position size.

// Currencies of the pairs, in market order: in a pair, the one listed first is
// the base (EURUSD, GBPJPY, AUDCAD...).
const PAIR_CURRENCIES = ['EUR', 'GBP', 'AUD', 'NZD', 'USD', 'CAD', 'CHF', 'JPY'] as const;

const MAJORS = ['EURUSD', 'GBPUSD', 'USDJPY', 'USDCHF', 'AUDUSD', 'USDCAD', 'NZDUSD'];

/** The 7 majors, then the 21 crosses. */
export const PAIRS: string[] = [
  ...MAJORS,
  ...PAIR_CURRENCIES.flatMap((base, i) => PAIR_CURRENCIES.slice(i + 1).map((quote) => base + quote)).filter(
    (pair) => !MAJORS.includes(pair),
  ),
];

export const ACCOUNT_CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'CHF', 'AUD', 'CAD', 'NZD', 'BRL'];

export const RATES_URL = `https://api.frankfurter.dev/v2/rates?base=EUR&providers=ECB&quotes=${[
  ...new Set([...PAIR_CURRENCIES, ...ACCOUNT_CURRENCIES]),
]
  .filter((c) => c !== 'EUR')
  .join(',')}`;

export const FOREX_RATES_KEY = 'forex-rates';
const TEMPLATES_KEY = 'forex-templates';

const UNITS_PER_LOT = 100_000;

export type LotUnit = 'lots' | 'units';

/** The form as typed: numbers are kept as text until calculated. */
export interface ForexForm {
  pair: string;
  accountCurrency: string;
  accountSize: string;
  riskPercent: string;
  stopLossPips: string;
  lotSize: string;
  lotUnit: LotUnit;
}

export const DEFAULT_FORM: ForexForm = {
  pair: 'EURUSD',
  accountCurrency: 'USD',
  accountSize: '',
  riskPercent: '',
  stopLossPips: '',
  lotSize: '1',
  lotUnit: 'lots',
};

/** Units of each currency per 1 EUR (EUR itself is 1). */
export type Rates = Record<string, number>;

export interface Position {
  amountAtRisk: number;
  units: number;
  lots: number;
  miniLots: number;
  microLots: number;
}

export function pipSize(pair: string): number {
  return pair.endsWith('JPY') ? 0.01 : 0.0001;
}

export function convert(amount: number, from: string, to: string, rates: Rates): number {
  return (amount / rates[from]) * rates[to];
}

function positive(text: string): number | null {
  const value = Number(text.trim().replace(',', '.'));
  return text.trim() !== '' && Number.isFinite(value) && value > 0 ? value : null;
}

/**
 * Units to trade so that hitting the stop loses `riskPercent` of the account:
 * units = amount at risk / (stop in pips × pip value of one unit, in the
 * account currency). Null while a value is missing or invalid.
 */
export function calculatePosition(form: ForexForm, rates: Rates): Position | null {
  const accountSize = positive(form.accountSize);
  const riskPercent = positive(form.riskPercent);
  const stopLossPips = positive(form.stopLossPips);
  const lotSize = positive(form.lotSize);
  const quote = form.pair.slice(3);
  if (!accountSize || !riskPercent || !stopLossPips || !lotSize) return null;
  if (!rates[quote] || !rates[form.accountCurrency]) return null;

  const amountAtRisk = (accountSize * riskPercent) / 100;
  const pipValuePerUnit = convert(pipSize(form.pair), quote, form.accountCurrency, rates);
  const units = amountAtRisk / (stopLossPips * pipValuePerUnit);
  const lots = units / (form.lotUnit === 'lots' ? lotSize * UNITS_PER_LOT : lotSize);
  return { amountAtRisk, units, lots, miniLots: lots * 10, microLots: lots * 100 };
}

type FetchLike = (url: string) => Promise<Response>;

interface SavedRates {
  date: string;
  rates: Rates;
}

function readSavedRates(storage: Storage): SavedRates | null {
  try {
    const saved = JSON.parse(storage.getItem(FOREX_RATES_KEY) ?? 'null') as SavedRates | null;
    return saved && typeof saved.date === 'string' && saved.rates ? saved : null;
  } catch {
    return null;
  }
}

/**
 * Fetches the latest ECB rates. The last good copy is kept in `storage` and
 * returned with `stale: true` when Frankfurter cannot be reached.
 */
export async function loadRates({
  fetchImpl = fetch,
  storage = localStorage,
}: { fetchImpl?: FetchLike; storage?: Storage } = {}): Promise<SavedRates & { stale: boolean }> {
  try {
    const response = await fetchImpl(RATES_URL);
    if (!response.ok) throw new Error(`GET ${RATES_URL} failed with HTTP ${response.status}`);
    const rows = (await response.json()) as { date: string; quote: string; rate: number }[];
    const saved: SavedRates = {
      // Each currency carries its own date; the newest one dates the set.
      date: rows.reduce((latest, row) => (row.date > latest ? row.date : latest), ''),
      rates: { EUR: 1, ...Object.fromEntries(rows.map((row) => [row.quote, row.rate])) },
    };
    try {
      storage.setItem(FOREX_RATES_KEY, JSON.stringify(saved));
    } catch {
      // Storage full or blocked: the page still works without the fallback.
    }
    return { ...saved, stale: false };
  } catch (error) {
    const saved = readSavedRates(storage);
    if (saved) return { ...saved, stale: true };
    throw error;
  }
}

/** What a template saves: every field but the stop loss, typed per trade. */
export type TemplateValues = Omit<ForexForm, 'stopLossPips'>;

export function templateValues(form: ForexForm | TemplateValues): TemplateValues {
  const { pair, accountCurrency, accountSize, riskPercent, lotSize, lotUnit } = form;
  return { pair, accountCurrency, accountSize, riskPercent, lotSize, lotUnit };
}

/** The form with a template's values and the stop loss already typed. */
export function applyTemplate(form: ForexForm, values: TemplateValues): ForexForm {
  return { ...templateValues(values), stopLossPips: form.stopLossPips };
}

/** Saved templates by name, sorted by name (a stop loss saved by older versions is dropped). */
export function loadTemplates(storage: Storage = localStorage): Record<string, TemplateValues> {
  try {
    const saved = JSON.parse(storage.getItem(TEMPLATES_KEY) ?? '{}') as Record<string, TemplateValues>;
    return Object.fromEntries(
      Object.entries(saved)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([name, values]) => [name, templateValues(values)]),
    );
  } catch {
    return {};
  }
}

export function saveTemplate(name: string, form: ForexForm | TemplateValues, storage: Storage = localStorage) {
  storage.setItem(TEMPLATES_KEY, JSON.stringify({ ...loadTemplates(storage), [name]: templateValues(form) }));
}

/** Deletes a template, and forgets it if it was the remembered one. */
export function deleteTemplate(name: string, storage: Storage = localStorage) {
  const templates = loadTemplates(storage);
  delete templates[name];
  storage.setItem(TEMPLATES_KEY, JSON.stringify(templates));
  if (storage.getItem(SELECTED_TEMPLATE_KEY) === name) rememberTemplate(null, storage);
}

/** Numbers compare by value ("1", "1.0" and "1,0" are equal); other text as is. */
function sameNumber(a: string, b: string): boolean {
  const x = Number(a.trim().replace(',', '.'));
  const y = Number(b.trim().replace(',', '.'));
  return a.trim() !== '' && b.trim() !== '' && Number.isFinite(x) && Number.isFinite(y) ? x === y : a.trim() === b.trim();
}

function sameValues(a: TemplateValues, b: TemplateValues): boolean {
  return (
    a.pair === b.pair &&
    a.accountCurrency === b.accountCurrency &&
    a.lotUnit === b.lotUnit &&
    sameNumber(a.accountSize, b.accountSize) &&
    sameNumber(a.riskPercent, b.riskPercent) &&
    sameNumber(a.lotSize, b.lotSize)
  );
}

/**
 * The template matching the form (stop loss aside): `current` while it still
 * matches, else the first match by name, else ''.
 */
export function matchTemplate(form: ForexForm, templates: Record<string, TemplateValues>, current: string): string {
  const values = templateValues(form);
  if (templates[current] && sameValues(templates[current], values)) return current;
  return Object.keys(templates).find((name) => sameValues(templates[name], values)) ?? '';
}

/** The next (1) or previous (-1) template, wrapping at the ends. */
export function stepTemplate(names: string[], current: string, direction: 1 | -1): string {
  if (names.length === 0) return '';
  const index = names.indexOf(current);
  if (index < 0) return direction === 1 ? names[0] : names[names.length - 1];
  return names[(index + direction + names.length) % names.length];
}

/**
 * A result as text to paste into a trading platform: decimal point, no
 * thousands separator, rounded like the value on screen (both use Intl).
 */
export function numberForCopy(value: number, decimals: number): string {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    useGrouping: false,
  });
}

const SELECTED_TEMPLATE_KEY = 'forex-selected-template';

/** Remembers the template last chosen or saved, or forgets it with null. */
export function rememberTemplate(name: string | null, storage: Storage = localStorage) {
  if (name === null) storage.removeItem(SELECTED_TEMPLATE_KEY);
  else storage.setItem(SELECTED_TEMPLATE_KEY, name);
}

/** The remembered template, or null; a name no longer saved is forgotten. */
export function loadSelectedTemplate(
  storage: Storage = localStorage,
): { name: string; values: TemplateValues } | null {
  const name = storage.getItem(SELECTED_TEMPLATE_KEY);
  if (name === null) return null;
  const values = loadTemplates(storage)[name];
  if (!values) {
    rememberTemplate(null, storage);
    return null;
  }
  return { name, values };
}
