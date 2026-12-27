import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { projectHref, projectFromRoute, RESUME_HREF, routeFromHash, STUDIES_HREF, useHashRoute } from './routes.ts';

describe('routeFromHash', () => {
  it('maps the studies hash to the studies page', () => {
    expect(routeFromHash(STUDIES_HREF)).toBe('studies');
    expect(routeFromHash('#/studies/')).toBe('studies');
  });

  it('maps a project hash to that project', () => {
    expect(projectHref('forex')).toBe('#/projects/forex');
    expect(routeFromHash('#/projects/forex')).toBe('projects/forex');
    expect(routeFromHash('#/projects/forex/')).toBe('projects/forex');
  });

  it('falls back to the résumé for anything else', () => {
    expect(routeFromHash('')).toBe('resume');
    expect(routeFromHash(RESUME_HREF)).toBe('resume');
    expect(routeFromHash('#/unknown')).toBe('resume');
    expect(routeFromHash('#/projects/unknown')).toBe('resume');
    expect(routeFromHash('#/projects')).toBe('resume');
  });
});

describe('projectFromRoute', () => {
  it('returns the project of a project route, or null', () => {
    expect(projectFromRoute('projects/forex')).toBe('forex');
    expect(projectFromRoute('studies')).toBeNull();
    expect(projectFromRoute('resume')).toBeNull();
  });
});

describe('useHashRoute', () => {
  it('follows hash changes', () => {
    const { result } = renderHook(() => useHashRoute());
    expect(result.current).toBe('resume');

    act(() => {
      window.location.hash = STUDIES_HREF;
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(result.current).toBe('studies');

    act(() => {
      window.location.hash = RESUME_HREF;
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(result.current).toBe('resume');
  });
});
