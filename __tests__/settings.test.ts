import { DEFAULT_SETTINGS, parseSettings, settingsToRows } from '@/lib/settings';

describe('settings defaults', () => {
  it('parses haptics and new subscription defaults', () => {
    const parsed = parseSettings({
      haptics: '0',
      week_starts_on: 'sunday',
      default_billing_cycle: 'yearly',
      default_category: 'Software',
      default_reminder_mode: 'notification',
      default_sort: 'price',
      trash_retention_days: '14',
    });
    expect(parsed.haptics).toBe(false);
    expect(parsed.weekStartsOn).toBe('sunday');
    expect(parsed.defaultSort).toBe('price');
    expect(parsed.trashRetentionDays).toBe(14);
    expect(parsed.defaultBillingCycle).toBe('yearly');
    expect(parsed.defaultCategory).toBe('Software');
    expect(parsed.defaultReminderMode).toBe('notification');
  });

  it('falls back on invalid values and keeps haptics on by default', () => {
    const parsed = parseSettings({
      default_billing_cycle: 'hourly',
      default_category: 'Unknown category',
      default_reminder_mode: 'fax',
    });
    expect(parsed.haptics).toBe(DEFAULT_SETTINGS.haptics);
    expect(parsed.defaultBillingCycle).toBe(DEFAULT_SETTINGS.defaultBillingCycle);
    expect(parsed.defaultCategory).toBe(DEFAULT_SETTINGS.defaultCategory);
    expect(parsed.defaultReminderMode).toBe(DEFAULT_SETTINGS.defaultReminderMode);
  });

  it('round-trips the new defaults to database rows', () => {
    expect(
      settingsToRows({
        haptics: false,
        weekStartsOn: 'sunday',
        defaultBillingCycle: 'weekly',
        defaultCategory: 'AI',
        defaultReminderMode: 'calendar',
        defaultSort: 'name',
        trashRetentionDays: 7,
      }),
    ).toEqual({
      haptics: '0',
      week_starts_on: 'sunday',
      default_billing_cycle: 'weekly',
      default_category: 'AI',
      default_reminder_mode: 'calendar',
      default_sort: 'name',
      trash_retention_days: '7',
    });
  });
});
