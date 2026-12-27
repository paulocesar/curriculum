import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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
  it('shows the résumé with a link to the studies page', () => {
    render(<Root />);
    expect(screen.getByRole('heading', { name: 'Sobre mim' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Estudos' })).toHaveAttribute('href', '#/studies');
  });

  it('puts the studies link, then projects, then print, then the language and theme toggles in the top bar', () => {
    render(<Root />);
    const items = [
      screen.getByRole('link', { name: 'Estudos' }),
      screen.getByRole('button', { name: 'Projetos' }),
      screen.getByRole('button', { name: 'Imprimir / PDF' }),
      screen.getByRole('group', { name: 'Idioma' }),
      screen.getByRole('button', { name: 'Tema escuro' }),
    ];
    expect([...items[0].parentElement!.children]).toEqual(items);
  });

  it('lists the projects in the projects menu', async () => {
    render(<Root />);
    await userEvent.click(screen.getByRole('button', { name: 'Projetos' }));
    expect(screen.getByRole('menuitem', { name: 'Calculadora Forex' })).toHaveAttribute('href', '#/projects/forex');
  });

  it('shows the forex calculator when the hash points to it', async () => {
    render(<Root />);
    act(() => {
      window.location.hash = '#/projects/forex';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(await screen.findByRole('heading', { name: 'Calculadora de Tamanho da Posição' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Sobre mim' })).not.toBeInTheDocument();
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
