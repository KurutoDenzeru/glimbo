import RenewalWidget from '@/components/widgets/RenewalWidget';
import type { Subscription } from '@/db/schema';
import { formatShortDate, todayISO } from './billing';
import { formatMoney } from './money';
import { activeSubscriptions, monthlyTotalCents } from './subscriptions';

export function syncRenewalWidget(subscriptions: Subscription[], currency: string): void {
  try {
    const rows = subscriptions.filter((row) => row.currency === currency);
    const active = activeSubscriptions(rows);
    const today = todayISO();
    const upcoming = active.find((row) => row.nextRenewalDate >= today) ?? active[0];
    RenewalWidget.updateSnapshot({
      monthTotal: formatMoney(monthlyTotalCents(rows), currency),
      activeCount: active.length,
      nextName: upcoming?.name ?? '',
      nextDate: upcoming ? formatShortDate(upcoming.nextRenewalDate) : '',
    });
  } catch {
    // Widget updates are best effort.
  }
}
