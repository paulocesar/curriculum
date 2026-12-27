import { describe, expect, it } from 'vitest';
import {
  dialAngle,
  textFitsArc,
  groupMarkets,
  layoutRings,
  type Market,
  marketArc,
  MARKETS,
  marketSessions,
  marketStatus,
} from './marketClock.ts';

const market = (name: string): Market => {
  const found = MARKETS.find((m) => m.name === name);
  if (!found) throw new Error(`no market ${name}`);
  return found;
};

const names = (items: { market: Market }[]) => items.map((item) => item.market.name);

describe('MARKETS', () => {
  it('has the exchanges of the clock as "EXCHANGE - City", by region, outer ring first', () => {
    expect(MARKETS.map((m) => m.name)).toEqual([
      'NZX - Wellington',
      'ASX - Sydney',
      'NSE - Mumbai',
      'SGX - Singapore',
      'HKEx - Hong Kong',
      'SSE - Shanghai',
      'JPX - Tokyo',
      'DFM - Dubai',
      'Tadawul - Riyadh',
      'JSE - Johannesburg',
      'MOEX - Moscow',
      'FWB - Frankfurt',
      'SIX - Zurich',
      'LSE - London',
      'BOVESPA - Sao Paulo',
      'NYSE - Chicago',
      'TSX - Toronto',
      'NYSE NASDAQ - New York',
    ]);
  });
});

describe('marketSessions', () => {
  it('follows the daylight saving time of the exchange', () => {
    // London opens at 08:00 local: 08:00 UTC in winter, 07:00 UTC in summer.
    const [winter] = marketSessions(market('LSE - London'), new Date('2026-01-15T00:00:00Z'));
    expect(winter.open.toISOString()).toBe('2026-01-15T08:00:00.000Z');
    expect(winter.close.toISOString()).toBe('2026-01-15T16:30:00.000Z');
    const [summer] = marketSessions(market('LSE - London'), new Date('2026-07-15T00:00:00Z'));
    expect(summer.open.toISOString()).toBe('2026-07-15T07:00:00.000Z');
  });

  it('follows the southern summer', () => {
    // Sydney opens at 10:00 local: 23:00 UTC of the day before in January (+11),
    // 00:00 UTC in July (+10).
    const [january] = marketSessions(market('ASX - Sydney'), new Date('2026-01-14T12:00:00Z'));
    expect(january.open.toISOString()).toBe('2026-01-14T23:00:00.000Z');
    const [july] = marketSessions(market('ASX - Sydney'), new Date('2026-07-14T12:00:00Z'));
    expect(july.open.toISOString()).toBe('2026-07-15T00:00:00.000Z');
  });

  it('skips the weekend, Friday and Saturday in Riyadh', () => {
    // From Friday 2026-12-25.
    const [ny] = marketSessions(market('NYSE NASDAQ - New York'), new Date('2026-12-25T22:00:00Z'));
    expect(ny.open.toISOString()).toBe('2026-12-28T14:30:00.000Z');
    const [riyadh] = marketSessions(market('Tadawul - Riyadh'), new Date('2026-12-25T22:00:00Z'));
    expect(riyadh.open.toISOString()).toBe('2026-12-27T07:00:00.000Z');
  });

  it('has the lunch break as two sessions', () => {
    const [morning, afternoon] = marketSessions(market('JPX - Tokyo'), new Date('2026-12-27T20:00:00Z'));
    expect(morning.open.toISOString()).toBe('2026-12-28T00:00:00.000Z');
    expect(morning.close.toISOString()).toBe('2026-12-28T02:30:00.000Z');
    expect(afternoon.open.toISOString()).toBe('2026-12-28T03:30:00.000Z');
    expect(afternoon.close.toISOString()).toBe('2026-12-28T06:30:00.000Z');
  });

  it('closes B3 at 18:00 while New York is on standard time, at 17:00 otherwise', () => {
    const [january] = marketSessions(market('BOVESPA - Sao Paulo'), new Date('2026-01-15T00:00:00Z'));
    expect(january.close.toISOString()).toBe('2026-01-15T21:00:00.000Z');
    const [july] = marketSessions(market('BOVESPA - Sao Paulo'), new Date('2026-07-15T00:00:00Z'));
    expect(july.close.toISOString()).toBe('2026-07-15T20:00:00.000Z');
  });
});

