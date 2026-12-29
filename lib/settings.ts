import { CURRENCIES, type Currency } from './money';
import {
  parseAppearance,
  parseBooleanSetting,
  parseNumberSetting,
  type Appearance,
} from './validation';

export interface AppSettings {
  appearance: Appearance;
  currency: Currency;
  reminderDays: number;
  reminderHour: number;
  reminderMinute: number;
  calendarId: string;
  appLock: boolean;
  onboardingComplete: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = {
  appearance: 'system',
  currency: 'USD',
  reminderDays: 3,
  reminderHour: 9,
  reminderMinute: 0,
  calendarId: '',
  appLock: false,
  onboardingComplete: false,
};

export function parseSettings(raw: Record<string, string>): AppSettings {
  const currency = CURRENCIES.includes(raw.currency as Currency)
    ? (raw.currency as Currency)
    : DEFAULT_SETTINGS.currency;
  const [hourRaw, minuteRaw] = (raw.reminder_time ?? '09:00').split(':');
  const reminderHour = Math.min(23, Math.max(0, parseNumberSetting(hourRaw, DEFAULT_SETTINGS.reminderHour)));
  const reminderMinute = Math.min(59, Math.max(0, parseNumberSetting(minuteRaw, DEFAULT_SETTINGS.reminderMinute)));
  return {
    appearance: parseAppearance(raw.appearance),
    currency,
    reminderDays: Math.min(
      30,
      Math.max(0, Math.round(parseNumberSetting(raw.reminder_days, DEFAULT_SETTINGS.reminderDays))),
    ),
    reminderHour,
    reminderMinute,
    calendarId: raw.calendar_id ?? '',
    appLock: parseBooleanSetting(raw.app_lock),
    onboardingComplete: parseBooleanSetting(raw.onboarding_complete),
  };
}

export function settingsToRows(settings: Partial<AppSettings>): Record<string, string> {
  const rows: Record<string, string> = {};
  if (settings.appearance !== undefined) rows.appearance = settings.appearance;
  if (settings.currency !== undefined) rows.currency = settings.currency;
  if (settings.reminderDays !== undefined) rows.reminder_days = String(settings.reminderDays);
  if (settings.reminderHour !== undefined || settings.reminderMinute !== undefined) {
    const hour = settings.reminderHour ?? DEFAULT_SETTINGS.reminderHour;
    const minute = settings.reminderMinute ?? DEFAULT_SETTINGS.reminderMinute;
    rows.reminder_time = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  }
  if (settings.calendarId !== undefined) rows.calendar_id = settings.calendarId;
  if (settings.appLock !== undefined) rows.app_lock = settings.appLock ? '1' : '0';
  if (settings.onboardingComplete !== undefined) {
    rows.onboarding_complete = settings.onboardingComplete ? '1' : '0';
  }
  return rows;
}

export function reminderTimeLabel(hour: number, minute: number): string {
  const date = new Date(2000, 0, 1, hour, minute);
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}
