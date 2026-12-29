import {
  addCycle,
  monthlyEquivalentCents,
  parseISODate,
  rollForwardRenewal,
  toISODate,
  type BillingCycle,
} from './billing';
import type { Subscription } from '@/db/schema';

export interface CategoryTotal {
  category: string;
  monthlyCents: number;
  share: number;
}

export interface MonthForecast {
  month: string;
  label: string;
  cents: number;
}

export function activeSubscriptions(rows: Subscription[]): Subscription[] {
  return rows.filter((row) => row.status === 'active');
}

export function monthlyTotalCents(rows: Subscription[]): number {
  return activeSubscriptions(rows).reduce(
    (sum, row) => sum + monthlyEquivalentCents(row.amountCents, row.billingCycle as BillingCycle),
    0,
  );
}

export interface SubscriptionRank {
  subscription: Subscription;
  monthlyCents: number;
}

export function monthlyRanking(rows: Subscription[]): SubscriptionRank[] {
  return activeSubscriptions(rows)
    .map((subscription) => ({
      subscription,
      monthlyCents: monthlyEquivalentCents(
        subscription.amountCents,
        subscription.billingCycle as BillingCycle,
      ),
    }))
    .sort(
      (a, b) =>
        b.monthlyCents - a.monthlyCents ||
        a.subscription.name.localeCompare(b.subscription.name),
    );
}

export function categoryTotals(rows: Subscription[]): CategoryTotal[] {
  const totals = new Map<string, number>();
  for (const row of activeSubscriptions(rows)) {
    const monthly = monthlyEquivalentCents(row.amountCents, row.billingCycle as BillingCycle);
    totals.set(row.category, (totals.get(row.category) ?? 0) + monthly);
  }
  const grand = [...totals.values()].reduce((sum, value) => sum + value, 0);
  return [...totals.entries()]
    .map(([category, monthlyCents]) => ({
      category,
      monthlyCents,
      share: grand === 0 ? 0 : monthlyCents / grand,
    }))
    .sort((a, b) => b.monthlyCents - a.monthlyCents || a.category.localeCompare(b.category));
}

export function upcomingRenewals(rows: Subscription[], limit: number = 5): Subscription[] {
  return activeSubscriptions(rows)
    .slice()
    .sort((a, b) => a.nextRenewalDate.localeCompare(b.nextRenewalDate) || a.name.localeCompare(b.name))
    .slice(0, limit);
}

export function nextRenewal(rows: Subscription[], today: string): Subscription | null {
  const active = activeSubscriptions(rows)
    .filter((row) => row.nextRenewalDate >= today)
    .sort((a, b) => a.nextRenewalDate.localeCompare(b.nextRenewalDate));
  return active[0] ?? null;
}

export function forecastMonths(rows: Subscription[], today: string, count: number = 6): MonthForecast[] {
  const start = parseISODate(today);
  const buckets: MonthForecast[] = [];
  for (let index = 0; index < count; index += 1) {
    const date = new Date(start.getFullYear(), start.getMonth() + index, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    buckets.push({
      month: key,
      label: date.toLocaleDateString('en-US', { month: 'short' }),
      cents: 0,
    });
  }
  const endDate = new Date(start.getFullYear(), start.getMonth() + count, 0);
  const endISO = toISODate(endDate);

  for (const row of activeSubscriptions(rows)) {
    let date = row.nextRenewalDate;
    if (date < today) date = rollForwardRenewal(date, row.billingCycle as BillingCycle, today).date;
    let guard = 0;
    while (date <= endISO && guard < 400) {
      const key = date.slice(0, 7);
      const bucket = buckets.find((item) => item.month === key);
      if (bucket) bucket.cents += row.amountCents;
      date = addCycle(date, row.billingCycle as BillingCycle, 1);
      guard += 1;
    }
  }
  return buckets;
}

export interface PriceChange {
  increased: boolean;
  previousCents: number | null;
  deltaCents: number;
}

export function priceChange(
  currentCents: number,
  history: { amountCents: number; effectiveDate: string }[],
): PriceChange {
  const earlier = history
    .filter((entry) => entry.amountCents !== currentCents)
    .sort((a, b) => b.effectiveDate.localeCompare(a.effectiveDate));
  if (earlier.length === 0) return { increased: false, previousCents: null, deltaCents: 0 };
  const previousCents = earlier[0].amountCents;
  return {
    increased: currentCents > previousCents,
    previousCents,
    deltaCents: currentCents - previousCents,
  };
}

