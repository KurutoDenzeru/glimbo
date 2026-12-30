import { getDb } from './client';
import type {
  NewSubscription,
  PriceHistoryEntry,
  SettingRow,
  Subscription,
} from './schema';

interface SubscriptionRow {
  id: number;
  name: string;
  amount_cents: number;
  currency: string;
  billing_cycle: Subscription['billingCycle'];
  next_renewal_date: string;
  category: string;
  plan: string | null;
  brand_id: string | null;
  brand_image: string | null;
  brand_color: string | null;
  notes: string | null;
  status: Subscription['status'];
  calendar_event_id: string | null;
  reminder_mode: Subscription['reminderMode'];
  created_at: string;
  deleted_at: string | null;
}

interface PriceHistoryRow {
  id: number;
  subscription_id: number;
  amount_cents: number;
  effective_date: string;
}

const COLUMN_BY_FIELD: Record<keyof NewSubscription, string> = {
  name: 'name',
  amountCents: 'amount_cents',
  currency: 'currency',
  billingCycle: 'billing_cycle',
  nextRenewalDate: 'next_renewal_date',
  category: 'category',
  plan: 'plan',
  brandId: 'brand_id',
  brandImage: 'brand_image',
  brandColor: 'brand_color',
  notes: 'notes',
  status: 'status',
  calendarEventId: 'calendar_event_id',
  reminderMode: 'reminder_mode',
  createdAt: 'created_at',
  deletedAt: 'deleted_at',
};

function mapSubscription(row: SubscriptionRow): Subscription {
  return {
    id: row.id,
    name: row.name,
    amountCents: row.amount_cents,
    currency: row.currency,
    billingCycle: row.billing_cycle,
    nextRenewalDate: row.next_renewal_date,
    category: row.category,
    plan: row.plan,
    brandId: row.brand_id,
    brandImage: row.brand_image,
    brandColor: row.brand_color,
    notes: row.notes,
    status: row.status,
    calendarEventId: row.calendar_event_id,
    reminderMode: row.reminder_mode,
    createdAt: row.created_at,
    deletedAt: row.deleted_at,
  };
}

function mapPriceHistory(row: PriceHistoryRow): PriceHistoryEntry {
  return {
    id: row.id,
    subscriptionId: row.subscription_id,
    amountCents: row.amount_cents,
    effectiveDate: row.effective_date,
  };
}

export function listSubscriptions(): Subscription[] {
  const rows = getDb().getAllSync<SubscriptionRow>(
    'SELECT * FROM subscriptions WHERE deleted_at IS NULL ORDER BY next_renewal_date ASC',
  );
  return rows.map(mapSubscription);
}

export function listTrashedSubscriptions(): Subscription[] {
  const rows = getDb().getAllSync<SubscriptionRow>(
    'SELECT * FROM subscriptions WHERE deleted_at IS NOT NULL ORDER BY deleted_at DESC',
  );
  return rows.map(mapSubscription);
}

export function moveSubscriptionToTrash(id: number, deletedAt: string): void {
  getDb().runSync('UPDATE subscriptions SET deleted_at = ? WHERE id = ?', [deletedAt, id]);
}

export function restoreSubscriptionRow(id: number): void {
  getDb().runSync('UPDATE subscriptions SET deleted_at = NULL WHERE id = ?', [id]);
}

export function purgeExpiredTrash(cutoffISO: string): number {
  const rows = getDb().getAllSync<{ id: number }>(
    'SELECT id FROM subscriptions WHERE deleted_at IS NOT NULL AND deleted_at < ?',
    [cutoffISO],
  );
  for (const row of rows) deleteSubscription(row.id);
  return rows.length;
}

export function listActiveSubscriptions(): Subscription[] {
  return listSubscriptions().filter((row) => row.status === 'active');
}

export function getSubscription(id: number): Subscription | undefined {
  const row = getDb().getFirstSync<SubscriptionRow>(
    'SELECT * FROM subscriptions WHERE id = ?',
    [id],
  );
  return row ? mapSubscription(row) : undefined;
}

