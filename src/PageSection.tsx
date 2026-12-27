import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { ACCENT } from './style.ts';

/** The h1 of a page, in its top bar (see TopBar's `start`). */
export function PageTitle({ children }: { children: ReactNode }) {
  return (
    <Typography variant="h4" component="h1" sx={{ fontWeight: 600, color: ACCENT }}>
      {children}
    </Typography>
  );
}

/**
 * A section of a page under its h1: an h2 title and its content, spaced the
 * same way everywhere (the forex calculator and the economic calendar).
 */
export default function PageSection({
  title,
  className,
  children,
}: {
  title: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Box component="section" className={className} sx={{ mt: 5, '&:first-of-type': { mt: 0 } }}>
      <Typography variant="h5" component="h2" sx={{ fontWeight: 600, color: ACCENT, mb: 2 }}>
        {title}
      </Typography>
      {children}
    </Box>
  );
}

/** A note under a section (sources, disclaimers), in the same style everywhere. */
export function SectionNote({ children }: { children: ReactNode }) {
  return (
    <Typography variant="body2" color="text.secondary">
      {children}
    </Typography>
  );
}
