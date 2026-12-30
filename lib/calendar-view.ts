import type { Subscription } from '@/db/schema';
import {
  addCycle,
  daysUntil,
  parseISODate,
  rollForwardRenewal,
  toISODate,
  type BillingCycle,
} from './billing';
import type { WeekStart } from './validation';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const WEEKDAYS_SUNDAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function weekdayLabels(weekStartsOn: WeekStart): string[] {
  return weekStartsOn === 'sunday' ? WEEKDAYS_SUNDAY : WEEKDAYS;
}

export interface CalendarDay {
  iso: string;
  day: number;
  inMonth: boolean;
  isToday: boolean;
}

export interface MonthCursor {
  year: number;
  month: number;
}

export interface ScheduledRenewal {
  subscription: Subscription;
  date: string;
}

export type UpcomingSort = 'date' | 'price' | 'name';

export function monthOf(iso: string): MonthCursor {
  const date = parseISODate(iso);
  return { year: date.getFullYear(), month: date.getMonth() };
}

export function shiftMonth(cursor: MonthCursor, delta: number): MonthCursor {
  const date = new Date(cursor.year, cursor.month + delta, 1);
  return { year: date.getFullYear(), month: date.getMonth() };
}

export function monthTitle(cursor: MonthCursor): { month: string; year: string } {
  const date = new Date(cursor.year, cursor.month, 1);
  return {
    month: date.toLocaleDateString('en-US', { month: 'long' }),
    year: String(cursor.year),
  };
}

export function buildMonthGrid(
  cursor: MonthCursor,
  today: string,
  weekStartsOn: WeekStart = 'monday',
): CalendarDay[] {
  const first = new Date(cursor.year, cursor.month, 1);
  const offset = weekStartsOn === 'sunday' ? first.getDay() : (first.getDay() + 6) % 7;
  const daysInMonth = new Date(cursor.year, cursor.month + 1, 0).getDate();
  const cellCount = Math.ceil((offset + daysInMonth) / 7) * 7;
  const days: CalendarDay[] = [];

  for (let index = 0; index < cellCount; index += 1) {
    const date = new Date(cursor.year, cursor.month, 1 - offset + index);
    const iso = toISODate(date);
    days.push({
      iso,
      day: date.getDate(),
      inMonth: date.getMonth() === cursor.month,
      isToday: iso === today,
    });
  }

  return days;
}

function monthRange(cursor: MonthCursor): { start: string; end: string } {
  return {
    start: toISODate(new Date(cursor.year, cursor.month, 1)),
    end: toISODate(new Date(cursor.year, cursor.month + 1, 0)),
  };
}

function addRenewal(map: Map<string, Subscription[]>, iso: string, row: Subscription): void {
  const bucket = map.get(iso);
  if (bucket) bucket.push(row);
  else map.set(iso, [row]);
}

export function renewalsInMonth(
  rows: Subscription[],
  cursor: MonthCursor,
): Map<string, Subscription[]> {
  const { start, end } = monthRange(cursor);
  const targetMonthIndex = cursor.year * 12 + cursor.month;
  const daysInMonth = new Date(cursor.year, cursor.month + 1, 0).getDate();
  const map = new Map<string, Subscription[]>();

  for (const row of rows) {
    if (row.status !== 'active') continue;
    const cycle = row.billingCycle as BillingCycle;

    if (cycle === 'weekly') {
      let date = row.nextRenewalDate;
      let guard = 0;
      while (date >= start && guard < 5000) {
        date = addCycle(date, cycle, -1);
        guard += 1;
      }
      while (date < start && guard < 5000) {
        date = addCycle(date, cycle, 1);
        guard += 1;
      }
      while (date <= end && guard < 5000) {
        if (date >= start) addRenewal(map, date, row);
        date = addCycle(date, cycle, 1);
        guard += 1;
      }
      continue;
    }

    const months = cycle === 'monthly' ? 1 : cycle === 'quarterly' ? 3 : 12;
    const anchor = parseISODate(row.nextRenewalDate);
    const anchorMonthIndex = anchor.getFullYear() * 12 + anchor.getMonth();
    if ((targetMonthIndex - anchorMonthIndex) % months !== 0) continue;
    const day = Math.min(anchor.getDate(), daysInMonth);
    const iso = toISODate(new Date(cursor.year, cursor.month, day));
    if (iso >= start && iso <= end) addRenewal(map, iso, row);
  }

  for (const bucket of map.values()) {
    bucket.sort((a, b) => a.name.localeCompare(b.name));
  }

  return map;
}

