import { BILLING_CYCLES, type BillingCycle } from './billing';
import type { UpcomingSort } from './calendar-view';
import { REMINDER_MODE_VALUES } from '@/db/schema';
import { CURRENCIES, type Currency } from './money';
import {
  CATEGORIES,
  parseAppearance,
  parseBooleanSetting,
  parseFontSize,
  parseNumberSetting,
  parseTimeFormat,
  parseWeekStart,
  type Appearance,
  type FontSize,
  type TimeFormat,
  type WeekStart,
} from './validation';

export type ReminderMode = (typeof REMINDER_MODE_VALUES)[number];

export const TRASH_RETENTION_DAYS = [7, 14, 30, 90] as const;

export function trashRetentionLabel(days: number): string {
  if (days === 14) return '2 weeks';
  if (days === 90) return '90 days';
  return `${days} days`;
}

export interface AppSettings {
  appearance: Appearance;
  dyslexicFont: boolean;
  fontSize: FontSize;
  highContrast: boolean;
  reduceMotion: boolean;
  haptics: boolean;
  currency: Currency;
  timeFormat: TimeFormat;
  reminderDays: number;
  reminderHour: number;
  reminderMinute: number;
  weekStartsOn: WeekStart;
  defaultBillingCycle: BillingCycle;
  defaultCategory: string;
  defaultReminderMode: ReminderMode;
  defaultSort: UpcomingSort;
  trashRetentionDays: number;
  calendarId: string;
  appLock: boolean;
  onboardingComplete: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = {
  appearance: 'system',
  dyslexicFont: false,
  fontSize: 'medium',
  highContrast: false,
  reduceMotion: false,
  haptics: true,
  currency: 'USD',
  timeFormat: '12h',
  reminderDays: 1,
  reminderHour: 9,
  reminderMinute: 0,
  weekStartsOn: 'monday',
  defaultBillingCycle: 'monthly',
  defaultCategory: 'AI',
  defaultReminderMode: 'both',
  defaultSort: 'date',
  trashRetentionDays: 30,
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
    dyslexicFont: parseBooleanSetting(raw.dyslexic_font),
    fontSize: parseFontSize(raw.font_size),
    highContrast: parseBooleanSetting(raw.high_contrast),
    reduceMotion: parseBooleanSetting(raw.reduce_motion),
    haptics: raw.haptics === undefined ? DEFAULT_SETTINGS.haptics : parseBooleanSetting(raw.haptics),
    currency,
    timeFormat: parseTimeFormat(raw.time_format),
    reminderDays: Math.min(
      30,
      Math.max(0, Math.round(parseNumberSetting(raw.reminder_days, DEFAULT_SETTINGS.reminderDays))),
    ),
    reminderHour,
    reminderMinute,
    weekStartsOn: parseWeekStart(raw.week_starts_on),
    defaultBillingCycle: BILLING_CYCLES.includes(raw.default_billing_cycle as BillingCycle)
      ? (raw.default_billing_cycle as BillingCycle)
      : DEFAULT_SETTINGS.defaultBillingCycle,
    defaultCategory: CATEGORIES.includes(raw.default_category ?? '')
      ? (raw.default_category as string)
      : DEFAULT_SETTINGS.defaultCategory,
    defaultReminderMode: REMINDER_MODE_VALUES.includes(raw.default_reminder_mode as ReminderMode)
      ? (raw.default_reminder_mode as ReminderMode)
      : DEFAULT_SETTINGS.defaultReminderMode,
    defaultSort:
      raw.default_sort === 'price' || raw.default_sort === 'name'
        ? raw.default_sort
        : DEFAULT_SETTINGS.defaultSort,
    trashRetentionDays: [7, 14, 30, 90].includes(Number(raw.trash_retention_days))
      ? Number(raw.trash_retention_days)
      : DEFAULT_SETTINGS.trashRetentionDays,
    calendarId: raw.calendar_id ?? '',
    appLock: parseBooleanSetting(raw.app_lock),
    onboardingComplete: parseBooleanSetting(raw.onboarding_complete),
  };
}

export function settingsToRows(settings: Partial<AppSettings>): Record<string, string> {
  const rows: Record<string, string> = {};
  if (settings.appearance !== undefined) rows.appearance = settings.appearance;
  if (settings.dyslexicFont !== undefined) rows.dyslexic_font = settings.dyslexicFont ? '1' : '0';
  if (settings.fontSize !== undefined) rows.font_size = settings.fontSize;
  if (settings.highContrast !== undefined) rows.high_contrast = settings.highContrast ? '1' : '0';
  if (settings.reduceMotion !== undefined) rows.reduce_motion = settings.reduceMotion ? '1' : '0';
  if (settings.haptics !== undefined) rows.haptics = settings.haptics ? '1' : '0';
  if (settings.currency !== undefined) rows.currency = settings.currency;
  if (settings.timeFormat !== undefined) rows.time_format = settings.timeFormat;
  if (settings.reminderDays !== undefined) rows.reminder_days = String(settings.reminderDays);
  if (settings.reminderHour !== undefined || settings.reminderMinute !== undefined) {
    const hour = settings.reminderHour ?? DEFAULT_SETTINGS.reminderHour;
    const minute = settings.reminderMinute ?? DEFAULT_SETTINGS.reminderMinute;
    rows.reminder_time = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  }
  if (settings.weekStartsOn !== undefined) rows.week_starts_on = settings.weekStartsOn;
  if (settings.defaultBillingCycle !== undefined) {
    rows.default_billing_cycle = settings.defaultBillingCycle;
  }
  if (settings.defaultCategory !== undefined) rows.default_category = settings.defaultCategory;
  if (settings.defaultReminderMode !== undefined) {
    rows.default_reminder_mode = settings.defaultReminderMode;
  }
  if (settings.defaultSort !== undefined) rows.default_sort = settings.defaultSort;
  if (settings.trashRetentionDays !== undefined) {
    rows.trash_retention_days = String(settings.trashRetentionDays);
  }
  if (settings.calendarId !== undefined) rows.calendar_id = settings.calendarId;
  if (settings.appLock !== undefined) rows.app_lock = settings.appLock ? '1' : '0';
  if (settings.onboardingComplete !== undefined) {
    rows.onboarding_complete = settings.onboardingComplete ? '1' : '0';
  }
  return rows;
}

export function reminderTimeLabel(
  hour: number,
  minute: number,
  timeFormat: TimeFormat = '12h',
): string {
  if (timeFormat === '24h') {
    return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  }
  const date = new Date(2000, 0, 1, hour, minute);
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}
