// The market clock of the forex page: which exchanges are open, which open or
// close soon, and their hours on a 24-hour dial. Hours are kept in each
// exchange's local time and turned into instants with Intl in its time zone,
// so daylight saving time (of the exchange and of the clock) needs no table.
// Holidays and extended sessions are not taken into account.

/** A session in local time, "HH:MM". */
export interface Session {
  open: string;
  close: string;
}

export type Region = 'pacific' | 'asia' | 'middleEast' | 'europe' | 'americas';

export interface Market {
  // On the clock, a region goes from the outer ring inward in the order of MARKETS.
  region: Region;
  exchange: string;
  city: string;
  // As on the clock and in the lists: "JPX - Tokyo".
  name: string;
  timeZone: string;
  sessions: Session[];
  // Trading days, 0 = Sunday.
  days: number[];
  // Sessions while New York is on standard time, if they differ (B3).
  usWinterSessions?: Session[];
}

const WEEKDAYS = [1, 2, 3, 4, 5];

const market = (region: Region, exchange: string, city: string, timeZone: string, ...hours: string[]): Market => ({
  region,
  exchange,
  city,
  name: `${exchange} - ${city}`,
  timeZone,
  days: WEEKDAYS,
  sessions: hours.map((h) => {
    const [open, close] = h.split('-');
    return { open, close };
  }),
});

// By region, each from the outer ring inward, as on the reference clock:
// layoutRings() puts each market on the outermost free ring inside the ring of
// the one before it in its region.
export const MARKETS: Market[] = [
  // Pacific
  market('pacific', 'NZX', 'Wellington', 'Pacific/Auckland', '10:00-16:45'),
  market('pacific', 'ASX', 'Sydney', 'Australia/Sydney', '10:00-16:00'),
  // Asia
  market('asia', 'NSE', 'Mumbai', 'Asia/Kolkata', '09:15-15:30'),
  market('asia', 'SGX', 'Singapore', 'Asia/Singapore', '09:00-12:00', '13:00-17:00'),
  market('asia', 'HKEx', 'Hong Kong', 'Asia/Hong_Kong', '09:30-12:00', '13:00-16:00'),
  market('asia', 'SSE', 'Shanghai', 'Asia/Shanghai', '09:30-11:30', '13:00-15:00'),
  market('asia', 'JPX', 'Tokyo', 'Asia/Tokyo', '09:00-11:30', '12:30-15:30'),
  // Middle East
  market('middleEast', 'DFM', 'Dubai', 'Asia/Dubai', '10:00-15:00'),
  { ...market('middleEast', 'Tadawul', 'Riyadh', 'Asia/Riyadh', '10:00-15:00'), days: [0, 1, 2, 3, 4] },
  // Europe and Africa
  market('europe', 'JSE', 'Johannesburg', 'Africa/Johannesburg', '09:00-17:00'),
  market('europe', 'MOEX', 'Moscow', 'Europe/Moscow', '10:00-18:50'),
  market('europe', 'FWB', 'Frankfurt', 'Europe/Berlin', '09:00-17:30'),
  market('europe', 'SIX', 'Zurich', 'Europe/Zurich', '09:00-17:30'),
  market('europe', 'LSE', 'London', 'Europe/London', '08:00-16:30'),
  // Americas
  {
    ...market('americas', 'BOVESPA', 'Sao Paulo', 'America/Sao_Paulo', '10:00-17:00'),
    usWinterSessions: [{ open: '10:00', close: '18:00' }],
  },
  market('americas', 'NYSE', 'Chicago', 'America/Chicago', '08:30-15:00'),
  market('americas', 'TSX', 'Toronto', 'America/Toronto', '09:30-16:00'),
  market('americas', 'NYSE NASDAQ', 'New York', 'America/New_York', '09:30-16:00'),
];

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

/** The wall clock of `at` in `timeZone`. */
function wallClock(at: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
  }).formatToParts(at);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return { year: get('year'), month: get('month'), day: get('day'), hour: get('hour'), minute: get('minute'), second: get('second') };
}

/** How far `timeZone` is ahead of UTC at `at`, in ms. */
function offset(at: Date, timeZone: string): number {
  const w = wallClock(at, timeZone);
  return Date.UTC(w.year, w.month - 1, w.day, w.hour, w.minute, w.second) - Math.floor(at.getTime() / 1000) * 1000;
}

/** The instant of a local day (as UTC midnight of that date) and "HH:MM" in `timeZone`. */
function instant(localDay: number, time: string, timeZone: string): Date {
  const [h, m] = time.split(':').map(Number);
  const wall = localDay + (h * 60 + m) * MINUTE;
  // The offset at a first guess, then at the result (they differ only near a change).
  const guess = wall - offset(new Date(wall), timeZone);
  return new Date(wall - offset(new Date(guess), timeZone));
}

function isUsStandardTime(at: Date): boolean {
  const january = offset(new Date(Date.UTC(at.getUTCFullYear(), 0, 1)), 'America/New_York');
  return offset(at, 'America/New_York') === january;
}

export interface Interval {
  open: Date;
  close: Date;
}

