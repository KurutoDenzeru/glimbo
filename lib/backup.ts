import { z } from 'zod';
import {
  BILLING_CYCLE_VALUES,
  REMINDER_MODE_VALUES,
  STATUS_VALUES,
  type PriceHistoryEntry,
  type Subscription,
} from '@/db/schema';
import { CURRENCIES } from './money';

export const BACKUP_VERSION = 1 as const;

const dateString = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const nullableString = z
  .string()
  .nullable()
  .optional()
  .transform((value) => value ?? null);

const backupSubscriptionSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().trim().min(1).max(60),
  amountCents: z.number().int().positive().max(100_000_000),
  currency: z.enum(CURRENCIES),
  billingCycle: z.enum(BILLING_CYCLE_VALUES),
  nextRenewalDate: dateString,
  category: z.string().trim().min(1).max(30),
  plan: nullableString,
  brandId: nullableString,
  brandImage: z
    .string()
    .max(2_000_000)
    .nullable()
    .optional()
    .transform((value) => value ?? null),
  brandColor: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/)
    .nullable()
    .optional()
    .transform((value) => value ?? null),
  notes: z
    .string()
    .max(300)
    .nullable()
    .optional()
    .transform((value) => value ?? null),
  status: z.enum(STATUS_VALUES),
  calendarEventId: nullableString,
  reminderMode: z.enum(REMINDER_MODE_VALUES),
  createdAt: z.string().min(1),
});

const backupPriceHistorySchema = z.object({
  id: z.number().int().positive(),
  subscriptionId: z.number().int().positive(),
  amountCents: z.number().int().positive().max(100_000_000),
  effectiveDate: dateString,
});

const backupSchema = z.object({
  version: z.literal(BACKUP_VERSION),
  exportedAt: z.string().min(1),
  subscriptions: z.array(backupSubscriptionSchema),
  priceHistory: z.array(backupPriceHistorySchema),
  settings: z.record(z.string(), z.string()),
});

export interface BackupData {
  version: typeof BACKUP_VERSION;
  exportedAt: string;
  subscriptions: Subscription[];
  priceHistory: PriceHistoryEntry[];
  settings: Record<string, string>;
}

export type ParseBackupResult =
  | { ok: true; data: BackupData }
  | { ok: false; error: string };

export function createBackup(
  subscriptions: Subscription[],
  priceHistory: PriceHistoryEntry[],
  settings: Record<string, string>,
  now: Date = new Date(),
): BackupData {
  return {
    version: BACKUP_VERSION,
    exportedAt: now.toISOString(),
    subscriptions,
    priceHistory,
    settings,
  };
}

export function serializeBackup(data: BackupData): string {
  return JSON.stringify(data, null, 2);
}

export function backupFilename(now: Date = new Date()): string {
  return `glimbo-backup-${now.toISOString().slice(0, 10)}.json`;
}

export function parseBackup(text: string): ParseBackupResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: 'That file is not valid JSON.' };
  }

  const parsed = backupSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: 'That file is not a Glimbo backup.' };
  }

  const ids = new Set(parsed.data.subscriptions.map((row) => row.id));
  if (ids.size !== parsed.data.subscriptions.length) {
    return { ok: false, error: 'The backup contains duplicate subscription IDs.' };
  }

  const priceHistory = parsed.data.priceHistory.filter((row) => ids.has(row.subscriptionId));

  return {
    ok: true,
    data: {
      version: BACKUP_VERSION,
      exportedAt: parsed.data.exportedAt,
      subscriptions: parsed.data.subscriptions,
      priceHistory,
      settings: parsed.data.settings,
    },
  };
}
