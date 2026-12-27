import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import TimeZonePicker from './TimeZonePicker.tsx';

// 12:37 in São Paulo.
const NOW = new Date('2026-12-27T15:37:00Z');

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(NOW);
});

afterEach(() => {
  vi.useRealTimers();
});

const button = () => screen.getByRole('button', { name: /Fuso horário/ });

describe('TimeZonePicker', () => {
  it('shows the time and the city of the time zone', () => {
    render(<TimeZonePicker lang="pt" timeZone="America/Sao_Paulo" chosen onChange={() => {}} />);
    expect(button()).toHaveTextContent(/^Fuso horário - 12:37 - São Paulo$/);
    // The full name and offset are left to the tooltip.
    expect(button()).toHaveAttribute('title', 'America/Sao_Paulo (GMT-3)');
  });

  it("tells in the tooltip when the zone is the browser's", () => {
    render(<TimeZonePicker lang="en" timeZone="America/Sao_Paulo" chosen={false} onChange={() => {}} />);
    expect(screen.getByRole('button', { name: /Time zone/ })).toHaveTextContent(/^Time zone - 12:37 PM - São Paulo$/);
    expect(screen.getByRole('button', { name: /Time zone/ })).toHaveAttribute(
      'title',
      'America/Sao_Paulo (GMT-3) (browser)',
    );
  });

  it('opens a searchable list of the time zones and hands over the choice', async () => {
    const onChange = vi.fn();
    render(<TimeZonePicker lang="pt" timeZone="America/Sao_Paulo" chosen onChange={onChange} />);
    await userEvent.click(button());
    await userEvent.type(screen.getByRole('combobox', { name: 'Fuso horário' }), 'Tokyo');
    await userEvent.click(screen.getByRole('option', { name: 'Asia/Tokyo (GMT+9)' }));
    expect(onChange).toHaveBeenCalledWith('Asia/Tokyo');
    expect(screen.queryByRole('combobox', { name: 'Fuso horário' })).not.toBeInTheDocument();
  });

  it('opens with an empty search, the zone in use as its placeholder', async () => {
    render(<TimeZonePicker lang="pt" timeZone="America/Sao_Paulo" chosen onChange={() => {}} />);
    await userEvent.click(button());
    const search = screen.getByRole('combobox', { name: 'Fuso horário' });
    expect(search).toHaveValue('');
    expect(search).toHaveAttribute('placeholder', 'America/Sao_Paulo (GMT-3)');
  });

  it('gives up on Escape', async () => {
    const onChange = vi.fn();
    render(<TimeZonePicker lang="pt" timeZone="America/Sao_Paulo" chosen onChange={onChange} />);
    await userEvent.click(button());
    await userEvent.keyboard('{Escape}');
    expect(button()).toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
  });
});
