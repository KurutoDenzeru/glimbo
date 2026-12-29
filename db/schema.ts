import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const BILLING_CYCLE_VALUES = ['weekly', 'monthly', 'quarterly', 'yearly'] as const;
export const STATUS_VALUES = ['active', 'cancelled'] as const;
export const REMINDER_MODE_VALUES = ['none', 'calendar', 'notification', 'both'] as const;

export const subscriptions = sqliteTable('subscriptions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  amountCents: integer('amount_cents').notNull(),
  currency: text('currency').notNull().default('USD'),
  billingCycle: text('billing_cycle', { enum: BILLING_CYCLE_VALUES }).notNull(),
  nextRenewalDate: text('next_renewal_date').notNull(),
  category: text('category').notNull().default('Other'),
  plan: text('plan'),
  brandId: text('brand_id'),
  brandImage: text('brand_image'),
  brandColor: text('brand_color'),
  notes: text('notes'),
  status: text('status', { enum: STATUS_VALUES }).notNull().default('active'),
  calendarEventId: text('calendar_event_id'),
  reminderMode: text('reminder_mode', { enum: REMINDER_MODE_VALUES }).notNull().default('calendar'),
  createdAt: text('created_at').notNull(),
});

export const priceHistory = sqliteTable('price_history', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  subscriptionId: integer('subscription_id')
    .notNull()
    .references(() => subscriptions.id, { onDelete: 'cascade' }),
  amountCents: integer('amount_cents').notNull(),
  effectiveDate: text('effective_date').notNull(),
});

export const settings = sqliteTable('settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
});

export type Subscription = typeof subscriptions.$inferSelect;
export type NewSubscription = typeof subscriptions.$inferInsert;
export type PriceHistoryEntry = typeof priceHistory.$inferSelect;
export type SettingRow = typeof settings.$inferSelect;
