import { z } from 'zod';
import { BILLING_CYCLE_VALUES, REMINDER_MODE_VALUES } from '@/db/schema';
import { CATEGORY_LABELS } from './catalog';
import { CURRENCIES } from './money';

export const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD');

export const subscriptionInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Add a name')
    .max(60, 'Keep the name under 60 characters'),
  amountCents: z.number().int().positive('Amount must be greater than zero').max(100_000_000),
  currency: z.enum(CURRENCIES),
  billingCycle: z.enum(BILLING_CYCLE_VALUES),
  nextRenewalDate: dateSchema,
  category: z
    .string()
    .trim()
    .min(1, 'Pick a category')
    .max(30, 'Keep the category under 30 characters'),
  plan: z
    .string()
    .trim()
    .max(40, 'Keep the plan or tag under 40 characters')
    .nullable()
    .optional()
    .transform((value) => (value ? value : null)),
  brandId: z
    .string()
    .trim()
    .max(60)
    .nullable()
    .optional()
    .transform((value) => (value ? value : null)),
  brandImage: z
    .string()
    .max(2_000_000, 'Choose a smaller image')
    .nullable()
    .optional()
    .transform((value) => (value ? value : null)),
  brandColor: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, 'Use a hex color')
    .nullable()
    .optional()
    .transform((value) => (value ? value : null)),
  notes: z
    .string()
    .trim()
    .max(300, 'Keep notes under 300 characters')
    .optional()
    .transform((value) => (value ? value : null)),
  reminderMode: z.enum(REMINDER_MODE_VALUES),
});

export type SubscriptionInput = z.infer<typeof subscriptionInputSchema>;

export const reminderSettingsSchema = z.object({
  reminderDays: z.number().int().min(0).max(30),
  reminderHour: z.number().int().min(0).max(23),
  reminderMinute: z.number().int().min(0).max(59),
});

export type ReminderSettings = z.infer<typeof reminderSettingsSchema>;

export const APPEARANCE_VALUES = ['system', 'light', 'dark'] as const;
export type Appearance = (typeof APPEARANCE_VALUES)[number];

export function parseAppearance(value: string | undefined): Appearance {
  return value === 'light' || value === 'dark' ? value : 'system';
}

export const TIME_FORMAT_VALUES = ['12h', '24h'] as const;
export type TimeFormat = (typeof TIME_FORMAT_VALUES)[number];

export function parseTimeFormat(value: string | undefined): TimeFormat {
  return value === '24h' ? '24h' : '12h';
}

export const TIME_FORMAT_LABELS: Record<TimeFormat, string> = {
  '12h': '12-hour',
  '24h': '24-hour',
};

export const WEEK_START_VALUES = ['monday', 'sunday'] as const;
export type WeekStart = (typeof WEEK_START_VALUES)[number];

export function parseWeekStart(value: string | undefined): WeekStart {
  return value === 'sunday' ? 'sunday' : 'monday';
}

export const WEEK_START_LABELS: Record<WeekStart, string> = {
  monday: 'Monday',
  sunday: 'Sunday',
};

export const FONT_SIZE_VALUES = ['small', 'medium', 'large'] as const;
export type FontSize = (typeof FONT_SIZE_VALUES)[number];

export function parseFontSize(value: string | undefined): FontSize {
  return value === 'small' || value === 'large' ? value : 'medium';
}

export function fontSizeScale(size: FontSize): number {
  return size === 'small' ? 0.9 : size === 'large' ? 1.15 : 1;
}

export const FONT_SIZE_LABELS: Record<FontSize, string> = {
  small: 'Small',
  medium: 'Default',
  large: 'Large',
};

export function parseBooleanSetting(value: string | undefined): boolean {
  return value === '1' || value === 'true';
}

export function parseNumberSetting(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export const CATEGORIES = CATEGORY_LABELS;

export const REMINDER_MODE_LABELS: Record<(typeof REMINDER_MODE_VALUES)[number], string> = {
  none: 'None',
  calendar: 'Calendar event',
  notification: 'Notification',
  both: 'Calendar and notification',
};
