import type { Subscription } from '@/db/schema';
import {
  buildMonthGrid,
  formatRenewalDay,
  monthOf,
  monthSummary,
  monthTotalCents,
  remainingThisMonthCents,
  renewalsInMonth,
  shiftMonth,
  sortUpcoming,
  upcomingSchedule,
} from '@/lib/calendar-view';

function sub(overrides: Partial<Subscription>): Subscription {
  return {
    id: 1,
    name: 'Netflix',
    amountCents: 1799,
    currency: 'USD',
    billingCycle: 'monthly',
    nextRenewalDate: '2027-01-28',
    category: 'Entertainment & Media',
    plan: null,
    brandId: 'netflix',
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

describe('month grid', () => {
  it('starts on Monday and fills complete weeks', () => {
    const grid = buildMonthGrid({ year: 2026, month: 11 }, '2026-12-17');
    expect(grid).toHaveLength(35);
    expect(grid[0]).toMatchObject({ iso: '2026-11-30', inMonth: false });
    expect(grid[1]).toMatchObject({ iso: '2026-12-01', inMonth: true });
    expect(grid.find((day) => day.isToday)?.iso).toBe('2026-12-17');
    expect(grid[grid.length - 1]).toMatchObject({ iso: '2027-01-03', inMonth: false });
  });

  it('uses six weeks when a month needs them', () => {
    const grid = buildMonthGrid({ year: 2026, month: 7 }, '2026-08-17');
    expect(grid).toHaveLength(42);
  });

  it('supports a Sunday start', () => {
    const grid = buildMonthGrid({ year: 2026, month: 11 }, '2026-12-17', 'sunday');
    expect(grid[0]).toMatchObject({ iso: '2026-11-29', inMonth: false });
    expect(grid[1]).toMatchObject({ iso: '2026-11-30', inMonth: false });
    expect(grid[2]).toMatchObject({ iso: '2026-12-01', inMonth: true });
  });

  it('shifts across year boundaries', () => {
    expect(shiftMonth({ year: 2026, month: 11 }, 1)).toEqual({ year: 2027, month: 0 });
    expect(shiftMonth({ year: 2026, month: 0 }, -1)).toEqual({ year: 2025, month: 11 });
    expect(monthOf('2026-12-30')).toEqual({ year: 2026, month: 11 });
  });
});

describe('renewalsInMonth', () => {
  it('projects recurring renewals backward and forward into the viewed month', () => {
    const rows = [
      sub({ id: 1, name: 'Notion', nextRenewalDate: '2027-01-02', amountCents: 1000 }),
      sub({ id: 2, name: 'Netflix', nextRenewalDate: '2027-01-28', amountCents: 1799 }),
      sub({ id: 3, name: 'Weekly', billingCycle: 'weekly', nextRenewalDate: '2027-01-01' }),
      sub({ id: 4, name: 'Cancelled', status: 'cancelled', nextRenewalDate: '2026-12-10' }),
    ];
    const renewals = renewalsInMonth(rows, { year: 2026, month: 11 });

    expect(renewals.get('2026-12-02')?.map((row) => row.name)).toEqual(['Notion']);
    expect(renewals.get('2026-12-28')?.map((row) => row.name)).toEqual(['Netflix']);
    expect(renewals.get('2026-12-04')?.map((row) => row.name)).toEqual(['Weekly']);
    expect(renewals.has('2026-12-10')).toBe(false);
  });

  it('keeps month-end anchor days when projecting backward', () => {
    const rows = [sub({ id: 1, name: 'Month end', nextRenewalDate: '2027-01-31' })];
    const renewals = renewalsInMonth(rows, { year: 2026, month: 11 });
    expect(renewals.get('2026-12-31')?.map((row) => row.name)).toEqual(['Month end']);
  });

  it('groups multiple renewals on the same day by name', () => {
    const rows = [
      sub({ id: 1, name: 'Netflix', nextRenewalDate: '2026-12-31' }),
      sub({ id: 2, name: 'Dropbox', nextRenewalDate: '2026-12-31' }),
    ];
    const renewals = renewalsInMonth(rows, { year: 2026, month: 11 });
    expect(renewals.get('2026-12-31')?.map((row) => row.name)).toEqual(['Dropbox', 'Netflix']);
  });
});

describe('remainingThisMonthCents', () => {
  it('sums only remaining charges from today through month end', () => {
    const rows = [
      sub({ id: 1, name: 'Paid', amountCents: 500, nextRenewalDate: '2026-12-01' }),
      sub({ id: 2, name: 'Today', amountCents: 1000, nextRenewalDate: '2026-12-30' }),
      sub({ id: 3, name: 'Tomorrow', amountCents: 2000, nextRenewalDate: '2026-12-31' }),
      sub({ id: 4, name: 'Next month', amountCents: 3000, nextRenewalDate: '2027-01-02' }),
    ];
    expect(remainingThisMonthCents(rows, '2026-12-30')).toBe(3000);
  });

  it('counts multiple weekly occurrences left in the month', () => {
    const rows = [
      sub({
        id: 1,
        name: 'Weekly',
        billingCycle: 'weekly',
        amountCents: 500,
        nextRenewalDate: '2026-12-31',
      }),
    ];
    expect(remainingThisMonthCents(rows, '2026-12-30')).toBe(500);
  });
});

describe('month totals', () => {
  it('sums every renewal in a month and labels current vs other months', () => {
    const rows = [
      sub({ id: 1, name: 'Notion', amountCents: 1000, nextRenewalDate: '2027-01-31' }),
      sub({ id: 2, name: 'Netflix', amountCents: 1799, nextRenewalDate: '2027-01-28' }),
    ];
    expect(monthTotalCents(rows, { year: 2026, month: 11 })).toBe(2799);
    expect(monthSummary(rows, '2026-12-30', { year: 2026, month: 11 })).toEqual({
      amountCents: 1000,
      label: 'Remaining this month',
    });
    expect(monthSummary(rows, '2026-12-30', { year: 2027, month: 0 })).toEqual({
      amountCents: 2799,
      label: 'Due in January',
    });
  });
});

describe('upcomingSchedule and sorting', () => {
  it('sorts by next date and rolls past dates forward', () => {
    const rows = [
      sub({ id: 1, name: 'Later', nextRenewalDate: '2027-01-10' }),
      sub({ id: 2, name: 'Past', nextRenewalDate: '2026-12-01' }),
      sub({ id: 3, name: 'Cancelled', status: 'cancelled', nextRenewalDate: '2026-12-30' }),
    ];
    const schedule = upcomingSchedule(rows, '2026-12-30');
    expect(schedule.map((item) => item.subscription.name)).toEqual(['Past', 'Later']);
    expect(schedule[0].date).toBe('2027-01-01');
    expect(upcomingSchedule(rows, '2026-12-30', 1)).toHaveLength(1);
  });

  it('sorts by price, name, and date', () => {
    const items = upcomingSchedule(
      [
        sub({ id: 1, name: 'Zeta', amountCents: 1000, nextRenewalDate: '2027-01-02' }),
        sub({ id: 2, name: 'Alpha', amountCents: 3000, nextRenewalDate: '2027-01-05' }),
        sub({ id: 3, name: 'Beta', amountCents: 2000, nextRenewalDate: '2027-01-01' }),
      ],
      '2026-12-30',
    );
    expect(sortUpcoming(items, 'date').map((item) => item.subscription.name)).toEqual([
      'Beta',
      'Zeta',
      'Alpha',
    ]);
    expect(sortUpcoming(items, 'price').map((item) => item.subscription.name)).toEqual([
      'Alpha',
      'Beta',
      'Zeta',
    ]);
    expect(sortUpcoming(items, 'name').map((item) => item.subscription.name)).toEqual([
      'Alpha',
      'Beta',
      'Zeta',
    ]);
  });
});

describe('formatRenewalDay', () => {
  it('uses relative labels for today and tomorrow', () => {
    expect(formatRenewalDay('2026-12-30', '2026-12-30')).toBe('Today, Dec 30');
    expect(formatRenewalDay('2026-12-31', '2026-12-30')).toBe('Tomorrow, Dec 31');
    expect(formatRenewalDay('2027-01-04', '2026-12-30')).toBe('Monday, Jan 4');
  });
});
