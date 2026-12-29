export const BILLING_CYCLES = ['weekly', 'monthly', 'quarterly', 'yearly'] as const;
export type BillingCycle = (typeof BILLING_CYCLES)[number];

export const CYCLE_LABELS: Record<BillingCycle, string> = {
  weekly: 'Weekly',
  monthly: 'Monthly',
  quarterly: 'Quarterly',
  yearly: 'Yearly',
};

export const CYCLE_SHORT: Record<BillingCycle, string> = {
  weekly: 'wk',
  monthly: 'mo',
  quarterly: 'qtr',
  yearly: 'yr',
};

export function parseISODate(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function todayISO(now: Date = new Date()): string {
  return toISODate(now);
}

function daysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

function addMonthsClamped(iso: string, months: number): string {
  const start = parseISODate(iso);
  const targetIndex = start.getMonth() + months;
  const year = start.getFullYear() + Math.floor(targetIndex / 12);
  const monthIndex = ((targetIndex % 12) + 12) % 12;
  const day = Math.min(start.getDate(), daysInMonth(year, monthIndex));
  return toISODate(new Date(year, monthIndex, day));
}

export function addCycle(iso: string, cycle: BillingCycle, count: number = 1): string {
  if (cycle === 'weekly') {
    const date = parseISODate(iso);
    date.setDate(date.getDate() + 7 * count);
    return toISODate(date);
  }
  if (cycle === 'monthly') return addMonthsClamped(iso, count);
  if (cycle === 'quarterly') return addMonthsClamped(iso, 3 * count);
  return addMonthsClamped(iso, 12 * count);
}

export interface RollForwardResult {
  date: string;
  rolled: boolean;
  occurrences: number;
}

export function rollForwardRenewal(iso: string, cycle: BillingCycle, today: string): RollForwardResult {
  if (iso >= today) return { date: iso, rolled: false, occurrences: 0 };
  let count = 1;
  let next = addCycle(iso, cycle, count);
  while (next < today) {
    count += 1;
    next = addCycle(iso, cycle, count);
  }
  return { date: next, rolled: true, occurrences: count };
}

export function daysUntil(iso: string, today: string): number {
  const target = parseISODate(iso).getTime();
  const base = parseISODate(today).getTime();
  return Math.round((target - base) / 86_400_000);
}

export function formatShortDate(iso: string): string {
  return parseISODate(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatLongDate(iso: string): string {
  return parseISODate(iso).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function renewalLabel(iso: string, today: string): string {
  const days = daysUntil(iso, today);
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days < 0) return `${Math.abs(days)} days ago`;
  if (days < 60) return `In ${days} days`;
  return formatShortDate(iso);
}

export function monthlyEquivalentCents(amountCents: number, cycle: BillingCycle): number {
  switch (cycle) {
    case 'weekly':
      return Math.round((amountCents * 52) / 12);
    case 'monthly':
      return amountCents;
    case 'quarterly':
      return Math.round(amountCents / 3);
    case 'yearly':
      return Math.round(amountCents / 12);
  }
}
