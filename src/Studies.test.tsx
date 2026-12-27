import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Studies from './Studies.tsx';
import { STUDIES_CACHE_KEY } from './studies.ts';

const SYSTEM_DESIGN = '# Hash Index\n\n## What is a hash index?\n\nA **fast** lookup.\n\n# B-Tree\n\nBalanced tree.';
const NETWORKING = '# TCP\n\nReliable stream.';

function gist(files: Record<string, string>) {
  return {
    files: Object.fromEntries(
      Object.entries(files).map(([name, content]) => [
        name,
        { filename: name, content, truncated: false, raw_url: `https://raw/${name}` },
      ]),
    ),
  };
}

const ok = (files: Record<string, string>) => new Response(JSON.stringify(gist(files)));

let fetchMock: ReturnType<typeof vi.fn>;
let scrollIntoView: ReturnType<typeof vi.fn>;

beforeEach(() => {
  localStorage.setItem('lang', 'pt');
  fetchMock = vi.fn(async () => ok({ '002-Networking.md': NETWORKING, '001-System-Design.md': SYSTEM_DESIGN }));
  vi.stubGlobal('fetch', fetchMock);
  scrollIntoView = vi.fn();
  Element.prototype.scrollIntoView = scrollIntoView as unknown as Element['scrollIntoView'];
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const sidebar = () => screen.getByRole('navigation', { name: 'Índice dos estudos' });

describe('Studies page', () => {
  it('loads the gist on every visit and lists files in numeric order', async () => {
    render(<Studies />);
    expect(screen.getByRole('progressbar')).toBeInTheDocument();

    const nav = await screen.findByRole('navigation', { name: 'Índice dos estudos' });
    const files = within(nav).getAllByRole('button', { name: /^(System Design|Networking)$/ });
    expect(files.map((b) => b.textContent)).toEqual(['System Design', 'Networking']);
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.github.com/gists/7e03542cbe0d3d1a7c7ce8b187f8e41c',
      { cache: 'no-store' },
    );
  });

  it('shows the first file as markdown with numbered topics', async () => {
    render(<Studies />);
    await screen.findByRole('navigation', { name: 'Índice dos estudos' });

    expect(within(sidebar()).getByRole('button', { name: '1. Hash Index' })).toBeInTheDocument();
    expect(within(sidebar()).getByRole('button', { name: '2. B-Tree' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Hash Index' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'What is a hash index?' })).toBeInTheDocument();
    expect(screen.getByText('fast').tagName).toBe('STRONG');
    expect(screen.queryByText('Reliable stream.')).not.toBeInTheDocument();
  });

  it('scrolls to a topic when it is chosen', async () => {
    render(<Studies />);
    await screen.findByRole('navigation', { name: 'Índice dos estudos' });

    await userEvent.click(within(sidebar()).getByRole('button', { name: '2. B-Tree' }));

    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(scrollIntoView.mock.contexts[0]).toBe(document.getElementById('b-tree'));
  });

  it('switches to another file', async () => {
    render(<Studies />);
    await screen.findByRole('navigation', { name: 'Índice dos estudos' });

    await userEvent.click(within(sidebar()).getByRole('button', { name: 'Networking' }));

    expect(screen.getByText('Reliable stream.')).toBeInTheDocument();
    expect(screen.queryByText('Balanced tree.')).not.toBeInTheDocument();
    expect(within(sidebar()).getByRole('button', { name: '1. TCP' })).toBeInTheDocument();
  });

  it('shows an error with a retry button when the gist cannot be loaded', async () => {
    fetchMock.mockResolvedValueOnce(new Response('{}', { status: 403 }));
    render(<Studies />);

    const retry = await screen.findByRole('button', { name: 'Tentar de novo' });
    expect(screen.getByRole('alert')).toHaveTextContent('Não foi possível carregar');

    await userEvent.click(retry);
    expect(await screen.findByRole('heading', { level: 1, name: 'Hash Index' })).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('falls back to the saved copy and says so', async () => {
    localStorage.setItem(
      STUDIES_CACHE_KEY,
      JSON.stringify([{ name: '001-Saved.md', label: 'Saved', content: '# Old topic' }]),
    );
    fetchMock.mockResolvedValueOnce(new Response('{}', { status: 403 }));
    render(<Studies />);

    expect(await screen.findByRole('heading', { level: 1, name: 'Old topic' })).toBeInTheDocument();
    expect(screen.getByText(/última versão salva/)).toBeInTheDocument();
  });

  it('says so when the gist has no markdown files', async () => {
    fetchMock.mockResolvedValueOnce(ok({ 'notes.txt': 'x' }));
    render(<Studies />);
    expect(await screen.findByText('Nenhum estudo encontrado.')).toBeInTheDocument();
  });

  it('explains that the notes are filled in gradually and may be incomplete', async () => {
    render(<Studies />);
    expect(screen.getByText(/publicadas gradualmente/)).toHaveTextContent(/incompletos/);

    await userEvent.click(screen.getByRole('button', { name: 'English' }));
    expect(screen.getByText(/published gradually/)).toHaveTextContent(/incomplete/);
  });

  it('follows the language toggle and links back to the résumé', async () => {
    render(<Studies />);
    await screen.findByRole('navigation', { name: 'Índice dos estudos' });
    expect(document.title).toBe('Estudos — Paulo César Gonçalves');
    // The page title is in the top bar, on the left of the buttons.
    const title = screen.getByRole('heading', { level: 1, name: 'Estudos' });
    expect(screen.getByRole('link', { name: 'Currículo' }).closest('header')).toContainElement(title);
    expect(screen.getByRole('link', { name: 'Currículo' })).toHaveAttribute('href', '#/');

    await userEvent.click(screen.getByRole('button', { name: 'English' }));

    expect(screen.getByRole('navigation', { name: 'Study index' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Résumé' })).toHaveAttribute('href', '#/');
    expect(document.title).toBe('Studies — Paulo César Gonçalves');
  });

  it('has the résumé link, the gist link and the language toggle last in the top bar', async () => {
    render(<Studies />);
    await screen.findByRole('navigation', { name: 'Índice dos estudos' });

    const gist = screen.getByRole('link', { name: 'Gist' });
    expect(gist).toHaveAttribute('href', 'https://gist.github.com/paulocesar/7e03542cbe0d3d1a7c7ce8b187f8e41c');
    expect(gist.querySelector('svg')).not.toBeNull();

    const items = [
      screen.getByRole('link', { name: 'Currículo' }),
      gist,
      screen.getByRole('group', { name: 'Idioma' }),
      screen.getByRole('button', { name: 'Tema escuro' }),
    ];
    expect(items.map((el) => el.parentElement)).toEqual(Array(4).fill(items[0].parentElement));
    expect([...items[0].parentElement!.children]).toEqual(items);
  });
});
