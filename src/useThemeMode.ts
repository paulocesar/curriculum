import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { detectThemeMode, THEME_KEY, type ThemeMode } from './theme.ts';

export interface ThemeModeValue {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
}

export const ThemeModeContext = createContext<ThemeModeValue>({ mode: 'light', setMode: () => {} });

/** The chosen theme and its setter, from ThemeModeProvider. Shared by all pages. */
export function useThemeMode() {
  return useContext(ThemeModeContext);
}

/**
 * State behind ThemeModeProvider. `mode` is the user's choice (saved only once
 * they choose); `applied` is the theme to render, which is always light while
 * printing.
 */
export function useThemeModeState() {
  const [mode, setModeState] = useState<ThemeMode>(detectThemeMode);
  const [printing, setPrinting] = useState(false);

  const setMode = useCallback((next: ThemeMode) => {
    localStorage.setItem(THEME_KEY, next);
    setModeState(next);
  }, []);

  useEffect(() => {
    // The print layout is taken right after beforeprint, so the light theme
    // must be rendered synchronously.
    const start = () => flushSync(() => setPrinting(true));
    const end = () => setPrinting(false);
    const print = typeof matchMedia === 'function' ? matchMedia('print') : null;
    const onPrintChange = (e: MediaQueryListEvent) => (e.matches ? start() : end());
    window.addEventListener('beforeprint', start);
    window.addEventListener('afterprint', end);
    print?.addEventListener?.('change', onPrintChange);
    return () => {
      window.removeEventListener('beforeprint', start);
      window.removeEventListener('afterprint', end);
      print?.removeEventListener?.('change', onPrintChange);
    };
  }, []);

  return { mode, setMode, applied: printing ? ('light' as const) : mode };
}
