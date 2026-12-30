import {
  addCycle,
  daysUntil,
  monthlyEquivalentCents,
  renewalLabel,
  rollForwardRenewal,
} from '@/lib/billing';

describe('addCycle', () => {
  it('adds weekly, quarterly, and yearly cycles', () => {
    expect(addCycle('2026-01-10', 'weekly')).toBe('2026-01-17');
    expect(addCycle('2026-01-10', 'quarterly')).toBe('2026-04-10');
    expect(addCycle('2026-01-10', 'yearly')).toBe('2027-01-10');
  });

  it('clamps monthly renewals to the last day of shorter months', () => {
    expect(addCycle('2026-01-31', 'monthly')).toBe('2026-02-28');
    expect(addCycle('2028-01-31', 'monthly')).toBe('2028-02-29');
  });

  it('clamps leap day yearly renewals', () => {
    expect(addCycle('2028-02-29', 'yearly')).toBe('2029-02-28');
  });
});

describe('rollForwardRenewal', () => {
  it('keeps future dates untouched', () => {
    expect(rollForwardRenewal('2026-12-31', 'monthly', '2026-12-29')).toEqual({
      date: '2026-12-31',
      rolled: false,
      occurrences: 0,
    });
  });

  it('advances past renewals from the original anchor day', () => {
    expect(rollForwardRenewal('2026-01-31', 'monthly', '2026-03-01')).toEqual({
      date: '2026-03-31',
      rolled: true,
      occurrences: 2,
    });
  });

  it('advances weekly renewals to the next future date', () => {
    expect(rollForwardRenewal('2026-01-01', 'weekly', '2026-01-20')).toEqual({
      date: '2026-01-22',
      rolled: true,
      occurrences: 3,
    });
  });
});

describe('daysUntil and renewalLabel', () => {
  it('counts local calendar days', () => {
    expect(daysUntil('2026-12-31', '2026-12-29')).toBe(2);
    expect(renewalLabel('2026-12-29', '2026-12-29')).toBe('Today');
    expect(renewalLabel('2026-12-30', '2026-12-29')).toBe('Tomorrow');
    expect(renewalLabel('2027-01-08', '2026-12-29')).toBe('In 10 days');
  });

  it('keeps whole-day counts across daylight-saving changes', () => {
    expect(daysUntil('2026-03-09', '2026-03-07')).toBe(2);
    expect(daysUntil('2026-11-02', '2026-10-31')).toBe(2);
  });
});

describe('monthlyEquivalentCents', () => {
  it('normalizes every billing cycle to a monthly amount', () => {
    expect(monthlyEquivalentCents(1200, 'monthly')).toBe(1200);
    expect(monthlyEquivalentCents(1200, 'yearly')).toBe(100);
    expect(monthlyEquivalentCents(3000, 'quarterly')).toBe(1000);
    expect(monthlyEquivalentCents(1000, 'weekly')).toBe(4333);
  });
});
