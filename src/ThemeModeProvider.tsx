import { useLayoutEffect, useMemo, type ReactNode } from 'react';
import CssBaseline from '@mui/material/CssBaseline';
import GlobalStyles from '@mui/material/GlobalStyles';
import { ThemeProvider } from '@mui/material/styles';
import { createAppTheme, PAGE_BACKGROUND, themeCssVariables } from './theme.ts';
import { ThemeModeContext, useThemeModeState } from './useThemeMode.ts';

/** MUI theme and page colors for the chosen theme (light while printing). */
export default function ThemeModeProvider({ children }: { children: ReactNode }) {
  const { mode, setMode, applied } = useThemeModeState();
  const theme = useMemo(() => createAppTheme(applied), [applied]);
  const value = useMemo(() => ({ mode, setMode }), [mode, setMode]);

  // Same as the script in index.html, which paints <html> before React loads.
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.style.colorScheme = applied;
    root.style.backgroundColor = PAGE_BACKGROUND[applied];
  }, [applied]);

  return (
    <ThemeModeContext value={value}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <GlobalStyles styles={{ ':root': themeCssVariables(applied) }} />
        {children}
      </ThemeProvider>
    </ThemeModeContext>
  );
}
