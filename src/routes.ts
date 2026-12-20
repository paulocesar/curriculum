// Hash-based routing: GitHub Pages serves only index.html, so pages are told
// apart by the URL hash (`#/studies`) instead of the path.
import { useSyncExternalStore } from 'react';

export type Route = 'resume' | 'studies';

export const RESUME_HREF = '#/';
export const STUDIES_HREF = '#/studies';

export function routeFromHash(hash: string): Route {
  return /^#\/studies\/?$/.test(hash) ? 'studies' : 'resume';
}

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

export function useHashRoute(): Route {
  return useSyncExternalStore(subscribe, () => routeFromHash(window.location.hash));
}
