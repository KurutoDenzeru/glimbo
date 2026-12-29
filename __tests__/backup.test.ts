import type { PriceHistoryEntry, Subscription } from '@/db/schema';
import {
  BACKUP_VERSION,
  backupFilename,
  createBackup,
  parseBackup,
  serializeBackup,
} from '@/lib/backup';

const subscription: Subscription = {
  id: 1,
  name: 'Notion',
  amountCents: 1000,
  currency: 'USD',
  billingCycle: 'monthly',
  nextRenewalDate: '2027-01-02',
  category: 'Software',
  plan: 'Plus',
  brandId: 'notion',
  brandImage: null,
  brandColor: null,
  notes: null,
  status: 'active',
  calendarEventId: null,
  reminderMode: 'calendar',
  createdAt: '2026-12-01',
};

const history: PriceHistoryEntry = {
  id: 1,
  subscriptionId: 1,
  amountCents: 1000,
  effectiveDate: '2026-12-01',
};

describe('backup format', () => {
  it('round-trips subscriptions, history, and settings', () => {
    const backup = createBackup([subscription], [history], { currency: 'USD' });
    const parsed = parseBackup(serializeBackup(backup));
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.data.version).toBe(BACKUP_VERSION);
    expect(parsed.data.subscriptions).toEqual([subscription]);
    expect(parsed.data.priceHistory).toEqual([history]);
    expect(parsed.data.settings).toEqual({ currency: 'USD' });
  });

  it('rejects invalid JSON and unsupported backups', () => {
    expect(parseBackup('not json')).toEqual({ ok: false, error: 'That file is not valid JSON.' });
    expect(parseBackup(JSON.stringify({ version: 2 }))).toEqual({
      ok: false,
      error: 'That file is not a Glimbo backup.',
    });
  });

  it('rejects duplicate subscription IDs and drops orphan history', () => {
    const backup = createBackup(
      [subscription, { ...subscription, name: 'Duplicate' }],
      [history],
      {},
    );
    expect(parseBackup(serializeBackup(backup)).ok).toBe(false);

    const orphan = createBackup(
      [subscription],
      [history, { ...history, id: 2, subscriptionId: 99 }],
      {},
    );
    const parsed = parseBackup(serializeBackup(orphan));
    expect(parsed.ok).toBe(true);
    if (parsed.ok) expect(parsed.data.priceHistory).toHaveLength(1);
  });

  it('names backups by date', () => {
    expect(backupFilename(new Date('2026-12-30T12:00:00Z'))).toBe('glimbo-backup-2026-12-30.json');
  });
});
