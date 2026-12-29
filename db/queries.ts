import { desc, eq } from 'drizzle-orm';
import { getDb } from './client';
import {
  priceHistory,
  settings,
  subscriptions,
  type NewSubscription,
  type PriceHistoryEntry,
  type Subscription,
} from './schema';

export function listSubscriptions(): Subscription[] {
  return getDb().select().from(subscriptions).orderBy(subscriptions.nextRenewalDate).all();
}

export function listActiveSubscriptions(): Subscription[] {
  return listSubscriptions().filter((row) => row.status === 'active');
}

export function getSubscription(id: number): Subscription | undefined {
  return getDb().select().from(subscriptions).where(eq(subscriptions.id, id)).get();
}

export function createSubscription(input: NewSubscription): number {
  const row = getDb().insert(subscriptions).values(input).returning({ id: subscriptions.id }).get();
  return row.id;
}

export function updateSubscription(id: number, patch: Partial<NewSubscription>): void {
  getDb().update(subscriptions).set(patch).where(eq(subscriptions.id, id)).run();
}

export function deleteSubscription(id: number): void {
  getDb().delete(priceHistory).where(eq(priceHistory.subscriptionId, id)).run();
  getDb().delete(subscriptions).where(eq(subscriptions.id, id)).run();
}

export function listPriceHistory(subscriptionId: number): PriceHistoryEntry[] {
  return getDb()
    .select()
    .from(priceHistory)
    .where(eq(priceHistory.subscriptionId, subscriptionId))
    .orderBy(desc(priceHistory.effectiveDate), desc(priceHistory.id))
    .all();
}

export function addPriceHistory(subscriptionId: number, amountCents: number, effectiveDate: string): void {
  getDb().insert(priceHistory).values({ subscriptionId, amountCents, effectiveDate }).run();
}

export function getSettings(): Record<string, string> {
  const rows = getDb().select().from(settings).all();
  return Object.fromEntries(rows.map((row) => [row.key, row.value]));
}

export function setSetting(key: string, value: string): void {
  getDb()
    .insert(settings)
    .values({ key, value })
    .onConflictDoUpdate({ target: settings.key, set: { value } })
    .run();
}

export function listAllPriceHistory(): PriceHistoryEntry[] {
  return getDb().select().from(priceHistory).orderBy(priceHistory.id).all();
}

export function replaceAllData(data: {
  subscriptions: Subscription[];
  priceHistory: PriceHistoryEntry[];
  settings: Record<string, string>;
}): void {
  getDb().transaction((tx) => {
    tx.delete(priceHistory).run();
    tx.delete(subscriptions).run();
    tx.delete(settings).run();
    for (const row of data.subscriptions) {
      tx.insert(subscriptions).values(row).run();
    }
    for (const row of data.priceHistory) {
      tx.insert(priceHistory).values(row).run();
    }
    for (const [key, value] of Object.entries(data.settings)) {
      tx.insert(settings).values({ key, value }).run();
    }
  });
}

export function clearAllData(): void {
  getDb().transaction((tx) => {
    tx.delete(priceHistory).run();
    tx.delete(subscriptions).run();
    tx.delete(settings).run();
  });
}
