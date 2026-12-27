import { describe, expect, it, vi } from 'vitest';
import {
  FOREX_NEWS_KEY,
  groupByDay,
  loadNews,
  NEWS_URL,
  NewsNotPublishedError,
  newsUrl,
  type NewsEvent,
  nextEvent,
  pairCurrencies,
  parseEvents,
} from './forexNews.ts';

const event = (values: Partial<NewsEvent>): NewsEvent => ({
  title: 'Retail Sales y/y',
  country: 'JPY',
  date: '2026-12-27T18:50:00-05:00',
  impact: 'Low',
  forecast: '2.7%',
  previous: '3.6%',
  ...values,
});

const feed = [
  event({ title: 'Bank Holiday', country: 'NZD', date: '2026-12-27T15:00:00-05:00', impact: 'Holiday' }),
  event({ title: 'BOJ Summary of Opinions', forecast: '', previous: '' }),
  event({ title: 'CB Consumer Confidence', country: 'USD', date: '2026-12-29T10:00:00-05:00', impact: 'High' }),
];

const ok = (body: unknown) => new Response(JSON.stringify(body));

describe('parseEvents', () => {
  it('keeps the well-formed events and drops the rest', () => {
    expect(parseEvents([...feed, { title: 'no date' }, null, event({ date: 'tomorrow' })])).toEqual(feed);
  });

  it('rejects anything but a list', () => {
    expect(() => parseEvents({ events: feed })).toThrow();
  });
});

describe('newsUrl', () => {
  it('reads the copy on the data branch in production', () => {
    expect(newsUrl(false)).toBe('https://raw.githubusercontent.com/paulocesar/curriculum/data/forex-calendar.json');
  });

  it('reads the dev server copy in development (vite/forexCalendar.ts)', () => {
    expect(newsUrl(true)).toBe('/forex-calendar.json');
  });
});

describe('loadNews', () => {
  it('fetches the calendar, without the browser cache, and saves it', async () => {
    const fetchImpl = vi.fn(async () => ok(feed));
    const result = await loadNews({ fetchImpl, storage: localStorage });
    expect(fetchImpl).toHaveBeenCalledWith(NEWS_URL, { cache: 'no-store' });
    expect(result).toEqual({ events: feed, stale: false });
    expect(JSON.parse(localStorage.getItem(FOREX_NEWS_KEY)!)).toEqual(feed);
  });

  it('falls back to the last saved calendar', async () => {
    localStorage.setItem(FOREX_NEWS_KEY, JSON.stringify(feed));
    const fetchImpl = vi.fn(async () => new Response('', { status: 404 }));
    expect(await loadNews({ fetchImpl, storage: localStorage })).toEqual({ events: feed, stale: true });
  });

  it('fails without a saved calendar', async () => {
    const fetchImpl = vi.fn(async () => {
      throw new TypeError('offline');
    });
    await expect(loadNews({ fetchImpl, storage: localStorage })).rejects.toThrow('offline');
  });

  it('tells when the calendar is not published yet (404, before the first run of the Action)', async () => {
    const fetchImpl = vi.fn(async () => new Response('', { status: 404 }));
    await expect(loadNews({ fetchImpl, storage: localStorage })).rejects.toBeInstanceOf(NewsNotPublishedError);
  });

  it('fails as usual on other HTTP errors', async () => {
    const fetchImpl = vi.fn(async () => new Response('', { status: 500 }));
    const error = await loadNews({ fetchImpl, storage: localStorage }).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(Error);
    expect(error).not.toBeInstanceOf(NewsNotPublishedError);
  });
});

describe('dates in a time zone', () => {
  it('groups the events by day of the time zone, in time order', () => {
    const late = event({ title: 'Late', date: '2026-12-27T22:00:00-05:00' });
    const early = event({ title: 'Early', date: '2026-12-27T08:00:00-05:00' });
    expect(groupByDay([late, early, feed[2]], 'America/Sao_Paulo')).toEqual([
      { day: '2026-12-27', events: [early] },
      { day: '2026-12-28', events: [late] },
      { day: '2026-12-29', events: [feed[2]] },
    ]);
  });

  it('finds the next event that has a time, holidays aside', () => {
    expect(nextEvent(feed, new Date('2026-12-27T19:00:00Z'))).toBe(feed[1]);
    expect(nextEvent(feed, new Date('2026-12-31T00:00:00Z'))).toBeUndefined();
  });
});

describe('pairCurrencies', () => {
  it('splits a pair in its two currencies', () => {
    expect(pairCurrencies('EURUSD')).toEqual(['EUR', 'USD']);
  });
});
