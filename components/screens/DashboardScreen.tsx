import { useRouter } from 'expo-router';
import { SubscriptionOverview } from '@/components/SubscriptionOverview';
import { useApp } from '@/lib/app-context';
import { todayISO } from '@/lib/billing';

export function DashboardScreen() {
  const router = useRouter();
  const { subscriptions, settings, rescheduleSubscription } = useApp();

  return (
    <SubscriptionOverview
      title="Glimbo"
      subscriptions={subscriptions}
      settings={settings}
      today={todayISO()}
      onOpen={(id) => router.push(`/subscription/${id}`)}
      onMove={(id, dateISO) => void rescheduleSubscription(id, dateISO)}
      onSettings={() => router.push('/settings')}
      onAdd={() => router.push('/subscription/new')}
      limit={5}
    />
  );
}