export function remainingThisMonthCents(rows: Subscription[], today: string): number {
  const renewals = renewalsInMonth(rows, monthOf(today));
  let total = 0;

  for (const [iso, bucket] of renewals) {
    if (iso < today) continue;
    for (const row of bucket) total += row.amountCents;
  }

  return total;
}

export function monthTotalCents(rows: Subscription[], cursor: MonthCursor): number {
  let total = 0;
  for (const bucket of renewalsInMonth(rows, cursor).values()) {
    for (const row of bucket) total += row.amountCents;
  }
  return total;
}

export interface MonthEvent {
  subscription: Subscription;
  date: string;
}

export function monthEvents(rows: Subscription[], cursor: MonthCursor): MonthEvent[] {
  const events: MonthEvent[] = [];
  for (const [date, bucket] of renewalsInMonth(rows, cursor)) {
    for (const subscription of bucket) {
      events.push({ subscription, date });
    }
  }
  events.sort(
    (a, b) =>
      a.date.localeCompare(b.date) ||
      a.subscription.name.localeCompare(b.subscription.name),
  );
  return events;
}

export function monthSchedule(
  rows: Subscription[],
  today: string,
  cursor: MonthCursor,
): ScheduledRenewal[] {
  const current = monthOf(today);
  const isCurrent = cursor.year === current.year && cursor.month === current.month;
  const events = monthEvents(rows, cursor);
  return events
    .filter((event) => !isCurrent || event.date >= today)
    .map((event) => ({ subscription: event.subscription, date: event.date }));
}

export function monthCategoryGroups(
  rows: Subscription[],
  cursor: MonthCursor,
): { category: string; amountCents: number; count: number }[] {
  const groups = new Map<string, { category: string; amountCents: number; count: number }>();
  for (const event of monthEvents(rows, cursor)) {
    const category = event.subscription.category || 'Other';
    const existing = groups.get(category);
    if (existing) {
      existing.amountCents += event.subscription.amountCents;
      existing.count += 1;
    } else {
      groups.set(category, {
        category,
        amountCents: event.subscription.amountCents,
        count: 1,
      });
    }
  }
  return [...groups.values()].sort(
    (a, b) => b.amountCents - a.amountCents || a.category.localeCompare(b.category),
  );
}

export function monthSummary(
  rows: Subscription[],
  today: string,
  cursor: MonthCursor,
): { amountCents: number; label: string } {
  const current = monthOf(today);
  if (cursor.year === current.year && cursor.month === current.month) {
    return { amountCents: remainingThisMonthCents(rows, today), label: 'Remaining this month' };
  }
  const isPast =
    cursor.year < current.year || (cursor.year === current.year && cursor.month < current.month);
  return {
    amountCents: monthTotalCents(rows, cursor),
    label: isPast
      ? `Scheduled in ${monthTitle(cursor).month}`
      : `Due in ${monthTitle(cursor).month}`,
  };
}

export function upcomingSchedule(
  rows: Subscription[],
  today: string,
  limit?: number,
): ScheduledRenewal[] {
  const scheduled = rows
    .filter((row) => row.status === 'active')
    .map((row) => {
      const date =
        row.nextRenewalDate >= today
          ? row.nextRenewalDate
          : rollForwardRenewal(row.nextRenewalDate, row.billingCycle as BillingCycle, today).date;
      return { subscription: row, date };
    })
    .sort(
      (a, b) =>
        a.date.localeCompare(b.date) || a.subscription.name.localeCompare(b.subscription.name),
    );

  return limit === undefined ? scheduled : scheduled.slice(0, limit);
}

export function sortUpcoming(items: ScheduledRenewal[], mode: UpcomingSort): ScheduledRenewal[] {
  const sorted = items.slice();

  if (mode === 'price') {
    sorted.sort(
      (a, b) =>
        b.subscription.amountCents - a.subscription.amountCents ||
        a.date.localeCompare(b.date) ||
        a.subscription.name.localeCompare(b.subscription.name),
    );
    return sorted;
  }

  if (mode === 'name') {
    sorted.sort(
      (a, b) =>
        a.subscription.name.localeCompare(b.subscription.name) ||
        a.date.localeCompare(b.date),
    );
    return sorted;
  }

  sorted.sort(
    (a, b) => a.date.localeCompare(b.date) || a.subscription.name.localeCompare(b.subscription.name),
  );
  return sorted;
}

export function formatRenewalDay(iso: string, today: string): string {
  const date = parseISODate(iso);
  const short = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const days = daysUntil(iso, today);

  if (days === 0) return `Today, ${short}`;
  if (days === 1) return `Tomorrow, ${short}`;
  if (days < 0) return short;
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}
