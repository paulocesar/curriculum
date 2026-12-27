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
  it('shows the résumé', () => {
    render(<Root />);
    expect(screen.getByRole('heading', { name: 'Sobre mim' })).toBeInTheDocument();
  });

  it('puts projects, then print, then the language and theme toggles in the top bar', () => {
    render(<Root />);
    const items = [
      screen.getByRole('button', { name: 'Projetos' }),
      screen.getByRole('button', { name: 'Imprimir / PDF' }),
      screen.getByRole('group', { name: 'Idioma' }),
      screen.getByRole('button', { name: 'Tema escuro' }),
    ];
    expect([...items[0].parentElement!.children]).toEqual(items);
    expect(screen.queryByRole('link', { name: 'Estudos' })).not.toBeInTheDocument();
  });

  it('lists the studies, then the projects, in the projects menu', async () => {
    render(<Root />);
    await userEvent.click(screen.getByRole('button', { name: 'Projetos' }));
    const items = screen.getAllByRole('menuitem');
    expect(items.map((item) => item.textContent)).toEqual(['Estudos', 'Forex']);
    expect(items[0]).toHaveAttribute('href', '#/studies');
    expect(items[1]).toHaveAttribute('href', '#/projects/forex');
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
