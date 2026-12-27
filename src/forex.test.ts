import { describe, expect, it, vi } from 'vitest';
import {
  ACCOUNT_CURRENCIES,
  applyTemplate,
  calculatePosition,
  convert,
  DEFAULT_FORM,
  deleteTemplate,
  type ForexForm,
  FOREX_RATES_KEY,
  loadRates,
  loadSelectedTemplate,
  loadTemplates,
  matchTemplate,
  numberForCopy,
  PAIRS,
  pipSize,
  rememberTemplate,
  RATES_URL,
  saveTemplate,
  stepTemplate,
  templateValues,
} from './forex.ts';

// EUR-based, like the ECB: 1 EUR = 1.1 USD = 165 JPY = 6 BRL, so USDJPY = 150.
const rates = { EUR: 1, USD: 1.1, JPY: 165, BRL: 6, GBP: 0.85 };

const form = (values: Partial<ForexForm>): ForexForm => ({
  ...DEFAULT_FORM,
  accountSize: '10000',
  riskPercent: '1',
  stopLossPips: '20',
  ...values,
});

describe('pairs and currencies', () => {
  it('lists the 28 majors and crosses, EURUSD first, in market order', () => {
    expect(PAIRS).toHaveLength(28);
    expect(PAIRS[0]).toBe('EURUSD');
    expect(PAIRS).toEqual(expect.arrayContaining(['USDJPY', 'EURGBP', 'GBPJPY', 'AUDNZD', 'CADCHF']));
    expect(PAIRS).not.toContain('USDEUR');
  });

  it('offers BRL as an account currency besides the pair currencies', () => {
    expect(ACCOUNT_CURRENCIES).toEqual(expect.arrayContaining(['USD', 'EUR', 'JPY', 'BRL']));
  });

  it('defaults to EURUSD with a USD account and 1 lot', () => {
    expect(DEFAULT_FORM).toMatchObject({ pair: 'EURUSD', accountCurrency: 'USD', lotSize: '1', lotUnit: 'lots' });
  });

  it('uses 0.01 pips for JPY quotes and 0.0001 otherwise', () => {
    expect(pipSize('EURUSD')).toBe(0.0001);
    expect(pipSize('USDJPY')).toBe(0.01);
  });

  it('converts between currencies through the EUR-based rates', () => {
    expect(convert(150, 'JPY', 'USD', rates)).toBeCloseTo(1);
    expect(convert(1.1, 'USD', 'BRL', rates)).toBeCloseTo(6);
  });
});

describe('calculatePosition', () => {
  it('sizes EURUSD on a USD account without any conversion', () => {
    expect(calculatePosition(form({}), rates)).toEqual({
      amountAtRisk: 100,
      units: 50000,
      lots: 0.5,
      miniLots: 5,
      microLots: 50,
    });
  });

  it('converts the pip value of a JPY quote to the account currency', () => {
    const result = calculatePosition(form({ pair: 'USDJPY' }), rates)!;
    expect(result.units).toBeCloseTo(75000);
    expect(result.lots).toBeCloseTo(0.75);
  });

  it('works on a BRL account', () => {
    const result = calculatePosition(form({ accountCurrency: 'BRL' }), rates)!;
    expect(result.amountAtRisk).toBe(100);
    expect(result.units).toBeCloseTo(9166.67, 1);
  });

  it('counts lots with a lot size given in units', () => {
    const result = calculatePosition(form({ lotSize: '10000', lotUnit: 'units' }), rates)!;
    expect(result.lots).toBeCloseTo(5);
    expect(result.miniLots).toBeCloseTo(50);
  });

  it('accepts a decimal comma', () => {
    expect(calculatePosition(form({ riskPercent: '0,5' }), rates)!.amountAtRisk).toBe(50);
  });

  it('returns null for empty, zero or negative values, or a missing rate', () => {
    expect(calculatePosition(form({ accountSize: '' }), rates)).toBeNull();
    expect(calculatePosition(form({ stopLossPips: '0' }), rates)).toBeNull();
    expect(calculatePosition(form({ riskPercent: '-1' }), rates)).toBeNull();
    expect(calculatePosition(form({ lotSize: 'abc' }), rates)).toBeNull();
    expect(calculatePosition(form({ pair: 'AUDCAD' }), rates)).toBeNull();
  });
});

