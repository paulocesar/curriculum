// Development copy of the economic calendar of the forex page. In production
// the page reads the copy the GitHub Action keeps on the `data` branch
// (.github/workflows/forex-calendar.yml); with `npm run dev` it reads
// /forex-calendar.json from the dev server instead, served by this plugin.
// The server fetches the feed itself (no CORS there) and keeps it on disk for
// an hour, also across restarts, as the feed is rate limited.
import { mkdir, readFile, stat, utimes, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import type { Plugin } from 'vite';

export const FEED_URL = 'https://nfs.faireconomy.media/ff_calendar_thisweek.json';
export const CALENDAR_PATH = '/forex-calendar.json';

type FetchLike = (url: string) => Promise<Response>;

export function createCalendarSource({
  fetchImpl = fetch,
  file,
  ttlMs = 60 * 60 * 1000,
  now = Date.now,
}: {
  fetchImpl?: FetchLike;
  file: string;
  ttlMs?: number;
  now?: () => number;
}) {
  const saved = async () => {
    try {
      const [text, info] = await Promise.all([readFile(file, 'utf8'), stat(file)]);
      return { text, savedAt: info.mtimeMs };
    } catch {
      return null;
    }
  };

  const download = async () => {
    const response = await fetchImpl(FEED_URL);
    if (!response.ok) throw new Error(`GET ${FEED_URL} failed with HTTP ${response.status}`);
    const text = await response.text();
    if (!Array.isArray(JSON.parse(text))) throw new Error('The forex calendar is not a list');
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, text);
    // The file's time says how old the copy is, on the same clock as `now`.
    await utimes(file, new Date(now()), new Date(now()));
    return text;
  };

  return {
    /** The feed as text: the copy on disk if fresh, else a new one, else the old one. */
    async get(): Promise<string> {
      const copy = await saved();
      if (copy && now() - copy.savedAt < ttlMs) return copy.text;
      try {
        return await download();
      } catch (error) {
        if (copy) return copy.text;
        throw error;
      }
    },
  };
}

/** Serves the calendar at /forex-calendar.json on the dev server. */
export function forexCalendarDev(): Plugin {
  return {
    name: 'forex-calendar-dev',
    apply: 'serve',
    configureServer(server) {
      const calendar = createCalendarSource({
        file: `${server.config.cacheDir}/forex-calendar.json`,
      });
      server.middlewares.use(CALENDAR_PATH, (_req, res) => {
        calendar.get().then(
          (text) => {
            res.setHeader('Content-Type', 'application/json');
            res.setHeader('Cache-Control', 'no-store');
            res.end(text);
          },
          (error: unknown) => {
            server.config.logger.warn(`forex calendar: ${error instanceof Error ? error.message : String(error)}`);
            res.statusCode = 502;
            res.end();
          },
        );
      });
    },
  };
}
