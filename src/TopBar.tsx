import type { ReactNode } from 'react';
import Stack from '@mui/material/Stack';

/**
 * Top bar of every page: controls aligned to the right, hidden when printing.
 * Items are stretched to the same height (see TOP_HEIGHT in style.ts).
 */
export default function TopBar({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <Stack
      id={id}
      direction="row"
      spacing={1}
      className="no-print"
      sx={{ justifyContent: 'flex-end', alignItems: 'stretch', mb: 2 }}
    >
      {children}
    </Stack>
  );
}
