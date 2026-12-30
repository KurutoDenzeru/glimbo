import { requireOptionalNativeModule } from 'expo';
import type { Subscription } from '@/db/schema';
import { formatShortDate, todayISO } from './billing';
import { formatMoney } from './money';
import { activeSubscriptions, monthlyTotalCents } from './subscriptions';

interface RenewalWidgetModule {
  updateSnapshot: (props: {
    monthTotal: string;
    activeCount: number;
    nextName: string;
    nextDate: string;
  }) => void;
}

export function syncRenewalWidget(subscriptions: Subscription[], currency: string): void {
  try {
    // expo-widgets is not available in Expo Go, so load it only in builds that include it.
    if (!requireOptionalNativeModule('ExpoWidgets')) return;
    const RenewalWidget = require('../components/widgets/RenewalWidget')
      .default as RenewalWidgetModule;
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