/** The sessions of `m` from `from` on (the one in progress first), over the next week. */
export function marketSessions(m: Market, from: Date): Interval[] {
  const w = wallClock(from, m.timeZone);
  const today = Date.UTC(w.year, w.month - 1, w.day);
  const result: Interval[] = [];
  for (let i = -1; i <= 8; i++) {
    const day = today + i * DAY;
    if (!m.days.includes(new Date(day).getUTCDay())) continue;
    const noon = instant(day, '12:00', m.timeZone);
    const sessions = m.usWinterSessions && isUsStandardTime(noon) ? m.usWinterSessions : m.sessions;
    for (const s of sessions) {
      const interval = { open: instant(day, s.open, m.timeZone), close: instant(day, s.close, m.timeZone) };
      if (interval.close > from) result.push(interval);
    }
  }
  return result;
}

export interface MarketStatus {
  open: boolean;
  // The end of the session in progress, when open.
  closesAt?: Date;
  // The start of the next session.
  opensAt: Date;
}

export function marketStatus(m: Market, now: Date): MarketStatus {
  const [first, ...rest] = marketSessions(m, now);
  if (first.open <= now) return { open: true, closesAt: first.close, opensAt: rest[0].open };
  return { open: false, opensAt: first.open };
}

export interface MarketTime {
  market: Market;
  // When it opens (opening soon) or closes (open, closing soon).
  at: Date;
  // Minutes until `at`, rounded up.
  minutes: number;
}

export const SOON_MINUTES = 20;

/** Each market in one group: opening within `soon` minutes, open, or closing within them. */
export function groupMarkets(markets: Market[], now: Date, soon = SOON_MINUTES) {
  const groups: { openingSoon: MarketTime[]; open: MarketTime[]; closingSoon: MarketTime[] } = {
    openingSoon: [],
    open: [],
    closingSoon: [],
  };
  for (const m of markets) {
    const status = marketStatus(m, now);
    const at = status.closesAt ?? status.opensAt;
    const item = { market: m, at, minutes: Math.ceil((at.getTime() - now.getTime()) / MINUTE) };
    if (status.open) (item.minutes <= soon ? groups.closingSoon : groups.open).push(item);
    else if (item.minutes <= soon) groups.openingSoon.push(item);
  }
  return groups;
}

/** Where `at` falls on a 24-hour dial in `timeZone`, in degrees clockwise from midnight at the top. */
export function dialAngle(at: Date, timeZone: string): number {
  const w = wallClock(at, timeZone);
  return ((w.hour * 60 + w.minute) / 4) % 360;
}

export interface Arc {
  start: number;
  end: number;
}

export interface MarketArc extends Arc {
  market: Market;
  // The sessions, without the lunch break.
  sessions: Arc[];
  // Where the name goes: the longest session (the first of equal ones), so it
  // is on a bar and not on the lunch break.
  label: Arc;
}

/** The trading day of `m` in progress or next, as angles on the dial of `timeZone`. */
export function marketArc(m: Market, now: Date, timeZone: string): MarketArc {
  const dayOf = (i: Interval) => {
    const w = wallClock(i.open, m.timeZone);
    return `${w.year}-${w.month}-${w.day}`;
  };
  // From a day back, so the sessions of today already over are kept.
  const all = marketSessions(m, new Date(now.getTime() - DAY));
  const current = all.find((i) => i.close > now) ?? all[0];
  const day = all.filter((i) => dayOf(i) === dayOf(current));
  const sessions = day.map((i) => ({ start: dialAngle(i.open, timeZone), end: dialAngle(i.close, timeZone) }));
  const label = sessions.reduce((longest, s) => (arcSpan(s) > arcSpan(longest) ? s : longest));
  return { market: m, start: sessions[0].start, end: sessions[sessions.length - 1].end, sessions, label };
}

/** Degrees from `arc.start` to `arc.end`, clockwise. */
export function arcSpan(arc: Arc): number {
  return (arc.end - arc.start + 360) % 360;
}

// Room left between two arcs on a ring, in degrees.
const RING_GAP = 4;

function overlap(a: Arc, b: Arc): boolean {
  const inside = (angle: number, x: Arc) => (angle - x.start + 360) % 360 < arcSpan(x) + RING_GAP;
  return inside(a.start, b) || inside(b.start, a);
}

/**
 * The markets' arcs on rings, outermost first: each on the first ring where it
 * overlaps no other, inside the ring of the one before it in its region.
 */
export function layoutRings<T extends MarketArc>(arcs: T[]): T[][] {
  const rings: T[][] = [];
  const lastRing = new Map<Region, number>();
  for (const arc of arcs) {
    const from = (lastRing.get(arc.market.region) ?? -1) + 1;
    let index = rings.findIndex((r, i) => i >= from && r.every((other) => !overlap(arc, other)));
    if (index < 0) {
      index = Math.max(rings.length, from);
      while (rings.length <= index) rings.push([]);
    }
    rings[index].push(arc);
    lastRing.set(arc.market.region, index);
  }
  return rings;
}

// Average width of a letter of the labels, as a share of the font size, and
// the room left at each end of a bar.
const LETTER_WIDTH = 0.5;
export const LABEL_PADDING = 3;

/** Whether `text` fits along an arc of `span` degrees at `radius` (an estimate: no layout in tests). */
export function textFitsArc(text: string, span: number, radius: number, fontSize: number): boolean {
  const length = (span * Math.PI * radius) / 180;
  return text.length * fontSize * LETTER_WIDTH + 2 * LABEL_PADDING <= length;
}
