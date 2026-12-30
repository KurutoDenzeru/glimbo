import { centsToInput, formatMoney, parseAmountToCents } from '@/lib/money';

describe('formatMoney', () => {
  it('formats cents with currency decimals', () => {
    expect(formatMoney(1599, 'USD')).toBe('$15.99');
    expect(formatMoney(1200, 'JPY')).toBe('¥12');
  });
});

describe('parseAmountToCents', () => {
  it('parses plain and symbol-prefixed amounts', () => {
    expect(parseAmountToCents('15.99')).toBe(1599);
    expect(parseAmountToCents('$1,200.5')).toBe(120050);
    expect(parseAmountToCents('₱1,200.50')).toBe(120050);
    expect(parseAmountToCents('₹ 499')).toBe(49900);
    expect(parseAmountToCents(' 12 ')).toBe(1200);
  });

  it('rejects empty, zero, and over-precise input', () => {
    expect(parseAmountToCents('')).toBeNull();
    expect(parseAmountToCents('0')).toBeNull();
    expect(parseAmountToCents('1.234')).toBeNull();
    expect(parseAmountToCents('abc')).toBeNull();
  });
});

describe('centsToInput', () => {
  it('round-trips cents for the form field', () => {
    expect(centsToInput(1599)).toBe('15.99');
  });
});
