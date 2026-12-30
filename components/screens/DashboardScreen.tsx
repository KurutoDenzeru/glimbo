import { useRouter, type Href } from 'expo-router';
import { SubscriptionOverview } from '@/components/SubscriptionOverview';
import { useApp } from '@/lib/app-context';
import { todayISO } from '@/lib/billing';

export function DashboardScreen() {
  const router = useRouter();
  const { subscriptions, settings, rescheduleSubscription } = useApp();

  return (
    <SubscriptionOverview
      title="Dashboard"
      subscriptions={subscriptions}
      settings={settings}
      today={todayISO()}
      onOpen={(id) => router.push(`/subscription/${id}`)}
      onMove={(id, dateISO) => void rescheduleSubscription(id, dateISO)}
      onAddAtDate={(dateISO) =>
        router.push({ pathname: '/subscription/new', params: { date: dateISO } })
      }
      onOpenDay={(dateISO) => router.push(`/day/${dateISO}` as Href)}
      onSummary={(cursor) =>
        router.push(`/month-summary?year=${cursor.year}&month=${cursor.month}` as Href)
      }
      onSettings={() => router.push('/settings')}
      onAdd={() => router.push('/subscription/new')}
      limit={5}
    />
  );
}
