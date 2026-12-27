// Small side projects reachable from the "Projects" menu of the résumé. Each
// one has a page at `#/projects/<id>` (see routes.ts), a label in the `ui`
// strings of both languages (resume.ts) and a lazy-loaded page in Root.tsx.
export const PROJECTS = ['forex'] as const;

export type ProjectId = (typeof PROJECTS)[number];

export function isProjectId(id: string): id is ProjectId {
  return (PROJECTS as readonly string[]).includes(id);
}
