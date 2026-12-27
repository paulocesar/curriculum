import { lazy, Suspense, type LazyExoticComponent, type ReactElement } from 'react';
import Container from '@mui/material/Container';
import App from './App.tsx';
import { CARD_BG } from './style.ts';
import type { ProjectId } from './projects.ts';
import { projectFromRoute, useHashRoute } from './routes.ts';

// Loaded on demand: the markdown renderer and the projects would otherwise
// make the résumé bundle much larger.
const Studies = lazy(() => import('./Studies.tsx'));
const projectPages: Record<ProjectId, LazyExoticComponent<() => ReactElement>> = {
  forex: lazy(() => import('./Forex.tsx')),
};

/** Page card (white in the light theme); picks the page from the URL hash. */
export default function Root() {
  const route = useHashRoute();
  const project = projectFromRoute(route);
  const Page = route === 'studies' ? Studies : project ? projectPages[project] : null;
  return (
    <Container
      maxWidth={route === 'studies' ? 'lg' : 'md'}
      sx={{ backgroundColor: CARD_BG, mt: 4, mb: 4, p: 3, borderRadius: 3 }}
    >
      {Page ? (
        <Suspense fallback={null}>
          <Page />
        </Suspense>
      ) : (
        <App />
      )}
    </Container>
  );
}
