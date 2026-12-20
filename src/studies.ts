// Study notes page: data loading and markdown parsing (no React here).
// Content lives in a public GitHub gist and is fetched on every visit, so
// editing the gist updates the page without a rebuild.

export const GIST_ID = '7e03542cbe0d3d1a7c7ce8b187f8e41c';
export const GIST_URL = `https://gist.github.com/paulocesar/${GIST_ID}`;
export const STUDIES_CACHE_KEY = 'studies-cache';

export interface StudyFile {
  /** File name in the gist, e.g. `001-System-Design.md`. */
  name: string;
  /** Display name, e.g. `System Design`. */
  label: string;
  content: string;
}

export interface StudySection {
  /** Text of the top-level `#` heading; null for text before the first one. */
  title: string | null;
  /** Element id used to scroll to the section. */
  id: string;
  /** Markdown of the section, heading included. */
  content: string;
}

const MARKDOWN_EXT = /\.(md|markdown)$/i;

/** `001-System-Design.md` → order 1, label "System Design". */
export function parseFileName(name: string): { order: number | null; label: string } {
  const base = name.replace(MARKDOWN_EXT, '');
  const match = /^(\d+)[-_\s]*(.*)$/.exec(base);
  const toLabel = (s: string) => s.replace(/[-_\s]+/g, ' ').trim();
  return match ? { order: Number(match[1]), label: toLabel(match[2]) } : { order: null, label: toLabel(base) };
}

/** Keeps only markdown files: numbered ones first by number, then the rest by name. */
export function sortStudyFiles(files: { name: string; content: string }[]): StudyFile[] {
  return files
    .filter((f) => MARKDOWN_EXT.test(f.name))
    .map((f) => ({ ...f, ...parseFileName(f.name) }))
    .sort((a, b) => {
      if (a.order !== null && b.order !== null) return a.order - b.order || a.name.localeCompare(b.name);
      if (a.order !== null) return -1;
      if (b.order !== null) return 1;
      return a.label.localeCompare(b.label, undefined, { sensitivity: 'base' });
    })
    .map(({ name, label, content }) => ({ name, label, content }));
}

export function slugify(text: string): string {
  const slug = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'section';
}

const HEADING = /^ {0,3}#[ \t]+(.+?)(?:[ \t]+#+)?[ \t]*$/;
const FENCE = /^ {0,3}(`{3,}|~{3,})/;

/** Splits markdown at each top-level `#` heading, skipping fenced code blocks. */
export function parseSections(markdown: string): StudySection[] {
  const raw: { title: string | null; lines: string[] }[] = [];
  let fence: string | null = null;

  for (const line of markdown.split(/\r?\n/)) {
    const fenceMatch = FENCE.exec(line);
    if (fenceMatch) {
      const marker = fenceMatch[1];
      if (fence === null) fence = marker;
      else if (marker[0] === fence[0] && marker.length >= fence.length) fence = null;
    }
    const heading = fence === null && !fenceMatch ? HEADING.exec(line) : null;
    if (heading) raw.push({ title: heading[1], lines: [line] });
    else if (raw.length === 0) raw.push({ title: null, lines: [line] });
    else raw[raw.length - 1].lines.push(line);
  }

  const used = new Map<string, number>();
  return raw
    .map((s) => ({ title: s.title, content: s.lines.join('\n') }))
    .filter((s) => s.title !== null || s.content.trim() !== '')
    .map((s) => {
      const base = s.title === null ? 'intro' : slugify(s.title);
      const count = (used.get(base) ?? 0) + 1;
      used.set(base, count);
      return { title: s.title, id: count === 1 ? base : `${base}-${count}`, content: s.content };
    });
}

/** Index of the section being read: the last one whose top is at or above `offset`. */
export function activeSectionIndex(tops: number[], offset: number): number {
  if (tops.length === 0) return -1;
  let active = 0;
  tops.forEach((top, i) => {
    if (top <= offset) active = i;
  });
  return active;
}

type FetchLike = (url: string, init?: RequestInit) => Promise<Response>;

interface GistFile {
  filename: string;
  content?: string;
  truncated?: boolean;
  raw_url: string;
}

async function fetchOk(fetchImpl: FetchLike, url: string): Promise<Response> {
  const response = await fetchImpl(url, { cache: 'no-store' });
  if (!response.ok) throw new Error(`GET ${url} failed with HTTP ${response.status}`);
  return response;
}

function readCache(storage: Storage): StudyFile[] | null {
  try {
    const saved = JSON.parse(storage.getItem(STUDIES_CACHE_KEY) ?? 'null');
    return Array.isArray(saved) ? (saved as StudyFile[]) : null;
  } catch {
    return null;
  }
}

/**
 * Fetches the gist (bypassing the browser cache) and returns its markdown
 * files in display order. The last good result is kept in `storage` and
 * returned with `stale: true` when GitHub cannot be reached (e.g. the
 * 60 requests/hour limit of the unauthenticated API).
 */
export async function loadStudies({
  gistId = GIST_ID,
  fetchImpl = fetch,
  storage = localStorage,
}: { gistId?: string; fetchImpl?: FetchLike; storage?: Storage } = {}): Promise<{
  files: StudyFile[];
  stale: boolean;
}> {
  try {
    const gist = (await (await fetchOk(fetchImpl, `https://api.github.com/gists/${gistId}`)).json()) as {
      files: Record<string, GistFile>;
    };
    const files = await Promise.all(
      Object.values(gist.files).map(async (f) => ({
        name: f.filename,
        content:
          f.truncated || f.content === undefined
            ? await (await fetchOk(fetchImpl, f.raw_url)).text()
            : f.content,
      })),
    );
    const sorted = sortStudyFiles(files);
    try {
      storage.setItem(STUDIES_CACHE_KEY, JSON.stringify(sorted));
    } catch {
      // Storage full or blocked: the page still works without the fallback.
    }
    return { files: sorted, stale: false };
  } catch (error) {
    const cached = readCache(storage);
    if (cached) return { files: cached, stale: true };
    throw error;
  }
}
