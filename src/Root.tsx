import { lazy, Suspense } from 'react';
import Container from '@mui/material/Container';
import App from './App.tsx';
import { useHashRoute } from './routes.ts';

// Loaded on demand: the markdown renderer would otherwise make the résumé
// bundle much larger.
const Studies = lazy(() => import('./Studies.tsx'));

/** White page card; picks the page from the URL hash. */
export default function Root() {
  const route = useHashRoute();
  return (
    <Container
      maxWidth={route === 'studies' ? 'lg' : 'md'}
      sx={{ backgroundColor: 'white', mt: 4, mb: 4, p: 3, borderRadius: 3 }}
    >
      {route === 'studies' ? (
        <Suspense fallback={null}>
          <Studies />
        </Suspense>
      ) : (
        <App />
      )}
    </Container>
  );
}