const ecb = (date: string, quotes: Record<string, number>) =>
  new Response(JSON.stringify(Object.entries(quotes).map(([quote, rate]) => ({ date, base: 'EUR', quote, rate }))));

describe('loadRates', () => {
  it('fetches the ECB rates from Frankfurter with EUR as the base', async () => {
    const fetchImpl = vi.fn(async () => ecb('2026-12-24', { USD: 1.1, JPY: 165 }));
    const result = await loadRates({ fetchImpl, storage: localStorage });
    expect(fetchImpl).toHaveBeenCalledWith(RATES_URL);
    expect(RATES_URL).toContain('base=EUR');
    expect(RATES_URL).toContain('providers=ECB');
    expect(result).toEqual({ date: '2026-12-24', rates: { EUR: 1, USD: 1.1, JPY: 165 }, stale: false });
  });

  it('falls back to the last good copy when the fetch fails', async () => {
    await loadRates({ fetchImpl: async () => ecb('2026-12-23', { USD: 1.2 }), storage: localStorage });
    expect(localStorage.getItem(FOREX_RATES_KEY)).not.toBeNull();
    const result = await loadRates({ fetchImpl: async () => new Response('', { status: 500 }), storage: localStorage });
    expect(result).toEqual({ date: '2026-12-23', rates: { EUR: 1, USD: 1.2 }, stale: true });
  });

  it('fails when there is neither a response nor a saved copy', async () => {
    const fetchImpl = async () => {
      throw new TypeError('offline');
    };
    await expect(loadRates({ fetchImpl, storage: localStorage })).rejects.toThrow('offline');
  });
});

describe('templates', () => {
  it('saves templates by name without the stop loss and loads them back, replacing a name already used', () => {
    expect(loadTemplates(localStorage)).toEqual({});
    saveTemplate('Swing', form({ accountSize: '5000' }), localStorage);
    saveTemplate('Scalp', form({}), localStorage);
    saveTemplate('Swing', form({ accountSize: '6000' }), localStorage);
    const templates = loadTemplates(localStorage);
    expect(Object.keys(templates)).toEqual(['Scalp', 'Swing']);
    expect(templates.Swing).toEqual(templateValues(form({ accountSize: '6000' })));
    expect(templates.Swing).not.toHaveProperty('stopLossPips');
  });

  it('drops the stop loss of templates saved before it was left out', () => {
    localStorage.setItem('forex-templates', JSON.stringify({ Old: form({ stopLossPips: '50' }) }));
    expect(loadTemplates(localStorage).Old).not.toHaveProperty('stopLossPips');
  });

  it('ignores a corrupted saved value', () => {
    localStorage.setItem('forex-templates', '{oops');
    expect(loadTemplates(localStorage)).toEqual({});
  });

  it('deletes a template by name, keeping the others', () => {
    saveTemplate('Swing', form({ accountSize: '5000' }), localStorage);
    saveTemplate('Scalp', form({}), localStorage);
    deleteTemplate('Swing', localStorage);
    expect(Object.keys(loadTemplates(localStorage))).toEqual(['Scalp']);
    deleteTemplate('Gone', localStorage);
    expect(Object.keys(loadTemplates(localStorage))).toEqual(['Scalp']);
  });

  it('forgets a deleted template that was remembered, but not another one', () => {
    saveTemplate('Swing', form({}), localStorage);
    saveTemplate('Scalp', form({}), localStorage);
    rememberTemplate('Scalp', localStorage);
    deleteTemplate('Swing', localStorage);
    expect(loadSelectedTemplate(localStorage)?.name).toBe('Scalp');
    deleteTemplate('Scalp', localStorage);
    expect(localStorage.getItem('forex-selected-template')).toBeNull();
  });

  it('applies a template and keeps the stop loss already typed', () => {
    const values = templateValues(form({ pair: 'USDJPY', stopLossPips: '50' }));
    expect(applyTemplate(form({ stopLossPips: '12' }), values)).toEqual(form({ pair: 'USDJPY', stopLossPips: '12' }));
  });
});