export function createSubscription(input: NewSubscription): number {
  const db = getDb();
  db.runSync(
    `INSERT INTO subscriptions (
      name, amount_cents, currency, billing_cycle, next_renewal_date, category,
      plan, brand_id, brand_image, brand_color, notes, status, calendar_event_id,
      reminder_mode, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      input.name,
      input.amountCents,
      input.currency,
      input.billingCycle,
      input.nextRenewalDate,
      input.category,
      input.plan ?? null,
      input.brandId ?? null,
      input.brandImage ?? null,
      input.brandColor ?? null,
      input.notes ?? null,
      input.status ?? 'active',
      input.calendarEventId ?? null,
      input.reminderMode,
      input.createdAt,
    ],
  );
  const row = db.getFirstSync<{ id: number }>('SELECT last_insert_rowid() AS id');
  return row?.id ?? 0;
}

export function updateSubscription(id: number, patch: Partial<NewSubscription>): void {
  const entries = (Object.entries(patch) as [keyof NewSubscription, unknown][]).filter(
    ([key, value]) => value !== undefined && COLUMN_BY_FIELD[key],
  );
  if (entries.length === 0) return;
  const assignments = entries.map(([key]) => `${COLUMN_BY_FIELD[key]} = ?`).join(', ');
  const values = entries.map(([, value]) => value as string | number | null);
  getDb().runSync(`UPDATE subscriptions SET ${assignments} WHERE id = ?`, [...values, id]);
}

export function deleteSubscription(id: number): void {
  const db = getDb();
  db.withTransactionSync(() => {
    db.runSync('DELETE FROM price_history WHERE subscription_id = ?', [id]);
    db.runSync('DELETE FROM subscriptions WHERE id = ?', [id]);
  });
}

export function listPriceHistory(subscriptionId: number): PriceHistoryEntry[] {
  const rows = getDb().getAllSync<PriceHistoryRow>(
    'SELECT * FROM price_history WHERE subscription_id = ? ORDER BY effective_date DESC, id DESC',
    [subscriptionId],
  );
  return rows.map(mapPriceHistory);
}

export function addPriceHistory(
  subscriptionId: number,
  amountCents: number,
  effectiveDate: string,
): void {
  getDb().runSync(
    'INSERT INTO price_history (subscription_id, amount_cents, effective_date) VALUES (?, ?, ?)',
    [subscriptionId, amountCents, effectiveDate],
  );
}

export function getSettings(): Record<string, string> {
  const rows = getDb().getAllSync<SettingRow>('SELECT key, value FROM settings');
  return Object.fromEntries(rows.map((row) => [row.key, row.value]));
}

export function setSetting(key: string, value: string): void {
  getDb().runSync(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    [key, value],
  );
}

export function listAllPriceHistory(): PriceHistoryEntry[] {
  const rows = getDb().getAllSync<PriceHistoryRow>(
    'SELECT * FROM price_history ORDER BY id ASC',
  );
  return rows.map(mapPriceHistory);
}

export function replaceAllData(data: {
  subscriptions: Subscription[];
  priceHistory: PriceHistoryEntry[];
  settings: Record<string, string>;
}): void {
  const db = getDb();
  db.withTransactionSync(() => {
    db.runSync('DELETE FROM price_history');
    db.runSync('DELETE FROM subscriptions');
    db.runSync('DELETE FROM settings');
    for (const row of data.subscriptions) {
      db.runSync(
        `INSERT INTO subscriptions (
          id, name, amount_cents, currency, billing_cycle, next_renewal_date, category,
          plan, brand_id, brand_image, brand_color, notes, status, calendar_event_id,
          reminder_mode, created_at, deleted_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          row.id,
          row.name,
          row.amountCents,
          row.currency,
          row.billingCycle,
          row.nextRenewalDate,
          row.category,
          row.plan,
          row.brandId,
          row.brandImage,
          row.brandColor,
          row.notes,
          row.status,
          row.calendarEventId,
          row.reminderMode,
          row.createdAt,
          row.deletedAt ?? null,
        ],
      );
    }
    for (const row of data.priceHistory) {
      db.runSync(
        'INSERT INTO price_history (id, subscription_id, amount_cents, effective_date) VALUES (?, ?, ?, ?)',
        [row.id, row.subscriptionId, row.amountCents, row.effectiveDate],
      );
    }
    for (const [key, value] of Object.entries(data.settings)) {
      db.runSync('INSERT INTO settings (key, value) VALUES (?, ?)', [key, value]);
    }
  });
}

export function clearAllData(): void {
  const db = getDb();
  db.withTransactionSync(() => {
    db.runSync('DELETE FROM price_history');
    db.runSync('DELETE FROM subscriptions');
    db.runSync('DELETE FROM settings');
  });
}
