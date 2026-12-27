import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ForexNews from './ForexNews.tsx';
import { FOREX_NEWS_KEY, NEWS_RETRY_MS, type NewsEvent } from './forexNews.ts';

const event = (values: Partial<NewsEvent>): NewsEvent => ({
  title: 'Retail Sales y/y',
  country: 'JPY',
  date: '2026-12-27T18:50:00-05:00',
  impact: 'Low',
  forecast: '2.7%',
  previous: '3.6%',
  ...values,
});

const feed = [
  event({ title: 'Bank Holiday', country: 'NZD', date: '2026-12-27T15:00:00-05:00', impact: 'Holiday', forecast: '', previous: '' }),
  event({ title: 'BOJ Summary of Opinions', forecast: '', previous: '' }),
  event({}),
  event({ title: 'CB Consumer Confidence', country: 'USD', date: '2026-12-29T10:00:00-05:00', impact: 'High' }),
];

// 12:37 in São Paulo, 00:37 of the next day in Tokyo.
const NOW = new Date('2026-12-27T15:37:00Z');

let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(NOW);
  fetchMock = vi.fn(async () => new Response(JSON.stringify(feed)));
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const row = (title: string) => screen.getByText(title).closest('tr')!;

async function renderReady(timeZone = 'America/Sao_Paulo') {
  const view = render(<ForexNews lang="pt" timeZone={timeZone} />);
  await screen.findByText('BOJ Summary of Opinions');
  return view;
}

describe('ForexNews', () => {
  it("shows today's events at the times of the chosen time zone", async () => {
    await renderReady();
    expect(screen.getByRole('heading', { level: 2, name: 'Calendário econômico' })).toBeInTheDocument();
    expect(screen.getByTestId('news-day')).toHaveTextContent(/^Hoje:/);
    expect(within(row('Bank Holiday')).getByText('Dia inteiro')).toBeInTheDocument();
    expect(within(row('Bank Holiday')).getByRole('img', { name: 'Feriado' })).toBeInTheDocument();
    expect(within(row('BOJ Summary of Opinions')).getByText('20:50')).toBeInTheDocument();
    const retail = row('Retail Sales y/y');
    // At the same time as the row above: the time is not repeated.
    expect(within(retail).queryByText('20:50')).not.toBeInTheDocument();
    expect(within(retail).getByText('JPY')).toBeInTheDocument();
    expect(within(retail).getByRole('img', { name: 'Baixo' })).toBeInTheDocument();
    expect(within(retail).getByText('2.7%')).toBeInTheDocument();
    expect(within(retail).getByText('3.6%')).toBeInTheDocument();
    expect(screen.queryByText('CB Consumer Confidence')).not.toBeInTheDocument();
  });

  it('marks the next event', async () => {
    await renderReady();
    expect(within(row('BOJ Summary of Opinions')).getByLabelText('Próximo evento')).toBeInTheDocument();
    expect(within(row('Retail Sales y/y')).queryByLabelText('Próximo evento')).not.toBeInTheDocument();
  });

  it('moves between the days of the week', async () => {
    await renderReady();
    expect(screen.getByRole('button', { name: 'Dia anterior' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Próximo dia' }));
    expect(screen.getByTestId('news-day')).not.toHaveTextContent('Hoje');
    const confidence = row('CB Consumer Confidence');
    expect(within(confidence).getByText('12:00')).toBeInTheDocument();
    expect(within(confidence).getByRole('img', { name: 'Alto' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Próximo dia' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Dia anterior' }));
    expect(screen.getByText('BOJ Summary of Opinions')).toBeInTheDocument();
  });

  it('follows the time zone it is given', async () => {
    const view = await renderReady();
    view.rerender(<ForexNews lang="pt" timeZone="Asia/Tokyo" />);
    // Already the 28th in Tokyo: the JPY releases are this morning.
    expect(screen.getByTestId('news-day')).toHaveTextContent(/^Hoje:/);
    expect(within(row('BOJ Summary of Opinions')).getByText('08:50')).toBeInTheDocument();
  });

  it('has no time zone control of its own', async () => {
    await renderReady();
    expect(screen.queryByRole('button', { name: /Fuso horário/ })).not.toBeInTheDocument();
  });

  it('shows the last saved calendar when it cannot be updated', async () => {
    localStorage.setItem(FOREX_NEWS_KEY, JSON.stringify(feed));
    fetchMock.mockRejectedValueOnce(new TypeError('offline'));
    await renderReady();
    expect(screen.getByText(/Não foi possível atualizar o calendário/)).toBeInTheDocument();
  });

  it('shows an error with a retry when there is no calendar at all', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('offline'));
    render(<ForexNews lang="pt" timeZone="America/Sao_Paulo" />);
    expect(await screen.findByText('Não foi possível carregar o calendário.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByText('BOJ Summary of Opinions')).toBeInTheDocument();
  });

  it('says the calendar is being prepared while it is not published, and tries again by itself', async () => {
    // Fake timers: the wait is skipped, not waited for.
    vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] });
    vi.setSystemTime(NOW);
    fetchMock.mockResolvedValueOnce(new Response('', { status: 404 }));
    render(<ForexNews lang="pt" timeZone="America/Sao_Paulo" />);
    await act(() => vi.advanceTimersByTimeAsync(0));
    expect(screen.getByText(/O calendário ainda está sendo preparado/)).toBeInTheDocument();
    expect(screen.queryByText('Não foi possível carregar o calendário.')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await act(() => vi.advanceTimersByTimeAsync(NEWS_RETRY_MS - 1));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await act(() => vi.advanceTimersByTimeAsync(1));
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(screen.getByText('BOJ Summary of Opinions')).toBeInTheDocument();
  });

  it('stops trying again once it is gone', async () => {
    vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] });
    vi.setSystemTime(NOW);
    fetchMock.mockResolvedValueOnce(new Response('', { status: 404 }));
    const view = render(<ForexNews lang="pt" timeZone="America/Sao_Paulo" />);
    await act(() => vi.advanceTimersByTimeAsync(0));
    expect(vi.getTimerCount()).toBeGreaterThan(0);
    view.unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('says when the week has no events', async () => {
    fetchMock.mockResolvedValueOnce(new Response('[]'));
    render(<ForexNews lang="pt" timeZone="America/Sao_Paulo" />);
    expect(await screen.findByText('Nenhum evento nesta semana.')).toBeInTheDocument();
  });

  it('credits the source', async () => {
    await renderReady();
    expect(screen.getByRole('link', { name: 'Forex Factory' })).toHaveAttribute(
      'href',
      'https://www.forexfactory.com/calendar',
    );
  });
});
