import { afterEach, describe, expect, it, vi } from 'vitest';
import html from '../index.html?raw';
import { detectThemeMode, PAGE_BACKGROUND, THEME_KEY } from './theme.ts';

function prefersDark(dark: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query === '(prefers-color-scheme: dark)' && dark,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

afterEach(() => {
  vi.unstubAllGlobals();
  document.documentElement.removeAttribute('style');
});

describe('detectThemeMode', () => {
  it('uses the saved mode', () => {
    prefersDark(false);
    localStorage.setItem(THEME_KEY, 'dark');
    expect(detectThemeMode()).toBe('dark');
    localStorage.setItem(THEME_KEY, 'light');
    prefersDark(true);
    expect(detectThemeMode()).toBe('light');
  });

  it('ignores an invalid saved value and follows the system preference', () => {
    localStorage.setItem(THEME_KEY, 'purple');
    prefersDark(true);
    expect(detectThemeMode()).toBe('dark');
    prefersDark(false);
    expect(detectThemeMode()).toBe('light');
  });

  it('falls back to light without matchMedia', () => {
    vi.stubGlobal('matchMedia', undefined);
    expect(detectThemeMode()).toBe('light');
  });
});

// The inline script in index.html paints the page background before React
// loads, so a dark page does not flash white. It must follow the same rule.
describe('index.html theme script', () => {
  const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1] ?? '';

  const normalized = (color: string) => {
    const el = document.createElement('div');
    el.style.backgroundColor = color;
    return el.style.backgroundColor;
  };

  it.each([
    { saved: 'dark', system: false, mode: 'dark' },
    { saved: 'light', system: true, mode: 'light' },
    { saved: null, system: true, mode: 'dark' },
    { saved: 'purple', system: false, mode: 'light' },
  ] as const)('paints the $mode background (saved $saved, system dark $system)', ({ saved, system, mode }) => {
    if (saved) localStorage.setItem(THEME_KEY, saved);
    prefersDark(system);
    new Function(script)();
    const root = document.documentElement;
    expect(root.style.backgroundColor).toBe(normalized(PAGE_BACKGROUND[mode]));
    expect(root.style.colorScheme).toBe(mode);
  });
});
