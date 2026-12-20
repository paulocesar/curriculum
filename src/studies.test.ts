import { describe, expect, it, vi } from 'vitest';
import {
  activeSectionIndex,
  loadStudies,
  parseFileName,
  parseSections,
  slugify,
  sortStudyFiles,
  STUDIES_CACHE_KEY,
} from './studies.ts';

describe('parseFileName', () => {
  it('reads the numeric prefix as the order and turns the rest into a label', () => {
    expect(parseFileName('001-System-Design.md')).toEqual({ order: 1, label: 'System Design' });
  });

  it('accepts underscores and extra separators', () => {
    expect(parseFileName('12_data__structures.md')).toEqual({ order: 12, label: 'data structures' });
  });

  it('has no order when there is no numeric prefix', () => {
    expect(parseFileName('Networking.md')).toEqual({ order: null, label: 'Networking' });
  });
});

describe('sortStudyFiles', () => {
  const file = (name: string) => ({ name, content: `# ${name}` });

  it('orders by numeric prefix, not alphabetically', () => {
    const sorted = sortStudyFiles([file('010-C.md'), file('002-B.md'), file('001-A.md')]);
    expect(sorted.map((f) => f.label)).toEqual(['A', 'B', 'C']);
  });

  it('puts files without prefix last, alphabetically', () => {
    const sorted = sortStudyFiles([file('Zeta.md'), file('alpha.md'), file('001-First.md')]);
    expect(sorted.map((f) => f.label)).toEqual(['First', 'alpha', 'Zeta']);
  });

  it('ignores files that are not markdown', () => {
    const sorted = sortStudyFiles([file('001-A.md'), file('notes.txt'), file('002-B.markdown')]);
    expect(sorted.map((f) => f.name)).toEqual(['001-A.md', '002-B.markdown']);
  });

  it('keeps name and content', () => {
    expect(sortStudyFiles([file('001-A.md')])).toEqual([
      { name: '001-A.md', label: 'A', content: '# 001-A.md' },
    ]);
  });
});

describe('slugify', () => {
  it('lowercases, strips accents and joins words with dashes', () => {
    expect(slugify('Índice Hash: O(1)!')).toBe('indice-hash-o-1');
  });

  it('falls back to "section" for text without letters or digits', () => {
    expect(slugify('***')).toBe('section');
  });
});

describe('parseSections', () => {
  it('splits the markdown at each top-level heading', () => {
    const md = '# Hash Index\n\n## What\n\ntext\n\n# B-Tree\n\nmore';
    expect(parseSections(md)).toEqual([
      { title: 'Hash Index', id: 'hash-index', content: '# Hash Index\n\n## What\n\ntext\n' },
      { title: 'B-Tree', id: 'b-tree', content: '# B-Tree\n\nmore' },
    ]);
  });

  it('keeps text before the first heading as an untitled section', () => {
    const sections = parseSections('intro\n\n# A\n\nbody');
    expect(sections[0]).toEqual({ title: null, id: 'intro', content: 'intro\n' });
    expect(sections[1].title).toBe('A');
  });

  it('ignores # lines inside fenced code blocks', () => {
    const md = '# A\n\n```sh\n# a comment\n```\n\n~~~\n# another\n~~~\n# B';
    expect(parseSections(md).map((s) => s.title)).toEqual(['A', 'B']);
  });

  it('does not treat ## or #hashtag as top-level headings', () => {
    expect(parseSections('# A\n## Sub\n#tag').map((s) => s.title)).toEqual(['A']);
  });

  it('makes repeated ids unique', () => {
    expect(parseSections('# A\n# A\n# A').map((s) => s.id)).toEqual(['a', 'a-2', 'a-3']);
  });

  it('strips closing hashes from headings and handles CRLF', () => {
    expect(parseSections('# Title ##\r\nbody')[0].title).toBe('Title');
  });

  it('returns nothing for empty markdown', () => {
    expect(parseSections('  \n')).toEqual([]);
  });
});

describe('activeSectionIndex', () => {
  it('is the last section whose top has passed the offset', () => {
    expect(activeSectionIndex([0, 300, 900], 400)).toBe(1);
    expect(activeSectionIndex([-500, -100, 50], 100)).toBe(2);
  });

  it('is the first section when none has passed yet', () => {
    expect(activeSectionIndex([200, 600], 100)).toBe(0);
  });

  it('is -1 without sections', () => {
    expect(activeSectionIndex([], 100)).toBe(-1);
  });
});

function gistResponse(files: Record<string, { content?: string; truncated?: boolean; raw_url?: string }>) {
  return {
    files: Object.fromEntries(
      Object.entries(files).map(([name, f]) => [
        name,
        { filename: name, truncated: false, raw_url: `https://raw/${name}`, ...f },
      ]),
    ),
  };
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status });
}

describe('loadStudies', () => {
  it('fetches the gist without cache and returns the sorted files', async () => {
    const fetchImpl = vi.fn(async () =>
      jsonResponse(gistResponse({ '002-B.md': { content: 'b' }, '001-A.md': { content: 'a' } })),
    );
    const result = await loadStudies({ gistId: 'abc', fetchImpl, storage: localStorage });

    expect(fetchImpl).toHaveBeenCalledWith('https://api.github.com/gists/abc', { cache: 'no-store' });
    expect(result.stale).toBe(false);
    expect(result.files.map((f) => f.label)).toEqual(['A', 'B']);
  });

  it('downloads the raw file when the API truncated its content', async () => {
    const fetchImpl = vi.fn(async (url: string) =>
      url.startsWith('https://raw/')
        ? new Response('full content')
        : jsonResponse(gistResponse({ '001-A.md': { content: 'cut', truncated: true } })),
    );
    const result = await loadStudies({ gistId: 'abc', fetchImpl, storage: localStorage });

    expect(fetchImpl).toHaveBeenCalledWith('https://raw/001-A.md', { cache: 'no-store' });
    expect(result.files[0].content).toBe('full content');
  });

  it('saves the files and falls back to them when the request fails', async () => {
    const ok = vi.fn(async () => jsonResponse(gistResponse({ '001-A.md': { content: 'a' } })));
    await loadStudies({ gistId: 'abc', fetchImpl: ok, storage: localStorage });
    expect(localStorage.getItem(STUDIES_CACHE_KEY)).not.toBeNull();

    const rateLimited = vi.fn(async () => jsonResponse({ message: 'rate limit' }, 403));
    const result = await loadStudies({ gistId: 'abc', fetchImpl: rateLimited, storage: localStorage });
    expect(result).toEqual({ files: [{ name: '001-A.md', label: 'A', content: 'a' }], stale: true });
  });

  it('fails when the request fails and nothing is saved', async () => {
    const down = vi.fn(async () => {
      throw new TypeError('network');
    });
    await expect(loadStudies({ gistId: 'abc', fetchImpl: down, storage: localStorage })).rejects.toThrow();
  });

  it('fails on an HTTP error with nothing saved', async () => {
    const notFound = vi.fn(async () => jsonResponse({}, 404));
    await expect(loadStudies({ gistId: 'abc', fetchImpl: notFound, storage: localStorage })).rejects.toThrow(
      /404/,
    );
  });

  it('ignores a corrupt saved copy', async () => {
    localStorage.setItem(STUDIES_CACHE_KEY, '{not json');
    const notFound = vi.fn(async () => jsonResponse({}, 500));
    await expect(loadStudies({ gistId: 'abc', fetchImpl: notFound, storage: localStorage })).rejects.toThrow();
  });
});
