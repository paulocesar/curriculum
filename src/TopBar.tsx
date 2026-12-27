import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';

/**
 * Top bar of every page: controls on the right, hidden when printing, and
 * optionally `start` content on the left (the page title, and on the forex
 * page the time zone), which is printed unless it says otherwise. Controls
 * share one height (see TOP_HEIGHT in style.ts); on narrow screens they wrap
 * under the start content.
 */
export default function TopBar({ id, start, children }: { id?: string; start?: ReactNode; children: ReactNode }) {
  return (
    <Box
      component="header"
      id={id}
      // Without start content there is nothing to print (the résumé).
      className={start ? undefined : 'no-print'}
      sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 2 }}
    >
      {start && (
        <Stack direction="row" useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap', columnGap: 2, rowGap: 1, minWidth: 0 }}>
          {start}
        </Stack>
      )}
      <Stack direction="row" spacing={1} className="no-print" sx={{ alignItems: 'stretch', ml: 'auto' }}>
        {children}
      </Stack>
    </Box>
  );
}