describe('matchTemplate', () => {
  const templates = {
    Alpha: templateValues(form({ accountSize: '5000' })),
    Beta: templateValues(form({ accountSize: '5000' })),
    Iene: templateValues(form({ pair: 'USDJPY' })),
  };

  it('finds the template with the same values, whatever the stop loss', () => {
    expect(matchTemplate(form({ pair: 'USDJPY', stopLossPips: '99' }), templates, '')).toBe('Iene');
  });

  it('compares numbers by value', () => {
    expect(matchTemplate(form({ pair: 'USDJPY', accountSize: '10000.0', riskPercent: '1,0' }), templates, '')).toBe(
      'Iene',
    );
  });

  it('returns an empty name when nothing matches', () => {
    expect(matchTemplate(form({ accountSize: '1234' }), templates, 'Iene')).toBe('');
  });

  it('keeps the current template while it matches, else takes the first in order', () => {
    expect(matchTemplate(form({ accountSize: '5000' }), templates, 'Beta')).toBe('Beta');
    expect(matchTemplate(form({ accountSize: '5000' }), templates, 'Iene')).toBe('Alpha');
  });
});

describe('stepTemplate', () => {
  const names = ['A', 'B', 'C'];

  it('moves down and up the list, wrapping at the ends', () => {
    expect(stepTemplate(names, 'A', 1)).toBe('B');
    expect(stepTemplate(names, 'C', 1)).toBe('A');
    expect(stepTemplate(names, 'B', -1)).toBe('A');
    expect(stepTemplate(names, 'A', -1)).toBe('C');
  });

  it('starts at the first going down and at the last going up when none is selected', () => {
    expect(stepTemplate(names, '', 1)).toBe('A');
    expect(stepTemplate(names, '', -1)).toBe('C');
  });

  it('returns an empty name without templates', () => {
    expect(stepTemplate([], '', 1)).toBe('');
  });
});

describe('numberForCopy', () => {
  it('uses a decimal point and no thousands separator', () => {
    expect(numberForCopy(0.75, 2)).toBe('0.75');
    expect(numberForCopy(1234.5, 2)).toBe('1234.50');
    expect(numberForCopy(50000, 0)).toBe('50000');
  });

  it('rounds like the value on screen', () => {
    expect(numberForCopy(0.755, 2)).toBe((0.755).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
    expect(numberForCopy(0.123, 2)).toBe('0.12');
    expect(numberForCopy(9166.67, 0)).toBe('9167');
  });
});

describe('remembered template', () => {
  it('remembers the chosen template and loads it back with its values', () => {
    saveTemplate('Swing', form({}), localStorage);
    expect(loadSelectedTemplate(localStorage)).toBeNull();
    rememberTemplate('Swing', localStorage);
    expect(loadSelectedTemplate(localStorage)).toEqual({ name: 'Swing', values: templateValues(form({})) });
  });

  it('forgets the template when given null', () => {
    saveTemplate('Swing', form({}), localStorage);
    rememberTemplate('Swing', localStorage);
    rememberTemplate(null, localStorage);
    expect(loadSelectedTemplate(localStorage)).toBeNull();
    expect(localStorage.getItem('forex-selected-template')).toBeNull();
  });

  it('drops a remembered name that is no longer saved', () => {
    rememberTemplate('Gone', localStorage);
    expect(loadSelectedTemplate(localStorage)).toBeNull();
    expect(localStorage.getItem('forex-selected-template')).toBeNull();
  });
});
