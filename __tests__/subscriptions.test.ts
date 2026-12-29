import type { Subscription } from '@/db/schema';
import {
  categoryTotals,
  forecastMonths,
  monthlyRanking,
  monthlyTotalCents,
  nextRenewal,
  priceChange,
  upcomingRenewals,
} from '@/lib/subscriptions';

function sub(overrides: Partial<Subscription>): Subscription {
  return {
    id: 1,
    name: 'Netflix',
    amountCents: 1599,
    currency: 'USD',
    billingCycle: 'monthly',
    nextRenewalDate: '2026-12-30',
    category: 'Entertainment',
    plan: null,
    brandId: null,
    brandImage: null,
    brandColor: null,
    notes: null,
    status: 'active',
    calendarEventId: null,
    reminderMode: 'calendar',
    createdAt: '2026-12-01',
    ...overrides,
  };
}

describe('monthlyTotalCents', () => {
  it('counts only active subscriptions across cycles', () => {
    const rows = [
      sub({ id: 1, amountCents: 1200, billingCycle: 'monthly' }),
      sub({ id: 2, name: 'Spotify', amountCents: 12000, billingCycle: 'yearly', category: 'Music' }),
      sub({ id: 3, name: 'Old', amountCents: 9999, status: 'cancelled' }),
    ];
    expect(monthlyTotalCents(rows)).toBe(2200);
  });
});

describe('monthlyRanking', () => {
  it('ranks active subscriptions by monthly equivalent cost', () => {
    const rows = [
      sub({ id: 1, name: 'Monthly', amountCents: 1200, billingCycle: 'monthly' }),
      sub({ id: 2, name: 'Yearly', amountCents: 24000, billingCycle: 'yearly' }),
      sub({ id: 3, name: 'Cancelled', amountCents: 9999, status: 'cancelled' }),
    ];
    expect(monthlyRanking(rows).map((item) => [item.subscription.name, item.monthlyCents])).toEqual([
      ['Yearly', 2000],
      ['Monthly', 1200],
    ]);
  });
});

describe('categoryTotals', () => {
  it('groups active monthly spend by category and sorts by size', () => {
    const rows = [
      sub({ id: 1, amountCents: 1000, category: 'Entertainment' }),
      sub({ id: 2, amountCents: 3000, category: 'Software' }),
      sub({ id: 3, amountCents: 2000, category: 'Entertainment' }),
      sub({ id: 4, amountCents: 5000, category: 'Music', status: 'cancelled' }),
    ];
    const totals = categoryTotals(rows);
    expect(totals.map((item) => item.category)).toEqual(['Entertainment', 'Software']);
    expect(totals[0]).toMatchObject({ monthlyCents: 3000, share: 0.5 });
  });
});

describe('upcomingRenewals and nextRenewal', () => {
  it('sorts active renewals and filters past dates for nextRenewal', () => {
    const rows = [
      sub({ id: 1, name: 'Later', nextRenewalDate: '2027-01-10' }),
      sub({ id: 2, name: 'Past', nextRenewalDate: '2026-12-01' }),
      sub({ id: 3, name: 'Soon', nextRenewalDate: '2026-12-31' }),
      sub({ id: 4, name: 'Cancelled', nextRenewalDate: '2026-12-30', status: 'cancelled' }),
    ];
    expect(upcomingRenewals(rows, 2).map((row) => row.name)).toEqual(['Past', 'Soon']);
    expect(nextRenewal(rows, '2026-12-29')?.name).toBe('Soon');
  });
});

describe('forecastMonths', () => {
  it('projects renewals across the requested months', () => {
    const rows = [
      sub({ id: 1, amountCents: 1000, nextRenewalDate: '2026-12-30' }),
      sub({ id: 2, name: 'Yearly', amountCents: 12000, billingCycle: 'yearly', nextRenewalDate: '2027-02-15' }),
      sub({ id: 3, name: 'Cancelled', amountCents: 5000, status: 'cancelled', nextRenewalDate: '2026-12-30' }),
    ];
    const forecast = forecastMonths(rows, '2026-12-29', 3);
    expect(forecast).toEqual([
      { month: '2026-12', label: 'Dec', cents: 1000 },
      { month: '2027-01', label: 'Jan', cents: 1000 },
      { month: '2027-02', label: 'Feb', cents: 13000 },
    ]);
  });
});

describe('priceChange', () => {
  it('detects an increase from price history', () => {
    const history = [
      { amountCents: 1599, effectiveDate: '2026-12-20' },
      { amountCents: 1299, effectiveDate: '2026-06-20' },
    ];
    expect(priceChange(1599, history)).toEqual({
      increased: true,
      previousCents: 1299,
      deltaCents: 300,
    });
  });

  it('returns no change without a different earlier price', () => {
    expect(priceChange(999, [{ amountCents: 999, effectiveDate: '2026-12-20' }])).toEqual({
      increased: false,
      previousCents: null,
      deltaCents: 0,
    });
  });
});
