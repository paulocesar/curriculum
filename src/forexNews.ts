// Economic calendar shown under the forex calculator. The data is the Forex
// Factory weekly calendar, copied every two hours by a GitHub Action
// (.github/workflows/forex-calendar.yml) to the `data` branch of this repo,
// as the feed itself cannot be read from a browser (no CORS) and is rate
// limited. raw.githubusercontent.com allows cross-origin reads. In
// development the Vite dev server serves its own copy (vite/forexCalendar.ts).

import { dayKey } from './timeZone.ts';

/**
 * Where the calendar is read: the copy on the data branch, or in development
 * (`npm run dev`) the one served by the dev server (vite/forexCalendar.ts), so
 * it works before the GitHub Action has run.
 */
export function newsUrl(dev: boolean): string {
  return dev ? '/forex-calendar.json' : 'https://raw.githubusercontent.com/paulocesar/curriculum/data/forex-calendar.json';
}

export const NEWS_URL = newsUrl(import.meta.env.DEV);
export const NEWS_SOURCE_URL = 'https://www.forexfactory.com/calendar';
export const FOREX_NEWS_KEY = 'forex-news';

export const IMPACTS = ['High', 'Medium', 'Low', 'Holiday'] as const;
export type Impact = (typeof IMPACTS)[number];

export interface NewsEvent {
  title: string;
  country: string;
  // ISO 8601 with an offset, e.g. 2026-12-27T18:50:00-05:00.
  date: string;
  impact: Impact;
  forecast: string;
  previous: string;
}

function isEvent(value: unknown): value is NewsEvent {
  if (!value || typeof value !== 'object') return false;
  const e = value as Record<string, unknown>;
  return (
    typeof e.title === 'string' &&
    typeof e.country === 'string' &&
    typeof e.date === 'string' &&
    !Number.isNaN(Date.parse(e.date)) &&
    IMPACTS.includes(e.impact as Impact) &&
    typeof e.forecast === 'string' &&
    typeof e.previous === 'string'
  );
}

/** The well-formed events of the feed; throws if it is not a list. */
export function parseEvents(json: unknown): NewsEvent[] {
  if (!Array.isArray(json)) throw new Error('The forex calendar is not a list');
  return json.filter(isEvent).map(({ title, country, date, impact, forecast, previous }) => ({
    title,
    country,
    date,
    impact,
    forecast,
    previous,
  }));
}

/**
 * The calendar is not on the data branch yet (HTTP 404): the GitHub Action has
 * not run since the branch was created. Not an outage: it comes within two hours.
 */
export class NewsNotPublishedError extends Error {
  constructor() {
    super('The forex calendar is not published yet');
    this.name = 'NewsNotPublishedError';
  }
}

/** How long the page waits before it asks again for a calendar not yet published. */
export const NEWS_RETRY_MS = 5 * 60_000;

type FetchLike = (url: string, init?: RequestInit) => Promise<Response>;

/**
 * Fetches the calendar on every visit. The last good copy is kept in
 * `storage` and returned with `stale: true` when it cannot be fetched.
 * Without one, throws `NewsNotPublishedError` if the calendar is not
 * published yet, or the error of the fetch.
 */
export async function loadNews({
  fetchImpl = fetch,
  storage = localStorage,
}: { fetchImpl?: FetchLike; storage?: Storage } = {}): Promise<{ events: NewsEvent[]; stale: boolean }> {
  try {
    const response = await fetchImpl(NEWS_URL, { cache: 'no-store' });
    if (response.status === 404) throw new NewsNotPublishedError();
    if (!response.ok) throw new Error(`GET ${NEWS_URL} failed with HTTP ${response.status}`);
    const events = parseEvents(await response.json());
    try {
      storage.setItem(FOREX_NEWS_KEY, JSON.stringify(events));
    } catch {
      // Storage full or blocked: the page still works without the fallback.
    }
    return { events, stale: false };
  } catch (error) {
    try {
      const saved = parseEvents(JSON.parse(storage.getItem(FOREX_NEWS_KEY) ?? 'null'));
      return { events: saved, stale: true };
    } catch {
      throw error;
    }
  }
}

/** The events by day of `timeZone`, days and events in time order. */
export function groupByDay(events: NewsEvent[], timeZone: string): { day: string; events: NewsEvent[] }[] {
  const days = new Map<string, NewsEvent[]>();
  for (const e of [...events].sort((a, b) => Date.parse(a.date) - Date.parse(b.date))) {
    const day = dayKey(e.date, timeZone);
    days.set(day, [...(days.get(day) ?? []), e]);
  }
  return [...days].sort(([a], [b]) => a.localeCompare(b)).map(([day, dayEvents]) => ({ day, events: dayEvents }));
}

/** The first event after `now` with a time of its own (holidays last all day). */
export function nextEvent(events: NewsEvent[], now: Date): NewsEvent | undefined {
  return [...events]
    .sort((a, b) => Date.parse(a.date) - Date.parse(b.date))
    .find((e) => e.impact !== 'Holiday' && Date.parse(e.date) > now.getTime());
}

export function pairCurrencies(pair: string): [string, string] {
  return [pair.slice(0, 3), pair.slice(3)];
}
