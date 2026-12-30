export const BILLING_CYCLE_VALUES = ['weekly', 'monthly', 'quarterly', 'yearly'] as const;
export const STATUS_VALUES = ['active', 'cancelled'] as const;
export const REMINDER_MODE_VALUES = ['none', 'calendar', 'notification', 'both'] as const;

export type BillingCycleValue = (typeof BILLING_CYCLE_VALUES)[number];
export type SubscriptionStatus = (typeof STATUS_VALUES)[number];
export type ReminderMode = (typeof REMINDER_MODE_VALUES)[number];

export interface Subscription {
  id: number;
  name: string;
  amountCents: number;
  currency: string;
  billingCycle: BillingCycleValue;
  nextRenewalDate: string;
  category: string;
  plan: string | null;
  brandId: string | null;
  brandImage: string | null;
  brandColor: string | null;
  notes: string | null;
  status: SubscriptionStatus;
  calendarEventId: string | null;
  reminderMode: ReminderMode;
  createdAt: string;
  deletedAt?: string | null;
}

export interface NewSubscription {
  name: string;
  amountCents: number;
  currency: string;
  billingCycle: BillingCycleValue;
  nextRenewalDate: string;
  category: string;
  plan?: string | null;
  brandId?: string | null;
  brandImage?: string | null;
  brandColor?: string | null;
  notes?: string | null;
  status?: SubscriptionStatus;
  calendarEventId?: string | null;
  reminderMode: ReminderMode;
  createdAt: string;
  deletedAt?: string | null;
}

export interface PriceHistoryEntry {
  id: number;
  subscriptionId: number;
  amountCents: number;
  effectiveDate: string;
}

export interface SettingRow {
  key: string;
  value: string;
}
