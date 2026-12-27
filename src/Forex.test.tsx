import { render, screen, waitFor, waitForElementToBeRemoved, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Forex from './Forex.tsx';
import { DEFAULT_FORM, FOREX_RATES_KEY, rememberTemplate, saveTemplate } from './forex.ts';
import { TIME_ZONE_KEY } from './timeZone.ts';

// The calendar has its own tests and fetch; here it only has to be there.
vi.mock('./ForexNews.tsx', () => ({
  default: ({ timeZone }: { timeZone: string }) => <p>Calendário econômico ({timeZone})</p>,
}));
vi.mock('./MarketClock.tsx', () => ({
  default: ({ timeZone }: { timeZone: string }) => <p>Relógio dos mercados ({timeZone})</p>,
}));

// 1 EUR = 1.1 USD = 165 JPY, so USDJPY = 150.
const ecb = () =>
  new Response(
    JSON.stringify([
      { date: '2026-12-24', base: 'EUR', quote: 'USD', rate: 1.1 },
      { date: '2026-12-24', base: 'EUR', quote: 'JPY', rate: 165 },
    ]),
  );

let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  localStorage.setItem('lang', 'pt');
  fetchMock = vi.fn(async () => ecb());
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true });
});

const field = (name: string) => screen.getByRole('spinbutton', { name });

async function fill(values: Record<string, string>) {
  for (const [name, value] of Object.entries(values)) {
    await userEvent.clear(field(name));
    await userEvent.type(field(name), value);
  }
}

async function choose(select: string, option: string) {
  await userEvent.click(screen.getByRole('combobox', { name: select }));
  await userEvent.click(screen.getByRole('option', { name: option }));
}

/** Value shown next to a result label. */
const result = (label: string) => screen.getByText(label, { selector: 'dt' }).nextElementSibling!.textContent;

const calculate = () => userEvent.click(screen.getByRole('button', { name: 'Calcular' }));

async function renderReady() {
  const view = render(<Forex />);
  await screen.findByText(/Cotações de referência do Banco Central Europeu de 24\/12\/2026/);
  return view;
}

const IENE = { ...DEFAULT_FORM, pair: 'USDJPY', accountSize: '10000', riskPercent: '1', stopLossPips: '30' };

