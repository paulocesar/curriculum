import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Root from './Root.tsx';

beforeEach(() => {
  localStorage.setItem('lang', 'pt');
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ files: {} }))));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Root', () => {
  // The studies link is hidden until the notes are ready to be shared; the
  // page itself still opens at #/studies.
  it('shows the résumé without a link to the studies page', () => {
    render(<Root />);
    expect(screen.getByRole('heading', { name: 'Sobre mim' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Estudos' })).not.toBeInTheDocument();
  });

  it('puts print, then the language toggle in the top bar', () => {
    render(<Root />);
    const items = [
      screen.getByRole('button', { name: 'Imprimir / PDF' }),
      screen.getByRole('group', { name: 'Idioma' }),
    ];
    expect([...items[0].parentElement!.children]).toEqual(items);
  });

  it('shows the studies page when the hash points to it', async () => {
    render(<Root />);
    act(() => {
      window.location.hash = '#/studies';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(await screen.findByText('Nenhum estudo encontrado.')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Sobre mim' })).not.toBeInTheDocument();
  });
});
