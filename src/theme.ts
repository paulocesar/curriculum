import { createTheme } from '@mui/material/styles';

export type ThemeMode = 'light' | 'dark';

/** localStorage key of the chosen theme. Also read by the script in index.html. */
export const THEME_KEY = 'theme';

/** Page background behind the card. Also hard-coded in the script in index.html. */
export const PAGE_BACKGROUND: Record<ThemeMode, string> = {
  light: '#f2f2f2',
  dark: '#121316',
};

const CARD_BACKGROUND: Record<ThemeMode, string> = {
  light: '#ffffff',
  dark: '#1e1f23',
};

/**
 * Colors of the pages that depend on the theme, set as CSS variables on
 * :root (see style.ts for the names the pages use).
 */
const COLORS: Record<ThemeMode, Record<string, string>> = {
  light: {
    '--accent': '#36383E',
    '--header': '#36383E',
    // ACCENT at 40% over white, kept opaque so overlapping borders (the
    // PT/EN divider) don't get darker.
    '--top-border': '#afafb2',
    '--top-hover': 'rgba(54, 56, 62, 0.06)',
    '--side-bar': '#d0d0d0',
    '--line': '#e0e0e0',
    '--code': '#f2f2f2',
    '--pre': '#f6f8fa',
    '--panel': '#f5f5f6',
    '--panel-line': '#e4e4e7',
    '--card': CARD_BACKGROUND.light,
    '--impact-high': '#d32f2f',
    '--impact-medium': '#ef6c00',
    '--impact-low': '#f9c80e',
    '--impact-holiday': '#9e9e9e',
  },
  dark: {
    '--accent': '#c5c8d0',
    '--header': '#2f3137',
    '--top-border': '#55575e',
    '--top-hover': 'rgba(255, 255, 255, 0.08)',
    '--side-bar': '#4a4c52',
    '--line': '#3a3c42',
    '--code': '#2a2c31',
    '--pre': '#25272c',
    '--panel': '#26282d',
    '--panel-line': '#3a3c42',
    '--card': CARD_BACKGROUND.dark,
    '--impact-high': '#ef5350',
    '--impact-medium': '#ffa726',
    '--impact-low': '#ffd54f',
    '--impact-holiday': '#8a8c92',
  },
};

export function themeCssVariables(mode: ThemeMode) {
  return COLORS[mode];
}

/** Saved theme, else the system preference, else light. */
export function detectThemeMode(): ThemeMode {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === 'light' || saved === 'dark') return saved;
  const prefersDark = typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches;
  return prefersDark ? 'dark' : 'light';
}

export function createAppTheme(mode: ThemeMode) {
  return createTheme({
    palette: {
      mode,
      background: {
        default: PAGE_BACKGROUND[mode],
        paper: CARD_BACKGROUND[mode],
      },
    },
  });
}