describe('marketStatus', () => {
  it('is open in the week New York has moved its clocks and London has not', () => {
    // 2026-03-10 13:45 UTC: 09:45 in New York (EDT), 13:45 in London (GMT).
    const now = new Date('2026-03-10T13:45:00Z');
    const ny = marketStatus(market('NYSE NASDAQ - New York'), now);
    expect(ny.open).toBe(true);
    expect(ny.closesAt?.toISOString()).toBe('2026-03-10T20:00:00.000Z');
    const london = marketStatus(market('LSE - London'), now);
    expect(london.open).toBe(true);
    expect(london.closesAt?.toISOString()).toBe('2026-03-10T16:30:00.000Z');
  });

  it('is closed during the lunch break, opening after it', () => {
    // 12:15 in Tokyo.
    const tokyo = marketStatus(market('JPX - Tokyo'), new Date('2026-12-28T03:15:00Z'));
    expect(tokyo.open).toBe(false);
    expect(tokyo.opensAt.toISOString()).toBe('2026-12-28T03:30:00.000Z');
  });

  it('opens on Monday when it is the weekend', () => {
    const ny = marketStatus(market('NYSE NASDAQ - New York'), new Date('2026-12-26T15:00:00Z'));
    expect(ny.open).toBe(false);
    expect(ny.opensAt.toISOString()).toBe('2026-12-28T14:30:00.000Z');
  });
});

describe('groupMarkets', () => {
  it('splits the markets into opening soon, open and closing soon', () => {
    // Monday 2026-12-28, 07:50 UTC.
    const groups = groupMarkets(MARKETS, new Date('2026-12-28T07:50:00Z'));
    expect(names(groups.openingSoon)).toEqual(['FWB - Frankfurt', 'SIX - Zurich', 'LSE - London']);
    expect(groups.openingSoon[0]).toMatchObject({ minutes: 10 });
    expect(groups.openingSoon[0].at.toISOString()).toBe('2026-12-28T08:00:00.000Z');
    expect(names(groups.open)).toEqual([
      'NSE - Mumbai',
      'SGX - Singapore',
      'DFM - Dubai',
      'Tadawul - Riyadh',
      'JSE - Johannesburg',
      'MOEX - Moscow',
    ]);
    // Mumbai closes at 15:30 local, 10:00 UTC.
    expect(groups.open[0].at.toISOString()).toBe('2026-12-28T10:00:00.000Z');
    // Hong Kong closes at 16:00 local, 08:00 UTC.
    expect(names(groups.closingSoon)).toEqual(['HKEx - Hong Kong']);
    expect(groups.closingSoon[0]).toMatchObject({ minutes: 10 });
  });

  it('counts the minutes up, so 30 seconds before the open is 1 minute', () => {
    const groups = groupMarkets(MARKETS, new Date('2026-12-28T07:59:30Z'));
    expect(groups.openingSoon[0]).toMatchObject({ minutes: 1 });
  });
});

describe('dialAngle', () => {
  it('turns once a day in the time zone, midnight at the top', () => {
    const now = new Date('2026-12-27T15:30:00Z');
    // 12:30 in São Paulo, 00:30 in Tokyo.
    expect(dialAngle(now, 'America/Sao_Paulo')).toBe(187.5);
    expect(dialAngle(now, 'Asia/Tokyo')).toBe(7.5);
  });
});

