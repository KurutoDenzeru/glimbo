import { CYCLE_LABELS, parseISODate, type BillingCycle } from './billing';
import { formatMoney } from './money';

export interface RenewalEventInput {
  subscriptionId: number;
  name: string;
  amountCents: number;
  currency: string;
  billingCycle: BillingCycle;
  nextRenewalDate: string;
  reminderDays: number;
}

export interface RenewalEventPayload {
  title: string;
  notes: string;
  url: string;
  startDate: Date;
  endDate: Date;
  allDay: boolean;
  alarms: { relativeOffset: number }[];
}

export function deepLinkForSubscription(subscriptionId: number): string {
  return `glimbo://subscription/${subscriptionId}`;
}

export function buildRenewalEventPayload(input: RenewalEventInput): RenewalEventPayload {
  const start = parseISODate(input.nextRenewalDate);
  const endDate = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1);
  const days = Math.max(0, Math.round(input.reminderDays));
  return {
    title: `${input.name} renews: ${formatMoney(input.amountCents, input.currency)}`,
    notes: `${CYCLE_LABELS[input.billingCycle]} billing. Open in Glimbo: ${deepLinkForSubscription(input.subscriptionId)}`,
    url: deepLinkForSubscription(input.subscriptionId),
    startDate: start,
    endDate,
    allDay: true,
    alarms: days > 0 ? [{ relativeOffset: -days * 24 * 60 }] : [],
  };
}
