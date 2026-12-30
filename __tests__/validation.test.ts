import { DEFAULT_SETTINGS, parseSettings, settingsToRows } from '@/lib/settings';
import { subscriptionInputSchema } from '@/lib/validation';

describe('subscriptionInputSchema', () => {
  const valid = {
    name: '  Netflix  ',
    amountCents: 1599,
    currency: 'USD' as const,
    billingCycle: 'monthly' as const,
    nextRenewalDate: '2026-12-30',
    category: 'Entertainment',
    notes: '   ',
    reminderMode: 'both' as const,
  };

  it('trims text and converts empty notes to null', () => {
    const parsed = subscriptionInputSchema.parse(valid);
    expect(parsed.name).toBe('Netflix');
    expect(parsed.notes).toBeNull();
  });

  it('accepts optional plan, brand, and custom image fields', () => {
    const parsed = subscriptionInputSchema.parse({
      ...valid,
      plan: 'Family',
      brandId: 'custom',
      brandImage: 'data:image/jpeg;base64,abc',
      brandColor: '#0E7C66',
    });
    expect(parsed.plan).toBe('Family');
    expect(parsed.brandId).toBe('custom');
    expect(parsed.brandColor).toBe('#0E7C66');
  });

  it('rejects empty names, zero amounts, and bad dates', () => {
    expect(subscriptionInputSchema.safeParse({ ...valid, name: '  ' }).success).toBe(false);
    expect(subscriptionInputSchema.safeParse({ ...valid, amountCents: 0 }).success).toBe(false);
    expect(subscriptionInputSchema.safeParse({ ...valid, nextRenewalDate: '12/30/2026' }).success).toBe(false);
  });
});

describe('settings parsing', () => {
  it('falls back to defaults for missing values', () => {
    expect(parseSettings({})).toEqual(DEFAULT_SETTINGS);
  });

  it('parses stored values and clamps invalid ranges', () => {
    const settings = parseSettings({
      appearance: 'dark',
      dyslexic_font: '1',
      font_size: 'large',
      high_contrast: '1',
      reduce_motion: '1',
      currency: 'EUR',
      time_format: '24h',
      reminder_days: '99',
      reminder_time: '07:30',
      calendar_id: 'cal-1',
      app_lock: '1',
      onboarding_complete: '1',
    });
    expect(settings).toEqual({
      appearance: 'dark',
      dyslexicFont: true,
      fontSize: 'large',
      highContrast: true,
      reduceMotion: true,
      haptics: true,
      currency: 'EUR',
      timeFormat: '24h',
      reminderDays: 30,
      reminderHour: 7,
      reminderMinute: 30,
      weekStartsOn: 'monday',
      defaultBillingCycle: 'monthly',
      defaultCategory: 'AI',
      defaultReminderMode: 'both',
      defaultSort: 'date',
      trashRetentionDays: 30,
      calendarId: 'cal-1',
      appLock: true,
      onboardingComplete: true,
    });
  });

  it('serializes partial updates to storage rows', () => {
    expect(settingsToRows({ reminderHour: 8, reminderMinute: 5 })).toEqual({
      reminder_time: '08:05',
    });
    expect(
      settingsToRows({
        appLock: true,
        currency: 'GBP',
        timeFormat: '24h',
        onboardingComplete: true,
      }),
    ).toEqual({
      app_lock: '1',
      currency: 'GBP',
      time_format: '24h',
      onboarding_complete: '1',
    });
    expect(
      settingsToRows({
        dyslexicFont: true,
        fontSize: 'small',
        highContrast: true,
        reduceMotion: true,
      }),
    ).toEqual({
      dyslexic_font: '1',
      font_size: 'small',
      high_contrast: '1',
      reduce_motion: '1',
    });
  });
});
