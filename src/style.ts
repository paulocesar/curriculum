// Shared colors used by all pages. They are CSS variables set per theme by
// ThemeModeProvider (values in theme.ts), so they follow the light/dark theme.
export const ACCENT = 'var(--accent)';

// Background of the résumé header (white text on it in both themes).
export const HEADER_BG = 'var(--header)';

// Border of the top bar controls, kept opaque so overlapping borders (the
// PT/EN divider) don't get darker.
export const TOP_BORDER = 'var(--top-border)';

// Hover of the top bar controls (buttons and the PT/EN toggle).
export const TOP_HOVER = { borderColor: ACCENT, backgroundColor: 'var(--top-hover)' } as const;

// Light lines: side bars, borders and separators.
export const SIDE_BAR = 'var(--side-bar)';
export const LINE = 'var(--line)';

// Backgrounds of inline code and code blocks in the studies.
export const CODE_BG = 'var(--code)';
export const PRE_BG = 'var(--pre)';

// Shaded panel (forex result) and the lines between its rows.
export const PANEL_BG = 'var(--panel)';
export const PANEL_LINE = 'var(--panel-line)';

// Impact of the events in the economic calendar (forex page).
export const IMPACT_COLORS = {
  High: 'var(--impact-high)',
  Medium: 'var(--impact-medium)',
  Low: 'var(--impact-low)',
  Holiday: 'var(--impact-holiday)',
} as const;

// Background of the page card.
export const CARD_BG = 'var(--card)';

// Height of every top bar control (buttons and the PT/EN toggle), so they
// match whatever the page: MUI's small buttons are shorter than its small
// toggle buttons.
export const TOP_HEIGHT = 38;

// Outlined top bar buttons (Studies, Résumé, Gist, Print), in the header's
// accent color instead of the theme blue.
export const topLinkSx = {
  color: ACCENT,
  borderColor: TOP_BORDER,
  height: TOP_HEIGHT,
  '&:hover': TOP_HOVER,
} as const;

// Form fields (forex page) at the height of the buttons beside them, so
// fields and buttons line up whatever their kind. Use with size="small".
export const fieldSx = { '& .MuiInputBase-root': { height: TOP_HEIGHT } } as const;

// Frame of the boxes of results and tables (forex result and calendar).
export const frameSx = { border: `1px solid ${LINE}`, borderRadius: 2, overflow: 'hidden' } as const;
