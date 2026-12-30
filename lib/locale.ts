import { getCalendars, getLocales } from 'expo-localization';
import { CURRENCIES, type Currency } from './money';
import type { TimeFormat } from './validation';

const REGION_CURRENCY: Record<string, Currency> = {
  US: 'USD',
  GB: 'GBP',
  CA: 'CAD',
  AU: 'AUD',
  NZ: 'NZD',
  JP: 'JPY',
  CN: 'CNY',
  IN: 'INR',
  PH: 'PHP',
  SG: 'SGD',
  AE: 'AED',
  CH: 'CHF',
  HK: 'HKD',
  KR: 'KRW',
  BR: 'BRL',
  MX: 'MXN',
  ZA: 'ZAR',
  AT: 'EUR',
  BE: 'EUR',
  CY: 'EUR',
  DE: 'EUR',
  EE: 'EUR',
  ES: 'EUR',
  FI: 'EUR',
  FR: 'EUR',
  GR: 'EUR',
  IE: 'EUR',
  IT: 'EUR',
  LT: 'EUR',
  LU: 'EUR',
  LV: 'EUR',
  MT: 'EUR',
  NL: 'EUR',
  PT: 'EUR',
  SI: 'EUR',
  SK: 'EUR',
};

export interface LocaleDefaults {
  currency: Currency;
  timeFormat: TimeFormat;
  languageTag: string;
  regionCode: string | null;
}

export function detectLocaleDefaults(): LocaleDefaults {
  try {
    const locale = getLocales()[0];
    const calendar = getCalendars()[0];
    const code = locale?.currencyCode;
    const regionCode = locale?.regionCode ?? null;
    const currency =
      code && CURRENCIES.includes(code as Currency)
        ? (code as Currency)
        : regionCode && REGION_CURRENCY[regionCode]
          ? REGION_CURRENCY[regionCode]
          : 'USD';
    return {
      currency,
      timeFormat: calendar?.uses24hourClock ? '24h' : '12h',
      languageTag: locale?.languageTag ?? 'en-US',
      regionCode,
    };
  } catch {
    return { currency: 'USD', timeFormat: '12h', languageTag: 'en-US', regionCode: null };
  }
}