describe('Forex page', () => {
  it('shows the calculator with EURUSD and a USD account by default', async () => {
    await renderReady();
    expect(screen.getByRole('heading', { level: 1, name: 'Forex' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Calculadora de Tamanho da Posição' })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Par de moedas' })).toHaveTextContent('EURUSD');
    expect(screen.getByRole('combobox', { name: 'Moeda da conta' })).toHaveTextContent('USD');
    expect(field('Tamanho do lote')).toHaveValue(1);
    expect(document.title).toBe('Forex — Paulo César Gonçalves');
    expect(screen.getByRole('link', { name: 'Currículo' })).toHaveAttribute('href', '#/');
    expect(screen.getByRole('button', { name: 'Tema escuro' })).toBeInTheDocument();
  });

  it('shows the economic calendar under the calculator', async () => {
    await renderReady();
    const calendar = screen.getByText(/^Calendário econômico/);
    const calculateButton = screen.getByRole('button', { name: 'Calcular' });
    expect(calculateButton.compareDocumentPosition(calendar) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('shows the time zone in the top bar, remembers a choice and gives it to the calendar', async () => {
    localStorage.setItem(TIME_ZONE_KEY, 'Asia/Tokyo');
    const view = await renderReady();
    const zone = screen.getByRole('button', { name: /Fuso horário/ });
    expect(zone).toHaveTextContent(/- Tokyo$/);
    // In the top bar, with the résumé link, right after the page title.
    const topBar = screen.getByRole('link', { name: 'Currículo' }).closest('header')!;
    const title = screen.getByRole('heading', { level: 1, name: 'Forex' });
    expect(topBar).toContainElement(title);
    expect(topBar).toContainElement(zone);
    expect(title.compareDocumentPosition(zone) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByText('Calendário econômico (Asia/Tokyo)')).toBeInTheDocument();

    await userEvent.click(zone);
    await userEvent.type(screen.getByRole('combobox', { name: 'Fuso horário' }), 'London');
    await userEvent.click(screen.getByRole('option', { name: /^Europe\/London/ }));
    expect(screen.getByRole('button', { name: /Fuso horário/ })).toHaveTextContent(/- London$/);
    expect(screen.getByText('Calendário econômico (Europe/London)')).toBeInTheDocument();
    // The market clock, below the calendar, follows the same zone.
    const clock = screen.getByText('Relógio dos mercados (Europe/London)');
    const calendar = screen.getByText('Calendário econômico (Europe/London)');
    expect(calendar.compareDocumentPosition(clock) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    view.unmount();
    await renderReady();
    expect(screen.getByRole('button', { name: /Fuso horário/ })).toHaveTextContent(/- London$/);
  });

  it('has no investment disclaimer', async () => {
    await renderReady();
    expect(screen.queryByText(/recomendação de investimento/)).not.toBeInTheDocument();
  });

  it('calculates the position size', async () => {
    await renderReady();
    await fill({ 'Tamanho da conta': '10000', 'Risco (%)': '1', 'Stop loss (pips)': '20' });
    await calculate();
    expect(result('Valor em risco')).toMatch(/US\$\s100,00/);
    expect(result('Tamanho da posição (unidades)')).toBe('50.000');
    expect(result('Lotes')).toBe('0,50');
    expect(result('Minilotes')).toBe('5,00');
    expect(result('Microlotes')).toBe('50,00');
  });

  it('converts the pip value with the exchange rates', async () => {
    await renderReady();
    await choose('Par de moedas', 'USDJPY');
    await fill({ 'Tamanho da conta': '10000', 'Risco (%)': '1', 'Stop loss (pips)': '20' });
    await calculate();
    expect(result('Tamanho da posição (unidades)')).toBe('75.000');
    expect(result('Lotes')).toBe('0,75');
  });

  it('copies each size with a decimal point and no thousands separator', async () => {
    const writeText = vi.fn(async () => {});
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    await renderReady();
    await fill({ 'Tamanho da conta': '10000', 'Risco (%)': '1', 'Stop loss (pips)': '20' });
    await calculate();

    const expected: Record<string, string> = {
      'Tamanho da posição (unidades)': '50000',
      Lotes: '0.50',
      Minilotes: '5.00',
      Microlotes: '50.00',
    };
    for (const [label, text] of Object.entries(expected)) {
      await userEvent.click(screen.getByRole('button', { name: `Copiar: ${label}` }));
      expect(writeText).toHaveBeenLastCalledWith(text);
    }
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Copiado!');
    expect(screen.queryByRole('button', { name: /Copiar: Valor em risco/ })).not.toBeInTheDocument();
  });

  it('asks for valid values instead of calculating', async () => {
    await renderReady();
    await calculate();
    expect(screen.getByText('Preencha todos os campos com valores maiores que zero.')).toBeInTheDocument();
    expect(screen.queryByText('Valor em risco')).not.toBeInTheDocument();
  });

  it('resets the form and the result', async () => {
    await renderReady();
    await choose('Par de moedas', 'USDJPY');
    await fill({ 'Tamanho da conta': '10000', 'Risco (%)': '1', 'Stop loss (pips)': '20' });
    await calculate();
    await userEvent.click(screen.getByRole('button', { name: 'Reiniciar' }));
    expect(screen.getByRole('combobox', { name: 'Par de moedas' })).toHaveTextContent('EURUSD');
    expect(field('Tamanho da conta')).toHaveValue(null);
    expect(screen.queryByText('Valor em risco')).not.toBeInTheDocument();
  });

  it('saves a template without the stop loss and loads it back', async () => {
    await renderReady();
    await choose('Par de moedas', 'USDJPY');
    await fill({ 'Tamanho da conta': '5000', 'Stop loss (pips)': '30' });
    await userEvent.click(screen.getByRole('button', { name: 'Salvar modelo' }));
    const dialog = screen.getByRole('dialog');
    await userEvent.type(within(dialog).getByRole('textbox', { name: 'Nome do modelo' }), 'Iene');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Salvar' }));
    await waitForElementToBeRemoved(dialog);

    await userEvent.click(screen.getByRole('button', { name: 'Reiniciar' }));
    await choose('Selecionar modelo', 'Iene');
    expect(screen.getByRole('combobox', { name: 'Par de moedas' })).toHaveTextContent('USDJPY');
    expect(field('Tamanho da conta')).toHaveValue(5000);
    expect(field('Stop loss (pips)')).toHaveValue(null);
  });

  it('shows an error with a retry button when the rates cannot be loaded', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('offline'));
    render(<Forex />);
    expect(await screen.findByText('Não foi possível carregar as cotações.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Calcular' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByText(/Cotações de referência/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Calcular' })).toBeEnabled();
  });

  it('uses the last saved rates when they cannot be updated', async () => {
    localStorage.setItem(FOREX_RATES_KEY, JSON.stringify({ date: '2026-12-20', rates: { EUR: 1, USD: 1.1 } }));
    fetchMock.mockRejectedValueOnce(new TypeError('offline'));
    render(<Forex />);
    expect(await screen.findByText(/de 20\/12\/2026/)).toBeInTheDocument();
    expect(screen.getByText('Não foi possível atualizar as cotações; usando as últimas salvas.')).toBeInTheDocument();
  });

  it('switches to English', async () => {
    await renderReady();
    await userEvent.click(screen.getByRole('button', { name: 'English' }));
    expect(screen.getByRole('heading', { name: 'Position Size Calculator' })).toBeInTheDocument();
    expect(screen.getByText(/reference rates of 12\/24\/2026/)).toBeInTheDocument();
  });

  it('remembers the chosen template after a reload', async () => {
    saveTemplate('Euro', { ...DEFAULT_FORM, accountSize: '2000' });
    saveTemplate('Iene', IENE);
    const first = await renderReady();
    await choose('Selecionar modelo', 'Iene');
    first.unmount();

    await renderReady();
    expect(screen.getByRole('combobox', { name: 'Selecionar modelo' })).toHaveTextContent('Iene');
    expect(screen.getByRole('combobox', { name: 'Par de moedas' })).toHaveTextContent('USDJPY');
    expect(field('Tamanho da conta')).toHaveValue(10000);
    expect(screen.queryByText('Valor em risco')).not.toBeInTheDocument();
  });

  it('remembers a template just saved', async () => {
    const first = await renderReady();
    await fill({ 'Tamanho da conta': '7000' });
    await userEvent.click(screen.getByRole('button', { name: 'Salvar modelo' }));
    const dialog = screen.getByRole('dialog');
    await userEvent.type(within(dialog).getByRole('textbox', { name: 'Nome do modelo' }), 'Novo{Enter}');
    await waitForElementToBeRemoved(dialog);
    first.unmount();

    await renderReady();
    expect(screen.getByRole('combobox', { name: 'Selecionar modelo' })).toHaveTextContent('Novo');
    expect(field('Tamanho da conta')).toHaveValue(7000);
  });

  it('forgets the template on reset', async () => {
    saveTemplate('Iene', IENE);
    rememberTemplate('Iene');
    const first = await renderReady();
    await userEvent.click(screen.getByRole('button', { name: 'Reiniciar' }));
    first.unmount();

    await renderReady();
    expect(screen.getByRole('combobox', { name: 'Par de moedas' })).toHaveTextContent('EURUSD');
    expect(field('Tamanho da conta')).toHaveValue(null);
  });

  it('focuses the stop loss of a remembered template, so typing the pips and Enter calculates', async () => {
    saveTemplate('Iene', IENE);
    rememberTemplate('Iene');
    await renderReady();
    expect(field('Stop loss (pips)')).toHaveFocus();
    await userEvent.keyboard('15{Enter}');
    expect(field('Stop loss (pips)')).toHaveValue(15);
    // 100 USD / (15 pips × 0.01 JPY / 150) = 100,000 units.
    expect(result('Tamanho da posição (unidades)')).toBe('100.000');
  });

  it('focuses the stop loss when switching templates', async () => {
    saveTemplate('Euro', { ...DEFAULT_FORM, accountSize: '10000', riskPercent: '1', stopLossPips: '40' });
    saveTemplate('Iene', IENE);
    rememberTemplate('Euro');
    await renderReady();
    await choose('Selecionar modelo', 'Iene');
    await waitFor(() => expect(field('Stop loss (pips)')).toHaveFocus());
    await userEvent.keyboard('15{Enter}');
    expect(field('Stop loss (pips)')).toHaveValue(15);
    expect(result('Tamanho da posição (unidades)')).toBe('100.000');
  });

  describe('saving a template', () => {
    async function openSaveDialog() {
      await renderReady();
      await choose('Par de moedas', 'USDJPY');
      await fill({ 'Tamanho da conta': '10000', 'Risco (%)': '1', 'Stop loss (pips)': '30' });
      await userEvent.click(screen.getByRole('button', { name: 'Salvar modelo' }));
      const dialog = screen.getByRole('dialog');
      await userEvent.type(within(dialog).getByRole('textbox', { name: 'Nome do modelo' }), 'Iene');
      return dialog;
    }

    it('focuses the stop loss after saving with Enter, so typing the pips and Enter calculates', async () => {
      const dialog = await openSaveDialog();
      await userEvent.keyboard('{Enter}');
      await waitForElementToBeRemoved(dialog);
      await waitFor(() => expect(field('Stop loss (pips)')).toHaveFocus());
      await userEvent.keyboard('15{Enter}');
      expect(field('Stop loss (pips)')).toHaveValue(15);
      expect(result('Tamanho da posição (unidades)')).toBe('100.000');
    });

    it('focuses the stop loss after saving with the button', async () => {
      const dialog = await openSaveDialog();
      await userEvent.click(within(dialog).getByRole('button', { name: 'Salvar' }));
      await waitForElementToBeRemoved(dialog);
      await waitFor(() => expect(field('Stop loss (pips)')).toHaveFocus());
    });

    it('gives the focus back to the save button on cancel', async () => {
      const dialog = await openSaveDialog();
      await userEvent.click(within(dialog).getByRole('button', { name: 'Cancelar' }));
      await waitForElementToBeRemoved(dialog);
      await waitFor(() => expect(screen.getByRole('button', { name: 'Salvar modelo' })).toHaveFocus());
    });
  });

  describe('deleting a template', () => {
    const deleteButton = () => screen.getByRole('button', { name: 'Remover modelo' });

    async function askToDelete() {
      saveTemplate('Euro', { ...DEFAULT_FORM, accountSize: '2000', riskPercent: '1' });
      saveTemplate('Iene', IENE);
      rememberTemplate('Iene');
      const view = await renderReady();
      await userEvent.click(deleteButton());
      return { view, dialog: screen.getByRole('dialog') };
    }

    it('is disabled while no template is selected', async () => {
      saveTemplate('Iene', IENE);
      await renderReady();
      expect(deleteButton()).toBeDisabled();
    });

    it('deletes the selected template after confirming, keeping the fields, and focuses the stop loss', async () => {
      const { view, dialog } = await askToDelete();
      expect(dialog).toHaveTextContent('Remover o modelo “Iene”?');
      await userEvent.click(within(dialog).getByRole('button', { name: 'Remover' }));
      await waitForElementToBeRemoved(dialog);
      await waitFor(() => expect(field('Stop loss (pips)')).toHaveFocus());
      expect(field('Tamanho da conta')).toHaveValue(10000);
      expect(deleteButton()).toBeDisabled();
      await userEvent.click(screen.getByRole('combobox', { name: 'Selecionar modelo' }));
      expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['Euro']);
      view.unmount();

      await renderReady();
      expect(field('Tamanho da conta')).toHaveValue(null);
    });

    it('keeps the template on cancel, giving the focus back to the button', async () => {
      const { dialog } = await askToDelete();
      await userEvent.click(within(dialog).getByRole('button', { name: 'Cancelar' }));
      await waitForElementToBeRemoved(dialog);
      await waitFor(() => expect(deleteButton()).toHaveFocus());
      expect(screen.getByRole('combobox', { name: 'Selecionar modelo' })).toHaveTextContent('Iene');
    });

    it('disables the template list once the last one is deleted', async () => {
      saveTemplate('Iene', IENE);
      rememberTemplate('Iene');
      await renderReady();
      await userEvent.click(deleteButton());
      const dialog = screen.getByRole('dialog');
      await userEvent.click(within(dialog).getByRole('button', { name: 'Remover' }));
      await waitForElementToBeRemoved(dialog);
      expect(screen.getByRole('combobox', { name: 'Selecionar modelo' })).toHaveAttribute('aria-disabled', 'true');
    });
  });

  it('focuses nothing without a remembered template', async () => {
    await renderReady();
    expect(document.body).toHaveFocus();
  });

  it('calculates when Enter is pressed in a field', async () => {
    await renderReady();
    await fill({ 'Tamanho da conta': '10000', 'Risco (%)': '1' });
    await userEvent.type(field('Stop loss (pips)'), '20{Enter}');
    expect(result('Lotes')).toBe('0,50');
  });

  it('asks for valid values when Enter is pressed with empty fields', async () => {
    await renderReady();
    await userEvent.type(field('Tamanho da conta'), '{Enter}');
    expect(screen.getByText('Preencha todos os campos com valores maiores que zero.')).toBeInTheDocument();
  });

  it('shows a tip about Enter and the arrows', async () => {
    await renderReady();
    expect(screen.getByText('Dica: Enter calcula; ↑ ↓ trocam o modelo')).toBeInTheDocument();
  });

  describe('arrow keys', () => {
    const templateSelect = () => screen.getByRole('combobox', { name: 'Selecionar modelo' });

    beforeEach(() => {
      saveTemplate('A', { ...DEFAULT_FORM, accountSize: '5000', riskPercent: '1' });
      saveTemplate('B', IENE);
      saveTemplate('C', { ...DEFAULT_FORM, accountSize: '8000', riskPercent: '2' });
    });

    it('switch templates from a number field, wrapping at the ends, keeping the stop loss and focusing it', async () => {
      await renderReady();
      await userEvent.type(field('Stop loss (pips)'), '20');
      await userEvent.click(field('Risco (%)'));
      await userEvent.keyboard('{ArrowDown}');
      expect(templateSelect()).toHaveTextContent('A');
      expect(field('Tamanho da conta')).toHaveValue(5000);
      await waitFor(() => expect(field('Stop loss (pips)')).toHaveFocus());
      expect(field('Stop loss (pips)')).toHaveValue(20);

      await userEvent.keyboard('{ArrowDown}');
      expect(templateSelect()).toHaveTextContent('B');
      expect(screen.getByRole('combobox', { name: 'Par de moedas' })).toHaveTextContent('USDJPY');
      await userEvent.keyboard('{ArrowDown}{ArrowDown}');
      expect(templateSelect()).toHaveTextContent('A');
      await userEvent.keyboard('{ArrowUp}');
      expect(templateSelect()).toHaveTextContent('C');
      expect(field('Stop loss (pips)')).toHaveValue(20);
    });

    it('also work from the lot size field', async () => {
      await renderReady();
      await userEvent.click(field('Tamanho do lote'));
      await userEvent.keyboard('{ArrowUp}');
      expect(templateSelect()).toHaveTextContent('C');
    });

    it('keep working as usual in a field with a list', async () => {
      await renderReady();
      screen.getByRole('combobox', { name: 'Par de moedas' }).focus();
      await userEvent.keyboard('{ArrowDown}');
      expect(screen.getByRole('listbox')).toBeInTheDocument();
      // The open list hides the rest of the page from the accessibility tree.
      expect(screen.getByRole('combobox', { name: 'Selecionar modelo', hidden: true })).not.toHaveTextContent(/[ABC]/);
    });

    it('do nothing with a modifier key', async () => {
      await renderReady();
      await userEvent.click(field('Risco (%)'));
      await userEvent.keyboard('{Shift>}{ArrowDown}{/Shift}');
      expect(templateSelect()).not.toHaveTextContent(/[ABC]/);
    });
  });

  describe('matching templates', () => {
    const templateSelect = () => screen.getByRole('combobox', { name: 'Selecionar modelo' });

    it('selects the template matching the fields, or none', async () => {
      saveTemplate('Iene', IENE);
      saveTemplate('Euro', { ...DEFAULT_FORM, accountSize: '2000', riskPercent: '1' });
      await renderReady();
      await fill({ 'Tamanho da conta': '2000', 'Risco (%)': '1' });
      expect(templateSelect()).toHaveTextContent('Euro');
      await choose('Par de moedas', 'USDJPY');
      expect(templateSelect()).not.toHaveTextContent(/Euro|Iene/);
      await fill({ 'Tamanho da conta': '10000' });
      expect(templateSelect()).toHaveTextContent('Iene');
    });

    it('keeps the template while only the stop loss changes', async () => {
      saveTemplate('Iene', IENE);
      rememberTemplate('Iene');
      await renderReady();
      await userEvent.keyboard('25');
      expect(templateSelect()).toHaveTextContent('Iene');
    });

    it('remembers the matched template, or none, for the next reload', async () => {
      saveTemplate('Iene', IENE);
      rememberTemplate('Iene');
      const first = await renderReady();
      await fill({ 'Tamanho da conta': '999' });
      first.unmount();

      const second = await renderReady();
      expect(screen.getByRole('combobox', { name: 'Par de moedas' })).toHaveTextContent('EURUSD');
      await choose('Par de moedas', 'USDJPY');
      await fill({ 'Tamanho da conta': '10000', 'Risco (%)': '1' });
      expect(templateSelect()).toHaveTextContent('Iene');
      second.unmount();

      await renderReady();
      expect(templateSelect()).toHaveTextContent('Iene');
    });
  });
});
