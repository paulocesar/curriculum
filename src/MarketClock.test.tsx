import { act, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import MarketClock from './MarketClock.tsx';
import { MARKETS } from './marketClock.ts';

afterEach(() => {
  vi.useRealTimers();
});

const at = (iso: string) => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(iso));
};

const group = (name: string) => screen.getByRole('group', { name });

describe('MarketClock', () => {
  it('shows the time of the chosen time zone above the clock', () => {
    at('2026-12-28T18:30:00Z');
    const { rerender } = render(<MarketClock lang="pt" timeZone="America/Sao_Paulo" />);
    const time = screen.getByTestId('market-time');
    expect(time).toHaveTextContent(/^15:30$/);
    const clock = screen.getByRole('img', { name: /Relógio de 24 horas/ });
    expect(time.compareDocumentPosition(clock) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    rerender(<MarketClock lang="pt" timeZone="Asia/Tokyo" />);
    expect(screen.getByTestId('market-time')).toHaveTextContent(/^03:30$/);
  });

  it('moves on every minute', () => {
    at('2026-12-28T18:30:00Z');
    render(<MarketClock lang="pt" timeZone="America/Sao_Paulo" />);
    act(() => vi.advanceTimersByTime(60_000));
    expect(screen.getByTestId('market-time')).toHaveTextContent(/^15:31$/);
  });

  it('lists the markets opening soon, open and closing soon, above the clock', () => {
    // Monday, 04:50 in São Paulo.
    at('2026-12-28T07:50:00Z');
    render(<MarketClock lang="pt" timeZone="America/Sao_Paulo" />);
    const opening = group('Abrem em até 20 min');
    expect(within(opening).getByText('LSE - London')).toBeInTheDocument();
    expect(within(opening).getAllByText('05:00 (em 10 min)')).toHaveLength(3);
    const open = group('Abertos');
    expect(within(open).getByText('SGX - Singapore').closest('li')).toHaveTextContent('até 06:00');
    expect(within(open).queryByText('LSE - London')).not.toBeInTheDocument();
    const closing = group('Fecham em até 20 min');
    expect(within(closing).getByText('HKEx - Hong Kong').closest('li')).toHaveTextContent('05:00 (em 10 min)');
    const clock = screen.getByRole('img', { name: /Relógio de 24 horas/ });
    expect(closing.compareDocumentPosition(clock) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('says when a list is empty', () => {
    at('2026-12-28T18:30:00Z');
    render(<MarketClock lang="en" timeZone="America/Sao_Paulo" />);
    expect(within(group('Opening within 20 min')).getByText('None')).toBeInTheDocument();
    expect(within(group('Closing within 20 min')).getByText('None')).toBeInTheDocument();
    expect(within(group('Open')).getByText('NYSE NASDAQ - New York').closest('li')).toHaveTextContent('until 06:00 PM');
  });

  it('draws every market on the clock, the open ones marked', () => {
    at('2026-12-28T07:50:00Z');
    render(<MarketClock lang="pt" timeZone="America/Sao_Paulo" />);
    const clock = screen.getByRole('img', { name: /Relógio de 24 horas/ });
    for (const m of MARKETS) expect(within(clock).getByText(m.name)).toBeInTheDocument();
    const arc = (name: string) => clock.querySelector(`[data-market="${name}"]`);
    expect(arc('SGX - Singapore')).toHaveAttribute('data-open', 'true');
    expect(arc('LSE - London')).toHaveAttribute('data-open', 'false');
  });
});
