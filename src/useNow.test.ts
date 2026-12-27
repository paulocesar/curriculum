import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useNow } from './useNow.ts';

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-12-28T18:30:40Z'));
});

afterEach(() => {
  vi.useRealTimers();
});

describe('useNow', () => {
  it('moves at the turn of each minute, not a minute after mounting', () => {
    const { result } = renderHook(() => useNow());
    expect(result.current.toISOString()).toBe('2026-12-28T18:30:40.000Z');
    act(() => vi.advanceTimersByTime(19_999));
    expect(result.current.toISOString()).toBe('2026-12-28T18:30:40.000Z');
    act(() => vi.advanceTimersByTime(1));
    expect(result.current.toISOString()).toBe('2026-12-28T18:31:00.000Z');
    act(() => vi.advanceTimersByTime(60_000));
    expect(result.current.toISOString()).toBe('2026-12-28T18:32:00.000Z');
  });

  it('stops when unmounted', () => {
    const { unmount } = renderHook(() => useNow());
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('moves at the turn of each second when asked', () => {
    vi.setSystemTime(new Date('2026-12-28T18:30:40.300Z'));
    const { result } = renderHook(() => useNow('second'));
    act(() => vi.advanceTimersByTime(699));
    expect(result.current.toISOString()).toBe('2026-12-28T18:30:40.300Z');
    act(() => vi.advanceTimersByTime(1));
    expect(result.current.toISOString()).toBe('2026-12-28T18:30:41.000Z');
    act(() => vi.advanceTimersByTime(1_000));
    expect(result.current.toISOString()).toBe('2026-12-28T18:30:42.000Z');
  });
});
