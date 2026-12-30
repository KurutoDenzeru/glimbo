export const CURRENCIES = [
  'USD',
  'EUR',
  'GBP',
  'CAD',
  'AUD',
  'JPY',
  'CNY',
  'INR',
  'PHP',
  'SGD',
  'AED',
  'CHF',
  'HKD',
  'KRW',
  'NZD',
  'BRL',
  'MXN',
  'ZAR',
] as const;
export type Currency = (typeof CURRENCIES)[number];

export const CURRENCY_LABELS: Record<Currency, string> = {
  USD: 'USD ($)',
  EUR: 'EUR (€)',
  GBP: 'GBP (£)',
  CAD: 'CAD (C$)',
  AUD: 'AUD (A$)',
  JPY: 'JPY (¥)',
  CNY: 'CNY (¥)',
  INR: 'INR (₹)',
  PHP: 'PHP (₱)',
  SGD: 'SGD (S$)',
  AED: 'AED (د.إ)',
  CHF: 'CHF (Fr)',
  HKD: 'HKD (HK$)',
  KRW: 'KRW (₩)',
  NZD: 'NZD (NZ$)',
  BRL: 'BRL (R$)',
  MXN: 'MXN (MX$)',
  ZAR: 'ZAR (R)',
};

export function formatMoney(cents: number, currency: string = 'USD'): string {
  const fractionDigits = currency === 'JPY' || currency === 'KRW' ? 0 : 2;
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    }).format(cents / 100);
  } catch {
    return `${(cents / 100).toFixed(fractionDigits)} ${currency}`;
  }
}

export function parseAmountToCents(input: string): number | null {
  const cleaned = input.trim().replace(/,/g, '').replace(/[^\d.-]/g, '');
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  const cents = Math.round(Number(cleaned) * 100);
  return Number.isFinite(cents) && cents > 0 ? cents : null;
}

export function centsToInput(cents: number): string {
  return (cents / 100).toFixed(2);
}
