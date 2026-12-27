import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import ThemeModeProvider from './ThemeModeProvider.tsx';
import ThemeToggle from './ThemeToggle.tsx';
import { PAGE_BACKGROUND, THEME_KEY } from './theme.ts';

const background = () => document.documentElement.style.backgroundColor;
const normalized = (color: string) => {
  const el = document.createElement('div');
  el.style.backgroundColor = color;
  return el.style.backgroundColor;
};

function renderToggle() {
  return render(
    <ThemeModeProvider>
      <ThemeToggle label="Tema escuro" />
    </ThemeModeProvider>,
  );
}

afterEach(() => {
  document.documentElement.removeAttribute('style');
});

describe('ThemeToggle', () => {
  it('switches to the dark theme and back, saving the choice', async () => {
    renderToggle();
    const toggle = screen.getByRole('button', { name: 'Tema escuro' });
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    expect(toggle).toHaveClass('no-print');
    expect(background()).toBe(normalized(PAGE_BACKGROUND.light));

    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    expect(localStorage.getItem(THEME_KEY)).toBe('dark');
    expect(background()).toBe(normalized(PAGE_BACKGROUND.dark));

    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    expect(localStorage.getItem(THEME_KEY)).toBe('light');
  });

  it('keeps the saved theme after a reload', () => {
    localStorage.setItem(THEME_KEY, 'dark');
    renderToggle();
    expect(screen.getByRole('button', { name: 'Tema escuro' })).toHaveAttribute('aria-pressed', 'true');
    expect(background()).toBe(normalized(PAGE_BACKGROUND.dark));
  });

  it('does not save anything before the user chooses', () => {
    renderToggle();
    expect(localStorage.getItem(THEME_KEY)).toBeNull();
  });

  it('prints in the light theme without changing the saved choice', () => {
    localStorage.setItem(THEME_KEY, 'dark');
    renderToggle();

    act(() => {
      window.dispatchEvent(new Event('beforeprint'));
    });
    expect(background()).toBe(normalized(PAGE_BACKGROUND.light));
    expect(localStorage.getItem(THEME_KEY)).toBe('dark');

    act(() => {
      window.dispatchEvent(new Event('afterprint'));
    });
    expect(background()).toBe(normalized(PAGE_BACKGROUND.dark));
    expect(screen.getByRole('button', { name: 'Tema escuro' })).toHaveAttribute('aria-pressed', 'true');
  });
});