describe('marketArc', () => {
  it('spans the hours of the trading day in the time zone of the clock', () => {
    // London 08:00–16:30 GMT is 05:00–13:30 in São Paulo.
    const arc = marketArc(market('LSE - London'), new Date('2026-01-15T00:00:00Z'), 'America/Sao_Paulo');
    expect(arc.start).toBe(75);
    expect(arc.end).toBe(202.5);
    expect(arc.sessions).toEqual([{ start: 75, end: 202.5 }]);
  });

  it('moves with daylight saving time', () => {
    const arc = marketArc(market('LSE - London'), new Date('2026-07-15T00:00:00Z'), 'America/Sao_Paulo');
    expect(arc.start).toBe(60);
  });

  it('shows the next trading day once the day is over', () => {
    // Monday 18:00 in London: Tuesday's session, the same hours.
    const arc = marketArc(market('LSE - London'), new Date('2026-01-12T18:00:00Z'), 'UTC');
    expect(arc.start).toBe(120);
  });

  it('puts the label on the longest session, not on the lunch break', () => {
    // Tokyo: 09:00–11:30 and 12:30–15:30; the afternoon is longer.
    const tokyo = marketArc(market('JPX - Tokyo'), new Date('2026-12-27T20:00:00Z'), 'Asia/Tokyo');
    expect(tokyo.label).toEqual({ start: 187.5, end: 232.5 });
    // Shanghai: two sessions of two hours, the first one.
    const shanghai = marketArc(market('SSE - Shanghai'), new Date('2026-12-27T20:00:00Z'), 'Asia/Shanghai');
    expect(shanghai.label).toEqual({ start: 142.5, end: 172.5 });
    // No break: the whole day.
    const london = marketArc(market('LSE - London'), new Date('2026-01-15T00:00:00Z'), 'UTC');
    expect(london.label).toEqual({ start: 120, end: 247.5 });
  });

  it('keeps the whole trading day once the morning session is over', () => {
    // 15:50 in Singapore: the morning (09:00–12:00) is over, the afternoon goes on.
    const arc = marketArc(market('SGX - Singapore'), new Date('2026-12-28T07:50:00Z'), 'UTC');
    expect(arc.start).toBe(15);
    expect(arc.sessions).toEqual([
      { start: 15, end: 60 },
      { start: 75, end: 135 },
    ]);
  });

  it('keeps the lunch break out of the sessions', () => {
    const arc = marketArc(market('JPX - Tokyo'), new Date('2026-12-27T20:00:00Z'), 'Asia/Tokyo');
    expect(arc.sessions).toEqual([
      { start: 135, end: 172.5 },
      { start: 187.5, end: 232.5 },
    ]);
  });
});

describe('layoutRings', () => {
  const overlaps = (a: { start: number; end: number }, b: { start: number; end: number }) => {
    const span = (x: { start: number; end: number }) => (x.end - x.start + 360) % 360;
    const inside = (angle: number, x: { start: number; end: number }) => (angle - x.start + 360) % 360 < span(x);
    return inside(a.start, b) || inside(b.start, a);
  };

  it('puts each market on a ring where it overlaps no other', () => {
    const now = new Date('2026-12-28T07:50:00Z');
    const arcs = MARKETS.map((m) => marketArc(m, now, 'America/Sao_Paulo'));
    const rings = layoutRings(arcs);
    expect(rings.flat()).toHaveLength(MARKETS.length);
    for (const ring of rings) {
      for (const a of ring) for (const b of ring) if (a !== b) expect(overlaps(a, b)).toBe(false);
    }
    // Those far apart share a ring: 11 rings for 18 markets (around 09:00
    // UTC, 9 are open at once; keeping each region in order costs one more).
    expect(rings).toHaveLength(11);
  });

  it('orders each region from the outer ring inward, as on the reference clock, in any time zone', () => {
    const regions = [
      ['NZX - Wellington', 'ASX - Sydney'],
      ['NSE - Mumbai', 'SGX - Singapore', 'HKEx - Hong Kong', 'SSE - Shanghai', 'JPX - Tokyo'],
      ['DFM - Dubai', 'Tadawul - Riyadh'],
      ['JSE - Johannesburg', 'MOEX - Moscow', 'FWB - Frankfurt', 'SIX - Zurich', 'LSE - London'],
      ['BOVESPA - Sao Paulo', 'NYSE - Chicago', 'TSX - Toronto', 'NYSE NASDAQ - New York'],
    ];
    for (const zone of ['America/Sao_Paulo', 'UTC', 'Asia/Tokyo']) {
      const now = new Date('2026-12-28T07:50:00Z');
      const rings = layoutRings(MARKETS.map((m) => marketArc(m, now, zone)));
      const ringOf = (name: string) => rings.findIndex((ring) => ring.some((arc) => arc.market.name === name));
      for (const region of regions) {
        const indexes = region.map(ringOf);
        expect(indexes).toEqual([...indexes].sort((a, b) => a - b));
        expect(new Set(indexes).size).toBe(region.length);
      }
      // Regions apart start on the outer rings (B3 touches the open of NZX, so
      // it starts on the second).
      expect(ringOf('NZX - Wellington')).toBe(0);
      expect(ringOf('DFM - Dubai')).toBe(0);
      expect(ringOf('BOVESPA - Sao Paulo')).toBe(1);
    }
  });
});

describe('textFitsArc', () => {
  it('tells whether a name fits along an arc, with some room at the ends', () => {
    // A 30° session at radius 138 is about 72 units long.
    expect(textFitsArc('SSE - Shanghai', 30, 138, 11.5)).toBe(false);
    expect(textFitsArc('JPX - Tokyo', 45, 118, 11.5)).toBe(true);
    expect(textFitsArc('LSE - London', 127.5, 38, 11.5)).toBe(true);
  });
});
