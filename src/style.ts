// Shared colors used by both pages.
export const ACCENT = '#36383E';

// Border of the top bar controls: ACCENT at 40% over white, kept opaque so
// overlapping borders (the PT/EN divider) don't get darker.
export const TOP_BORDER = '#afafb2';

// Hover of the top bar controls (buttons and the PT/EN toggle).
export const TOP_HOVER = { borderColor: ACCENT, backgroundColor: 'rgba(54, 56, 62, 0.06)' } as const;

// Outlined top bar buttons (Studies, Résumé, Gist, Print), in the header's
// accent color instead of the theme blue.
export const topLinkSx = {
  color: ACCENT,
  borderColor: TOP_BORDER,
  '&:hover': TOP_HOVER,
} as const;
