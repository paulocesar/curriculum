// Hash-based routing: GitHub Pages serves only index.html, so pages are told
// apart by the URL hash (`#/studies`, `#/projects/forex`) instead of the path.
import { useSyncExternalStore } from 'react';
import { isProjectId, type ProjectId } from './projects.ts';

export type Route = 'resume' | 'studies' | `projects/${ProjectId}`;

export const RESUME_HREF = '#/';
export const STUDIES_HREF = '#/studies';

export function projectHref(id: ProjectId): string {
  return `#/projects/${id}`;
}

export function routeFromHash(hash: string): Route {
  if (/^#\/studies\/?$/.test(hash)) return 'studies';
  const project = /^#\/projects\/([\w-]+)\/?$/.exec(hash)?.[1];
  return project && isProjectId(project) ? `projects/${project}` : 'resume';
}

export function projectFromRoute(route: Route): ProjectId | null {
  return route.startsWith('projects/') ? (route.slice('projects/'.length) as ProjectId) : null;
}

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

export function useHashRoute(): Route {
  return useSyncExternalStore(subscribe, () => routeFromHash(window.location.hash));
}
