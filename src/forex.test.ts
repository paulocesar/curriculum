import { describe, expect, it, vi } from 'vitest';
import {
  ACCOUNT_CURRENCIES,
  calculatePosition,
  convert,
  DEFAULT_FORM,
  type ForexForm,
  FOREX_RATES_KEY,
  loadRates,
  loadSelectedTemplate,
  loadTemplates,
  numberForCopy,
  PAIRS,
  pipSize,
  rememberTemplate,
  RATES_URL,
  saveTemplate,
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
  it('saves templates by name and loads them back, replacing a name already used', () => {
    expect(loadTemplates(localStorage)).toEqual({});
    saveTemplate('Swing', form({ stopLossPips: '50' }), localStorage);
    saveTemplate('Scalp', form({ stopLossPips: '5' }), localStorage);
    saveTemplate('Swing', form({ stopLossPips: '60' }), localStorage);
    const templates = loadTemplates(localStorage);
    expect(Object.keys(templates)).toEqual(['Scalp', 'Swing']);
    expect(templates.Swing.stopLossPips).toBe('60');
  });

  it('ignores a corrupted saved value', () => {
    localStorage.setItem('forex-templates', '{oops');
    expect(loadTemplates(localStorage)).toEqual({});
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
    saveTemplate('Swing', form({ stopLossPips: '50' }), localStorage);
    expect(loadSelectedTemplate(localStorage)).toBeNull();
    rememberTemplate('Swing', localStorage);
    expect(loadSelectedTemplate(localStorage)).toEqual({ name: 'Swing', form: form({ stopLossPips: '50' }) });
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
