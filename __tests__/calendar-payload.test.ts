import { buildRenewalEventPayload, deepLinkForSubscription } from '@/lib/calendar-payload';

describe('buildRenewalEventPayload', () => {
  const input = {
    subscriptionId: 7,
    name: 'Netflix',
    amountCents: 1599,
    currency: 'USD',
    billingCycle: 'monthly' as const,
    nextRenewalDate: '2026-12-30',
    reminderDays: 3,
  };

  it('builds an all-day renewal event with title, notes, and deep link', () => {
    const payload = buildRenewalEventPayload(input);
    expect(payload.title).toBe('Netflix renews: $15.99');
    expect(payload.notes).toContain('Monthly billing.');
    expect(payload.notes).toContain(deepLinkForSubscription(7));
    expect(payload.url).toBe('glimbo://subscription/7');
    expect(payload.allDay).toBe(true);
  });

  it('uses local midnight to next midnight for the event dates', () => {
    const payload = buildRenewalEventPayload(input);
    expect(payload.startDate.getFullYear()).toBe(2026);
    expect(payload.startDate.getMonth()).toBe(11);
    expect(payload.startDate.getDate()).toBe(30);
    expect(payload.startDate.getHours()).toBe(0);
    expect(payload.endDate.getDate()).toBe(31);
    expect(payload.endDate.getHours()).toBe(0);
  });

  it('sets one relative alarm for the chosen reminder days', () => {
    expect(buildRenewalEventPayload(input).alarms).toEqual([{ relativeOffset: -4320 }]);
    expect(buildRenewalEventPayload({ ...input, reminderDays: 0 }).alarms).toEqual([]);
  });
});
