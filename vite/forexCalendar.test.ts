// @vitest-environment node
import { mkdtemp, readFile, utimes, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createCalendarSource, FEED_URL } from './forexCalendar.ts';

const feed = JSON.stringify([{ title: 'Retail Sales y/y', date: '2026-12-27T18:50:00-05:00', impact: 'Low' }]);
const HOUR = 60 * 60 * 1000;

let file: string;
let now: number;

beforeEach(async () => {
  file = join(await mkdtemp(join(tmpdir(), 'forex-calendar-')), 'forex-calendar.json');
  now = Date.parse('2026-12-27T15:00:00Z');
});

const source = (fetchImpl: (url: string) => Promise<Response>) =>
  createCalendarSource({ fetchImpl, file, ttlMs: HOUR, now: () => now });

describe('createCalendarSource', () => {
  it('downloads the feed and keeps it on disk', async () => {
    const fetchImpl = vi.fn(async () => new Response(feed));
    expect(await source(fetchImpl).get()).toBe(feed);
    expect(fetchImpl).toHaveBeenCalledWith(FEED_URL);
    expect(await readFile(file, 'utf8')).toBe(feed);
  });

  it('serves the copy on disk for an hour, even after a restart', async () => {
    const fetchImpl = vi.fn(async () => new Response(feed));
    await source(fetchImpl).get();
    now += HOUR - 1;
    expect(await source(fetchImpl).get()).toBe(feed);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it('downloads again once the copy is older than an hour', async () => {
    const fetchImpl = vi.fn(async () => new Response(feed));
    const calendar = source(fetchImpl);
    await calendar.get();
    now += HOUR + 1;
    await calendar.get();
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });

  it('serves the old copy when the feed fails (e.g. rate limited)', async () => {
    await writeFile(file, feed);
    await utimes(file, new Date(now), new Date(now));
    now += 2 * HOUR;
    const fetchImpl = vi.fn(async () => new Response('Too many requests', { status: 429 }));
    expect(await source(fetchImpl).get()).toBe(feed);
  });

  it('does not keep an answer that is not a list of events', async () => {
    const fetchImpl = vi.fn(async () => new Response('<html>blocked</html>'));
    await expect(source(fetchImpl).get()).rejects.toThrow();
    await expect(readFile(file, 'utf8')).rejects.toThrow();
  });
});
